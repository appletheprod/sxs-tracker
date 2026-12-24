import struct,hashlib,zlib
def pack(f,*x):return struct.pack('<'+f,*x)
def W(*x):return pack('I'*len(x),*x)
def H(*x):return pack('H'*len(x),*x)
def u(x):return bytes([x]) if x<128 else bytes([128|(x&127)])+u(x>>7)
def sig(a):return ''.join('L' if t.startswith(('L','[')) else t for t in a)
JS='Landroid/webkit/JavascriptInterface;'
strings=set(); types={JS}; methods=set(); classes={}; defs={}
def cls(c,base,iface=()):
 classes[c]=(base,iface);types.update([c,base,*iface])
def method(c,name,ret,*args):
 types.update([c,ret,*args]);strings.update([name,sig((ret,*args))])
 m=(c,name,(ret,args));methods.add(m);return m
def fn(m,regs,js=False):
 global code
 code=[];defs[m]=(regs,code,js)
def op(*xs):code.extend(xs)
def string(r,s):strings.add(s);op(0x1a+256*r,('s',s))
def const(r,v):op(0x14+256*r,v&65535,(v>>16)&65535)
def ref(opcode,r,c):types.add(c);op(opcode+r*256,('t',c))
def new(r,c):ref(0x22,r,c)
def cast(r,c):ref(0x1f,r,c)
def call(kind,m,*regs):
 assert sum(2 if x in ['J','D'] else 1 for x in m[2][1])+(kind!='s')==len(regs),(m,regs)
 assert len(regs)<=5 and max(regs,default=0)<16
 a=regs+(0,)*5
 op(dict(v=0x6e,d=0x70,s=0x71,i=0x72,b=0x6f)[kind]+len(regs)*4096+a[4]*256,('m',m),sum(a[i]<<(i*4) for i in range(4)))
def result(r,kind='o'):op({'o':12,'w':11,'i':10}[kind]+256*r)
def label(n):code.append(('label',n))
def branch(n,r,cond=0x38):op(cond+256*r,('jump',n))
def end():op(14)
def build():
 strings.update(types)
 ss=sorted(strings);ts=sorted(types);si=ss.index;ti=ts.index
 ps=sorted(set(m[2] for m in methods));pi=ps.index
 ms=sorted(methods);mi=ms.index
 cs=sorted(classes)
 buf=bytearray(112+4*len(ss)+4*len(ts)+12*len(ps)+8*len(ms)+32*len(cs));data=len(buf)
 maps=[(0,1,0)]
 def put(b=b''):
  pos=len(buf);buf.extend(b);return pos
 def align():put(bytes(-len(buf)%4))
 def block(t,n):
  if n:maps.append((t,n,len(buf)))
 def items(ix):return W(len(ix))+H(*[ti(t) for t in ix])
 block(0x2002,len(ss))
 so=[put(u(len(s.encode('utf-16le'))//2)+s.encode()+b'\0') for s in ss]
 lists=sorted(set(a for r,a in ps if a)|set(i for b,i in classes.values() if i))
 align();block(0x1001,len(lists));lo={():0}
 for l in lists:align();lo[l]=put(items(l))
 ann=[m for m in ms if m in defs and defs[m][2]]
 block(0x2004,1);ao=put(b'\x01'+u(ti(JS))+u(0))
 align();block(0x1003,1);aset=put(W(1,ao))
 owners=sorted(set(m[0] for m in ann));block(0x2006,len(owners));dirs={}
 for c in owners:
  lst=[mi(m) for m in ann if m[0]==c]
  dirs[c]=put(W(0,0,len(lst),0)+b''.join(W(idx,aset) for idx in lst))
 align();block(0x2001,len(defs));co={}
 for m in ms:
  if m not in defs:continue
  regs,words,js=defs[m];labels={};out=[]
  for w in words:
   if type(w)==tuple and w[0]=='label':labels[w[1]]=len(out)
   else:out.append(w)
  for i,w in enumerate(out):
   if type(w)==tuple:
    k,v=w;out[i]=(labels[v]-i+1)&65535 if k=='jump' else {'t':ti,'m':mi,'s':si}[k](v)
  incoming=1+sum(2 if t in ['D','J'] else 1 for t in m[2][1])
  outs=max((words[i-1]>>12 for i,v in enumerate(words) if type(v)==tuple and v[0]=='m'),default=0)
  align();co[m]=put(H(regs,incoming,outs,0)+W(0,len(out))+H(*out))
 block(0x2000,len(cs));cd={}
 for c in cs:
  direct=[m for m in ms if m in defs and m[0]==c and m[1]=='<init>']
  virtual=[m for m in ms if m in defs and m[0]==c and m[1]!='<init>']
  cd[c]=put(u(0)+u(0)+u(len(direct))+u(len(virtual)))
  for group in [direct,virtual]:
   last=0
   for m in group:
    put(u(mi(m)-last)+u(65537 if m[1]=='<init>' else 1)+u(co[m]));last=mi(m)
 pos=112;header=[]
 def section(t,count,b):
  nonlocal pos
  maps.append((t,count,pos));header.extend([count,pos]);buf[pos:pos+len(b)]=b;pos+=len(b)
 section(1,len(ss),W(*so));section(2,len(ts),W(*[si(t) for t in ts]))
 section(3,len(ps),b''.join(W(si(sig((r,*a))),ti(r),lo[a]) for r,a in ps))
 section(5,len(ms),b''.join(H(ti(c),pi(p))+W(si(n)) for c,n,p in ms))
 section(6,len(cs),b''.join(W(ti(c),1,ti(classes[c][0]),lo[classes[c][1]],0xffffffff,dirs.get(c,0),cd[c],0) for c in cs))
 assert pos==data
 align();mp=len(buf);block(0x1000,1)
 put(W(len(maps))+b''.join(H(t,0)+W(n,o) for t,n,o in sorted(maps,key=lambda x:x[2])))
 buf[:8]=b'dex\n035\0';buf[32:112]=W(len(buf),112,0x12345678,0,0,mp,*header[:6],0,0,*header[6:],len(buf)-data,data)
 buf[12:32]=hashlib.sha1(buf[32:]).digest();buf[8:12]=W(zlib.adler32(buf[12:]))
 return bytes(buf)
