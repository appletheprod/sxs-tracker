// Groups in order: 5 gear, 8 techniques, 4 Fantomon and 20 elemental slots.
const slotCounts=[5,8,4,20],grades=['C','B','A','S','SS','SSS']
const starCap=(s,k)=>k===3?7+3*s:70+30*s
const starMax=s=>s===7?999:xp[s].length
function gate(s,sl){
 let limits=[0,0,0,0]
 for(const [at,...row] of starGates[s-1]){
  if(sl<at)break
  limits=row
 }
 return limits.map((n,k)=>starCap(s,k)+n)
}
function starScore(s,sl,percent,slots){
 const r=starRules[s-1]
 const points=[100*sl+percent,...slots.map((group,k)=>group.reduce((n,x)=>n+Math.max(0,x-starCap(s,k)),0)*r.weight[k+1])]
 const score=points.reduce((n,x)=>n+x,0)
 const earned=Math.floor(score*10/r.tenths)
 return {points,score,earned,stars:earned+r.fixed,grade:grades[r.grades.filter(x=>score>=x).length-1]||'—'}
}
function targetScore(s,target,prior){
 const r=starRules[s-1]
 return Math.ceil(Math.max(0,target-prior-r.fixed)*r.tenths/10)
}
function validLevel(v,min,max){
 return Number.isSafeInteger(v)&&v>=min&&v<=max
}
function checkSlots(s,sl,slots,from){
 const high=gate(s,sl)
 for(let k=0;k<4;k++){
  if(slots[k].length!==slotCounts[k])throw Error('Sai số ô')
  for(let j=0;j<slots[k].length;j++){
   const low=from?from[k][j]:(k===0?0:1)
   if(!validLevel(slots[k][j],low,high[k]))throw Error(['Trang bị','Kỹ năng','Fantomon','Di vật'][k]+' #'+(j+1)+' cần cấp '+low+'–'+high[k]+'.')
  }
 }
}
// Exact costs per slot. Prices at and below the base cap use the normal ladder.
function price(s,k,start,end){
 const cap=starCap(s,k),tables=itemCosts[k]
 if(!validLevel(start,k?1:0,cap+tables[s].length)||!validLevel(end,start,cap+tables[s].length))throw Error('Ngoài bảng chi phí')
 const m=[0,0,0,0,0,0,0,0]
 for(let i=start+1;i<=end;i++){
  const row=i<=cap?tables[0][i-(k?2:1)]:tables[s][i-cap-1]
  if(k===0){m[0]+=row[0];m[1]+=row[1];m[2]+=2*row[0]}
  if(k===1)m[3]+=row
  if(k===2)m[7]+=row
  if(k===3){m[4]+=row[0];m[5]+=row[1];m[6]+=row[2];m[2]+=row[3]}
 }
 return m
}
function materials(s,from,to,partial=[0,0,0,0]){
 const totals=Array(8).fill(0),feed=[0,0,0,0],treats=[0,0,0]
 const capPet=starCap(s,2)
 for(const group of [from[2],to[2]]){
  if(group.some(x=>x<capPet)&&new Set(group).size!==1)
   throw Error('Fantomon dùng chung cấp thường. Hãy đặt cùng cấp cho cả nhóm dưới trần.')
 }
 const shared=from[2][0]<capPet
 if(shared){
  if(partial.slice(1).some(Boolean))throw Error('Dưới trần, chỉ nhập EXP chung ở Fantomon 1.')
  const start=from[2][0],end=Math.min(capPet,to[2][0])
  if(!validLevel(partial[0],0,price(s,2,start,start+1)[7]-1))throw Error('EXP chung phải thấp hơn mức lên cấp kế tiếp.')
  totals[7]=Math.max(0,price(s,2,start,end)[7]-partial[0])
  feed.push(totals[7])
  ;[50,400,2000].forEach((size,i)=>treats[i]=Math.ceil(totals[7]/size))
 }
 const rows=to.map((group,k)=>group.map((level,j)=>{
  const row=k===2&&shared?price(s,k,capPet,Math.max(capPet,level)):price(s,k,from[k][j],level)
  if(k===2){
   const next=from[k][j]<starCap(s,k)+itemCosts[k][s].length?price(s,k,from[k][j],from[k][j]+1)[7]:1
   if(!validLevel(partial[j],0,next-1))throw Error('EXP Fantomon #'+(j+1)+' phải nhỏ hơn '+next+'.')
   row[7]=feed[j]=Math.max(0,row[7]-(shared?0:partial[j]))
   ;[50,400,2000].forEach((size,i)=>treats[i]+=Math.ceil(row[7]/size))
  }
  row.forEach((v,i)=>totals[i]+=v)
  return row
 }))
 return {totals,rows,feed,treats}
}
// Satisfy Epic first, then Rare. Conversions only go upwards.
function sandBalance(need,bag){
 const epic=Math.max(0,need[2]-bag[2])
 const rare=Math.max(0,need[1]+5*epic-bag[1])
 return {epic,rare,basic:Math.max(0,need[0]+rare*5-bag[0])}
}
// Denominations divide each other. Use whole portions first, then
// spend leftover large treats on the largest residuals before smaller ones.
function feedBag(feed,bag){
 const have=bag.slice(),sizes=[50,400,2000],remaining=feed.slice()
 for(let i=2;i>=0;i--){
  for(let j=0;j<remaining.length;j++){
   const n=Math.min(have[i],Math.floor(remaining[j]/sizes[i]))
   have[i]-=n;remaining[j]-=n*sizes[i]
  }
  while(have[i]&&Math.max(...remaining)>0){
   remaining[remaining.indexOf(Math.max(...remaining))]=0
   have[i]--
  }
 }
 return {remaining,used:bag.map((v,i)=>v-have[i])}
}
// A transparent, deterministic route, not a global minimum across currencies.
// Cycle categories, always picking their lowest eligible slot first.
function propose(s,sl,percent,from,wanted,allowed){
 const to=from.map(x=>x.slice()),limits=gate(s,sl),weights=starRules[s-1].weight
 let score=starScore(s,sl,percent,to).score
 while(score<wanted){
  let progress=false
  for(let k=0;k<4&&score<wanted;k++){
   if(!allowed[k])continue
   const group=to[k],low=Math.min(...group)
   if(limits[k]<=starCap(s,k)||low>=limits[k])continue
   const j=group.indexOf(low)
   if(k===2&&low<starCap(s,k))group.fill(starCap(s,k))
   group[j]=Math.max(low,starCap(s,k))+1
   score+=weights[k+1];progress=true
  }
  if(!progress)break
 }
 return to
}

// Income rates are entered to 6 decimal places. Floor once after accumulating
// the entire interval. Daily bundles require a complete 24-hour interval.
function seasonBudget(bag,hourly,daily,ms){
 if(!validLevel(ms,0,1000*D))throw Error('Kiểm tra thời gian còn lại.')
 return bag.map((owned,i)=>{
  const micro=Math.round(hourly[i]*1e6)
  const earned=typeof BigInt==='function'
   ?Number(BigInt(micro)*BigInt(ms)/BigInt(1e6*H))
   :Math.floor(micro*ms/(1e6*H))
  return owned+earned+daily[i]*Math.floor(ms/D)
 })
}
function deficits(bill,budget){
 const {totals,feed}=bill
 const sand=sandBalance(totals.slice(4,7),budget.slice(4,7))
 const mixed=feedBag(feed,budget.slice(7))
 const basic=mixed.remaining.reduce((sum,x)=>sum+Math.ceil(x/50),0)
 const missing=totals.slice(0,4).map((n,i)=>Math.max(0,n-budget[i])).concat(sand.basic,basic)
 return {sand,mixed,basic,missing,covered:missing.every(x=>!x)}
}
// Evaluate attainable upgrades separately from the requested route. Gear and
// relics share Rolla. Compare all pairs of affordable lowest-first prefixes.
// All costs are cumulative so partial pet XP and sand merges are used once.
function reachable(s,sl,pct,from,partial,budget,allowed,wanted){
 const levels=from.map(g=>g.slice()),limit=gate(s,sl),weights=starRules[s-1].weight
 let score=starScore(s,sl,pct,levels).score
 let route=score>=wanted?levels.map(g=>g.slice()):null
 const spent=Array(7).fill(0),petCap=starCap(s,2)
 const petSpent=partial.map(n=>-n)
 if(from[2][0]<petCap){
  petSpent.fill(0)
  petSpent.push(Math.max(0,price(s,2,from[2][0],petCap)[7]-partial[0]))
 }
 function option(k){
  if(!allowed[k])return null
  const cap=starCap(s,k),group=levels[k]
  if(limit[k]<=cap)return null
  let best=null
  for(let j=0;j<group.length;j++){
   const lv=group[j],end=Math.max(cap,lv)+1
   if(end>limit[k]||best&&lv>=best.lv)continue
   const cost=price(s,k,lv,end)
   if(k===2){
    cost[7]=price(s,2,Math.max(lv,cap),end)[7]
    const feed=petSpent.map((v,i)=>Math.max(0,v+(j===i?cost[7]:0)))
    if(feedBag(feed,budget.slice(7)).remaining.some(Boolean))continue
   }else{
    if(cost.slice(0,4).some((v,i)=>spent[i]+v>budget[i]))continue
    if(k===3&&sandBalance(cost.slice(4,7).map((v,i)=>v+spent[4+i]),budget.slice(4,7)).basic)continue
   }
   best={k,j,lv,end,cost}
  }
  return best
 }
 // Generate independent ladders, then resolve the common currency once.
 const ladders=allowed.map((_,k)=>{
  const steps=[]
  spent.fill(0)
  for(let step=option(k);step;step=option(k)){
   const {j,lv,end,cost}=step
   if(k===2&&lv<petCap)levels[k].fill(petCap)
   if(k===2)petSpent[j]+=cost[7]
   levels[k][j]=end
   spent.forEach((_,i)=>spent[i]+=cost[i])
   steps.push({...step,rolla:spent[2]})
  }
  levels[k]=from[k].slice()
  return steps
 })
 const [gear,,,relic]=ladders
 let most=-1,least=Infinity,gCount=0,rCount=0,r=relic.length
 for(let g=0;g<=gear.length;g++){
  const coins=g?gear[g-1].rolla:0
  while(r&&coins+relic[r-1].rolla>budget[2])r--
  const total=coins+(r?relic[r-1].rolla:0),points=g*weights[1]+r*weights[4]
  if(points>most||points===most&&total<least){
   most=points;least=total;gCount=g;rCount=r
  }
 }
 gear.length=gCount;relic.length=rCount
 const cursor=[0,0,0,0]
 while(ladders.some((a,i)=>cursor[i]<a.length)){
  const g=gear[cursor[0]],r=relic[cursor[3]]
  const shared=g&&r?(weights[1]*r.cost[2]>=weights[4]*g.cost[2]?g:r):g||r
  for(const step of [shared,ladders[1][cursor[1]],ladders[2][cursor[2]]]){
   if(!step)continue
   const {k,j,lv,end}=step
   if(k===2&&lv<petCap)levels[k].fill(petCap)
   levels[k][j]=end
   cursor[k]++
   score+=weights[k+1]
   if(!route&&score>=wanted)route=levels.map(g=>g.slice())
  }
 }
 return {levels,route:route||propose(s,sl,pct,levels,wanted,allowed)}
}
