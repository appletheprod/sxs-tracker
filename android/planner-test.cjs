const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const ctx=vm.createContext({assert,console})
for(const file of ['data','engine','star-data','stars'])vm.runInContext(fs.readFileSync('assets/'+file+'.js','utf8'),ctx)
vm.runInContext(`
const t=0,base={s:1,l:100,x:4,rate:100.25,hours:36,bank:2,start:t,reset:300,first:0,days:2,daily:true,crystals:2}
const a=speedup(base,t,true).q,b=speedup(a,t,false).q
assert.equal(a.bank,202);assert.equal(a.carry,unit/2)
assert.equal(b.bank,403);assert.equal(b.carry,0);assert.equal(b.x,4)
assert.equal(b.crystals,1);assert.equal(claim(b,t).x,407)
assert(speedup(a,t,true).error);assert(speedup({...a,bank:0,start:22*H},22*H,true).q)
assert(speedup({...base,bank:3500},t,true).error)
assert(speedup({...base,pause:true},t,true).error)
assert(speedup({...base,crystalAt:0,crystalCount:100},t,false).error)
assert.equal(forecast({...base,crystals:500},t).crystals,200)
assert.equal(forecast(base,t).earned+base.bank,forecast(b,t).earned+b.bank)
assert.equal(snapshot(base,t).due,snapshot(b,t).due)
const large={...base,rate:50000}
assert.equal(snapshot(large,t).due-snapshot(speedup(large,t,true).q,t).due,2*H)
const start=s=>slotCounts.map((n,k)=>Array(n).fill(starCap(s,k)))
const initial=start(1),one=start(1)
one.forEach(g=>g[0]++)
assert.equal(starScore(1,1,50,one).score,272)
assert.equal(starScore(1,1,50,one).stars,12)
const bill=materials(1,initial,one)
assert.deepEqual(bill.totals,[9280,0,47360,6025,0,3200,0,26080])
assert.deepEqual(bill.treats,[522,66,14])
assert.deepEqual(price(1,0,100,105).slice(0,3),[47330,450,94660])
assert.equal(price(2,3,13,14)[6],1350)
assert.equal(sandBalance([0,3200,0],[0,0,1000]).basic,16000)
assert.equal(sandBalance([2,2,2],[6,1,1]).basic,26)
assert.deepEqual(feedBag([1950,800,0,0],[0,2,1]).remaining,[0,0,0,0])
const pre=start(1);pre[2].fill(99)
assert.equal(materials(1,pre,one,[10,0,0,0]).totals[7],price(1,2,99,101)[7]-10)
assert.throws(()=>materials(1,pre,one,[0,1,0,0]))
assert.deepEqual(propose(1,0,0,pre,100,[true,true,true,true]),pre)
const multiple=start(1);multiple[2].fill(101)
assert.deepEqual(materials(1,initial,multiple,[26079,26079,26079,26079]).treats,[4,4,4])
// Independent published cumulative totals at the last season level per slot.
// Raw Ore, Battle Essence, pet XP, equivalent plain sand, relic Rolla.
const published=[[2202145,567250,3085260,145600,262080],
[10564410,3147550,21427710,860625,1549125],
[16516500,6557670,74181820,1914750,3446550],
[36209250,13106790,132196570,3829500,6893100],
[64160250,22316490,222545470,6660000,11988000],
[109263000,37052100,340365380,11655000,20979000],
[160336950,55778400,488729020,15817500,28471500]]
let count=0
for(let s=1;s<=7;s++){
 const [gear,skill,pet,relic]=itemCosts.map((tables,k)=>{
  const cap=starCap(s,k)
  return price(s,k,cap,cap+tables[s].length)
 })
 assert.deepEqual([gear[0],skill[3],pet[7],relic[4]+5*relic[5]+25*relic[6],relic[2]],published[s-1])
 const before=start(s),rule=starRules[s-1]
 for(let n=1;n<=50000;n++){
  const q=targetScore(s,n+rule.fixed+123,123)
  assert(q*10>=n*rule.tenths&&(q-1)*10<n*rule.tenths)
 }
 for(const [sl] of starGates[s-1]){
  const high=gate(s,sl),full=before.map((g,k)=>g.map(()=>high[k]))
  checkSlots(s,sl,full,before)
  assert.throws(()=>checkSlots(s,sl-1,full,before))
  assert.deepEqual(propose(s,sl,0,before,1e8,[true,true,true,true]),full)
  for(const goal of rule.grades){
   const plan=propose(s,sl,0,before,goal,[true,true,true,true])
   checkSlots(s,sl,plan,before)
   assert(starScore(s,sl,0,plan).score>=Math.min(goal,starScore(s,sl,0,full).score))
  }
 }
 for(let k=0;k<4;k++){
  const cap=starCap(s,k),min=k?1:0
  for(const i of s===7?[0,s]:[s]){
   const first=i?cap:min,rows=itemCosts[k][i]
   rows.forEach((row,j)=>{
    const m=price(s,k,first+j,first+j+1)
    assert.deepEqual([ [m[0],m[1]],m[3],m[7],[m[4],m[5],m[6],m[2]] ][k],row)
    count++
   })
  }
 }
}
assert.equal(count,5157)
assert.equal(price(7,0,0,280)[2],34004800)
assert.equal(price(7,1,1,280)[3],10093720)
assert.equal(price(7,2,1,280)[7],80850000)
assert.equal(price(7,3,1,28)[2],6238575)
console.log('PASS: speedups, 5157 prices, shared pets, inventory, all gates, ranks and 350000 thresholds')
`,ctx)

vm.runInContext(`
// Published rules from the planner's season table, independent of the JS asset.
assert.deepEqual(starRules,[{"weight":[100,38,13,14,57],"tenths":1000,"fixed":10,"grades":[3900,6200,8500,10800,11900,13100]},{"weight":[100,18,7,8,33],"tenths":270,"fixed":45,"grades":[4800,7600,10400,13100,14500,15900]},{"weight":[100,14,5,6,26],"tenths":130,"fixed":65,"grades":[9300,14700,20000,25400,28000,30700]},{"weight":[100,17,5,11,28],"tenths":70,"fixed":120,"grades":[9500,14900,20300,25800,28500,31200]},{"weight":[100,18,6,12,30],"tenths":40,"fixed":150,"grades":[10000,15700,21400,27100,30000,32800]},{"weight":[100,20,6,12,35],"tenths":26,"fixed":200,"grades":[10600,16600,22700,28800,31800,34900]},{"weight":[100,20,6,12,32],"tenths":17,"fixed":300,"grades":[12600,18600,24700,30800,33800,36900]}])
const zeros=Array(10).fill(0)
assert.deepEqual(seasonBudget([5],[0.125],[9],0),[5])
assert.deepEqual(seasonBudget([5],[0.125],[9],D-1),[7])
assert.deepEqual(seasonBudget([5],[0.125],[9],D),[17])
assert.deepEqual(seasonBudget([5],[0.125],[9],D+8*H),[18])
assert.deepEqual(seasonBudget([5],[0.1],[9],10*H),[6])
assert.equal(forecast(base,t,snapshot(base,t),t),null)
assert.equal(forecast(base,t,snapshot(base,t),22*H).free,1)
assert.equal(forecast(base,t,snapshot(base,t),22*H+1).free,2)
const yes=[true,true,true,true]
const stock=[9280,0,47360,6025,0,3200,0,0,0,14]
const enough=reachable(1,1,50,initial,[0,0,0,0],stock,yes,250)
assert.deepEqual(enough.levels,one)
assert.deepEqual(reachable(1,1,50,initial,[0,0,0,0],zeros,yes,250).levels,initial)
const tight=stock.slice();tight[2]--
assert.equal(starScore(1,1,50,reachable(1,1,50,initial,[0,0,0,0],tight,yes,250).levels).score,234)
let seed=74591
function rand(n){seed=seed*16807%2147483647;return seed%n}
for(let s=1;s<=7;s++){
 for(let i=0;i<60;i++){
  const sl=1+rand(40),from=start(s),limits=gate(s,sl)
  const enabled=yes.map(()=>rand(5)>0)
  const bag=zeros.map((_,j)=>rand(j>=7?2000:200000))
  if(!i)bag.fill(1e12)
  const parts=[0,0,0,0]
  if(i%4===0)from[2].fill(starCap(s,2)-1)
  else parts[0]=rand(100)
  const result=reachable(s,sl,60,from,parts,bag,enabled,rand(30000))
  checkSlots(s,sl,result.levels,from)
  checkSlots(s,sl,result.route,from)
  assert(deficits(materials(s,from,result.levels,parts),bag).covered)
  enabled.forEach((allowed,k)=>{if(!allowed)assert.deepEqual(result.levels[k],from[k])})
 }
}
console.log('PASS: 7 published scoring rules, partial days, reset edges, shared Rolla, 420 budget simulations')
`,ctx)
vm.runInContext(`
const rollaCase=stock.slice()
rollaCase[2]=28800
const optimal=reachable(1,1,50,initial,[0,0,0,0],rollaCase,[true,false,false,true],200)
assert.equal(optimal.levels[3][0],11)
assert.equal(optimal.levels[0][0],100)
assert.equal(starScore(1,1,50,optimal.levels).score,207)
for(let coins=0;coins<=140000;coins+=500){
 const resources=[46400,0,coins,0,0,16000,0,0,0,0]
 const result=reachable(1,1,50,initial,[0,0,0,0],resources,yes,250)
 let best=0
 for(let g=0;g<=5;g++)for(let r=0;r<=5;r++){
  if(g*18560+r*28800<=coins)best=Math.max(best,38*g+57*r)
 }
 assert.equal(starScore(1,1,50,result.levels).score,150+best)
}
console.log('PASS: 281 Rolla budgets vs exhaustive first-level gear and relic splits')
`,ctx)
