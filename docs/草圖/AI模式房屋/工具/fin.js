const {dec,enc}=require("./png.js"),fs=require("fs");const J={};const N="guild inn tavern smith tailor shop clinic stable station gate office_1 office_2 office_3 office_4 home_1 home_2 home_3 home_4 bluehouse redhouse longhouse chief temple".split(" ");
const M=[];
for(const n of N){let {W,H,px}=dec(fs.readFileSync("out/"+(n=="office_1"?"office_1b":n)+".png"));px=Buffer.from(px);
 if(n=="office_1"){const cut=new Set([10,11,12,13,56,57,58,59]);const w=W-cut.size,q=Buffer.alloc(w*H*4);for(let y=0;y<H;y++){let k=0;for(let x=0;x<W;x++)if(!cut.has(x)){px.copy(q,(y*w+k)*4,(y*W+x)*4,(y*W+x)*4+4);k++}}W=w;px=q}
 let fix=0;const A=(x,y)=>x<0||y<0||x>=W||y>=H||!px[(y*W+x)*4+3];
 for(let pass=0;pass<2;pass++){const ch=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;if(!px[i+3])continue;const[r,g,b]=[px[i],px[i+1],px[i+2]];if(r>g*1.75&&b>g*1.6&&(A(x-1,y)||A(x+1,y)||A(x,y-1)||A(x,y+1)))ch.push([i,r+b>260])}for(const[i,t]of ch){fix++;if(t)px[i+3]=0;else{px[i]=63;px[i+1]=38;px[i+2]=49}}}
 // 邊上裁掉空欄
 let l=W,r=-1,t=H,b=-1;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(px[(y*W+x)*4+3]){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}const w=r-l+1,h=b-t+1,q=Buffer.alloc(w*h*4);for(let y=0;y<h;y++)px.copy(q,y*w*4,((y+t)*W+l)*4,((y+t)*W+l+w)*4);
 const im=enc(w,h,q);fs.writeFileSync("fin/"+n+".png",im);J[n]=[w,h,"data:image/png;base64,"+im.toString("base64")];const o=dec(fs.readFileSync("refs/"+n+".png"));M.push({n,W:w,H:h,px:q});console.log(n,(o.W-80)/10+"x"+(o.H-80)/10,"->",w+"x"+h,"修",fix)}
fs.writeFileSync("vil/icons/nb.json",JSON.stringify(J));
const z=3,cw=6*300,rh=300,R=Math.ceil(M.length/6),S=Buffer.alloc(cw*rh*R*4);for(let i=0;i<S.length;i+=4)S.set([150,200,120,255],i);M.forEach((m,i)=>{for(let y=0;y<m.H*z;y++)for(let x=0;x<m.W*z;x++){const k=((y/z|0)*m.W+(x/z|0))*4;if(m.px[k+3])S.set(m.px.subarray(k,k+4),(((i/6|0)*rh+rh-10-m.H*z+y)*cw+(i%6)*300+10+x)*4)}});fs.writeFileSync("cmp.png",enc(cw,rh*R,S));
