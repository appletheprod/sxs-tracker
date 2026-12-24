from native import build,pkg
from dex import H,W,pack
import io,struct,zipfile,hashlib,datetime,sys,os
from pathlib import Path
from cryptography.hazmat.primitives.asymmetric import rsa,padding
from cryptography.hazmat.primitives import hashes,serialization as ser
from cryptography import x509
def manifest(qa=False):
 ids={'label':0x01010001,'name':0x01010003,'exported':0x01010010,'minSdkVersion':0x0101020c,'versionCode':0x0101021b,'versionName':0x0101021c,'targetSdkVersion':0x01010270,'allowBackup':0x01010280}
 if not qa:ids['icon']=0x01010002
 ids=dict(sorted(ids.items(),key=lambda item:item[1]))
 if qa:ids['targetPackage']=0x01010021
 st=list(ids);null=0xffffffff
 def idx(s):
  if s not in st:st.append(s)
  return st.index(s)
 ns=idx('http://schemas.android.com/apk/res/android');prefix=idx('android')
 def chunk(t,h,body):return H(t,8+len(h))+W(8+len(h)+len(body))+h+body
 def node(t,ext):return chunk(t,W(1,null),ext)
 def tag(n,attrs={},children=b''):
  a=b''
  for k,v in sorted(attrs.items(),key=lambda kv:ids.get(kv[0],0)):
   if k=='icon':t,d=1,v
   elif type(v)==bool:t,d=18,null if v else 0
   elif type(v)==int:t,d=16,v
   else:t,d=3,idx(v)
   a+=W(ns if k in ids else null,idx(k),d if t==3 else null,8+(t<<24),d)
  x=W(null,idx(n))
  return node(0x102,x+H(20,20,len(attrs),0,0,0)+a)+children+node(0x103,x)
 def intent(action,launcher=False):
  return tag('intent-filter',{},tag('action',{'name':'android.intent.action.'+action})+(tag('category',{'name':'android.intent.category.LAUNCHER'}) if launcher else b''))
 body=tag('manifest',{'package':pkg,'versionCode':10,'versionName':'2.6.0'},
 tag('uses-sdk',{'minSdkVersion':26,'targetSdkVersion':34})+
 tag('uses-permission',{'name':'android.permission.POST_NOTIFICATIONS'})+
 tag('uses-permission',{'name':'android.permission.RECEIVE_BOOT_COMPLETED'})+
 tag('application',{'icon':0x7f010000,'label':'Sword x Staff EXP','allowBackup':False},
 tag('activity',{'name':'.Main','exported':True},intent('MAIN',True))+
 tag('receiver',{'name':'.Reminder','exported':False},intent('BOOT_COMPLETED')+intent('MY_PACKAGE_REPLACED'))))
 if qa:
  body=tag('manifest',{'package':'vn.sx.bed.test','versionCode':1},
   tag('uses-sdk',{'minSdkVersion':26,'targetSdkVersion':34})+
   tag('instrumentation',{'name':'vn.sx.bed.test.Probe','targetPackage':pkg})+
   tag('application',{'label':'SXS QA','allowBackup':False}))
 raw=b'';offsets=[]
 for s in st:
  offsets.append(len(raw));raw+=H(len(s))+s.encode('utf-16le')+b'\0\0'
 raw+=bytes(-len(raw)%4)
 pool=chunk(1,W(len(st),0,0,28+4*len(st),0),W(*offsets)+raw)
 return chunk(3,b'',pool+chunk(0x180,b'',W(*ids.values()))+node(0x100,W(prefix,ns))+body+node(0x101,W(prefix,ns)))
def digest(*parts):
 def sha(b):return hashlib.sha256(b).digest()
 chunks=[p[i:i+1048576] for p in parts for i in range(0,len(p),1048576)]
 return sha(b'\x5a'+W(len(chunks))+b''.join(sha(b'\xa5'+W(len(c))+c) for c in chunks))
def sign(z,keyfile):
 if not keyfile.exists():
  key=rsa.generate_private_key(public_exponent=65537,key_size=3072)
  with os.fdopen(os.open(keyfile,os.O_WRONLY|os.O_CREAT|os.O_EXCL,0o600),'wb') as f:f.write(key.private_bytes(ser.Encoding.PEM,ser.PrivateFormat.PKCS8,ser.NoEncryption()))
 key=ser.load_pem_private_key(keyfile.read_bytes(),password=None)
 name=x509.Name([x509.NameAttribute(x509.NameOID.COMMON_NAME,'Sword Staff Personal Tracker')])
 cert=x509.CertificateBuilder().subject_name(name).issuer_name(name).public_key(key.public_key()).serial_number(2).not_valid_before(datetime.datetime(2025,1,1)).not_valid_after(datetime.datetime(2055,1,1)).sign(key,hashes.SHA256()).public_bytes(ser.Encoding.DER)
 public=key.public_key().public_bytes(ser.Encoding.DER,ser.PublicFormat.SubjectPublicKeyInfo)
 off=int.from_bytes(z[-6:-2],'little');head,cd,eo=z[:off],z[off:-22],z[-22:]
 def lp(b):return W(len(b))+b
 def record(b):return lp(lp(W(0x0103)+lp(b)))
 data=record(digest(head,cd,eo))+lp(lp(cert))+lp(b'')
 sig=key.sign(data,padding.PKCS1v15(),hashes.SHA256())
 signer=lp(data)+record(sig)+lp(public)
 pair=W(0x7109871a)+lp(lp(signer))
 payload=pack('Q',len(pair))+pair
 size=pack('Q',len(payload)+24)
 block=size+payload+size+b'APK Sig Block 42'
 return head+block+cd+eo[:16]+W(off+len(block))+eo[20:]
if __name__=='__main__':
 z=io.BytesIO()
 with zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED) as f:
  f.writestr('AndroidManifest.xml',manifest());f.writestr('classes.dex',build())
  from icon_resources import resources
  info=zipfile.ZipInfo('resources.arsc')
  align_pad=-(z.tell()+30+len(info.filename))%4
  if align_pad:info.extra=H(0xcafe,align_pad)+bytes(align_pad)
  f.writestr(info,resources(pkg))
  f.write('assets/logo.png','res/mipmap/launcher.png')
  for p in sorted(Path('assets').glob('*')):
   if not p.name.startswith('.') and p.name!='moon.png':f.write(p)
 out=Path(sys.argv[1] if len(sys.argv)>1 else 'Sword-Staff.apk')
 out.write_bytes(sign(z.getvalue(),Path(os.environ.get('SXS_SIGNING_KEY','../tracker-signing.pem'))))
 print(out,out.stat().st_size)
