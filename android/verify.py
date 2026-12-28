import sys,io,hashlib,zlib,struct,zipfile
from pathlib import Path
from cryptography import x509
from cryptography.hazmat.primitives import hashes,serialization
from cryptography.hazmat.primitives.asymmetric import padding
b=Path(sys.argv[1]).read_bytes()
def num(data,i=0,n=4):return int.from_bytes(data[i:i+n],'little')
def p(x):return x.to_bytes(4,'little')
def unpack(data):
 while data:
  assert len(data)>=4
  n=num(data);assert n<=len(data)-4
  yield data[4:4+n];data=data[4+n:]
cd=num(b,len(b)-6)
assert b[cd:cd+4]==b'PK\x01\x02' and b[cd-16:cd]==b'APK Sig Block 42'
size=num(b,cd-24,8);start=cd-size-8
assert num(b,start,8)==size and num(b,start+16)==0x7109871a
assert num(b,start+8,8)==size-32
seq,=unpack(b[start+20:cd-24]);signer,=unpack(seq)
data,sigs,public=unpack(signer);digests,certs,extra=unpack(data);cert,=unpack(certs)
key=x509.load_der_x509_certificate(cert).public_key()
assert key.public_bytes(serialization.Encoding.DER,serialization.PublicFormat.SubjectPublicKeyInfo)==public
sig,=unpack(sigs);digest,=unpack(digests)
assert num(sig)==num(digest)==259
signature,=unpack(sig[4:]);expected,=unpack(digest[4:])
key.verify(signature,data,padding.PKCS1v15(),hashes.SHA256())
chunks=[]
for part in (b[:start],b[cd:-22],b[-22:-6]+p(start)+b[-2:]):
 while part:
  c,part=part[:2**20],part[2**20:]
  chunks.append(hashlib.sha256(bytes([165])+p(len(c))+c).digest())
assert hashlib.sha256(b'Z'+p(len(chunks))+b''.join(chunks)).digest()==expected
z=zipfile.ZipFile(io.BytesIO(b));assert z.testzip() is None
ax=z.read('AndroidManifest.xml')
assert num(ax,4)==len(ax)
pos=8;stack=[];tags=[]
while pos<len(ax):
 typ,h,sz=struct.unpack_from('<HHI',ax,pos);assert sz>=h and sz%4==0
 if typ==1:
  names=[]
  for j in range(num(ax,pos+8)):
   k=pos+num(ax,pos+20)+num(ax,pos+28+4*j)
   names.append(ax[k+2:k+2+2*num(ax,k,2)].decode('utf-16le'))
 if typ==258:
  tag=names[num(ax,pos+20)];stack.append(tag);attrs={}
  for j in range(num(ax,pos+28,2)):
   ns,name,raw,t,d=struct.unpack_from('<5I',ax,pos+36+j*20)
   attrs[names[name]]=names[d] if t>>24==3 else d
  tags.append((tag,attrs))
 if typ==259:assert stack.pop()==names[num(ax,pos+20)]
 pos+=sz
assert not stack and pos==len(ax)
probe = sys.argv[2:] == ['--probe']
assert tags[0][0]=='manifest'
if probe:
 assert tags[0][1]['package']=='vn.sx.bed.test'
 assert [a for t,a in tags if t=='instrumentation']==[
  {'name':'vn.sx.bed.test.Probe','targetPackage':'vn.sx.bed'}]
else:
 assert tags[0][1]['package']=='vn.sx.bed'
 assert any(t=='activity' and a['name']=='.Main' for t,a in tags)
print(tags)
d=z.read('classes.dex')
assert d[:8]==b'dex\n035\0' and num(d,32)==len(d)
assert hashlib.sha1(d[32:]).digest()==d[12:32] and zlib.adler32(d[12:])==num(d,8)
def u(pos):
 v=0;i=0
 while True:
  a=d[pos];pos+=1;v|=(a&127)<<i;i+=7
  if a<128:return v,pos
def table(offset,fmt):
 n,o=struct.unpack_from('<II',d,offset)
 return [struct.unpack_from(fmt,d,o+i*struct.calcsize(fmt)) for i in range(n)]
ss=[]
for off, in table(56,'<I'):
 n,k=u(off);assert d[k+n]==0;ss.append(d[k:k+n].decode())
ts=[ss[i] for i, in table(64,'<I')]
ps=[]
for s,r,a in table(72,'<III'):
 params=[ts[num(d,a+4+2*j,2)] for j in range(num(d,a) if a else 0)]
 ps.append((ts[r],params))
ms=[(ts[c],ss[n],ps[t]) for c,t,n in table(88,'<HHI')]
for tab in (ss,ts,ps,ms):assert tab==sorted(tab)
mp=num(d,52)
offs=[num(d,mp+12+12*i) for i in range(num(d,mp))]
assert offs==sorted(offs)
programs={}
for c,flags,base,it,src,an,co,sv in table(96,'<8I'):
 if an:
  for j in range(num(d,an+8)):
   method,aset=struct.unpack_from('<II',d,an+16+j*8)
   anno=num(d,aset+4)
   assert d[anno]==1 and ts[u(anno+1)[0]]=='Landroid/webkit/JavascriptInterface;'
 assert d[co:co+2]==bytes(2)
 n,k=u(co+2);v,k=u(k)
 for group in [n,v]:
  idx=0
  for i in range(group):
   delta,k=u(k);idx+=delta;flags,k=u(k);loc,k=u(k)
   assert ms[idx][0]==ts[c] and loc%4==0
   regs,ins,outs,tries,debug,count=struct.unpack_from('<4H2I',d,loc)
   w=struct.unpack_from('<%dH'%count,d,loc+16)
   programs[ms[idx][1]]=(regs,ins,w)
   j=0;starts=[];targets=[]
   while j<count:
    starts.append(j);op=w[j]&255
    if op in [10,11,12,14,15,16,17]:length=1
    elif op in [22,26,28,31,34,35,49,51,56,61,77]:
     length=2
     if op in [51,56,61]:targets.append(j+w[j+1])
    elif op==20:length=3
    elif 110<=op<=114:
     length=3;callee=ms[w[j+1]];nargs=w[j]>>12
     assert nargs==int(op!=113)+sum(2 if p in ('J','D') else 1 for p in callee[2][1])
     args=[(w[j+2]>>(4*i))&15 for i in range(4)]+[(w[j]>>8)&15]
     assert all(r<regs for r in args[:nargs])
    else:raise ValueError(op)
    j+=length
   assert j==count and all(a in starts for a in targets)
if probe:
 assert {'onStart','callActivityOnCreate','onPageFinished','onReceiveValue'} <= programs.keys()
 assert Path(__file__).with_name('probe.js').read_text() in ss
print('PASS: APK v2 signature, digest, ZIP, binary manifest, DEX tables, calls and branch targets')
