const $=id=>document.getElementById(id), fmt=n=>Math.floor(n).toLocaleString('vi-VN')
const names=['Trước mùa','Witching Hours','Crossed Paths','Finale of Chaos','Bizarre Spectacle','Frostfire Anthem','Everglow Promise']
names.forEach((n,i)=>$('season').add(new Option(i?'S'+i+' · '+n:n,i)))
const cap=s=>70+s*30, max=s=>cap(s)+(s?xp[s].length:0)
const need=(s,l)=>l<cap(s)?xp[0][l+1]:xp[s][l-cap(s)]
const duration=ms=>{let t=Math.ceil(ms/1000);return [Math.floor(t/3600),Math.floor(t/60)%60,t%60].map(n=>String(n).padStart(2,'0')).join(':')}
const date=t=>new Date(t).toLocaleString('vi-VN',{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit'})
const read=id=>Number($(id).value.replace(/[.\s]/g,'').replace(',','.'))
function save(k,v){try{localStorage.setItem('sx-'+k,JSON.stringify(v))}catch{$('notice').textContent='Trình duyệt không cho lưu dữ liệu.'}}
function get(k){try{return JSON.parse(localStorage.getItem('sx-'+k))}catch{return null}}
let state,mode=get('mode')||'',token=get('token')||crypto.randomUUID(),config=null
save('token',token)
function load(s){
 state=get('profile'+s)||{s,l:s?cap(s)-22:45,x:Math.floor(need(s,s?cap(s)-22:45)*.65),r:Math.ceil(need(s,s?cap(s)-22:45)/10),b:0,start:Date.now(),demo:true}
 $('season').value=s;$('lv').max=max(s)-1;$('lv').value=state.l
 for(let [k,id] of [['x','cur'],['b','bank'],['r','rate']])$(id).value=state[k].toLocaleString('vi-VN',{maximumFractionDigits:6})
 $('notice').textContent='';render()
}
function forecast(p,now){
 let {s,l,x,r,b,start}=p,limit=l<cap(s)?cap(s):max(s),total=x+b+Math.max(0,now-start)*r/3600000,spent=0
 let list=[]
 for(let i=l;i<limit;i++){
  let cost=need(s,i),remaining=Math.max(0,spent+cost-total)
  list.push({l:i,cost,progress:Math.min(1,Math.max(0,(total-spent)/cost)),remaining,ms:remaining/r*3600000})
  spent+=cost
 }
 return list
}
function render(){
 let {s,l,r,demo,start}=state,now=Date.now(),list=forecast(state,now),a=list[0],done=!a.remaining
 let label=n=>n>cap(s)?cap(s)+'+'+(n-cap(s)):n
 $('tag').textContent=(s?'Season '+s:'Trước mùa')+'  ·  '+(l>=cap(s)?'Cấp mùa':'Cấp thường')+(demo?'  ·  Dữ liệu mẫu':'')
 $('level').textContent='Lv. '+label(l)+' → '+(l>=cap(s)?'+'+(l-cap(s)+1):l+1)
 $('amount').textContent=fmt(a.cost-Math.ceil(a.remaining))+' / '+fmt(a.cost)+' EXP'
 let pct=Math.floor(a.progress*1000)/10
 $('percent').textContent=pct.toLocaleString('vi-VN')+'%';$('bar').style.width=pct+'%';$('track').setAttribute('aria-valuenow',pct)
 $('time').textContent=done?'Đủ EXP':duration(a.ms)
 $('eta').textContent=done?'Nhận EXP trong game rồi cập nhật lại.':'Dự kiến đủ EXP lúc '+date(now+a.ms)
 $('rows').innerHTML=list.slice(0,5).map(o=>'<tr><td>'+label(o.l+1)+'<div class="mini"><i style="width:'+o.progress*100+'%"></i></div></td><td>'+fmt(Math.ceil(o.remaining))+'</td><td>'+(o.remaining?duration(o.ms):'Đã đủ')+'</td></tr>').join('')
 $('hint').textContent='Tính từ bây giờ với '+r.toLocaleString('vi-VN')+' EXP/giờ, giả sử bạn nhận EXP trước khi giường đầy.'+(list.length<=5?' Đến giới hạn, hãy cập nhật cấp và EXP trong game.':'')
 $('status').textContent=demo?'Nhập thông số của bạn để bắt đầu theo dõi.':'Thông số đã lưu lúc '+date(start)+' · S'+s
 $('bellText').textContent=mode?'Tắt thông báo':'Bật thông báo'
 if(done&&!demo&&!state.sent&&mode==='tab'){
  state.sent=true;save('profile'+s,state)
  try{new Notification('Sword × Staff',{body:'Đã đủ EXP lên cấp '+(l+1)+'. Hãy vào game nhận EXP!',tag:'sxs'})}catch{$('notice').textContent='Đã đủ EXP. Trình duyệt không hiển thị được thông báo.'}
 }
}
async function api(body){
 let response=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
 if(!response.ok)throw Error('Không kết nối được máy chủ thông báo.')
 return response.json()
}
async function schedule(){
 if(!mode||mode==='tab')return
 let p=state,a=forecast(p,Date.now())[0]
 await api({token,mode,at:p.demo||!a.remaining?0:Math.ceil(p.start+(a.cost-p.x-p.b)*3600000/p.r),level:p.l+1})
}
const warn=e=>$('notice').textContent=e.message
$('season').onchange=()=>{let s=+$('season').value;save('season',s);load(s);schedule().catch(warn)}
$('form').onsubmit=e=>{
 e.preventDefault()
 let s=+$('season').value,l=+$('lv').value,x=read('cur'),b=read('bank'),r=read('rate')
 if(![x,b].every(n=>Number.isSafeInteger(n)&&n>=0)||!(r>0&&r<=1e15)||!['cur','bank','rate'].every(id=>/^\d+(\.\d{3})*(,\d+)?$/.test($(id).value.trim())))return warn(Error('Nhập số dương cho tốc độ. Dùng dấu chấm tách hàng nghìn và dấu phẩy cho phần thập phân.'))
 if(x>=need(s,l))return warn(Error('EXP hiện tại phải dưới '+fmt(need(s,l))+'. Nhập phần chưa nhận ở ô cuối.'))
 state={s,l,x,b,r,start:Date.now()};save('profile'+s,state);load(s)
 $('notice').textContent='Đã cập nhật. Khi nhận EXP trong game, hãy nhập lại số liệu mới.'
 schedule().catch(warn)
}
$('lv').oninput=()=>{let l=+$('lv').value,s=+$('season').value;$('notice').textContent=l>=cap(s)&&l<max(s)?'Cấp '+cap(s)+' + '+(l-cap(s))+' · Nhập EXP mùa.':''}
$('bell').onclick=async()=>{
 $('bell').disabled=true
 try{
 if(mode){
  if(mode!=='tab')await api({token,at:0})
  mode='';$('notice').textContent='Đã tắt nhắc lên cấp.'
 }else{
 if(state.demo||!forecast(state,Date.now())[0].remaining)throw Error('Hãy cập nhật thông số thật với một mốc chưa đủ EXP trước khi bật nhắc.')
 try{config=await api({info:true})}catch{config={}}
 if(config.mac){mode='mac'}
 else{
 if(!('Notification' in window)||await Notification.requestPermission()!=='granted')throw Error('Cần quyền thông báo. Hãy dùng bản máy chủ và cho phép thông báo trên thiết bị.')
 if(config.key&&'PushManager' in window){
 await navigator.serviceWorker.register('/sw.js')
 let reg=await navigator.serviceWorker.ready
 let sub=await reg.pushManager.getSubscription()||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:config.key})
 await api({token,sub:sub.toJSON()});mode='push'
 }else{new Notification('Sword × Staff',{body:'Đã bật nhắc khi tab đang mở.'});mode='tab'}
 }
 try{await schedule()}catch(e){mode='';throw e}
 $('notice').textContent=mode==='mac'?'Đã bật nhắc trên Mac. Giữ máy chủ chạy và cho phép thông báo của Trình sửa tập lệnh.':mode==='push'?'Đã đặt lịch Web Push cho cấp tiếp theo.':'Giữ tab mở để nhận thông báo. Tab ngủ có thể báo muộn.'
 }
 save('mode',mode);render()
 }catch(e){warn(e)}finally{$('bell').disabled=false}
}
load(get('season')??1);setInterval(render,1000)
