const fs=require('fs'),vm=require('vm');const R=require('path').join(__dirname,'../../js/');
const el=()=>new Proxy(function(){},{get:(t,k)=>k==='classList'?{add(){},remove(){},toggle(){},contains(){return false}}:k==='style'?{setProperty(){}}:k==='getContext'?()=>new Proxy({},{get:()=>()=>({})}):k==='querySelectorAll'?()=>[]:k===Symbol.toPrimitive?()=>'':el(),set:()=>true,apply:()=>el()});
const ctx={console,Math,JSON,Date,setInterval(){},setTimeout(){},clearInterval(){},requestAnimationFrame(){},performance:{now:()=>0},localStorage:{getItem(){return null},setItem(){}},navigator:{},screen:{},innerWidth:393,innerHeight:852,addEventListener(){},location:{search:''},Image:function(){},ResizeObserver:function(){return{observe(){}}},DOMMatrix:function(){}};
ctx.window=ctx;ctx.document={getElementById:()=>el(),createElement:()=>el(),querySelector:()=>el(),querySelectorAll:()=>[],documentElement:el(),body:el(),addEventListener(){},fonts:{ready:{then(){}}}};
vm.createContext(ctx);
for(const f of process.argv.slice(2)){try{vm.runInContext(fs.readFileSync(R+f+'.js','utf8'),ctx,{filename:f})}catch(e){console.log('ERR',f,String(e).slice(0,200))}}
module.exports=ctx;
