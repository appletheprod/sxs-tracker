"""Restricted test interpreter for the alarm paths inside our built DEX.
Android system services are simulated. This is not a device test."""
from verify import programs,ss,ts,ms
prefs={}
now=1_800_000_000_000
scheduled=None
allowed=True
posts=[]
def run(name,*args):
 global scheduled
 n,ins,w=programs[name];r=[None]*(n-ins)+['this',*args]
 assert len(r)==n
 i=0;result=None
 while i<len(w):
  op=w[i]&255;v=w[i]>>8;i+=1
  if op==14:return
  if op in [15,16,17]:return r[v]
  if op in [10,11,12]:r[v]=result;continue
  a=w[i];i+=1
  if op==20:r[v]=a+(w[i]<<16);i+=1
  elif op==22:r[v]=a
  elif op==26:r[v]=ss[a]
  elif op==28:r[v]=ts[a]
  elif op==31:assert r[v]==ts[a]
  elif op==34:r[v]={'type':ts[a]}
  elif op==49:
   x,y=r[a&255],r[a>>8];r[v]=int(x>y)-int(x<y)
  elif op in [56,61]:
   if (r[v]==0 if op==56 else r[v]<=0):i+=a-2
  elif 110<=op<=114:
   target,method,(ret,params)=ms[a]
   regs=[(w[i]>>(j*4))&15 for j in range(4)]+[v&15];i+=1
   vals=[r[j] for j in regs[:v>>4]]
   obj=None if op==113 else vals.pop(0)
   if method=='getSystemService':result={'notification':'Landroid/app/NotificationManager;','alarm':'Landroid/app/AlarmManager;'}[vals[0]]
   elif method=='getSharedPreferences':result=prefs
   elif method=='edit':result=prefs
   elif method in ['putLong','putString']:obj[vals[0]]=vals[1]
   elif method in ['getLong','getString']:result=obj.get(vals[0],vals[1])
   elif method=='remove':obj.pop(vals[0],None)
   elif method=='currentTimeMillis':result=now
   elif method=='areNotificationsEnabled':result=allowed
   elif method in ['apply','createNotificationChannel']:pass
   elif method=='<init>':obj['args']=vals
   elif method in ['getActivity','getBroadcast']:
    assert vals[2]['args'][1]==('Lvn/sx/bed/Main;' if method=='getActivity' else 'Lvn/sx/bed/Reminder;')
    result=method
   elif method=='cancel':
    if obj=='Landroid/app/AlarmManager;':scheduled=None
   elif method=='setAndAllowWhileIdle':
    assert vals[0]==0 and vals[3]=='getBroadcast'
    scheduled=vals[1]
   elif method.startswith('set'):obj[method]=vals[0]
   elif method=='build':result=obj
   elif method=='notify':
    assert vals[1]['setContentIntent']=='getActivity'
    posts.append(vals[1]['setContentText'])
   else:raise AssertionError(method)
  else:raise AssertionError(op)
 raise AssertionError('fell through')
def plan(t,msg='lv101',expiry=now+1000000):
 run('schedule',t,None,msg,expiry,None)
 assert scheduled==(t or None)
 assert run('pendingAt')==t
def receive():
 global scheduled
 scheduled=None
 run('onReceive','context','broadcast')
plan(now+60000)
# Simulate only prefs surviving a reboot.
receive();assert not posts and scheduled==now+60000
now+=59999;receive();assert not posts and scheduled==now+1
now+=1;receive();assert posts==['lv101'] and scheduled==None
receive();assert len(posts)==1
plan(now+1);plan(0);now+=2;receive();assert len(posts)==1
plan(now+5);plan(now+20,'lv102')
now+=5;receive();assert scheduled==now+15 and len(posts)==1
now+=20;receive();assert posts[-1]=='lv102' and len(posts)==2
plan(now+1,'expired',now+2);now+=3;receive();assert len(posts)==2
allowed=False;plan(now+1,'lv103');now+=2;receive();assert len(posts)==2 and run('pendingAt')==now-1
allowed=True;receive();receive();assert posts==['lv101','lv102','lv103']
print('PASS: DEX schedule, early, due, reboot simulation, duplicate, cancellation, replacement, expiry and permission paths')
