'use strict'
;(()=>{
 const names=['Trang bị','Kỹ năng','Fantomon','Di vật']
 const resources=['Raw Ore','Refined Ore','Rolla','Battle Essence','Chrono Sand','Rare Chrono Sand','Epic Chrono Sand','Basic Treats','Premium Treats','Deluxe Treats']
 const labelAt=(k,j)=>k===0?['Vũ khí','Mũ','Giáp','Giày','Tay phụ'][j]:k===3?['Gió','Nước','Lửa','Ánh sáng','Bóng tối'][Math.floor(j/4)]+' '+(1+j%4):names[k]+' '+(1+j)
 const field=(id,title)=>'<input inputmode="numeric" autocomplete="off" id="'+id+'" aria-label="'+title+'">'
 const row=(a,b,c)=>'<div class="psrow"><span>'+a+'</span><span>'+b+'</span><span>'+c+'</span></div>'
 const put=(id,v)=>$(id).value=String(v)
 const read=(id,maxVal=1e12)=>{
  const n=(!val(id).trim()&&/^(bag|dailyIncome|pet|psDays|psHours|psMinutes|psPrior)/.test(id))?0:number(id),ok=validLevel(n,0,maxVal)
  $(id).setAttribute('aria-invalid',String(!ok))
  if(!ok)throw Error(($(id).getAttribute('aria-label')||$(id).parentElement.firstChild.textContent)+' cần số nguyên từ 0 đến '+fmt(maxVal)+'.')
  return n
 }
 let season=0,linked=false
 const each=(fn)=>slotCounts.map((count,k)=>Array.from({length:count},(_,j)=>fn(k,j)))
 const readAll=prefix=>each((k,j)=>read(prefix+k+'-'+j,999))
 const setAll=(prefix,data)=>each((k,j)=>put(prefix+k+'-'+j,data[k][j]))
 const build=()=>{
  for(let i=1;i<=7;i++)$('psSeason').add(new Option('S'+i,i))
  grades.forEach((g,i)=>$('psMark').add(new Option('Hạng '+g,i)))
  $('psGroups').innerHTML=names.map((n,k)=>'<details><summary>'+n+' · '+slotCounts[k]+' ô</summary>'+
   '<label class="line">Tính vào dự báo và đề xuất<input id="allow'+k+'" type="checkbox" checked></label><small id="limit'+k+'"></small>'+
   '<div class="slot"><span>Ô</span><span>Hiện tại</span><span>Đích</span></div>'+
   Array.from({length:slotCounts[k]},(_,j)=>{
    const title=labelAt(k,j),key=k+'-'+j
    return '<div class="slot"><span>'+title+'</span>'+field('from'+key,title+' hiện tại')+field('to'+key,title+' đích')+'</div>'+
     (k===2?'<label>EXP đã có trên thanh '+title+field('pet'+j,'EXP '+title)+'</label>':'')
   }).join('')+'<button class="wide" id="copy'+k+'">Áp dụng cấp ô đầu cho cả nhóm</button></details>').join('')
  $('psBag').innerHTML=resources.map((n,i)=>'<div class="income"><b>'+n+'</b><div class="trio"><label>Đang có'+field('bag'+i,n+' đang có')+'</label><label>Mỗi giờ'+field('hour'+i,n+' mỗi giờ').replace('numeric','decimal')+'</label><label>Mỗi ngày'+field('dailyIncome'+i,n+' mỗi ngày')+'</label></div><small id="balance'+i+'"></small></div>').join('')
  names.forEach((_,k)=>$('copy'+k).onclick=()=>{
   $('psAuto').checked=false
   for(let j=1;j<slotCounts[k];j++)for(const prefix of ['from','to'])put(prefix+k+'-'+j,val(prefix+k+'-0'))
   update()
  })
 }
 function horizon(now){
  if($('psClock').checked){
   const a=snapshot(p,now)
   const ms=Math.max(0,a.end-now)
   put('psDays',Math.floor(ms/D));put('psHours',Math.floor(ms/H)%24);put('psMinutes',Math.floor(ms/60000)%60)
   if(now<p.start||a.day<1)throw Error('Kiểm tra ngày bắt đầu mùa trong tab EXP.')
   return ms
  }
  return read('psDays',999)*D+read('psHours',23)*H+read('psMinutes',59)*60000
 }
 function sync(now,ms){
  const a=snapshot(p,now),f=forecast(p,now,a,now+ms)
  const sl=Math.max(0,p.l-cap(season))
  const pct=a.next&&p.l>=cap(season)?Math.floor(p.x*100/a.next):0
  const end=f?Math.max(0,f.level-cap(season)):sl
  const ep=f?(f.level>=cap(season)&&cost(season,f.level)?Math.floor(100*f.available/cost(season,f.level)):0):pct
  put('psSl',sl);put('psPct',pct);put('psEnd',end);put('psEndPct',ep)
  txt('psSyncNote',(f?fmt(p.rate)+' EXP/giờ · '+f.free+' lượt miễn phí · '+f.crystals+' viên. ':'Không cộng thêm EXP. ')+(p.l<cap(season)?'Chỉ tính cấp mùa sau khi chạm trần thường. ':'')+'Sửa SL hoặc % để chuyển sang thủ công.')
 }
 function load(s){
  season=s;put('psSeason',s)
  const d=p.plans&&p.plans[s]
  const base=each(k=>starCap(s,k))
  setAll('from',d?d.from:base);setAll('to',d?d.to:base)
  names.forEach((_,k)=>$('allow'+k).checked=!d||d.allowed[k])
  resources.forEach((_,i)=>{
   put('bag'+i,d?d.bag[i]:0)
   put('hour'+i,d&&d.hourly?fmt(d.hourly[i]):0)
   put('dailyIncome'+i,d&&d.daily?d.daily[i]:0)
  })
  linked=p.s===s&&(!d||d.linked!==false)
  $('psClock').disabled=p.s!==s
  $('psClock').checked=p.s===s&&(!d||d.clock!==false)
  $('psAuto').checked=d?!!d.auto:true
  const ms=d&&d.ms||0
  put('psDays',Math.floor(ms/D));put('psHours',Math.floor(ms/H)%24);put('psMinutes',Math.floor(ms/60000)%60)
  for(let i=0;i<4;i++)put('pet'+i,d?d.partial[i]:0)
  for(const key of ['Sl','End','Pct','EndPct','Prior','Target','Mark'])put('ps'+key,d?d[key]:key==='Mark'?-1:key==='Target'?starRules[s-1].fixed+1:0)
  $('psSync').disabled=p.s!==s
  txt('psInfo','S'+s+' · Trần Lv. '+starCap(s,0)+' · Di vật '+starCap(s,3)+' · '+['Expert III','Champion III','Master III','Paragon III','Saint III','Ethereal III','Ethereal VI'][s-1])
  update()
 }
 function update(action=''){
  const s=season,r=starRules[s-1]
  try{
   const now=Date.now(),clock=$('psClock').checked,ms=horizon(now)
   const auto=$('psAuto').checked
   txt('psTime',ms?(clock?'Kết thúc '+date(now+ms)+' · ':'Mô phỏng · ')+Math.floor(ms/D)+' ngày trọn + '+Math.floor(ms/H)%24+'h '+Math.floor(ms/60000)%60+' phút '+Math.floor(ms/1000)%60+' giây. Nhập thời gian để đổi sang mô phỏng.':clock?'Mùa đã kết thúc. Không cộng thu nhập hay nâng thêm.':'Nhập thời gian còn lại để dự báo cuối mùa.')
   if(linked)sync(now,ms)
   else txt('psSyncNote',(s===7?'S7 chưa xác minh trần SL. ':'')+'SL cuối mùa nhập tay. Thời gian chỉ điều chỉnh thu nhập vật liệu.')
   const Sl=read('psSl',starMax(s)),End=read('psEnd',starMax(s)),Pct=read('psPct',99),EndPct=read('psEndPct',99)
   if(s!==7&&(Sl===starMax(s)&&Pct||End===starMax(s)&&EndPct))throw Error('Ở cấp cuối bảng, nhập 0% EXP.')
   if(End*100+EndPct<Sl*100+Pct)throw Error('SL và % dự kiến phải bằng hoặc cao hơn hiện tại.')
   const Prior=read('psPrior',1e9),Mark=+val('psMark')
   $('psTarget').disabled=Mark!==-1
   const Target=Mark===-1?read('psTarget',1e9):(validLevel(number('psTarget'),0,1e9)?number('psTarget'):r.fixed+1)
   const wanted=Mark===-1?targetScore(s,Target,Prior):r.grades[Mark]
   const from=readAll('from'),allowed=names.map((_,k)=>$('allow'+k).checked)
   const bag=resources.map((_,i)=>read('bag'+i)),partial=Array.from({length:4},(_,j)=>read('pet'+j))
   const hourly=resources.map((n,i)=>{
    const id='hour'+i,x=val(id).trim()?number(id):0
    if(!(x>=0&&x<=1e9))throw Error(n+' mỗi giờ cần từ 0 đến 1 tỷ. Dùng dấu phẩy cho phần lẻ.')
    return x
   })
   const daily=resources.map((_,i)=>read('dailyIncome'+i,1e9))
   const budget=seasonBudget(bag,hourly,daily,ms)
   const bounds=gate(s,End)
   names.forEach((_,k)=>txt('limit'+k,'Trần thường '+starCap(s,k)+' · Mở đến '+gate(s,Sl)[k]+' hiện tại, '+bounds[k]+' dự kiến.'))
   checkSlots(s,Sl,from)
   const projection=ms?reachable(s,End,EndPct,from,partial,budget,allowed,wanted):{levels:from,route:propose(s,End,EndPct,from,wanted,allowed)}
   if(auto)setAll('to',projection.route)
   if(action==='clear')setAll('to',from)
   const to=readAll('to')
   checkSlots(s,starMax(s),to,from)
   const blocked=to.map((g,k)=>g.some(v=>v>bounds[k])?names[k]+' tối đa '+bounds[k]:'').filter(Boolean)
   const current=starScore(s,Sl,Pct,from),goal=starScore(s,End,EndPct,to)
   const {totals,rows,feed,treats}=materials(s,from,to,partial)
   const {sand,mixed,basic:missing,missing:shortage,covered}=deficits({totals,feed},budget)
   let feasible=projection.levels
   let reach=ms?starScore(s,End,EndPct,feasible):current
   if(ms&&!blocked.length&&covered&&goal.score>reach.score&&allowed.every((ok,k)=>ok||to[k].every((v,j)=>v===from[k][j]))){reach=goal;feasible=to}
   const remaining=Math.max(0,wanted-reach.score)
   const prefix=Mark===-1?'Mốc '+fmt(Target)+' ★':'Hạng '+grades[Mark]
   txt('psNow',fmt(Prior+current.stars));txt('psThen',fmt(Prior+goal.stars)+(blocked.length?' *':''));txt('psReach',fmt(Prior+reach.stars))
   $('psBar').style.width=(wanted?Math.min(100,reach.score*100/wanted):100)+'%'
   txt('psProgress',fmt(reach.score)+' / '+fmt(wanted)+' điểm · '+(reach.grade==='—'?'Dưới C':reach.grade))
   txt('psGap',prefix+' · '+(remaining?'Thiếu '+fmt(remaining)+' điểm'+(Mark===-1?' ('+fmt(Target-Prior-reach.stars)+' ★)':''):'Đủ theo dự báo'))
   $('psGap').className=remaining?'warn':''
   txt('psGrade',fmt(current.score)+' → '+fmt(reach.score)+' điểm · '+current.grade+' → '+reach.grade+' · Mùa này +'+fmt(reach.stars)+' ★ · Theo đích '+fmt(goal.score)+' điểm')
   const next=targetScore(s,reach.stars+1,0)-reach.score
   $('psPick').disabled=!ms||Prior+reach.stars>=1e9
   txt('psPick','Đặt mốc tiếp theo · '+fmt(Prior+reach.stars+1)+' ★')
   $('psPick').onclick=()=>{
    put('psMark',-1);put('psTarget',Prior+reach.stars+1)
    $('psAuto').checked=true;update()
   }
   const rank=r.grades.findIndex(x=>x>reach.score)
   const pace=ms>=60000&&remaining?Math.ceil(remaining*D/ms):0
   $('psRanks').innerHTML=row('Hạng','Tổng ★ tối thiểu','Theo dự báo')+r.grades.map((v,i)=>{
    const diff=v-reach.score
    return row(grades[i]+' · '+fmt(v),fmt(Prior+r.fixed+Math.floor(v*10/r.tenths)),diff>0?'Thiếu '+fmt(diff):'Đủ')
   }).join('')+'<small>Hạng theo điểm. Cột ★ gồm sao cũ và phần cố định của mùa.</small>'
   txt('psNext','Thêm '+next+' điểm để nhận 1 ★ nữa.'+(rank>=0?' Còn '+fmt(r.grades[rank]-reach.score)+' điểm lên '+grades[rank]+'.':'')+(pace?' Cần kiếm thêm '+fmt(pace)+' điểm/ngày ngoài dự báo.':''))
   txt('psRoute',blocked.length?'* Chưa mở đủ cấp ở SL +'+End+'. '+blocked.join(' · ')+'. Bảng dưới tính chi phí giả định.':!ms?'Hết thời gian dự báo. Bảng dưới chỉ là chi phí giả định.':goal.score<wanted?'Cấp đích còn thiếu '+fmt(wanted-goal.score)+' điểm. Kiểm tra SL và nhóm được chọn.':covered?'Đủ vật liệu cho cấp đích với SL +'+End+'.':'Đích đạt mốc nhưng còn thiếu vật liệu sau khi tính thu nhập.')
   $('psAffordable').innerHTML=names.map((n,k)=>'<p>'+n+'</p><small>'+feasible[k].join(' · ')+'</small>').join('')
   resources.forEach((n,i)=>{
    const delta=budget[i]-bag[i]
    const need=i<7?Math.max(0,totals[i]-budget[i]):0
    const hint=i<7?(need?' · Thiếu '+fmt(need):' · Đủ')+(i>=4?' trước ghép':''):' · Dùng '+fmt(mixed.used[i-7])
    txt('balance'+i,'+'+fmt(delta)+' → '+fmt(budget[i])+hint)
    $('balance'+i).className=need?'warn':''
   })
   const text=rows.map((group,k)=>group.map((costs,j)=>{
    if(from[k][j]===to[k][j]||k===2&&!costs[7])return ''
    return '<p>'+labelAt(k,j)+' · '+(k===2?Math.max(starCap(s,2),from[k][j]):from[k][j])+' → '+to[k][j]+'</p><small>'+costs.map((v,i)=>v?fmt(v)+' '+(i===7?'EXP thú':resources[i]):'').filter(Boolean).join(' · ')+'</small>'
   }).join('')).join('')
   $('psItems').innerHTML=(feed[4]?'<p>Fantomon · Cấp chung</p><small>'+fmt(feed[4])+' EXP</small>':'')+text||'<p>Chưa nâng món nào.</p>'
   $('psBill').innerHTML=row('Vật liệu','Đích','Thiếu cuối mùa¹')+totals.slice(0,7).map((n,i)=>row(resources[i],fmt(n),fmt(Math.max(0,n-budget[i])))).join('')
   const extra=shortage.map((n,i)=>n&&ms>=60000?fmt(Math.ceil(n*D/ms))+' '+resources[[0,1,2,3,4,7][i]]:'').filter(Boolean)
   txt('psPace',extra.length?'Cần thêm mỗi ngày sau ghép cát và dùng Treats · '+extra.join(' · '):'')
   txt('psSand','¹ Trước ghép. Nếu ghép 5:1, cần tạo '+fmt(sand.epic)+' Epic và '+fmt(sand.rare)+' Rare. Còn thiếu '+fmt(sand.basic)+' cát thường. Không tách cát bậc cao.')
   txt('psFeed','Fantomon cần '+fmt(totals[7])+' EXP. Nếu chỉ dùng một loại, cần '+fmt(treats[0])+' Basic hoặc '+fmt(treats[1])+' Premium hoặc '+fmt(treats[2])+' Deluxe Treats. Dùng đến cuối mùa lần lượt '+mixed.used.map(fmt).join(' / ')+'. Cần thêm '+fmt(missing)+' Basic Treats.')
   $('psPoints').innerHTML=row('Nhóm','Hiện tại','Cuối mùa')+['Nhân vật',...names].map((n,k)=>row(n+' ×'+r.weight[k],fmt(current.points[k]),fmt(reach.points[k]))).join('')+
     '<p>'+fmt(reach.score)+' ÷ '+fmt(r.tenths/10)+' → '+fmt(reach.earned)+' ★ sau khi làm tròn xuống. Cộng '+r.fixed+' cố định và '+fmt(Prior)+' từ trước.</p><p>'+grades.map((g,i)=>g+' '+fmt(r.grades[i])).join(' · ')+'</p>'
   const warning=feasible[1].some(v=>v>starCap(s,1)+End)||to[1].some(v=>v>starCap(s,1)+End)||from[1].some(v=>v>starCap(s,1)+Sl)
   txt('psError',blocked.length?'* Cấp đích chưa mở. '+blocked.join(' · '):warning?'Kỹ năng vượt cấp nhân vật. Bảng mở khóa của planner cho phép, nhưng hãy đối chiếu với game trước khi nâng.':'')
   show('psResults',true)
   const d={clock,linked,ms:clock?0:ms,auto,hourly,daily,Sl,End,Pct,EndPct,Prior,Target,Mark,from,to,bag,partial,allowed}
   if(JSON.stringify((p.plans||{})[s])!==JSON.stringify(d))persist({...p,plans:{...p.plans,[s]:d}})
   if(action==='suggest')$('psRoute').scrollIntoView({block:'center'})
  }catch(e){
   $('psPick').disabled=true;txt('psProgress','');txt('psTime','');$('psRanks').innerHTML='';$('psBar').style.width='0%';txt('psReach','—');txt('psNext','')
   resources.forEach((_,i)=>txt('balance'+i,''))
   txt('psError',e.message);txt('psGap',e.message);txt('psGrade','');txt('psNow','—');txt('psThen','—');show('psResults',false)
  }
 }
 $('starTab').onclick=()=>{
  if(!season)build()
  show('home',false);show('edit',false);show('stars',true)
  $('starTab').setAttribute('aria-pressed','true');$('xpTab').setAttribute('aria-pressed','false')
  load(season||p.s||1);window.scrollTo(0,0)
 }
 $('xpTab').onclick=()=>{
  $('starTab').setAttribute('aria-pressed','false');$('xpTab').setAttribute('aria-pressed','true')
  home()
 }
 $('psSeason').onchange=()=>load(+val('psSeason'))
 $('psSync').onclick=()=>{linked=true;update()}
 $('psSuggest').onclick=()=>{$('psAuto').checked=true;update('suggest')}
 $('psClear').onclick=()=>{$('psAuto').checked=false;update('clear')}
 $('stars').onchange=e=>{
  const id=e.target.id
  if(/^(from|to)2-/.test(id)&&Number.isInteger(number(id))){
   const prefix=id.split('2-')[0],v=number(id),capPet=starCap(season,2)
   for(let j=0;j<4;j++){
    const key=prefix+'2-'+j
    if(v<capPet||number(key)<capPet)put(key,Math.min(v,capPet))
    if(number('to2-'+j)<number('from2-'+j))put('to2-'+j,val('from2-'+j))
   }
   update()
  }
 }
 $('stars').oninput=e=>{
  const id=e.target.id
  if(id==='psSeason')return
  if(/^ps(Days|Hours|Minutes)$/.test(id))$('psClock').checked=false
  if(/^ps(Sl|Pct|End|EndPct)$/.test(id))linked=false
  if(/^to[0-3]-/.test(id))$('psAuto').checked=false
  if(id.startsWith('from')){
   const dst='to'+id.slice(4)
   if(number(dst)<number(id))put(dst,val(id))
  }
  if(id==='psSl'||id==='psPct'){
   if(number('psEnd')*100+number('psEndPct')<number('psSl')*100+number('psPct')){
    put('psEnd',val('psSl'));put('psEndPct',val('psPct'))
   }
  }
  update()
 }
 setInterval(()=>{
  if(season&&!document.hidden&&!$('stars').hidden&&$('psClock').checked)update()
 },15000)
 $('psMark').onchange=()=>update()
})()
