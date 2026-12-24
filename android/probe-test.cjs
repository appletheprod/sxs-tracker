const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
let code=['data','engine','star-data','stars','ui','star-ui'].map(f=>fs.readFileSync('assets/'+f+'.js','utf8')).join(';\n')
const ids=[...fs.readFileSync('assets/index.html','utf8').matchAll(/id="(.*?)"/g)].map(m=>m[1])
for(const [k,n] of [5,8,4,20].entries()){
 ids.push('allow'+k,'limit'+k,'copy'+k)
 for(let j=0;j<n;j++)ids.push('from'+k+'-'+j,'to'+k+'-'+j)
}
for(let j=0;j<10;j++)ids.push('bag'+j,'hour'+j,'dailyIncome'+j,'balance'+j)
for(let j=0;j<4;j++)ids.push('pet'+j)
let now=Date.parse('2026-12-23T06:00:00Z'),saved='',alarm=0,asked=false
function start(){
 const el=Object.fromEntries(ids.map(id=>[id,{id,style:{},scrollIntoView(){},setAttribute(){},getAttribute(){return id},reportValidity:()=>true,add(){},get value(){return this.val||''},set value(v){this.val=String(v)}}]))
 const ctx=vm.createContext({Date:class extends Date{static now(){return now}},document:{getElementById:k=>el[k],addEventListener(){}},Option:class{},setInterval(){},window:{scrollTo(){},Tracker:{read:()=>saved,write:v=>saved=v,pendingAt:()=>alarm,allowed:()=>false,ask:()=>asked=true,schedule:at=>alarm=at}},assert,console})
 vm.runInContext(code,ctx)
 return {el,run:s=>vm.runInContext(s,ctx)}
}
for(const phase of ['SETUP','CLAIM','REOPEN']){
 const {el,run}=start()
 run("window.Tracker.allowed=()=>true;globalThis.Event=class {constructor(type){this.type=type}};globalThis.getComputedStyle=e=>({display:e.hidden?'none':'block'})")
 for(const e of Object.values(el)){
  e.scrollIntoView=()=>{}
  e.click=()=>e.disabled?null:['daily','used'].includes(e.id)?(e.checked=!e.checked,e.onchange?.()):e.id==='save'?el.setup.onsubmit({preventDefault(){}}):e.onclick()
  e.dispatchEvent=ev=>ev.type==='change'?e.onchange():e.id!=='target'&&(/^(ps|to[0-3])/.test(e.id)?el.stars:el.setup).oninput({target:e})
 }
 const msg=run(fs.readFileSync('probe.js','utf8'))
 console.log(msg)
 assert(msg.includes('PASS_'+phase))
 now+=68765
}

const restored=start().el
restored.starTab.onclick()
assert.equal(restored.psThen.textContent,'13')
assert.equal(restored.freeBoost.disabled,true)
restored.psSeason.value=7
restored.psSeason.onchange()
restored.psEnd.value=80
restored.psMark.value=5
restored.psSuggest.onclick()
assert(restored.psPoints.innerHTML.includes('SSS'),restored.psError.textContent)
assert(Number(restored.psThen.textContent.replaceAll('.',''))>=22005)
assert.equal(restored.psReach.textContent,'300')
restored.psSeason.value=1
restored.psSeason.onchange()
assert.equal(restored.psThen.textContent,'13')
console.log('PASS: persisted bonus, season switch, S7 SSS and plan restore')

const input=(id,v)=>{restored[id].value=v;restored.stars.oninput({target:restored[id]})}
input('psDays',0);input('psHours',0);input('psMinutes',0)
input('bag3',0);input('bag5',0);input('bag9',0)
assert.equal(restored.psReach.textContent,'11')
input('psTarget',12)
input('hour0','386,666667')
input('dailyIncome2',47360);input('bag3',6025);input('bag5',3200);input('bag9',14)
input('psHours',23);input('psMinutes',59)
assert.equal(restored.psReach.textContent,'11')
assert(restored.psGap.textContent.includes('Thiếu 23'))
input('psHours',0);input('psMinutes',0);input('psDays',1)
assert.equal(restored.psReach.textContent,'12')
assert(restored.psGap.textContent.includes('Đủ'))
assert(restored.balance0.textContent.includes('9.280'))
input('dailyIncome2',47359)
assert(restored.psGap.textContent.includes('Đủ')&&restored.psProgress.textContent.includes('234'))
input('psMinutes',60)
assert.equal(restored.psReach.textContent,'—')
input('psMinutes',0)
assert.equal(restored.psReach.textContent,'12')
input('psDays',0)
restored.psSync.onclick()
assert.equal(restored.psEnd.value,'1')
input('psDays',10)
assert(+restored.psEnd.value>1)
const back=start().el
back.starTab.onclick()
assert.equal(back.psDays.value,'10')
assert.equal(back.hour0.value,'386,666667')
console.log('PASS: immediate input, 23h59 → 24h, inventory threshold, invalid input, automatic XP forecast, restore')
const change=(id,v)=>{back[id].value=v;back.stars.oninput({target:back[id]})}
change('psSl',1);change('psPct',0);change('psEnd',10);change('to0-0',121)
change('psEnd',1)
assert(back.psThen.textContent.endsWith('*'))
assert.notEqual(back.psReach.textContent,'—')
assert(back.psRoute.textContent.includes('120'))
change('psEnd',10)
assert(!back.psThen.textContent.endsWith('*'))
console.log('PASS: live forecast retained on a locked target')
