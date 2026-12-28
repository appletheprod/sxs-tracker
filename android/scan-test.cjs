const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const fields={}
const context=vm.createContext({console,document:{getElementById(id){return fields[id]??={style:{},add(){},get value(){return this.v||''},set value(x){this.v=String(x)}}},addEventListener(){}},Option:class{},window:{Tracker:{allowed(){return false},read(){return ""}},scrollTo(){}},setInterval(){},assert})
for(const file of ['data','engine','ui','digits','scan','scan-ui'])
 vm.runInContext(fs.readFileSync('assets/'+file+'.js','utf8'),context)
vm.runInContext(`
assert.equal(scanGame({width:720,height:1560,data:new Uint8Array(4*720*1560)}),null)
assert(scanMatches(4245686,'4.24M'))
assert(!scanMatches(4250000,'4.24M'))
assert.equal(scanNumber('254K'),254000)
$('season').value=2
const character={level:118,limit:120,current:'1.2M',need:'4.24M'}
fillScan(character)
assert.equal(number('cur'),1200000)
$('cur').value='1.215.356'
fillScan(character)
assert.equal(number('cur'),1215356)
fillScan({...character,need:'4.99M',level:119})
assert.equal(+val('lv'),118)
const bed={rate:345783,bank:'446',reserve:'12.4M'}
fillScan(bed);fillScan(bed)
assert.equal(number('bank'),446)
assert.equal(number('rate'),345783)
assert.equal(+val('hours'),36)
fillScan({...bed,bank:'0',reserve:'1.1M'})
assert.equal(number('bank'),446)
assert.equal(number('cur'),1215356)
assert(!p)
`,context)
console.log('PASS scan validation, repeated import, independent fields, precision and draft only')
// Render synthetic numbers from the masks without storing screenshots.
vm.runInContext(`
const frame={width:720,height:1560,data:new Uint8Array(720*1560*4).fill(255)}
function drawNumber(text,x,y){
 for(const c of text){
  const mask=digitMasks[c][0]
  for(let j=0;j<14;j++)for(let i=0;i<8;i++){
   if(parseInt(mask.slice(2*j,2*j+2),16)&(128>>i)){
    const k=4*((y+j)*720+x+i)
    frame.data.fill(0,k,k+3)
   }
  }
  x+=11
 }
}
drawNumber('25000',530,825)
drawNumber('900K',530,862)
drawNumber('120/900K',62,955)
assert.equal(scanGame(frame).bank,'120')
assert.equal(scanGame(frame).rate,25000)
drawNumber('1',590,862)
assert.equal(scanGame(frame),null)
`,context)
console.log('PASS synthetic Bed and mismatched reserves')
