const http=require('node:http'),fs=require('node:fs'),{execFile}=require('node:child_process'),path=require('node:path')
process.chdir(__dirname)
const port=Number(process.env.PORT||4786),db='.reminders.json'
const store=fs.existsSync(db)?JSON.parse(fs.readFileSync(db)):{jobs:{}}
function save(){fs.writeFileSync(db+'.tmp',JSON.stringify(store),{mode:0o600});fs.renameSync(db+'.tmp',db)}
const push=process.env.VAPID_CONTACT?require('web-push'):null, mac=!push&&process.platform==='darwin'
if(push){
 store.keys??=push.generateVAPIDKeys();save()
 push.setVapidDetails(process.env.VAPID_CONTACT,store.keys.publicKey,store.keys.privateKey)
}
const pages={'/':'index.html','/index.html':'index.html','/cat.png':'cat.png','/data.js':'data.js','/app.js':'app.js','/sw.js':'sw.js'}
http.createServer(async(req,res)=>{
 function finish(code,data){res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data))}
 try{
 let f=Object.hasOwn(pages,req.url)&&pages[req.url]
 if(f){res.setHeader('Content-Type',f.endsWith('.png')?'image/png':f.endsWith('.js')?'text/javascript':'text/html; charset=utf-8');return res.end(fs.readFileSync(f))}
 if(req.url!='/api'||req.method!=='POST'||req.headers['content-type']!=='application/json'||(req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host))return finish(403,{})
 let raw='';for await(let c of req){raw+=c;if(raw.length>8192)return finish(413,{})}
 let {info,token,sub,at,level,mode}=JSON.parse(raw)
 if(info)return finish(200,{mac,key:push?store.keys.publicKey:null})
 if(!/^[a-f0-9-]{36}$/.test(token))throw Error()
 let job=store.jobs[token]||{}
 if(sub&&push){
 let u=new URL(sub.endpoint)
 if(u.protocol!=='https:'||u.port||u.username||u.password||!/^((fcm\.googleapis\.com|web\.push\.apple\.com)|([a-z0-9-]+\.)*(push\.services\.mozilla\.com|notify\.windows\.com))$/.test(u.hostname))throw Error()
 job.sub={endpoint:u.href,keys:sub.keys}
 }else if(at===0){delete job.at}
 else{
 if(!Number.isSafeInteger(at)||at<0||!Number.isInteger(level)||level<2||level>410||!(mode==='mac'&&mac||mode==='push'&&push&&job.sub))throw Error()
 Object.assign(job,{level,at,mode})
 }
 store.jobs[token]=job;save();finish(200,{ok:true})
 }catch{finish(400,{})}
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port))
const sending=new Set()
setInterval(()=>{for(let [id,j] of Object.entries(store.jobs)){
 if(!j.at||j.at>Date.now()||sending.has(id))continue
 let at=j.at,body='Đã đủ EXP lên cấp '+j.level+' theo dự tính. Vào game nhận EXP!'
 sending.add(id)
 function done(err){
 sending.delete(id)
 if(j.at!==at)return
 if(!err||[404,410].includes(err.statusCode))delete j.at
 else{console.error('Lỗi thông báo',err.statusCode||err.code);j.at=Date.now()+60000}
 save()
 }
 if(j.mode==='mac'&&mac)execFile('/usr/bin/osascript',['-e','display notification "'+body+'" with title "Sword × Staff" sound name "Glass"'],done)
 else if(push&&j.sub)push.sendNotification(j.sub,body,{TTL:3600,urgency:'high'}).then(()=>done(),done)
 else sending.delete(id)
}},1000)
