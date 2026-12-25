// §C3 兩隻魔王的圖和動作【v23.43】（方絢 12/24 選：骸骨魔王＝大骨角犀牛、深淵魔王＝獨眼巨魔；草圖和過程在專案資料夾 魔王重畫草圖_1224、改動日誌）
//   用程式一格一格畫（1 格＝1 世界單位，跟怪物同比例），七個動作：平常、走路、蓄力、攻擊、被打中、大笑、倒下，每個 4 張；畫過的收在快取。
//   'boneking'＝骸骨魔王、'bonekingrv'＝復活的骸骨魔王、'abyss'＝深淵魔王。map.js 的 monCanvas、drawMonster、monHalf、monH 遇到這三個就來這裡拿。
const BOSSART = (() => {
const OL = MON_OUT, FW = 100, FH = 76, FG = 70, FC = 52;   // 一張圖 100×76 格；腳底在第 70 列、身體中心在第 52 行；圖面向左
const mix = monMix, HB = ['#b9a58c', '#efe2cc'], BN = ['#b9a58c', '#f7efdf'];
// 一張格子紙：填方塊、橢圓、多邊形、粗線；out()＝最外圈描 2 格
function grid0(w,h){const G=Array.from({length:h},()=>Array(w).fill(null));const o={G,w,h,ox:0,oy:0,
 set(x,y,c){x=Math.round(x+o.ox);y=Math.round(y+o.oy);if(x>=0&&y>=0&&x<w&&y<h)G[y][x]=c;},
 has(x,y){const r=G[Math.round(y+o.oy)];return r&&r[Math.round(x+o.ox)];},
 rect(x,y,W,H,c){for(let j=0;j<H;j++)for(let i=0;i<W;i++)o.set(x+i,y+j,c);},
 ell(cx,cy,rx,ry,c,only){for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++)if(((x-cx)/rx)**2+((y-cy)/ry)**2<=1&&(!only||o.has(x,y)))o.set(x,y,c);},
 poly(P,c){const ys=P.map(p=>p[1]),a=Math.floor(Math.min(...ys)),b=Math.ceil(Math.max(...ys));for(let y=a;y<=b;y++){const X=[];for(let i=0;i<P.length;i++){const[ax,ay]=P[i],[bx,by]=P[(i+1)%P.length];if((ay<=y+.5&&by>y+.5)||(by<=y+.5&&ay>y+.5))X.push(ax+(y+.5-ay)*(bx-ax)/(by-ay));}X.sort((p,q)=>p-q);for(let k=0;k+1<X.length;k+=2)for(let x=Math.ceil(X[k]-.5);x<=Math.floor(X[k+1]-.5);x++)o.set(x,y,c);}},
 line(x0,y0,x1,y1,c,t=1){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;for(let a=0;a<t;a++)for(let b=0;b<t;b++)o.set(x+a-(t>>1),y+b-(t>>1),c);}},
 out(){const S=G.map(r=>r.slice());for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!S[y][x]){let n=0;for(let dy=-2;dy<=2&&!n;dy++)for(let dx=-2;dx<=2;dx++)if(Math.abs(dx)+Math.abs(dy)<=3&&S[y+dy]&&S[y+dy][x+dx]){n=1;break;}if(n)G[y][x]=OL;}return o;},
};return o;}
const S2=(g,x,y,a,b,T)=>{g.ell(x,y,a,b,T[0]);g.ell(x-1,y-1,a-1.6,b-1.6,T[1]);};
// 描外框前先把部位之間的窄縫用旁邊的顏色補滿：兩格粗的深色線只會在最外圈（方絢 12/24）
function finish(g){const{G,w,h}=g,near=(A,x,y,q)=>{for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if(Math.abs(i)+Math.abs(j)<=3){const Y=y+j,X=x+i,v=Y>=0&&X>=0&&Y<h&&X<w?A[Y][X]:0;if(!!v===q)return true;}return false;};
 for(let t=0;t<2;t++){const D=G.map((r,y)=>r.map((c,x)=>c||near(G,x,y,true)?1:0)),fill=[];
  const O=D.map(r=>r.map(()=>0)),st=[[0,0]];while(st.length){const[x,y]=st.pop();if(x<0||y<0||x>=w||y>=h||O[y][x]||D[y][x])continue;O[y][x]=1;st.push([x+1,y],[x-1,y],[x,y+1],[x,y-1]);}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!G[y][x]&&!near(O,x,y,true)&&y<FG&&!(g.nf&&x>=g.nf[0]&&x<=g.nf[1]&&y<=g.nf[2]))fill.push([x,y]);
  fill.forEach(([x,y])=>{let b=99,c=null;for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++){const v=G[y+j]&&G[y+j][x+i];if(v&&v!==OL&&i*i+j*j<b){b=i*i+j*j;c=v;}}if(c)g.pend=(g.pend||[]).concat([[x,y,c]]);});
  (g.pend||[]).forEach(([x,y,c])=>{G[y][x]=g.sh&&g.sh[c]||c;});g.pend=null;}
 const B=G.map(r=>r.map(c=>!!c));g.out();g.ring=G.map((r,y)=>r.map((c,x)=>c&&!B[y][x]));return g;}
function fhorn(g,x,y,s,C,z=1){const p=(a,b)=>[x+s*a*z,y+b*z];g.poly([p(-3,3),p(3,5),p(10,1),p(13,-6),p(11,-12),p(8,-6),p(4,-3)],C[1]);g.poly([p(1,5),p(4,5),p(10,1),p(13,-6),p(12,-9),p(10,-4),p(6,0)],C[0]);}
const nToes=(g,x,y,n=3,d=4,c=HB[1])=>{for(let i=0;i<n;i++)g.rect(Math.round(x+(i-(n-1)/2)*d)-1,y,2,2,c);};
// ---------- 兩隻共用的身體：大圓頭、小身體、大拳頭 ----------
// 每個動作 4 張：b＝往下沉幾格、l＝往旁邊歪幾格
const cp=(k,f)=>({idle:{b:[0,1,1,0][f&3],l:0},walk:{b:[0,1,0,1][f&3],l:[-1,0,1,0][f&3]},wind:{b:-2+(f&1),l:0},hit:{b:6+(f&1),l:-5},hurt:{b:[3,1,2,1][f&3],l:[6,4,5,3][f&3]},laugh:{b:[0,-3,0,-3][f&3],l:0},down:{b:15,l:0}})[k];
function cFist(g,x,y,T,o={}){g.ell(x,y,9.4,8.4,T[0]);S2(g,x,y,8.4,7.4,T);[-3,1,5].forEach(a=>g.rect(x+a-1,y+3,1,3,T[0]));}
function cBody(g,k,f,T,S,o={}){const p=cp(k,f),cx=FC+Math.round(p.l*.3)+(o.dx||0),down=k==='down',b=down?6:Math.max(-1,Math.round(p.b*.5)),st=k==='walk'?(f&1?1:-1)*(f<2?1:-1):0;
 const A={idle:[[-28,59+b],[28,59+b]],walk:[[-28,59+st*2],[28,59-st*2]],wind:[[-34,27+(f&1)],[34,27+(f&1)]],hit:[[-31,61],[3,62]],hurt:[[-29,47+(f&1)*2],[31,45-(f&1)*2]],laugh:[[-17,59+b],[17,59+b]],down:[[-32,61],[32,61]]}[k];if(o.dx){A[0]=[-19,61];A[1]=[26,58+b];}
 [-1,1].forEach(s=>{const u=k==='walk'&&s*st>0?2:0,X=cx+s*(down?14:10);S2(g,X,FG-4-u,8,4.6,T);nToes(g,X,FG-2-u);});
 const ry=down?9:13;g.ell(cx,53+b,20,ry+1,T[0]);S2(g,cx,53+b,19,ry,T);g.ell(cx,57+b,11,down?5:8,S);
 const arms=()=>A.forEach(([a,y],i)=>{const s=i?1:-1,x=cx+a,q=o.hand||T;if(k==='hit'&&i){g.line(cx+17,57,x,y,T[0],10);g.line(cx+17,56,x,y-1,T[1],7);}else if(k!=='down'){g.line(cx+s*18,47+b,x,y-3,T[0],12);g.line(cx+s*18,46+b,x,y-4,T[1],9);}cFist(g,x,y,q);const m=o.band;if(m&&k!=='down'){if(k==='wind'){g.rect(x-s-5,y+9,11,3,m[0]);g.rect(x-s-5,y+9,11,2,m[1]);}else if(k!=='laugh'&&!(k==='hit'&&i)){g.rect(x-s*3-5,y-9,11,3,m[0]);g.rect(x-s*3-5,y-9,11,2,m[1]);}}});
 return{p,cx,by:53+b,arms,front:k==='hit'||k==='laugh'||k==='hurt'||k==='down'||k==='wind',x:cx+Math.round(p.l*.7),y:29+p.b};}
// 嘴巴（up＝獠牙從下面往上長）
function cMouth(g,x,y,k,up){if(k==='wind'||k==='hit'){g.rect(x-9,y-2,19,1,OL);g.rect(x-10,y-1,1,6,OL);g.rect(x+10,y-1,1,6,OL);g.rect(x-9,y-1,19,6,'#a02a34');g.rect(x-9,y+5,19,1,OL);g.rect(x-5,y+3,11,2,'#f0718a');if(up)[-8,6].forEach(a=>g.rect(x+a,y+1,3,4,'#fff'));else [-8,6].forEach(a=>g.rect(x+a,y-1,3,4,'#fff'));}
 else if(k==='laugh'){g.rect(x-10,y-2,21,1,OL);g.rect(x-10,y-1,1,4,OL);g.rect(x+10,y-1,1,4,OL);g.rect(x-9,y-1,19,5,'#a02a34');g.rect(x-9,y-1,19,2,'#fff');g.rect(x-8,y+4,17,1,'#a02a34');g.rect(x-7,y+5,15,1,OL);g.rect(x-4,y+3,9,2,'#f0718a');}
 else if(k==='hurt'){g.rect(x-5,y-1,11,1,OL);g.rect(x-6,y,1,4,OL);g.rect(x+6,y,1,4,OL);g.rect(x-5,y,11,4,'#a02a34');g.rect(x-5,y+4,11,1,OL);}
 else if(k==='down'){g.rect(x-7,y,15,1,OL);g.rect(x+1,y+1,5,5,'#f0718a');}
 else{g.rect(x-9,y,19,1,OL);if(up)[-8,6].forEach(a=>{g.rect(x+a,y-4,3,4,'#fff');g.rect(x+a+1,y-5,1,1,'#fff');});else[-7,5].forEach(a=>{g.rect(x+a,y+1,3,3,'#fff');g.rect(x+a+1,y+4,1,1,'#fff');});}}
// ---------- 深淵魔王：獨眼巨魔（方絢 12/24）----------
// 側向（方絢 12/24「魔王可以」）：頭往左轉，臉往前移；前面的角和耳朵變短，後面的移到頭側面；前面的手在身體後，後面的手疊在前
function tBody(g,k,f,T,S,o={}){const p=cp(k,f),H=k==='hit',cx=FC+Math.round(p.l*.3)+(o.dx||0),down=k==='down',b=down?6:Math.max(-1,Math.round(p.b*.5)),w=k==='walk',st=w?[2,0,-2,0][f&3]:0,up=w?[0,2,0,2][f&3]:0;
 // [前面的手, 後面(靠近我們)的手]
 let A={idle:[[-28,57+b],[21,61+b]],walk:[[-26+st,57-(st>0?2:0)],[21-st,61-(st<0?2:0)]],wind:[[-34,25+(f&1)],[29,29+(f&1)]],hit:[[-31,61],[3,62]],hurt:[[-29,46+(f&1)*2],[26,47-(f&1)*2]],laugh:[[-21,58+b],[10,60+b]],down:[[-32,61],[30,61]]}[k];if(o.dx)A=[[-19,61],[24,58+b]];
 const feet=[[-14,w&&f===1?2:0,st],[7,w&&f===3?2:0,-st]];feet.forEach(([a,u,q])=>{const X=cx+(down?a*1.3:a)+q;S2(g,X,FG-4-u,8,4.6,T);nToes(g,X-3,FG-2-u);});
 const arm=i=>{const[a,y]=A[i],s=i?1:-1,x=cx+a,sx=cx+(i?15:-17);if(H&&i&&!o.dx){g.line(cx+15,57,x,y,T[0],10);g.line(cx+15,56,x,y-1,T[1],7);}else if(!down){g.line(sx,47+b,x,y-3,T[0],i?14:11);g.line(sx,46+b,x,y-4,T[1],i?11:8);}cFist(g,x,y,T);const m=o.band;if(m&&!down&&k!=='laugh'){if(k==='wind'){g.rect(x-s-5,y+9,11,3,m[0]);g.rect(x-s-5,y+9,11,2,m[1]);}else if(!(H&&i&&!o.dx)){g.rect(x-s*2-5,y-10,11,3,m[0]);g.rect(x-s*2-5,y-10,11,2,m[1]);}}};
 arm(0);
 const ry=down?9:13;g.ell(cx,53+b,20,ry+1,T[0]);S2(g,cx,53+b,19,ry,T);g.ell(cx-6,57+b,10,down?5:8,S);
 const late=(H&&!o.dx)||k==='laugh'||k==='wind';
 return{p,cx,by:53+b,back:()=>{if(!late&&!(k==='hurt'))arm(1);},front:()=>{if(late)arm(1);else if(k==='hurt')arm(1);},x:cx+Math.round(p.l*.7)-2,y:29+p.b};}
function cCyc(k,f=0){const g=grid0(FW,FH),R=k==='wind',T=R?['#4a4478','#6a62a4']:['#2c5080','#4478ac'],S=R?'#b0a8d4':'#8cc0d8',c=tBody(g,k,f,T,S,{band:['#d29628','#fac846']}),{cx,by,x,y}=c,q=k==='down'?2:0,F=x-6;
 if(!q){g.poly([[cx-7,by+1],[cx-3,by+6],[cx-7,by+11],[cx-11,by+6]],'#7a3ac0');g.poly([[cx-7,by+3],[cx-5,by+6],[cx-7,by+9],[cx-9,by+6]],'#c678ff');}
 c.back();
 fhorn(g,x-15,y-7,-1,HB,.92);g.poly([[x-19,y+3],[x-19,y+8],[x-26,y+3+q]],T[0]);
 g.ell(x,y+1.6,22.2,19,T[0]);S2(g,x,y+1,21,18,T);g.ell(x-7,y+11,14,7.4,S);
 fhorn(g,x+11,y-7,1,HB,1.15);g.poly([[x+11,y+1],[x+12,y+10],[x+26,y+1+q]],T[0]);g.poly([[x+13,y+3],[x+13,y+8],[x+23,y+2+q]],'#c07a9c');
 if(k==='laugh'||k==='hurt'){g.ell(F,y-1,9.4,7.6,T[0]);g.ell(F,y-2,8.4,6.4,mix(T[1],'#ffffff',.12));if(k==='laugh')for(let i=-7;i<=7;i++)g.rect(F+i,y-3+Math.round(i*i*.09),1,1,OL);else{for(let i=-7;i<=7;i++)g.rect(F+i,y+Math.abs(((i+8)%6)-3)-2,1,1,OL);g.rect(F+9,y+4+(f&3),2,3,'#8ce0ff');g.rect(F-10,y+3+(f+2&3),2,3,'#8ce0ff');}}
 else{const I=R?['#d84028','#ff8a4a']:['#e8a020','#ffd24a'],L=F-3;g.ell(F,y-1,9.8,8.4,OL);g.ell(F,y-1,8.8,7.4,'#fff5dc');
  if(k==='down'){for(let i=-4;i<=4;i++){g.rect(F+i,y-1+i,1,1,OL);g.rect(F+i,y-1-i,1,1,OL);}for(let i=-10;i<=10;i++)g.rect(F+i,y-11,1,5,T[1]);g.rect(F-6,y-6,13,1,OL);}
  else{g.ell(L,y,4.8,5.8,I[0]);g.ell(L,y,3.4,4.4,I[1]);g.rect(L-1,y-3,2,7,OL);g.rect(L,y-3,1,7,'#7a3020');g.rect(L+2,y-3,2,2,'#fff');for(let i=-11;i<=12;i++){const h=Math.round(Math.abs(i+1)*.42);g.rect(F+i,y-12,1,8-h,T[1]);if(Math.abs(i)<7)g.rect(F+i,y-4-h,1,1,OL);}}}
 if(k==='idle'||k==='walk'){cMouth(g,F-1,y+12,k,1);[-3,2].forEach(a=>g.rect(F-1+a,y+10,2,2,'#fff'));}else cMouth(g,F-1,y+11,k,1);
 c.front();
if(k==='hit'){g.nf=[0,FC-24,FG];for(let i=0;i<5;i++){const h=6+((i*3+f*2)%4),a=cx-42+i*11;g.rect(a,FG-h,4,h,'#7a3ac0');g.rect(a+1,FG-h-1,2,1,'#7a3ac0');g.rect(a+1,FG-h+2,2,h-2,'#c678ff');}}return finish(g);}
// ---------- 骸骨魔王：大骨角犀牛（方絢 12/24）；RV＝1 是復活版：變紫、角上有發光裂痕 ----------
let RV = 0;
// 兩隻眼睛：眼白＋瞳孔，眉毛內低外高把眼睛上緣切掉
function cEyes(g,x,y,d,T,I){[-1,1].forEach(s=>{const X=x+s*d;g.ell(X,y+1,6.4,6,OL);g.ell(X,y+1,5.4,5,'#fff5dc');g.ell(X-s,y+2,3.8,3.8,I[0]);g.ell(X-s,y+2.6,2.8,2.8,I[1]);g.rect(X-s-(s>0?1:0),y+1,2,3,I[2]);g.rect(X-s+(s>0?-1:1),y,1,1,'#fff');
 // 眉毛：內低外高，把眼睛上緣切掉
 for(let i=-7;i<=7;i++){const h=Math.round((7-i*s)*.45);g.rect(X+i,y-7,1,3+h,T[1]);if(Math.abs(i)<6)g.rect(X+i,y-4+h,1,1,OL);}});}
// 攻擊：側著頭用大角往前頂（只有攻擊用這一支，其他動作在下面的 cRhino）
function rhinoHit(k,f=0){const g=grid0(FW,FH),R=k==='wind',T=R?(RV?['#7a2c40','#a84656']:['#6a4a68','#94688c']):RV?['#4a3a5c','#6c567e']:['#48647a','#6c90a8'],S=RV?'#c8b4cc':R?'#dcc4d0':'#bcd4dc',H=k==='hit',c=cBody(g,H?'idle':k,f,T,S,{band:BN,dx:H?8:0}),{cx,x:x0}=c;
 const x=H?cx-7-[0,2,2,1][f&3]:x0,y=H?39+[0,1,1,0][f&3]:c.y+3,E=RV?['#c02838','#ff5a4a','#7a2030']:R?['#c82c28','#ff6a3a','#8a2a28']:['#d86020','#ffb03a','#8a4a20'],late=!H&&c.front;
 if(H)[[-43,13],[-31,20]].forEach(([a,h],i)=>{const q=Math.round(h*[.5,.9,1,.8][(f+i)&3])+2;g.nf=[0,FC-24,FG];g.poly([[FC+a-4,FG-1],[FC+a+4,FG-1],[FC+a-1,FG-1-q]],BN[1]);g.poly([[FC+a+1,FG-1],[FC+a+4,FG-1],[FC+a-1,FG-1-q]],BN[0]);});
 if(!late)c.arms();
 [-1,1].forEach(s=>{const e=k==='down'||k==='hurt'?3:0;g.ell(x+s*(17+e),y-14+e*1.4,5.4,6.4-e*.5,T[0]);g.ell(x+s*(17+e),y-13.4+e*1.4,3.6,4.6-e*.5,'#d08a98');});
 g.ell(x,y+1.6,22.2,18,T[0]);S2(g,x,y+1,21,17,T);g.ell(x,y+10,17.4,8.4,mix(T[0],S,.45));g.ell(x-.6,y+9.4,16,7.2,S);
 if(k==='hurt'||k==='laugh'||k==='down')[-1,1].forEach(s=>{const X=x+s*13;if(k==='laugh')for(let i=-4;i<=4;i++)g.rect(X+i,y-3+Math.round(i*i*.22),1,1,OL);else if(k==='hurt'){for(let i=-3;i<=3;i++)g.rect(X+s*(Math.abs(i)-1),y+i-1,1,1,OL);g.rect(X+s*4,y+2+(f&1)*2,2,3,'#8ce0ff');}else for(let i=-3;i<=3;i++){g.rect(X+i,y-1+i,1,1,OL);g.rect(X+i,y-1-i,1,1,OL);}});
 else cEyes(g,x,y-2,11,T,E);
 const tx=H?-27:k==='down'?5:k==='hurt'?3:0,ty=H?-15:k==='laugh'?-26:-28,m=tx*.42;
 if(H){g.poly([[x-11,y+7],[x+10,y+7],[x-2,y-9],[x-13,y-15],[x-33,y-19],[x-20,y-6]],BN[0]);g.poly([[x-10,y+6],[x+4,y+6],[x-6,y-8],[x-15,y-13],[x-31,y-18],[x-19,y-6]],BN[1]);[[-9,2,14],[-14,-3,14],[-18,-8,13]].forEach(([a,q,w])=>g.rect(x+a,y+q,w,1,BN[0]));}else{g.poly([[x-9,y+7],[x+10,y+7],[x+6+m,y-10],[x+1+tx,y+ty],[x-5+m,y-10]],BN[0]);g.poly([[x-8,y+6],[x+4,y+6],[x+2+m,y-10],[x+tx,y+ty+1],[x-4+m,y-10]],BN[1]);[[-7,2,14],[-5,-4,11],[-4,-10,9]].forEach(([a,q,w])=>g.rect(Math.round(x+a+tx*(7-q)/38),y+q,w,1,BN[0]));}
 if(RV)[[1,4],[2,3],[1,2],[2,1],[3,0],[2,-1],[3,-2],[0,-6],[1,-7],[0,-8],[1,-9]].forEach(([a,q])=>g.rect(Math.round(x+a+tx*(7-q)/38),y+q,1,1,'#ff5a3a'));
 [-1,1].forEach(s=>g.rect(x+s*12-1,y+7,2,1,OL));cMouth(g,x,y+(k==='idle'||k==='walk'?12:11),k,1);if(late)c.arms();return finish(g);}
// 側向的兩隻眼睛：前面那隻被臉的邊緣擋住一點
function tEye(g,X,y,r,s,T,I){g.ell(X,y+1,r+1,6,OL);g.ell(X,y+1,r,5,'#fff5dc');const L=X-(s<0?1:2);g.ell(L,y+2,Math.min(3.6,r-1),3.8,I[0]);g.ell(L,y+2.6,Math.min(2.6,r-2),2.8,I[1]);g.rect(L-1,y+1,2,3,I[2]);g.rect(L+1,y,1,1,'#fff');
 const w=Math.ceil(r)+2;for(let i=-w;i<=w;i++){const h=Math.round((w-i*s)*.45);g.rect(X+i,y-7,1,3+h,T[1]);if(Math.abs(i)<w-1)g.rect(X+i,y-4+h,1,1,OL);}}
function cRhino(k,f=0){const g=grid0(FW,FH),R=k==='wind',H=k==='hit',D=k==='down',T=R?(RV?['#7a2c40','#a84656']:['#6a4a68','#94688c']):RV?['#4a3a5c','#6c567e']:['#48647a','#6c90a8'],S=RV?'#c8b4cc':R?'#dcc4d0':'#bcd4dc',c=tBody(g,k,f,T,S,{band:BN,dx:H?8:0}),{cx}=c;
 if(H)return rhinoHit(k,f);   // 攻擊本來就是側著頂，不用改
 const x=c.x,y=c.y+3,E=RV?['#c02838','#ff5a4a','#7a2030']:R?['#c82c28','#ff6a3a','#8a2a28']:['#d86020','#ffb03a','#8a4a20'],F=x-6,e=D||k==='hurt'?2.4:0;c.back();
 g.ell(x-13-e*1.6,y-15+e*1.8,4.4,5.8-e*.5,T[0]);
 g.ell(x,y+1.6,22.2,18,T[0]);S2(g,x,y+1,21,17,T);
 g.ell(x+13+e*1.6,y-14+e*1.8,6-e*.3,6.6-e*.7,T[0]);g.ell(x+12.4+e*1.6,y-13.2+e*1.8,4-e*.3,4.8-e*.7,'#d08a98');
 g.ell(F-1,y+10,16.4,8.4,mix(T[0],S,.45));g.ell(F-1.6,y+9.4,15,7.2,S);
 const ex=[D?F-9:F-11,F+13];
 if(k==='hurt'||k==='laugh'||D)ex.forEach((X,j)=>{const s=j?1:-1,r=j?4:3;if(k==='laugh')for(let i=-r;i<=r;i++)g.rect(X+i,y-3+Math.round(i*i*.22),1,1,OL);else if(k==='hurt'){for(let i=-3;i<=3;i++)g.rect(X+s*(Math.abs(i)-1),y+i-1,1,1,OL);g.rect(X+s*4,y+2+(f&1)*2,2,3,'#8ce0ff');}else for(let i=-3;i<=3;i++){g.rect(X+i,y-1+i,1,1,OL);g.rect(X+i,y-1-i,1,1,OL);}});
 else{const Z=g.G.map(r=>r.slice());tEye(g,ex[0],y-2,3.4,-1,T,E);for(let j=0;j<FH;j++)for(let i=1;i<FW;i++)if(!Z[j][i])g.G[j][i]=null;else if(g.G[j][i]===OL&&(!Z[j][i-1]||!Z[j][i-2]))g.G[j][i]=T[0];tEye(g,ex[1],y-2,5.4,1,T,E);}
 // 大角：根部在臉的前面，角尖往前翹
 const B=F+1,tx=D?-4:k==='hurt'?-7:-13,m=tx*.36,ty=-26;
 g.poly([[B-9,y+7],[B+9,y+7],[B+6+m,y-9],[B+1+tx,y+ty],[B-6+m,y-8]],BN[0]);g.poly([[B-8,y+6],[B+4,y+6],[B+2+m,y-9],[B+tx,y+ty+1],[B-5+m,y-8]],BN[1]);[[-7,2,14],[-5,-4,11],[-4,-10,9]].forEach(([a,q,w])=>g.rect(Math.round(B+a+tx*(7-q)/38),y+q,w,1,BN[0]));
 if(RV)[[1,4],[2,3],[1,2],[2,1],[3,0],[2,-1],[3,-2],[0,-6],[1,-7],[0,-8],[1,-9]].forEach(([a,q])=>g.rect(Math.round(B+a+tx*(7-q)/38),y+q,1,1,'#ff5a3a'));
 [-11,9].forEach(a=>g.rect(B+a,y+7,2,1,OL));cMouth(g,F-2,y+(k==='idle'||k==='walk'?12:11),k,1);c.front();return finish(g);}
// ---------- 給 map.js 用 ----------
const KIND = { idle:'idle', walk:'walk', wind:'wind', glow:'wind', attack:'hit', hurt:'hurt', laugh:'laugh', down:'down' }, CACHE = new Map();
const has = key => key === 'boneking' || key === 'bonekingrv' || key === 'abyss';
// 一張圖：glow＝蓄力時一亮一暗、hurt 單數張閃白、雙數張泛紅
function canvas(key, kind, f){ const k = KIND[kind] || 'idle', n = ((f | 0) % 4 + 4) % 4, tn = kind === 'glow' ? 'g' : kind === 'hurt' ? (n % 2 ? 'w' : 'r') : '', ck = key + '|' + k + n + tn; let cv = CACHE.get(ck); if (cv) return cv;
  RV = key === 'bonekingrv' ? 1 : 0; let G; try { G = (key === 'abyss' ? cCyc : cRhino)(k, n).G; } finally { RV = 0; }
  const tint = tn === 'g' ? c => mix(c, key === 'abyss' ? '#ff5a4a' : '#e08aff', .35) : tn === 'w' ? () => '#ffffff' : tn === 'r' ? c => mix(c, '#ff4a4a', .45) : null;
  cv = document.createElement('canvas'); cv.width = FW; cv.height = FH; const g = cv.getContext('2d'); G.forEach((r, y) => r.forEach((c, x) => { if (c) { g.fillStyle = tint && c !== OL ? tint(c) : c; g.fillRect(x, y, 1, 1); } })); CACHE.set(ck, cv); return cv; }
// 畫在 (x, y)＝腳底中間；left＝面向左。跟 drawMonster 一樣對齊螢幕像素、腳下有影子
function draw(c, key, x, y, kind, f, left, sq, lift){ const cv = canvas(key, kind, f), t = c.getTransform(), p = Math.max(1, Math.round(t.a)), sx = Math.round(t.a * x + t.e), sy = Math.round(t.d * (y - (lift || 0)) + t.f), hh = Math.round(FG * p * (sq || 1)), fh = Math.round(FH * p * (sq || 1));
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false; c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(sx, Math.round(t.d * y + t.f), 32 * p, Math.max(2, p * 3), 0, 0, 7); c.fill();
  if (!left) { c.translate(sx, 0); c.scale(-1, 1); c.drawImage(cv, -FC * p, sy - hh, FW * p, fh); } else c.drawImage(cv, sx - FC * p, sy - hh, FW * p, fh); c.restore(); }
// 沒在打的時候站在那裡：平常上下起伏，每 9 秒大笑一下
const rest = now => now % 9000 > 7600 ? { kind:'laugh', f:Math.floor(now / 140) % 4 } : { kind:'idle', f:Math.floor(now / 260) % 4 };
// 當場打的時候：下一下是蓄力重擊，就先舉起拳頭給玩家看
const winding = h => { const L = h && h.mission && h.mission.lv, c = L && !L.done && L.q && L.q[L.fi]; return !!(c && c.boss && c.every && !L.first && (L.an || 0) % c.every === c.every - 1); };
// 紀錄清單用的大頭小圖（只取頭那一塊）
const PIC = {};
function pic(key, px = 28){ if (!PIC[key]) { const cv = document.createElement('canvas'); cv.width = cv.height = 52; cv.getContext('2d').drawImage(canvas(key, 'idle', 0), -(FC - 26), -3); PIC[key] = cv.toDataURL(); } return `<img src="${PIC[key]}" height="${px}" style="image-rendering:pixelated" alt="">`; }
return { has, canvas, draw, rest, winding, pic, HALF:30, H:66 };
})();
