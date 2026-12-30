const fs=require('fs'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'../app/assets/index.html'),'utf8');
const m=html.match(/<script>([\s\S]*)<\/script>/);
if(!m){console.error('no script');process.exit(1)}
const body=fs.readFileSync(path.join(__dirname,'mafia-body.js'),'utf8');
// DOM stubs
const els={};
function mkEl(){return{innerHTML:'',textContent:'',value:'',style:{},classList:{toggle(){},add(){},remove(){}},appendChild(){},remove(){},setPointerCapture(){},getContext(){return{clearRect(){},beginPath(){},arc(){},fill(){},moveTo(){},lineTo(){},stroke(){},fillRect(){},fillText(){},roundRect(){}}},click(){}}}
global.document={querySelector(s){return els[s]||(els[s]=mkEl())},querySelectorAll(){return[]},createElement(){return mkEl()},body:mkEl()};
const store={};
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>{store[k]=v},removeItem:k=>{delete store[k]},clear:()=>{}};
global.window=global;global.scrollTo=()=>{};
global.navigator={};
global.prompt=()=>null;global.confirm=()=>true;
global.AndroidBridge=undefined;
// syntax check first
try{new Function(m[1]);console.log('JS syntax OK')}catch(e){console.error('JS SYNTAX FAIL',e.message);process.exit(1)}
eval(m[1]+'\n'+body);
process.exit(typeof __fail!=='undefined'&&__fail?1:0);
