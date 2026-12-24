assert.equal(need(1,100),886086)
assert.equal(need(2,130),6342809)
assert.equal(need(1,99),751452)
for(let s=0;s<=6;s++){
 load(s)
 for(let l=1;l<max(s);l++){
 let a=forecast({s,l,x:0,r:3600,b:0,start:0},1000)[0]
 assert(a.cost>0)
 assert.equal(a.remaining,a.cost-1)
 }
}
load(1)
$('lv').value='100';$('cur').value='886.000';$('bank').value='26';$('rate').value='3.600'
$('form').onsubmit({preventDefault(){}})
assert.equal(state.demo,undefined)
assert.equal(forecast(state,state.start)[0].ms,60000)
assert.equal(forecast(state,state.start+60000)[0].remaining,0)
assert.equal(forecast(state,state.start+61000)[1].remaining,888546)
load(2);assert(state.demo);load(1);assert.equal(state.l,100)
console.log('OK',duration(60000),$('amount').textContent)
