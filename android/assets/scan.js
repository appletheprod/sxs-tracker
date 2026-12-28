'use strict'
// Read only the two numeric rows of each supported screen.
function scanGame({width:w,height:h,data},masks=digitMasks){
 const pixel=(x,y)=>{const i=4*(y*w+x);return (data[i]*3+data[i+1]*6+data[i+2])/10}
 // Sample at the reference resolution so resizing does not shift narrow strokes.
 function gray(x,y){
  const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j
  return (1-b)*((1-a)*pixel(i,j)+a*pixel(i+1,j))+b*((1-a)*pixel(i,j+1)+a*pixel(i+1,j+1))
 }
 function line(base,anchor,left,right,top,bottom,threshold){
  const k=w/base, offset=anchor===2048?h-k*anchor:(h-k*anchor)/2
  const y0=top,y1=bottom
  const end=right
  const ink=(x,y)=>gray((x+.5)*k-.5,offset+(y+.5)*k-.5)<threshold
  let result='',start=-1,min=y1,max=y0
  for(let x=left;x<=end;x++){
   let used=false
   if(x<end)for(let y=y0;y<y1;y++)if(ink(x,y)){
    used=true;min=Math.min(min,y);max=Math.max(max,y)
   }
   if(used){if(start<0)start=x;continue}
   if(start<0)continue
   const height=max-min+1,width=x-start
   if(height<9 && width<8 && min>y0+(y1-y0)*.5)result+='.'
   else{
    if(height<12||width>height||min===y0||max===y1-1)return ''
    let best=32,letter=''
    const rows=[]
    for(let j=0;j<14;j++){
     let row=0
     for(let i=0;i<8;i++)row=row*2+Number(ink(start+Math.floor((i+.5)*width/8),min+Math.floor((j+.5)*height/14)))
     rows.push(row)
    }
    for(const [c,examples] of Object.entries(masks))for(const hex of examples){
     let score=0
     for(let i=0;i<14;i++){
      let bits=rows[i]^parseInt(hex.slice(i*2,i*2+2),16)
      while(bits){bits&=bits-1;score++}
     }
     if(score<best){best=score;letter=c}
    }
    if(!letter)return ''
    result+=letter
   }
   start=-1;min=y1;max=y0
  }
  return result
 }
 if(w<540||h<1.65*w||h>2.5*w)return null
 const value='(\\d+(?:\\.\\d+)?[KM]?)'
 const pair=new RegExp('^'+value+'/'+value+'$')
 for(const t of [140,125,155,110]){
  const level=/^(\d{1,3})\/(\d{1,3})$/.exec(line(945,2048,120,345,1524,1599,t))
  if(level&&+level[1]>0&&+level[1]<=+level[2]){
   const bar=pair.exec(line(945,2048,370,640,1564,1599,t))
   if(bar&&scanNumber(bar[1])<scanNumber(bar[2]))return {level:+level[1],limit:+level[2],current:bar[1],need:bar[2]}
  }
  const rate=line(720,1560,480,654,819,851,t)
  if(!/^[1-9]\d{1,8}$/.test(rate))continue
  const reserve=line(720,1560,480,654,856,887,t)
  const yieldBar=pair.exec(line(720,1560,55,275,951,988,t))
  if(yieldBar&&reserve===yieldBar[2]&&scanNumber(reserve)>0&&scanNumber(yieldBar[1])<=scanNumber(reserve))
   return {rate:+rate,bank:yieldBar[1],reserve}
 }
 return null
}
function scanNumber(s){return Math.round(parseFloat(s)*(s.endsWith('M')?1e6:s.endsWith('K')?1e3:1))}
function scanMatches(n,s){
 const unit=s.endsWith('M')?1e6:s.endsWith('K')?1e3:1
 const step=unit/10**((s.split('.')[1]||'').replace(/[KM]/,'').length)
 return n>=scanNumber(s)&&n<scanNumber(s)+step
}
if(typeof module!=='undefined')module.exports={scanGame,scanNumber,scanMatches}
