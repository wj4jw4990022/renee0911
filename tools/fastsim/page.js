// 只算不演（方絢 12/25）：讓真的遊戲程式在看不到的瀏覽器裡跑，時鐘用假的一格一格往前推，不等、不畫。
// 測試專用：遊戲不會載入 tools/ 裡的檔案，正式版沒有這個東西。說明見 README.md
// 打怪的規則一條都沒有另外寫；喝藥、技能、撤退、紮營過夜、找朋友，全部是遊戲自己的程式在決定。
const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require(process.env.PLAYWRIGHT||'playwright');
const MIME={html:'text/html',js:'text/javascript',css:'text/css',png:'image/png',json:'application/json',woff2:'font/woff2',webmanifest:'application/manifest+json'};
exports.serve=(root,port)=>new Promise(r=>{const s=http.createServer((q,a)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(/(sw|opening)\.js$|\.(mp3|ogg|wav|m4a|woff2)$|\/sfx\//.test(f)||!fs.existsSync(f)){a.writeHead(404);return a.end();}a.writeHead(200,{'content-type':MIME[f.split('.').pop()]||'application/octet-stream','cache-control':'max-age=3600'});fs.createReadStream(f).pipe(a);}).listen(port,()=>r(s));});
exports.CLOCK=`(()=>{const seed0=+(new URLSearchParams(location.search).get('seed')||1);let a=seed0>>>0;Math.random=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};
let vt=0;const D0=Date.now(),RD=Date;let q=[],T=[],id=1;const RT=window.setTimeout.bind(window);
performance.now=()=>vt;Date=class extends RD{constructor(...x){x.length?super(...x):super(D0+vt);}static now(){return D0+vt;}};
window.requestAnimationFrame=f=>{q.push([++id,f]);return id;};window.cancelAnimationFrame=i=>{q=q.filter(x=>x[0]!==i);};
window.setTimeout=(f,ms,...x)=>{T.push({i:++id,t:vt+(+ms||0),f,x});return id;};window.setInterval=(f,ms,...x)=>{T.push({i:++id,t:vt+Math.max(4,+ms||0),f,x,ev:Math.max(4,+ms||0)});return id;};
window.clearTimeout=window.clearInterval=i=>{T=T.filter(x=>x.i!==i);};
window.__err=[];const E=e=>{if(__err.length<20)__err.push(String(e&&e.stack||e).slice(0,300));};
window.__step=(ms)=>{vt+=ms;const due=T.filter(x=>x.t<=vt);if(due.length){T=T.filter(x=>x.t>vt||x.ev);for(const x of due){if(x.ev)x.t=vt+x.ev;try{typeof x.f==='function'&&x.f(...x.x);}catch(e){E(e);}}}
 const L=q;q=[];for(const x of L){try{x[1](vt);}catch(e){E(e);}}};
if(!/nostub/.test(location.search)){const grad={addColorStop(){}};const real=HTMLCanvasElement.prototype.getContext;const mk=c=>{const st={canvas:c};const id2={a:1,b:0,c:0,d:1,e:0,f:0};
 const fn={measureText:s=>({width:String(s).length*8,actualBoundingBoxAscent:8,actualBoundingBoxDescent:2}),createLinearGradient:()=>grad,createRadialGradient:()=>grad,createPattern:()=>({setTransform(){}}),getTransform:()=>id2,getImageData:(x,y,w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray((w.width||w)*(h||w.height)*4)}),isPointInPath:()=>false,getLineDash:()=>[]};
 const no=()=>{};['save','restore','fillRect','clearRect','strokeRect','beginPath','closePath','moveTo','lineTo','arc','arcTo','ellipse','rect','roundRect','fill','stroke','clip','translate','scale','rotate','transform','setTransform','resetTransform','drawImage','fillText','strokeText','putImageData','quadraticCurveTo','bezierCurveTo','setLineDash'].forEach(k=>fn[k]=no);return Object.assign(st,fn);};
 HTMLCanvasElement.prototype.getContext=function(k){return k==='2d'?(this.__c||(this.__c=mk(this))):null;};HTMLCanvasElement.prototype.toDataURL=()=>'data:,';}
})()`;
exports.open=async(b,port,start,seed)=>{if(!b.__c){b.__c=await b.newContext({viewport:{width:393,height:852}});}const p=await b.__c.newPage();await p.addInitScript(exports.CLOCK);await p.goto(`http://127.0.0.1:${port}/index.html?start=${start}&seed=${seed}`,{waitUntil:'load'});return p;};
exports.chromium=chromium;
