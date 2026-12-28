'use strict'
function fillScan(r){
 if(!r)return 'Chưa đọc được. Chọn ảnh dọc nguyên màn hình Character hoặc Bed, không có cửa sổ che số.'
 if(r.level){
  const s=+val('season')
  if(r.level>=max(s)||!scanMatches(cost(s,r.level),r.need))
   return 'Đọc được Lv. '+r.level+'/'+r.limit+' · '+r.current+'/'+r.need+'. Mốc EXP chưa khớp bảng mùa đã chọn. Kiểm tra lại mùa và cấp.'
  const same=+val('lv')===r.level
  if(!same)$('goal').value=''
  $('lv').value=r.level
  if(!same||!scanMatches(number('cur'),r.current))$('cur').value=fmt(scanNumber(r.current))
  preview()
  return 'Character · Lv. '+r.level+'/'+r.limit+' · '+r.current+'/'+r.need+'. Số K/M là ước tính. Giữ số đã nhập nếu khớp cùng khoảng EXP.'
 }
 const hours=scanMatches(r.rate*number('hours'),r.reserve)?number('hours'):Math.round(scanNumber(r.reserve)/r.rate)
 if(hours<1||hours>240||!scanMatches(r.rate*hours,r.reserve))
  return 'Sức chứa '+r.reserve+' chưa khớp tốc độ '+fmt(r.rate)+'. Hãy kiểm tra lại ảnh Bed.'
 $('hours').value=hours
 $('rate').value=fmt(r.rate)
 if(!scanMatches(number('bank'),r.bank))$('bank').value=fmt(scanNumber(r.bank))
 preview()
 return 'Bed · '+fmt(r.rate)+' EXP/giờ · '+r.bank+'/'+r.reserve+' lúc chụp. Ước tính '+hours+' giờ. Nếu vừa nhận EXP, chọn thêm ảnh Character sau khi nhận.'
}
$('scanPick').onclick=()=>$('scanFile').click()
$('scanFile').oninput=e=>e.stopPropagation()
$('scanFile').onchange=async e=>{
 const file=e.target.files[0]
 e.target.value=''
 if(!file)return
 const pick=$('scanPick')
 pick.disabled=true
 txt('scanInfo','Đang đọc ảnh…')
 let image
 try{
  if(file.size>16*1024*1024||!/^image\/(png|jpeg|webp)$/i.test(file.type))throw Error()
  image=await createImageBitmap(file)
  if(image.width*image.height>16000000)throw Error()
  if($('setup').hidden||$('two').hidden)return
  const canvas=document.createElement('canvas')
  canvas.width=image.width;canvas.height=image.height
  const ctx=canvas.getContext('2d')
  ctx.drawImage(image,0,0)
  const result=scanGame(ctx.getImageData(0,0,image.width,image.height))
  txt('scanInfo',fillScan(result))
  txt('error','')
 }catch{txt('scanInfo','Không mở được ảnh. Chọn PNG, JPG hoặc WebP tối đa 16 MB và 16 megapixel.')}
 finally{if(image)image.close();pick.disabled=false}
}
