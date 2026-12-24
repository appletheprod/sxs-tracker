const H=3600000,D=24*H,days=[11,45,67,112,109,109,115]
const cap=s=>70+30*s, max=s=>s?cap(s)+xp[s].length:70
const cost=(s,l)=>l>=max(s)?0:l<cap(s)?xp[0][l+1]:xp[s][l-cap(s)]
const dayIndex=(t,reset)=>Math.floor((t+7*H-reset*60000)/D)
// A remainder is measured in millionths of an EXP/hour times milliseconds.
const unit=H*1000000
function accrual(p,t){
 const elapsed=Math.max(0,t-p.start),carry=p.carry||0
 if(typeof BigInt==='function'){
  const [whole,decimal]=p.rate.toFixed(6).split('.')
  const speed=BigInt(whole+decimal),u=BigInt(unit),zero=BigInt(0)
  const ceiling=Number(speed*BigInt(p.hours)/BigInt(1000000))
  const accrued=BigInt(elapsed)*speed+BigInt(carry)
  const bank=Math.min(ceiling,p.bank+Number(accrued/u))
  const delay=target=>{
   const amount=BigInt(target-p.bank)*u-BigInt(carry)
   return amount<=zero?0:Number((amount+speed-BigInt(1))/speed)
  }
  return {bank,ceiling,carry:bank>=ceiling?0:Number(accrued%u),delay}
 }
 const ceiling=Math.floor(p.hours*p.rate),exact=p.bank+elapsed*p.rate/H+carry/unit
 const bank=Math.min(ceiling,Math.floor(exact))
 return {ceiling,bank,carry:bank>=ceiling?0:Math.min(unit-1,Math.round((exact-bank)*unit)),delay:n=>Math.max(0,Math.ceil((n-p.bank-carry/unit)*H/p.rate))}
}
function snapshot(p,t){
 const index=dayIndex(t,p.reset),day=index-p.first+1,end=(p.first+p.days)*D-7*H+p.reset*60000
 const {ceiling,bank,carry,delay}=accrual(p,t)
 const next=cost(p.s,p.l),target=targetFor(p.s,p.l,p.target),stage=Math.min(target,p.l<cap(p.s)?cap(p.s):max(p.s)),missing=totalCost(p.s,p.l,stage)-p.x,seasonNeed=totalCost(p.s,stage,target),ready=next>0&&bank>=missing
 const due=next&&missing<=ceiling?p.start+delay(missing):0
 return {day,end,ceiling,bank,next,target,stage,seasonNeed,missing,ready,due,carry,delay}
}
function claim(p,t){
 const a=snapshot(p,t)
 if(p.pause||!a.bank||!a.next||t>=a.end||t<p.start)return p
 const q={...p,start:t,bank:0,carry:a.carry,x:p.x+a.bank,last:{n:a.bank,t,l:p.l}}
 const limit=p.l<cap(p.s)?cap(p.s):max(p.s)
 while(q.l<limit&&q.x>=cost(q.s,q.l)){q.x-=cost(q.s,q.l);q.l++}
 if(q.l===limit){
 q.held=(q.held||0)+q.x;q.x=0;q.pause=true
 }
 q.target=targetFor(q.s,q.l,p.target)
 return q
}

function limitFor(s,l){return max(s)}
function targetFor(s,l,target){
 const limit=limitFor(s,l)
 return Number.isInteger(target)&&target>l&&target<=limit?target:Math.min(l+1,limit)
}
function totalCost(s,l,target){
 let total=0
 for(let i=l;i<target;i++)total+=cost(s,i)
 return total
}
function changeRate(p,rate,t){
 const a=snapshot(p,t)
 if(t<p.start||a.bank>Math.floor(rate*p.hours))return null
 return {...p,bank:a.bank,carry:a.carry,start:t,rate}
}

// Forecast only. Future bonuses never enter claim(), snapshot() or a real alarm.
function forecast(p,t,a=snapshot(p,t),end=a.end){
 if(t>=end||t<p.start||a.day<1||p.pause||!a.next)return null
 const resets=dayIndex(end-1,p.reset)-dayIndex(t,p.reset)
 const free=p.daily?Math.max(0,resets+(boostState(p,t).free?0:1)):0
 const crystals=Math.min(p.crystals||0,100*(resets+1)-boostState(p,t).count)
 const duration=end-t-1+2*H*(free+crystals)
 const ordinary=p.l<cap(p.s)
 const toCap=ordinary?totalCost(p.s,p.l,cap(p.s))-p.x:Infinity
 const bank=Math.min(a.bank,toCap)
 const carry=bank===toCap?0:a.carry
 const needed=Math.max(0,a.missing+a.seasonNeed-bank)
 let earned,rate
 if(typeof BigInt==='function'){
  const speed=BigInt(p.rate.toFixed(6).replace('.',''))
  const span=BigInt(duration),u=BigInt(unit),debt=BigInt(needed)*u-BigInt(carry)
  earned=Number((speed*span+BigInt(carry))/u)
  rate=!needed?0:duration?Number((debt+span*BigInt(1000000)-BigInt(1))/(span*BigInt(1000000))):Infinity
 }else{
  earned=Math.floor(p.rate*duration/H+carry/unit)
  rate=!needed?0:duration?Math.ceil((needed-carry/unit)*H/duration):Infinity
 }
 let level=p.l,available=p.x+bank+earned
 while(level<max(p.s)&&available>=cost(p.s,level)){
  available-=cost(p.s,level);level++
 }
 return {level,available,short:Math.max(0,needed-earned),rate,free,crystals,earned}
}

// Timestamp of the reset, independent of changes to the season's day counter.
function boostState(p,t){
 const day=dayIndex(t,p.reset)
 return {day,free:p.usedDay===day||p.freeAt!=null&&dayIndex(p.freeAt,p.reset)>=day,
  count:p.crystalAt!=null&&dayIndex(p.crystalAt,p.reset)>=day?p.crystalCount:0}
}
function speedup(p,t,free){
 const a=snapshot(p,t),state=boostState(p,t)
 if(p.pause||!a.next||t<p.start||t>=a.end||a.day<1)return {error:'Kiểm tra ngày mùa và cấp hiện tại.'}
 if(free&&state.free)return {error:'Đã dùng lượt miễn phí hôm nay.'}
 if(!free&&state.count>=100)return {error:'Đã dùng 100 viên hôm nay.'}
 // Reuse the normal accrual clock but reject overflow before consuming anything.
 const base={...p,start:t,bank:a.bank,carry:a.carry}
 const gain=accrual({...base,bank:0,hours:Math.max(3,p.hours)},t+2*H)
 if(gain.bank>a.ceiling-a.bank||gain.bank===a.ceiling-a.bank&&gain.carry)
  return {error:'Không đủ chỗ cho 2 giờ. Nhận EXP giường trước khi tăng tốc.'}
 const q={...base,bank:a.bank+gain.bank,carry:gain.carry}
 if(free){q.usedDay=state.day;q.freeAt=t}
 else{q.crystals=Math.max(0,(p.crystals||0)-1);q.crystalAt=t;q.crystalCount=state.count+1}
 return {q,added:gain.bank}
}
