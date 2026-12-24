const fs=require('fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const el={},db={}
const ctx={document:{getElementById:k=>el[k]??={add(){},style:{},setAttribute(){}}},Option:class{},localStorage:{setItem:(k,v)=>db[k]=v,getItem:k=>db[k]},crypto,setInterval(){},assert,console}
vm.runInNewContext(['data.js','app.js','checks.js'].map(f=>fs.readFileSync(f,'utf8')).join(';\n'),ctx)
