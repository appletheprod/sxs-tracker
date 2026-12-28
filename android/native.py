from dex import *
A='Lvn/sx/bed/Main;';R='Lvn/sx/bed/Reminder;';Act='Landroid/app/Activity;';Rec='Landroid/content/BroadcastReceiver;'
C='Landroid/content/Context;';S='Ljava/lang/String;';O='Ljava/lang/Object;';K='Ljava/lang/Class;';Run='Ljava/lang/Runnable;'
V='V';Z='Z';I='I';J='J';Wv='Landroid/webkit/WebView;';Ws='Landroid/webkit/WebSettings;'
P='Landroid/content/SharedPreferences;';E='Landroid/content/SharedPreferences$Editor;'
Intent='Landroid/content/Intent;';PI='Landroid/app/PendingIntent;';Am='Landroid/app/AlarmManager;';Nm='Landroid/app/NotificationManager;'
Nc='Landroid/app/NotificationChannel;';B='Landroid/app/Notification$Builder;';N='Landroid/app/Notification;';Seq='Ljava/lang/CharSequence;'
pkg='vn.sx.bed';m=method
def create(r,c,args=(),regs=()):
 new(r,c);call('d',m(c,'<init>',V,*args),r,*regs)
def service(ctx,r,key,t):
 string(r,key);call('v',m(C,'getSystemService',O,S),ctx,r);result(r);cast(r,t)
def prefs(ctx):
 string(0,'sx');const(1,0);call('v',m(C,'getSharedPreferences',P,S,I),ctx,0,1);result(0)
def edit():call('i',m(P,'edit',E),0);result(0)
def write(k,r):
 string(1,k);call('i',m(E,'putString',E,S,S),0,1,r)
def apply():call('i',m(E,'apply',V),0)
def read(k,r):
 string(1,k);string(2,'');call('i',m(P,'getString',S,S,S),0,1,2);result(r)
def pending(ctx,activity=False):
 ref(0x1c,4,A if activity else R)
 create(3,Intent,(C,K),(ctx,4))
 const(4,19);const(5,0x0c000000)
 call('s',m(PI,'getActivity' if activity else 'getBroadcast',PI,C,I,Intent,I),ctx,4,3,5);result(3)
def alarm(ctx,lo):
 pending(ctx);service(ctx,4,'alarm',Am)
 call('v',m(Am,'cancel',V,PI),4,3)
 op(0x0516,0);op(0x0731,lo+256*5);branch('done',7)
 const(5,0)
 call('v',m(Am,'setAndAllowWhileIdle',V,I,J,PI),4,5,lo,lo+1,3)
def constructor(c,b,iface=()):
 cls(c,b,iface);fn(m(c,'<init>',V),1);call('d',m(b,'<init>',V),0);end()
constructor(A,Act,(Run,))
constructor(R,Rec)
# System document picker. Keep the pending callback on this activity's WebView.
Chrome='Landroid/webkit/WebChromeClient;';Picker='Lvn/sx/bed/Picker;'
Params='Landroid/webkit/WebChromeClient$FileChooserParams;';Callback='Landroid/webkit/ValueCallback;'
View='Landroid/view/View;';Uri='Landroid/net/Uri;';picker_id=901
constructor(Picker,Chrome)
fn(m(Picker,'onShowFileChooser',Z,Wv,Callback,Params),9)
string(0,'android.intent.action.OPEN_DOCUMENT');create(1,Intent,(S,),(0,))
string(0,'android.intent.category.OPENABLE');call('v',m(Intent,'addCategory',Intent,S),1,0)
string(0,'image/*');call('v',m(Intent,'setType',Intent,S),1,0)
call('v',m(View,'getContext',C),6);result(2);cast(2,Act)
call('v',m(View,'setTag',V,O),6,7)
const(3,picker_id);call('v',m(Act,'startActivityForResult',V,Intent,I),2,1,3)
const(0,1);op(15)
fn(m(A,'onActivityResult',V,I,I,Intent),10)
call('b',m(Act,'onActivityResult',V,I,I,Intent),6,7,8,9)
const(0,picker_id);branch('done',0x70,0x33)
call('v',m(Act,'findViewById',View,I),6,0);result(0);branch('done',0)
call('v',m(View,'getTag',O),0);result(1);branch('done',1);cast(1,Callback)
const(2,0);call('v',m(View,'setTag',V,O),0,2)
const(3,-1);branch('reply',0x83,0x33);branch('reply',9)
call('v',m(Intent,'getData',Uri),9);result(3);branch('reply',3)
call('v',m(Uri,'getScheme',S),3);result(4);string(5,'content')
call('v',m(S,'equals',Z,O),5,4);result(4,'i');branch('reply',4)
const(4,1);ref(0x23,0x42,'['+Uri);const(4,0);op(0x034d,0x0402)
label('reply');call('i',m(Callback,'onReceiveValue',V,O),1,2)
label('done');end()

Bundle='Landroid/os/Bundle;'
fn(m(A,'onCreate',V,Bundle),8)
call('b',m(Act,'onCreate',V,Bundle),6,7)
const(0,1);call('v',m(Act,'requestWindowFeature',Z,I),6,0)
create(0,Wv,(C,),(6,))
const(1,picker_id);call('v',m(View,'setId',V,I),0,1)
create(1,Picker);call('v',m(Wv,'setWebChromeClient',V,Chrome),0,1)
call('v',m(Wv,'getSettings',Ws),0);result(1)
const(2,1);call('v',m(Ws,'setJavaScriptEnabled',V,Z),1,2)
const(2,0)
for name in ['setAllowContentAccess','setAllowFileAccess','setAllowUniversalAccessFromFileURLs','setAllowFileAccessFromFileURLs']:
 call('v',m(Ws,name,V,Z),1,2)
string(2,'Tracker');call('v',m(Wv,'addJavascriptInterface',V,O,S),0,6,2)
call('v',m(Act,'setContentView',V,'Landroid/view/View;'),6,0)
string(2,'file:///android_asset/index.html');call('v',m(Wv,'loadUrl',V,S),0,2);end()
fn(m(A,'read',S),5,True);prefs(4);read('data',3);op(0x0311)
fn(m(A,'write',V,S),6,True);prefs(4);edit();write('data',5);apply();end()
fn(m(A,'allowed',Z),4,True);service(3,0,'notification',Nm);call('v',m(Nm,'areNotificationsEnabled',Z),0);result(0,'i');op(15)
fn(m(A,'ask',V),2,True);call('v',m(Act,'runOnUiThread',V,Run),1,1);end()
fn(m(A,'run',V),6)
const(1,1);ref(0x23,0x10,'['+S);string(2,'android.permission.POST_NOTIFICATIONS');const(3,0);op(0x024d,0x0300)
call('v',m(Act,'requestPermissions',V,'['+S,I),5,0,1);end()
fn(m(A,'settings',V),6,True)
string(1,'android.settings.APP_NOTIFICATION_SETTINGS');create(0,Intent,(S,),(1,))
string(1,'android.provider.extra.APP_PACKAGE');string(2,pkg);call('v',m(Intent,'putExtra',Intent,S,S),0,1,2)
call('v',m(Act,'startActivity',V,Intent),5,0);end()
fn(m(A,'pendingAt',J),6,True)
prefs(5);string(1,'at');op(0x0216,0);call('i',m(P,'getLong',J,S,J),0,1,2,3);result(2,'w');op(0x0210)
fn(m(A,'schedule',V,J,S,J),16,True)
prefs(10);edit();write('body',13)
string(1,'at');call('i',m(E,'putLong',E,S,J),0,1,11,12)
string(1,'until');call('i',m(E,'putLong',E,S,J),0,1,14,15);apply()
service(10,4,'notification',Nm);const(5,19);call('v',m(Nm,'cancel',V,I),4,5)
alarm(10,11);label('done');end()
fn(m(R,'onReceive',V,C,Intent),15)
prefs(13);string(1,'at');op(0x0216,0);call('i',m(P,'getLong',J,S,J),0,1,2,3);result(8,'w')
op(0x0431,0x0208);branch('done',4)
call('s',m('Ljava/lang/System;','currentTimeMillis',J));result(5,'w')
op(0x0431,0x0508);branch('fire',4,0x3d)
alarm(13,8);end()
label('fire')
string(1,'until');op(0x0216,0);call('i',m(P,'getLong',J,S,J),0,1,2,3);result(2,'w')
op(0x0431,0x0502);branch('done',4,0x3d)
service(13,11,'notification',Nm);call('v',m(Nm,'areNotificationsEnabled',Z),11);result(1,'i');branch('done',1)
read('body',10);edit();string(1,'at');call('i',m(E,'remove',E,S),0,1);apply()
pending(13,True)
string(1,'levels');string(2,'Sword x Staff');const(4,4)
create(0,Nc,(S,Seq,I),(1,2,4));call('v',m(Nm,'createNotificationChannel',V,Nc),11,0)
create(0,B,(C,S),(13,1))
const(4,0x0108009b);const(5,1)
for name,t,r in [('setContentTitle',Seq,2),('setContentText',Seq,10),('setSmallIcon',I,4),('setAutoCancel',Z,5),('setContentIntent',PI,3)]:
 call('v',m(B,name,B,t),0,r)
call('v',m(B,'build',N),0);result(0);const(1,19);call('v',m(Nm,'notify',V,I,N),11,1,0)
label('done');end()
if __name__=='__main__':open('classes.dex','wb').write(build())
