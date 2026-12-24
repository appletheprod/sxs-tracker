const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
let code=['data','engine','ui'].map(f=>fs.readFileSync('assets/'+f+'.js','utf8')).join(';\n')
const ids=[...fs.readFileSync('assets/index.html','utf8').matchAll(/id="(.*?)"/g)].map(m=>m[1])
let now=Date.parse('2026-12-23T06:00:00Z'),saved='',alarm=0,asked=false
function start(){
 const el=Object.fromEntries(ids.map(id=>[id,{id,style:{},reportValidity:()=>true,add(){},get value(){return this.val||''},set value(v){this.val=String(v)}}]))
 const ctx=vm.createContext({Date:class extends Date{static now(){return now}},document:{getElementById:k=>el[k],addEventListener(){}},Option:class{},setInterval(){},window:{scrollTo(){},Tracker:{read:()=>saved,write:v=>saved=v,pendingAt:()=>alarm,allowed:()=>false,ask:()=>asked=true,schedule:at=>alarm=at}},assert,console})
 vm.runInContext(code,ctx)
 return {el,run:s=>vm.runInContext(s,ctx)}
}
let {run,el}=start()
run(`
const totals=[482869756789,116507521,1925200752,15891806242,229321808778,1867112736708,5356814158087]
xp.forEach((row,i)=>assert.equal(row.reduce((a,b)=>a+b,0),totals[i]))
for(let s=0;s<=6;s++)for(let l=1;l<max(s);l++){
 const c=cost(s,l);assert(c>0)
 const q={s,l,x:c-1,bank:0,rate:3600,hours:36,start:0,first:0,days:10,reset:300}
 assert(!snapshot(q,999).ready);assert(snapshot(q,1000).ready)
 const out=claim(q,1000);assert.equal(out.l,l+1);assert.equal(out.x,0)
 assert.equal(snapshot(out,1000).bank,0)
}
assert.equal(cost(1,100),886086);assert.equal(cost(2,100),2904398)
assert.equal(cost(2,130),6342809)
const q={s:1,l:1,x:5,bank:0,rate:3600,hours:36,start:0,first:0,days:35,reset:300}
assert.equal(claim(q,190000).l,3);assert.equal(claim(q,190000).x,25)
assert.equal(snapshot(q,40*H).bank,36*3600)
assert.equal(snapshot(q,1).due,75000)
assert.equal(snapshot({...q,l:100},0).due,0)
assert.equal(snapshot(q,22*H-1).day,1);assert.equal(snapshot(q,22*H).day,2)
assert.equal(claim(q,36*D),q)
const edge=claim({...q,l:99,x:751450},9000);assert(edge.pause);assert.equal(edge.held,7)
`)
assert(el.home.hidden);el.reset.value='05:00';el.forward.onclick()
Object.assign(el.lv,{value:100});el.cur.value='886.000';el.bank.value=26;el.rate.value='3.600';el.notify.checked=true
el.setup.onsubmit({preventDefault(){}})
assert(asked);assert.equal(alarm,now+60000)
now+=60000
let reboot=start();el=reboot.el
assert(!el.home.hidden);assert.equal(el.stored.textContent,'86 EXP')
assert.equal(el.amount.textContent,'886.000 / 886.086 EXP')
el.claim.onclick()
assert.equal(JSON.parse(saved).l,101);assert.equal(el.stored.textContent,'0 EXP')
assert.equal(JSON.parse(saved).x,0);assert.equal(alarm,0)
now+=5000;reboot.run('render()');assert.equal(el.stored.textContent,'5 EXP')
el.claim.onclick();el.claim.onclick();assert.equal(JSON.parse(saved).x,5)
console.log('PASS: thresholds, bank, claim, rollover, storage, onboarding, scheduling and reset')
run(`
let seq={s:1,l:80,x:0,bank:0,rate:3600,hours:36,start:0,first:0,days:35,reset:300}
for(let t=1500;t<=150000;t+=1500)seq=claim(seq,t)
assert.equal(seq.x,150)
let seed=111
function rand(n){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed%n}
for(let i=0;i<500;i++){
 let micro=1000000+rand(750000000),t=0
 let x={...q,l:88,rate:micro/1000000,x:0,bank:0}
 for(let j=0;j<50;j++){
  t+=rand(300000)
  x=JSON.parse(JSON.stringify(claim(x,t)))
  assert.equal(x.x+snapshot(x,t).bank,Number(BigInt(t)*BigInt(micro)/BigInt(3600000000000)))
 }
}
for(let r of [123.456789,3600,12000000,27777777777.125]){
 let x={...q,l:80,rate:r,x:cost(1,80)-90}
 let due=snapshot(x,0).due
 assert.equal(snapshot(x,due-1).ready,false)
 assert.equal(snapshot(x,due).ready,true)
}
let full={...q,rate:1.5,hours:36,l:80,x:0}
assert.equal(snapshot(full,50*H).bank,54)
let post=claim(full,50*H);assert.equal(snapshot(post,50*H+1000).bank,0)
assert.equal(snapshot(post,51*H).bank,1)
`)
saved=JSON.stringify({...JSON.parse(saved),target:undefined,s:1,l:100,x:886000,bank:26,rate:3600,hours:36,start:now,notify:true})
alarm=0
let restored=start()
assert.equal(alarm,now+60000)
let deadline=alarm
now+=30000;restored=start()
assert.equal(restored.el.stored.textContent,'56 EXP');assert.equal(alarm,deadline)
restored.el.bell.onclick();assert.equal(alarm,0)
restored.el.bell.onclick();assert.equal(alarm,deadline)
now+=31000;alarm=0
restored=start();assert.equal(alarm,0)
assert.equal(restored.el.stored.textContent,'87 EXP')
restored.el.claim.onclick();assert.equal(JSON.parse(saved).x,1)
console.log('PASS: 25,000 claim/reload comparisons, fractional earnings, storage cap, reopening and notifications')
const submit={preventDefault(){}}
saved=''
let test=start(),ui=test.el
ui.reset.value='05:00';ui.forward.onclick()
ui.lv.value=107;ui.cur.value='1.000';ui.rate.value='3.600.000';ui.bank.value=10;ui.notify.checked=true
ui.setup.oninput({target:ui.lv})
const first=test.run('cost(1,107)'),second=test.run('cost(1,108)')
const format=n=>n.toLocaleString('vi-VN')
assert(ui.required.textContent.includes(format(first-1000)))
ui.goal.value=109;ui.goal.onchange()
assert(ui.required.textContent.includes(format(first+second-1000)))
ui.cur.value=321;ui.setup.oninput({target:ui.cur})
assert(ui.required.textContent.includes(format(first+second-321)))
ui.setup.onsubmit(submit)
assert.equal(alarm,now+first+second-331)
ui.target.value=108;ui.target.onchange()
assert.equal(alarm,now+first-331)
ui.target.value=109;ui.target.onchange()
now+=1500;ui.edit.onclick();ui.onlyRate.onclick();ui.newRate.value='7.200.000';ui.quick.onsubmit(submit)
let state=JSON.parse(saved)
assert.deepEqual([state.target,state.bank,state.x,state.rate],[109,1510,321,7200000])
assert.equal(alarm,now+Math.ceil((first+second-1831)/2))
now+=1000;ui=start().el;assert.equal(ui.stored.textContent,'3.510 EXP')
ui.edit.onclick();ui.onlyRate.onclick();ui.newRate.value=1;ui.quick.onsubmit(submit)
assert(ui.quickError.textContent);ui.quit.onclick()
ui.edit.onclick();ui.all.onclick();ui.forward.onclick()
ui.cur.value=44;ui.bank.value=3;now+=5000;ui.setup.onsubmit(submit)
state=JSON.parse(saved)
assert.deepEqual([state.x,state.bank,state.start,state.carry,state.last],[44,3,now,0,undefined])
test.run(`
const base={s:1,l:107,target:109,rate:3600,bank:0,hours:36,start:0,first:0,days:35,reset:300,x:cost(1,107)-1}
const partial=claim(base,1000)
assert.equal(partial.l,108);assert.equal(partial.target,109)
assert.equal(snapshot(partial,1000).missing,cost(1,108))
assert.equal(snapshot(changeRate(base,7200,500),750).bank,1)
assert.equal(targetFor(1,99,109),109)
for(let s=1;s<=6;s++){
 const c=cap(s),z={...base,s,l:c-1,target:c+2,x:cost(s,c-1)-1}
 const a=snapshot(z,0)
 assert.equal(a.missing,1);assert.equal(a.due,1000);assert.equal(a.stage,c)
 assert.equal(a.seasonNeed,xp[s][0]+xp[s][1])
 const atCap=claim(z,2000)
 assert(atCap.pause);assert.equal(atCap.held,1);assert.equal(atCap.target,c+2)
 assert.equal(snapshot(atCap,2000).missing,a.seasonNeed)
 assert.equal(cost(s,max(s)),0)
}
`)
console.log('PASS: 107 → 108/109, live deduction, reminder, rate change, fractions, reset')
for(let season=1;season<=6;season++){
 saved=''
 const {el:u,run:r}=start()
 u.season.value=season;u.season.onchange();u.reset.value='05:00';u.forward.onclick()
 u.sl.value=7;u.sl.onchange()
 const cap=70+30*season
 assert.equal(+u.lv.value,cap+7)
 u.goal.value=cap+9;u.cur.value=42;u.bank.value=3;u.rate.value=3600;u.goal.onchange()
 const need=r('xp['+season+'][7]+xp['+season+'][8]-42')
 assert(u.required.textContent.includes(format(need)))
 u.setup.onsubmit(submit)
 const resumed=start().el
 assert.equal(+resumed.target.value,cap+9)
 assert(resumed.need.textContent.includes(format(need)))
 resumed.edit.onclick();resumed.all.onclick()
 assert.equal(+resumed.sl.value,7)
 resumed.sl.value=0;resumed.sl.onchange();assert.equal(+resumed.lv.value,cap)
}
console.log('PASS: season selection and restore +7 to +9 S1-S6, cross-cap accounting')
saved=''
let planner=start()
assert.equal(planner.el.days.value,'45')
planner.run(`
assert.equal(days.join(','),'11,45,67,112,109,109,115')
const t0=0, planBase={s:1,l:100,x:886000,target:101,rate:10,bank:5,hours:36,start:0,first:0,days:1,reset:300}
const tEnd=snapshot(planBase,t0).end
assert.equal(tEnd,22*H)
const hour={...planBase,start:tEnd-H}
const fc=forecast(hour,hour.start)
assert.equal(fc.short,72);assert.equal(fc.rate,82);assert.equal(fc.level,100)
const boosted={...hour,daily:true,crystals:3}
const f2=forecast(boosted,hour.start)
assert.equal(f2.free,1);assert.equal(f2.short,0);assert.equal(f2.level,101)
assert.equal(forecast({...boosted,usedDay:0},hour.start).short,12)
assert.equal(forecast({...boosted,days:2,usedDay:0},tEnd).free,1)
assert.equal(forecast(boosted,tEnd),null)
assert.equal(snapshot(boosted,hour.start).bank,5)
assert.equal(snapshot(boosted,hour.start).due,snapshot(hour,hour.start).due)
const crossing={...hour,l:99,x:cost(1,99)-2,bank:500,rate:100}
assert.equal(forecast(crossing,hour.start).short,886086-99)
assert.equal(forecast({...crossing,pause:true},hour.start),null)
for(let i=1;i<=6;i++){
 const z={...planBase,s:i,l:cap(i),x:0,target:cap(i)+7,rate:12345.6789,days:days[i],crystals:5,daily:true}
 const f=forecast(z,0)
 assert.equal(f.free,days[i])
 assert.equal(forecast({...z,rate:f.rate},0).short,0)
 assert(forecast({...z,rate:f.rate-1},0).short>0)
}
`)
saved=JSON.stringify({s:1,l:107,target:109,x:23,rate:50000,bank:77,hours:36,start:now,first:Math.floor((now+7200000)/86400000)-8,days:35,reset:300,notify:true})
planner=start()
let panel=planner.el,until=planner.run('snapshot(p,Date.now()).end'),oldAlarm=alarm
panel.preferences.open=true;panel.preferences.ontoggle();panel.maple.onclick()
assert.equal(panel.today.value,'20');assert.equal(panel.duration.value,'46')
panel.daily.checked=true;panel.used.checked=true;panel.crystals.value=4;panel.apply.onclick()
assert.equal(planner.run('snapshot(p,Date.now()).end'),until)
assert.equal(JSON.parse(saved).start,now);assert.equal(JSON.parse(saved).bank,77)
assert.equal(alarm,oldAlarm)
panel=start().el
assert(panel.assume.textContent.includes('26 lượt miễn phí · 4 viên'))
console.log('PASS: forecast, both pools, daily reset, bonus isolation, required rates, Maple conversion and persistence')
