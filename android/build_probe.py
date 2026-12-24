"""Build the separate instrumentation APK. Run from android/ with the app signing key."""
import io,os,zipfile,importlib
from pathlib import Path
import package,dex
importlib.reload(dex)
from dex import *
T='Lvn/sx/bed/test/Probe;'; Base='Landroid/app/Instrumentation;'
Client='Lvn/sx/bed/test/Client;'; WC='Landroid/webkit/WebViewClient;'
CB='Landroid/webkit/ValueCallback;'; WV='Landroid/webkit/WebView;'
Act='Landroid/app/Activity;'; View='Landroid/view/View;'; Group='Landroid/view/ViewGroup;'
S='Ljava/lang/String;'; I='I'; V='V'; B='Landroid/os/Bundle;'
C='Landroid/content/Context;'; Intent='Landroid/content/Intent;'
m=method
for name,parent,interfaces in [(T,Base,()),(Client,WC,(CB,))]:
 cls(name,parent,interfaces)
 fn(m(name,'<init>',V),1);call('d',m(parent,'<init>',V),0);end()
fn(m(T,'onCreate',V,B),2)
call('b',m(Base,'onCreate',V,B),0,1)
call('v',m(Base,'start',V),0);end()
fn(m(T,'onStart',V),5)
new(0,Intent);call('d',m(Intent,'<init>',V),0)
string(1,'vn.sx.bed');string(2,'vn.sx.bed.Main')
call('v',m(Intent,'setClassName',Intent,S,S),0,1,2)
const(1,0x10008000);call('v',m(Intent,'addFlags',Intent,I),0,1)
call('v',m(Base,'startActivitySync',Act,Intent),4,0);end()
fn(m(T,'callActivityOnCreate',V,Act,B),6)
call('b',m(Base,'callActivityOnCreate',V,Act,B),3,4,5)
const(0,0x01020002);call('v',m(Act,'findViewById',View,I),4,0);result(0);cast(0,Group)
const(1,0);call('v',m(Group,'getChildAt',View,I),0,1);result(0);cast(0,WV)
new(1,Client);call('d',m(Client,'<init>',V),1)
call('v',m(WV,'setWebViewClient',V,WC),0,1);end()
fn(m(Client,'onPageFinished',V,WV,S),4)
string(0,Path('probe.js').read_text());call('v',m(WV,'evaluateJavascript',V,S,CB),2,0,1);end()
fn(m(Client,'onReceiveValue',V,'Ljava/lang/Object;'),3)
string(0,'SXSProbe');cast(2,S);call('s',m('Landroid/util/Log;','i',I,S,S),0,2);end()
stream=io.BytesIO()
with zipfile.ZipFile(stream,'w') as z:
 z.writestr('AndroidManifest.xml',package.manifest(qa=True))
 z.writestr('classes.dex',build())
key=Path(os.environ['SXS_SIGNING_KEY'])
assert key.is_file()
Path('SXS-Probe.apk').write_bytes(package.sign(stream.getvalue(),key))
