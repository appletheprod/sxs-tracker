'use strict'
const $=id=>document.getElementById(id),txt=(id,t)=>$(id).textContent=t,show=(id,b)=>$(id).hidden=!b,val=id=>$(id).value
const N=window.Tracker,fmt=n=>n.toLocaleString('vi-VN',{maximumFractionDigits:6})
const date=t=>new Date(t+7*H).toISOString().slice(0,16).replace(/(....)-(..)-(..)T(..:..)/,'$4 · $3/$2/$1')
const clock=t=>{let s=Math.ceil(Math.max(0,t)/1000);return [Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(v=>String(v).padStart(2,'0')).join(':')}
const seasons=['Trước mùa','Witching Hours','Crossed Paths','Finale of Chaos','Bizarre Spectacle','Frostfire Anthem','Everglow Promise']
seasons.forEach((n,i)=>$('season').add(new Option((i?'S'+i+' · ':'')+n,i)))
let p=JSON.parse((N?N.read():localStorage.getItem('sxs2'))||'null'),editing=false,second=false
const label=(n,s=p.s)=>n>cap(s)?cap(s)+'+'+(n-cap(s)):String(n)
function levelName(s,l){
 return l>cap(s)?'SL +'+(l-cap(s))+' · Lv. '+l:'Lv. '+l
}
function seasonPicker(s,l){
 show('seasonPicker',s>0)
 const node=$('sl')
 if(node.season!==s){
  node.season=s;node.innerHTML=''
  node.add(new Option('Cấp thường (1–'+cap(s)+')',0))
  if(s)for(let i=1;i<=xp[s].length;i++)node.add(new Option('+'+i+' · Lv. '+(cap(s)+i),i))
 }
 node.value=l>cap(s)&&l<=max(s)?l-cap(s):0
}
function options(id,s,l,selected){
 const node=$(id),key=s+'/'+l
 if(node.levelKey!==key){
  node.levelKey=key;node.innerHTML=''
  for(let i=l+1;i<=limitFor(s,l);i++)
   node.add(new Option(levelName(s,i),i))
 }
 node.value=targetFor(s,l,selected)
}
function persist(q){
 const encoded=JSON.stringify(q)
 if(N)N.write(encoded);else localStorage.setItem('sxs2',encoded)
 p=q
}
function save(q){persist(q);plan()}
function plan(restore=false){
 if(!N||!p)return
 const a=snapshot(p,Date.now())
 const now=Date.now()
 const at=p.notify&&!p.pause&&a.due&&a.due<a.end&&now<a.end?a.due:0
 if(restore&&(!at||at<=now&&N.pendingAt()!==at))return
 N.schedule(at,at?'Đủ EXP lên cấp '+a.stage+' theo dự tính. Hãy nhận EXP giường trong game.':'',a.end)
}
function pct(id,r){$(id).style.width=Math.min(100,Math.max(0,100*r))+'%'}
function render(){
 if(editing||!p)return
 const now=Date.now(),a=snapshot(p,now),over=now>=a.end,stop=over||p.pause||!a.next
 renderProjection(now,a)
 const state=boostState(p,now)
 $('freeBoost').disabled=!!stop||state.free
 $('crystalBoost').disabled=!!stop||state.count>=100
 txt('freeBoost',state.free?'Đã dùng hôm nay':'Speedup 2h miễn phí')
 txt('crystalBoost','Temporal Crystal · +2h')
 txt('boostHint','Mỗi lượt +'+fmt(Number((p.rate*2).toFixed(6)))+' EXP giường · '+state.count+'/100 viên hôm nay')

 txt('seasonTitle',(p.s?'S'+p.s:'Trước mùa')+' · Ngày '+Math.min(p.days,Math.max(1,a.day))+'/'+p.days)
 txt('remaining',over?'Đã kết thúc':a.end-now<D?'Còn '+clock(a.end-now):'Còn '+Math.floor((a.end-now)/D)+' ngày '+Math.floor((a.end-now)%D/H)+' giờ')
 pct('seasonBar',(now-a.end+D*p.days)/(D*p.days));txt('dates',seasons[p.s]+' · Kết thúc '+date(a.end)+' (VN)')

 txt('level','Lv. '+p.l+(p.l>cap(p.s)?' ('+label(p.l)+')':'')+(a.next?'':' · Hết bảng EXP'))
 const f=a.next?p.x/a.next:1

 txt('amount',a.next?fmt(p.x)+' / '+fmt(a.next)+' EXP':'Đã hết bảng EXP')
 txt('pct',fmt(Math.floor(f*1000)/10)+'%');pct('bar',f)
 show('targetRow',!over&&!!a.next);if(!over&&a.next)options('target',p.s,p.l,a.target)
 show('unlock',!!p.pause&&!!a.next&&!over)
 txt('future',a.seasonNeed?'Sau Lv. '+a.stage+', cần riêng '+fmt(a.seasonNeed)+' EXP mùa để đạt '+levelName(p.s,a.target)+'. Đồng hồ và nhắc dừng ở trần cấp thường.':'')
 txt('need',p.pause&&a.next?'Đã chạm trần cấp thường. Đối chiếu trong game và chỉnh lại số liệu.'+(p.held?' EXP dư chưa phân bổ: '+fmt(p.held):''):a.next?'Còn thiếu '+fmt(a.missing)+' EXP đến Lv. '+a.stage:'')
 txt('more',!stop&&!a.ready?'Tích thêm '+fmt(a.missing-a.bank)+' EXP':'')
 txt('speed',fmt(p.rate)+' EXP/giờ')
 txt('stored',fmt(a.bank)+' EXP');pct('bedBar',a.bank/a.ceiling)
 txt('full',a.bank>=a.ceiling?'Giường đã đầy':'Tối đa '+fmt(a.ceiling)+' · '+p.hours+'h')
 txt('timer',over?'Mùa đã kết thúc':stop?'Chờ cập nhật':a.ready?'Đủ EXP đến Lv. '+a.stage:!a.due?clock((a.missing-a.bank)*H/p.rate):a.due>=a.end?'Vượt thời gian mùa':clock(a.due-now))
 txt('eta',stop?'Nhấn Chỉnh sửa để tiếp tục.':a.ready?'Nhận để cộng EXP vào nhân vật.':!a.due?'Ước tính nếu nhận trước khi giường đầy.':'Đủ lúc '+date(a.due))
 $('claim').disabled=!!stop||!a.bank
 txt('receipt',p.last?'Đã nhận '+fmt(p.last.n)+' EXP · '+date(p.last.t)+(p.last.l<p.l?' · Lên cấp '+label(p.l):''):'')
 const allowed=N&&N.allowed()
 txt('bell',p.notify?'Tắt nhắc':'Bật nhắc')
 show('settings',!!(N&&p.notify&&!allowed))
 txt('message',!N?'Thông báo nền chỉ có trong APK.':!p.notify?'Nhận thông báo trên điện thoại khi giường đủ EXP lên cấp.':!allowed?'Hãy cấp quyền thông báo trong Android.':stop||!a.due||a.due>=a.end?'Chưa có mốc khả dụng để đặt lịch.':a.ready?'Đã đủ EXP. Nhận để đặt lịch tiếp theo.':'Đã đặt lịch cho Lv. '+a.stage+'. Android có thể báo muộn khi tiết kiệm pin.')
 let html='',sum=-p.x,limit=p.l<cap(p.s)?cap(p.s):max(p.s)
 if(!stop)for(let i=p.l;i<Math.min(p.l+5,limit);i++){
 const c=cost(p.s,i);sum+=c
 const due=p.start+a.delay(sum)
 html+='<div class="milestone"><b>Lv. '+label(i+1)+'</b><div>'+fmt(c)+' EXP / cấp<small>'+(sum<=a.bank?'Đủ EXP':due>=a.end?'Sau mùa':sum>a.ceiling?'Cần nhận nhiều lần · '+clock((sum-a.bank)*H/p.rate):clock(due-now))+'</small></div></div>'
 }
 $('list').innerHTML=html
}
function resetMinutes(){const [h,m]=val('reset').split(':').map(Number);return h*60+m}
function preview(){
 const s=+val('season'),l=+val('lv'),reset=resetMinutes()
 const end=(dayIndex(Date.now(),reset)+1+(+val('days'))-(+val('day')))*D-7*H+reset*60000
 txt('end',Number.isFinite(end)?'Dự kiến kết thúc '+date(end)+'. Số ngày mặc định chỉ để tham khảo.':'')
 txt('guide',timing(s));seasonPicker(s,l);$('lv').max=max(s)
 txt('range',s?'Trần thường '+cap(s)+' · Season Level +1 đến +'+xp[s].length+' · Bảng EXP đến Lv. '+max(s):'Cấp 1–70')
 txt('curTitle',s&&l>=cap(s)?'EXP mùa trên thanh nhân vật':'EXP thường trên thanh nhân vật')
 const valid=Number.isInteger(l)&&l>=1&&l<max(s)
 show('chooseGoal',valid)
 if(!valid)return txt('required','')
 const goal=targetFor(s,l,+val('goal'))
 options('goal',s,l,goal)
 const x=val('cur').trim()?number('cur'):0
 txt('required',!Number.isSafeInteger(x)||x<0||x>=cost(s,l)?'EXP hiện tại phải từ 0 đến '+fmt(cost(s,l)-1)+'.':
  l<cap(s)&&goal>cap(s)?
  'Còn thiếu '+fmt(totalCost(s,l,cap(s))-x)+' EXP thường để đạt Lv. '+cap(s)+', sau đó cần '+fmt(totalCost(s,cap(s),goal))+' EXP mùa để đạt '+levelName(s,goal)+'.':
  'Còn thiếu '+fmt(totalCost(s,l,goal)-x)+' EXP để đạt '+levelName(s,goal)+'.')
}
function page(b){second=b;show('setupArt',!b);show('one',!b);show('two',b);txt('step',b?'BƯỚC 2 / 2':'BƯỚC 1 / 2');txt('error','');window.scrollTo(0,0)}
function setup(){
 txt('scanInfo','')
 show('tabs',false);txt('boostResult','')
 editing=true;show("choices",false);show("resetNote",!!p)
 show('home',false);show('setup',true);show('edit',false);show('cancel',!!p)
 let q=p||{s:1,l:'',x:0,bank:0,rate:'',hours:36,days:days[1],reset:300},a=p?snapshot(p,Date.now()):null
 for(let [id,v] of Object.entries({season:q.s,day:p?Math.min(q.days,a.day):1,days:q.days,reset:p?clock(q.reset*60000).slice(0,5):'',lv:q.l,cur:fmt(q.x),bank:fmt(a?a.bank:0),rate:fmt(q.rate),hours:q.hours}))$(id).value=v
 $('notify').checked=!!q.notify;txt('save',p?'Đặt lại theo dữ liệu mới':'Bắt đầu theo dõi')
 if(q.l)options('goal',q.s,q.l,q.target)
 else $('goal').value=''
 page(false);preview()
}
function home(){editing=false;show('tabs',true);show('stars',false);$('preferences').open=false;show('choices',false);show('quick',false);show('home',true);show('setup',false);show('edit',true);render();window.scrollTo(0,0)}
$('season').onchange=()=>{$('days').value=days[+val('season')];$('day').value=1;preview()}
function pickSeasonLevel(){
 const s=+val('season'),n=+val('sl')
 $('lv').value=n?cap(s)+n:Math.min(+val('lv')||cap(s),cap(s))
 $('goal').value='';preview();txt('error','')
}
$('sl').onchange=pickSeasonLevel
$('setup').oninput=e=>{if(e.target.id==='sl')return pickSeasonLevel();if(['lv','season'].includes(e.target.id))$('goal').value='';preview();txt('error','')}
$('forward').onclick=()=>{for(let id of ['day','days','reset'])if(!$(id).reportValidity())return
 if(+val('day')>+val('days'))return txt('error','Ngày hiện tại vượt quá độ dài mùa.')
 page(true)}
$('back').onclick=()=>page(false);$('edit').onclick=()=>{
 editing=true;show('tabs',false);show('home',false);show('edit',false);show('choices',true);window.scrollTo(0,0)
}
$('closeChoices').onclick=$('quit').onclick=home
$('all').onclick=setup
$('unlock').onclick=()=>{setup();page(true);$('cur').value='';preview()}
$('goal').onchange=preview
$('target').onchange=()=>{
 save({...p,target:targetFor(p.s,p.l,+val('target'))});render()
}
$('onlyRate').onclick=()=>{
 show('choices',false);show('quick',true);$('newRate').value=fmt(p.rate)
 txt('quickError','');txt('keep','Tốc độ cũ áp dụng đến lúc lưu. EXP đã tích và phần lẻ được giữ lại.')
}
$('quick').onsubmit=e=>{
 e.preventDefault()
 const rate=number('newRate')
 if(!(rate>=1&&rate*p.hours<=Number.MAX_SAFE_INTEGER))return txt('quickError','Kiểm tra lại EXP/giờ.')
 const next=changeRate(p,rate,Date.now())
 if(!next)return txt('quickError','Kiểm tra giờ thiết bị và sức chứa mới. Hãy nhận EXP trước nếu vượt sức chứa.')
 save(next);home()
}
$('cancel').onclick=()=>{if(p)home()}
function number(id){
 const str=val(id).trim()
 if(!/^\d+(?:\.\d{3})*(?:,\d{1,6})?$/.test(str))return NaN
 return Number(str.replaceAll('.','').replace(',','.'))
}
$('setup').onsubmit=e=>{
 e.preventDefault();if(!second)return $('forward').click()
 const s=+val('season'),l=+val('lv'),rate=number('rate'),x=number('cur'),hours=+val('hours'),reset=resetMinutes(),start=Date.now(),bank=number('bank')
 if(!Number.isInteger(reset)||!Number.isInteger(l)||l<1||l>max(s))return txt('error','Kiểm tra giờ reset và cấp hiện tại.')
 if(!Number.isSafeInteger(x)||x<0||x>=Math.max(1,cost(s,l)))return txt('error','Kiểm tra EXP hiện tại. Phải nhỏ hơn mốc tiếp theo và bằng 0 nếu đã tối đa.')
 if(!(rate>=1&&rate*hours<=Number.MAX_SAFE_INTEGER)||!Number.isSafeInteger(bank)||bank<0||bank>Math.floor(rate*hours))return txt('error','Kiểm tra tốc độ và EXP giường. Lượng chưa nhận không được vượt sức chứa.')
 const notify=$('notify').checked
 save({plans:p&&p.plans,freeAt:p&&p.freeAt,crystalAt:p&&p.crystalAt,crystalCount:p&&p.crystalCount,...(p&&p.s===s?{daily:p.daily,usedDay:p.usedDay,crystals:p.crystals}:{}),s,l,rate,x,bank,carry:0,target:targetFor(s,l,+val('goal')),start,hours,reset,days:+val('days'),first:dayIndex(start,reset)-Number(val('day'))+1,notify})
 home();if(notify&&N&&!N.allowed())N.ask()
}
function useBoost(free){
 const result=speedup(p,Date.now(),free)
 if(result.error)return txt('boostResult',result.error)
 save(result.q)
 $('preferences').open=false
 txt('boostResult',(free?'Miễn phí':'1 Temporal Crystal')+' · Đã cộng '+fmt(result.added)+' EXP vào giường.')
 render()
}
$('freeBoost').onclick=()=>useBoost(true)
$('crystalBoost').onclick=()=>useBoost(false)
$('claim').onclick=()=>{txt('boostResult','');if(!p.pause){save(claim(p,Date.now()));render()}}
$('bell').onclick=()=>{save({...p,notify:!p.notify});if(p.notify&&N&&!N.allowed())N.ask();render()}
$('settings').onclick=()=>N.settings()
let priorPermission=!!(N&&N.allowed())
function refreshPermission(){
 if(!N)return
 const current=N.allowed()
 if(current&&!priorPermission&&p&&p.notify)plan(true)
 priorPermission=current
}
function timing(s){
 return s===1?'QY Maple · 44–46 ngày từ lúc mở server, tính cả 11 ngày đầu. Aqualis bắt đầu ngày 12. Nếu đếm từ Aqualis, dùng 33–35 ngày.':s?'QY Maple · khoảng '+days[s]+' ngày. Ưu tiên lịch máy chủ của bạn.':'11 ngày trước Aqualis, đã nằm trong lịch S1 của Maple.'
}
function renderProjection(now,a){
 const f=forecast(p,now,a)
 txt('predLv',f?'Lv. '+f.level+(f.short?' !':''):'—')
 txt('outcome',!f?'':f.short?'Thiếu EXP':'Có thể đạt')
 $('outcome').className=f&&f.short?'warn':''
 txt('expected',f?levelName(p.s,f.level):now>=a.end?'Đã kết thúc mùa':!a.next?'Đã hết bảng EXP':'Cần đối chiếu dữ liệu')
 txt('gap',!f?'':(f.short?'Còn thiếu '+fmt(f.short)+' EXP để đạt ':'Dự kiến đủ EXP cho ')+levelName(p.s,a.target))
 txt('minSpeed',!f?'':!f.rate?'Giường đã đủ EXP cho mục tiêu.':!Number.isFinite(f.rate)?'Không còn thời gian tích.':'Tốc độ cần từ bây giờ · '+fmt(f.rate)+' EXP/giờ')
 txt('assume',!f?'Kiểm tra ngày mùa và EXP trên thanh nhân vật.':fmt(f.free)+' lượt miễn phí · '+fmt(f.crystals)+' viên. Giả sử giữ tốc độ hiện tại, nhận trước khi đầy'+(p.s&&p.l<cap(p.s)?' và mở khóa cấp mùa ngay khi chạm trần':'')+'. Dự báo không cộng vào giường hay đặt nhắc.')
}
$('daily').onchange=()=>show('usedRow',$('daily').checked)
let openedDay
$('preferences').ontoggle=()=>{
 if(!$('preferences').open)return
 const now=Date.now(),a=snapshot(p,now)
 openedDay=dayIndex(now,p.reset)
 txt('calendarHint',timing(p.s));txt('planError','')
 $('today').value=a.day;$('duration').value=p.days
 $('daily').checked=!!p.daily;$('used').checked=boostState(p,now).free;$('used').disabled=p.freeAt!=null&&dayIndex(p.freeAt,p.reset)>=openedDay
 $('daily').onchange();$('crystals').value=p.crystals||0
}
$('maple').onclick=()=>{
 const old=+val('duration')
 if(p.s===1&&old>=33&&old<=35){
  $('today').value=+val('today')+11;$('duration').value=old+11
 }else $('duration').value=days[p.s]
}
$('apply').onclick=()=>{
 const d=+val('today'),n=+val('duration'),k=+val('crystals'),index=dayIndex(Date.now(),p.reset)
 if(index!==openedDay)return txt('planError','Đã qua giờ reset. Đóng rồi mở lại phần lịch.')
 if(!Number.isInteger(d)||!Number.isInteger(n)||d<1||d>n||n>999)return txt('planError','Kiểm tra ngày hiện tại và tổng số ngày.')
 if(!val('crystals')||!Number.isInteger(k)||k<0||k>99999)return txt('planError','Nhập số viên nguyên từ 0 đến 99.999.')
 const q={...p,days:n,first:index-d+1,daily:$('daily').checked,usedDay:$('used').checked?index:null,crystals:k}
 if(q.first===p.first&&q.days===p.days)persist(q)
 else save(q)
 $('preferences').open=false;render()
}
if(p){home();plan(true)}else setup()
setInterval(()=>{if(!document.hidden){refreshPermission();render()}},1000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden){refreshPermission();render()}})
