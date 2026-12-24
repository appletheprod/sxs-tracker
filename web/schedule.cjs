const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('fs')
let handle,tick,sent=[]
const ctx={process:{chdir(){},env:{VAPID_CONTACT:'mailto:test@example.com'},platform:'darwin'},__dirname:'.',setInterval:f=>tick=f,URL,require:n=>({'node:http':{createServer:f=>{handle=f;return{listen(){}}}},'node:fs':{existsSync:()=>false,writeFileSync(){},renameSync(){}},'web-push':{generateVAPIDKeys:()=>({}),setVapidDetails(){},sendNotification:async(s,b)=>sent.push(b)}}[n]||require(n))}
vm.runInNewContext(fs.readFileSync('server.cjs','utf8'),ctx)
async function post(o,expected=200){
 await handle({url:'/api',method:'POST',headers:{'content-type':'application/json'},async *[Symbol.asyncIterator](){yield JSON.stringify({token:'a'.repeat(36),...o})}},{writeHead:s=>assert.equal(s,expected),end(){}})
}
;(async()=>{
 await post({sub:{endpoint:'https://example.com/'}},400)
 await post({sub:{endpoint:'https://fcm.googleapis.com/test'}})
 await post({at:1,level:79,mode:'push'});await post({at:0});tick();assert.equal(sent.length,0)
 await post({at:1,level:80,mode:'push'});tick();await Promise.resolve();tick();assert.equal(sent.length,1);assert(sent[0].includes('80'));console.log('OK schedule')
})()
