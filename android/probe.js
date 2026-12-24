(()=>{
 try {
  const el=id=>document.getElementById(id), click=id=>el(id).click()
  const check=(ok,msg)=>{if(!ok)throw Error(msg)}
  const set=(id,value)=>{el(id).value=value;el(id).dispatchEvent(new Event('input',{bubbles:true}))}
  const read=()=>JSON.parse(window.Tracker.read()||'null')
  const data=read()
  if(!data){
   check(getComputedStyle(el('cancel')).display==='none','cancel visible')
   set('reset','05:00');set('day','46');click('forward')
   check(el('two').hidden && el('error').textContent,'invalid day accepted')
   set('day','36');click('forward')
   check(!el('two').hidden,'step two')
   set('lv','100');set('cur','886.086');set('rate','3.600');set('bank','26')
   click('save');check(!read() && el('error').textContent,'invalid XP accepted')
   set('cur','886.000');el('notify').checked=true;click('save')
   const a=read()
   check(a.s===1&&a.l===100&&a.x===886000&&a.rate===3600&&a.bank===26&&a.reset===300,'saved numbers')
   check(window.Tracker.allowed() && window.Tracker.pendingAt()===a.start+60000,'alarm time')
   check(a.days===45 && el('expected').textContent.includes('Lv. 101'),'base forecast')
   const goal=n=>{set('target',n);el('target').dispatchEvent(new Event('change'))}
   goal(102)
   const end=(a.first+a.days)*86400000-7200000
   const gap=888547+60-Math.floor((end-1-a.start)/1000)
   const displayed=Number(el('gap').textContent.match(/[0-9.]+/)[0].replaceAll('.',''))
   check(displayed===gap && el('outcome').className==='warn','shortfall '+gap+' saw '+displayed)
   el('preferences').open=true;el('preferences').ontoggle()
   click('daily');click('used');set('crystals','20');click('apply')
   check(read().daily&&read().crystals===20&&el('assume').textContent.startsWith('9 '),'bonus controls')
   check(el('expected').textContent.includes('Lv. 102')&&el('outcome').className!=='warn','bonus forecast')
   goal(101)
   check(read().bank===26&&read().x===886000&&read().start===a.start&&window.Tracker.pendingAt()===a.start+60000,'forecast isolation')
   el('projection').scrollIntoView()
   return 'PASS_SETUP '+a.start+' forecast 101 to 102 gap '+gap+' alarm '+window.Tracker.pendingAt()
  }
  if(data.l===100){
   check(data.x===886000&&data.bank===26&&data.rate===3600,'restore before claim')
   check(data.daily&&data.crystals===20&&el('expected').textContent.includes('Lv. 102'),'restore forecast')
   const before=Date.now()
   const shown=Number(el('stored').textContent.replace(/[^0-9]/g,''))
   check(Math.abs(shown-26-Math.floor((before-data.start)/1000))<=1,'offline bank '+shown)
   check(before>=data.start+60000,'too early')
   click('claim')
   const a=read(),earned=26+Math.floor((a.start-data.start)/1000)
   check(a.l===101&&a.x===earned-86&&a.last.n===earned&&a.bank===0,'claim calculation')
   check(el('level').textContent.includes('100+1'),'level display')
   click('bell');check(!read().notify&&window.Tracker.pendingAt()===0,'disable alarm')
   click('edit');click('all');click('forward');set('rate','7.200');click('save')
   check(read().rate===7200&&!el('home').hidden,'edit rate')
   return 'PASS_CLAIM '+earned+' remaining '+a.x
  }
  check(data.l===101&&Number.isSafeInteger(data.x)&&data.x>=0&&!data.notify&&data.rate===7200,'restore after restart')
  check(!el('home').hidden&&el('level').textContent.includes('100+1'),'dashboard')
  return 'PASS_REOPEN '+data.x
 }catch(e){return 'FAIL '+String(e)}
})()
