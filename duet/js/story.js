// §F2-1　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · story.js：v21.20 故事線（規格樹 故-2～故-6；開發者 12/10「可以…確定沒問題就做進遊戲」）
// 證物、寶物圖（草圖 R，外框兩格：往外長兩圈深色，八個方向）
const ST_ART = (() => {
const PAL={k:'#3f2631',w:'#ffffff',g:'#fac846',G:'#d29628',y:'#ffec96',s:'#cce2f4',S:'#96b6d4',d:'#5d6b80',b:'#8a5a3a',B:'#c08a5a',t:'#f6e8c8',T:'#d8c090',r:'#d04848',R:'#8a2a2a',p:'#8a5ab0',P:'#c9a0e8',c:'#8fd8ff',C:'#3a6ab0',n:'#6aa84f',N:'#3f7a3a',o:'#ff9a40',a:'#9a9aa6',A:'#6e6e7a',x:'#2a2228'};
const N=24, O=2;
function spr(f){const px=Array.from({length:N},()=>Array(N).fill(null));
 const P=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<N&&y<N)px[y][x]=c};
 const R=(x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)P(x+i+O,y+j+O,c)};
 const L=(x0,y0,x1,y1,c)=>{let dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1,e=dx+dy;for(;;){P(x0+O,y0+O,c);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx}if(e2<=dx){e+=dx;y0+=sy}}};
 const C=(cx,cy,r,c)=>{for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++)if(x*x+y*y<=r*r+r*.8)P(cx+x+O,cy+y+O,c)};
 const D=(x,y,c)=>P(x+O,y+O,c);
 const E=(x,y,c='k')=>{D(x-3,y,c);D(x+3,y,c);for(let i=-2;i<=2;i++)D(x+i,y+1,c);D(x-2,y+2,c);D(x,y+2,c);D(x+2,y+2,c)};
 f({R,L,C,D,E});
 // 外框兩格：往外長兩圈深色
 for(let pass=0;pass<2;pass++){const add=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!px[y][x]){let nb=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const v=(px[y+dy]||[])[x+dx];if(v)nb=1}if(nb)add.push([x,y])}add.forEach(([x,y])=>px[y][x]='k')}
 return px}
function cv(px,sc){const c=document.createElement('canvas');c.width=N*sc;c.height=N*sc;const g=c.getContext('2d');px.forEach((row,y)=>row.forEach((v,x)=>{if(v){g.fillStyle=PAL[v];g.fillRect(x*sc,y*sc,sc,sc)}}));return c}
const paper=(R,D,x,y,w,h)=>{R(x,y,w,h,'t');R(x,y+h-1,w,1,'T');R(x+w-1,y,1,h,'T')};
const lines=(R,x,y,w,n,gap=2,c='T')=>{for(let i=0;i<n;i++)R(x,y+i*gap,w-(i%2?3:0),1,c)};
const EV={
 斷劍柄:({R,L,C,D,E})=>{R(9,0,2,6,'s');D(9,0,null);D(10,1,null);R(9,1,1,5,'S');R(2,6,16,4,'g');R(2,9,16,1,'G');E(9,6);R(8,10,4,5,'b');R(8,11,4,1,'B');R(8,13,4,1,'B');C(9,17,2,'g');D(9,17,'G')},
 燒焦的布條:({R,L,C,D,E})=>{for(let i=0;i<18;i++){const y=4+Math.round(Math.sin(i/3)*2);R(i+1,y,1,10,'B')}for(let i=0;i<18;i+=2){R(i+1,13+Math.round(Math.sin(i/3)*2),1,2,'x')}R(17,3,2,10,'x');E(9,7,'R')},
 拓下來的記號:({R,L,C,D,E})=>{paper(R,D,2,1,16,18);R(4,4,12,12,'a');R(4,4,12,1,'A');E(9,8,'w');D(5,14,'A');D(13,5,'A')},
 老帳本:({R,L,C,D,E})=>{R(2,3,16,15,'b');R(4,3,14,13,'R');R(4,15,14,3,'t');lines(R,5,16,12,1,1,'T');R(2,3,2,15,'B');R(8,6,6,4,'t');R(9,7,4,1,'T');R(9,8,3,1,'T');D(16,4,'g');D(16,13,'g')},
 撕下來的帳本頁:({R,L,C,D,E})=>{paper(R,D,4,1,13,18);for(let y=1;y<19;y+=2)D(3,y,'t');for(let y=2;y<19;y+=3)D(4,y,null);lines(R,6,4,9,6,2);R(6,15,6,1,'r')},
 名單:({R,L,C,D,E})=>{R(4,1,12,18,'t');R(3,1,14,2,'B');R(3,17,14,2,'B');lines(R,6,5,8,5,2,'x');C(13,14,2,'r');D(13,14,'R')},
 小屋的位置:({R,L,C,D,E})=>{paper(R,D,1,2,18,15);for(let i=0;i<14;i+=2)D(3+i,12-Math.round(i/2.5),'B');R(13,5,4,3,'b');D(14,4,'R');D(15,4,'R');D(14,3,'R');L(4,13,6,15,'r');L(6,13,4,15,'r')},
 貨單:({R,L,C,D,E})=>{paper(R,D,3,1,14,18);lines(R,5,3,10,5,2);C(12,14,3,'r');C(12,14,2,'t');R(11,14,3,1,'r')},
 舊王國金幣:({R,L,C,D,E})=>{C(9,9,8,'G');C(9,9,7,'g');C(9,9,5,'G');C(9,9,4,'g');D(7,8,'G');D(9,7,'G');D(11,8,'G');R(7,9,5,2,'G');D(5,5,'y');D(6,4,'y')},
 床頭名牌:({R,L,C,D,E})=>{L(9,1,4,6,'x');L(10,1,15,6,'x');R(2,6,16,10,'B');R(2,15,16,1,'b');R(3,7,14,1,'t');lines(R,5,9,10,3,2,'b');D(9,1,'g')},
 近況抄本:({R,L,C,D,E})=>{paper(R,D,2,3,16,14);L(2,3,9,9,'T');L(17,3,10,9,'T');C(10,11,3,'p');E(10,10,'P')},
 燈塔的鑰匙:({R,L,C,D,E})=>{C(5,5,4,'a');C(5,5,2,null);L(8,8,16,16,'a');L(9,8,17,16,'A');R(13,14,2,3,'a');R(15,16,2,3,'a');D(3,3,'s')},
 你的紀錄本:({R,L,C,D,E})=>{R(3,2,14,16,'p');R(3,2,2,16,'P');R(5,16,12,2,'t');R(7,6,8,6,'P');E(11,7,'g');R(8,13,6,1,'g')},
 不亮的貝殼:({R,L,C,D,E})=>{for(let i=0;i<8;i++)R(9-i,4+i,2*i+2,1,'a');R(2,12,16,3,'a');R(4,15,12,2,'A');L(9,4,9,15,'A');L(9,4,4,14,'A');L(10,4,15,14,'A');D(8,5,'w');D(6,8,'w')},
 舊盔甲徽章:({R,L,C,D,E})=>{R(3,2,14,9,'s');for(let i=0;i<7;i++)R(3+i,11+i,14-2*i,1,'s');R(5,4,10,6,'C');for(let i=0;i<5;i++)R(5+i,10+i,10-2*i,1,'C');D(9,6,'g');R(8,7,3,1,'g');D(9,8,'g');D(4,3,'w')},
 日記前半本:({R,L,C,D,E})=>{R(3,2,10,16,'N');R(3,2,2,16,'n');R(12,2,4,16,'t');for(let y=2;y<18;y+=2)D(15,y,null);for(let y=3;y<18;y+=3)D(14,y,'T');R(6,6,5,1,'g')},
 伯爵的請帖:({R,L,C,D,E})=>{paper(R,D,1,4,18,12);L(1,4,9,10,'T');L(18,4,10,10,'T');C(9,10,3,'r');D(8,8,'t');D(10,8,'t');R(8,10,3,1,'t');D(9,11,'t')},
 懷錶:({R,L,C,D,E})=>{L(9,0,9,3,'G');C(9,2,1,'g');C(9,11,7,'g');C(9,11,5,'w');L(9,11,9,7,'x');L(9,11,12,12,'x');D(9,5,'x');D(9,17,'x');D(4,11,'x');D(14,11,'x');D(5,7,'y')},
 合照:({R,L,C,D,E})=>{R(1,3,18,14,'B');R(3,5,14,10,'t');C(6,9,1,'o');R(5,11,3,3,'C');C(10,9,1,'x');D(9,8,'a');D(11,10,'a');R(9,11,3,3,'n');C(14,9,1,'o');R(13,11,3,3,'r')},
 記憶的瓶子:({R,L,C,D,E})=>{R(8,1,4,2,'b');R(8,3,4,3,'s');C(9,12,6,'s');C(9,12,5,'p');C(9,12,3,'P');D(9,12,'w');D(8,11,'w');D(6,10,'c');D(12,14,'c')},
 刻痕的拓印:({R,L,C,D,E})=>{paper(R,D,2,1,16,18);R(3,3,14,14,'a');L(5,6,14,6,'x');L(5,9,9,9,'x');L(11,9,14,9,'x');L(5,12,14,12,'x');L(6,5,13,13,'t');L(7,5,14,13,'t')},
 日記後半本:({R,L,C,D,E})=>{R(7,2,10,16,'N');R(15,2,2,16,'n');R(4,2,4,16,'t');for(let y=2;y<18;y+=2)D(4,y,null);for(let y=3;y<18;y+=3)D(5,y,'T');R(9,6,5,1,'g')},
};
const TR={
 閉眼劍柄:({R,L,C,D,E})=>{R(9,1,2,5,'c');R(2,6,16,4,'g');R(2,9,16,1,'G');E(9,6,'R');R(8,10,4,5,'C');R(8,12,4,1,'c');C(9,17,2,'g');D(9,17,'c');},
 商會的舊金秤:({R,L,C,D,E})=>{R(9,2,2,14,'G');R(5,16,10,2,'g');R(3,4,14,1,'g');C(9,2,1,'y');L(3,5,1,10,'G');L(3,5,5,10,'G');R(0,10,7,2,'g');L(16,5,14,10,'G');L(16,5,18,10,'G');R(13,10,7,2,'g')},
 兩面硬幣:({R,L,C,D,E})=>{C(9,9,8,'G');C(9,9,7,'g');for(let y=0;y<20;y++)for(let x=10;x<20;x++){} R(10,1,8,17,null);C(9,9,8,'G');for(let y=-8;y<=8;y++)for(let x=1;x<=8;x++)if(x*x+y*y<=64+6)D(9+x,9+y,x*x+y*y>=49?'A':'s');R(9,2,1,15,'x');D(5,6,'y');D(13,6,'w');D(6,12,'G');D(12,12,'a')},
 發光的貝殼:({R,L,C,D,E})=>{for(let i=0;i<8;i++)R(9-i,4+i,2*i+2,1,'c');R(2,12,16,3,'c');R(4,15,12,2,'C');L(9,4,9,15,'C');L(9,4,4,14,'C');L(10,4,15,14,'C');},
 伯爵的家徽:({R,L,C,D,E})=>{C(9,10,6,'s');C(9,10,4,'S');C(9,10,3,'n');C(8,9,1,'w');L(3,4,6,7,'n');L(4,3,6,6,'N');L(15,4,12,7,'n');L(14,3,12,6,'N');D(9,2,'s');D(9,3,'s')},
 第一位勇者的劍:({R,L,C,D,E})=>{for(let i=0;i<12;i++){D(17-i,i,'s');D(18-i,i+1,'S');D(17-i,i+1,'s')}L(3,11,9,17,'g');L(4,11,10,17,'G');L(4,15,1,18,'b');L(5,15,2,18,'B');C(7,14,1,'C');D(1,18,'g')},
};

const URL = {};
function img(k, sc){ const f = EV[k] || TR[k]; if (!f) return ''; const key = k + '|' + sc; if (!URL[key]) URL[key] = cv(spr(f), sc).toDataURL(); return URL[key]; }
return { img, has:k => !!(EV[k] || TR[k]) };
})();
const stImg = (k, px = 36) => ST_ART.has(k) ? `<img class="stim" src="${ST_ART.img(k, 3)}" width="${px}" height="${px}" alt="">` : IC('問號', 2);

// ---------- 6 條故事線的資料（docs/故事線_鐵匠的秘密.md、docs/故事線_六條大綱.md） ----------
// 每題三個選項：0 追真相、1 顧安全、2 留一手。ev＝這章帶回的證物（照選的那個）；cl＝記進案件簿的一句線索
const ST_PATH = ['追真相', '顧安全', '留一手'];
const ST_LIKE = { vil:[0, 0, -3], mer:[-3, 2, 0], under:[-3, 0, 3], out:[3, 0, 0], noble:[0, 3, 0], guild:[3, 0, -2] };   // 委託人喜好：交情小動
const stSad = w => typeof w.happy === 'number' ? w.happy < 40 : !w.happy;   // 難過離開：幸福分數不到 40，跟歷代頁標紅的一樣（方絢 12/23「可以」；以前只有 0 分才算）
const ST_DGR = 5;   // 排他去危險的委託滿幾次扣一分
const stDgr = f => f ? `硬排他去危險的地方 ${f} 次` : '從沒硬排他去危險的地方';
const stRec = () => { const h = H(), W = S.wall || [], sad = W.filter(stSad).length, f = (h.st || {}).dgr || 0;
  let s = (h.trust >= 70 ? 1 : 0) + (sad <= 1 ? 1 : 0) - (f >= ST_DGR ? 1 : 0) - (sad >= 3 ? 1 : 0) - (h.trust < 40 ? 1 : 0); return { s, sad, f, n:W.length, tr:h.trust }; };
const stGEnd = (i, r) => r.s <= -1 ? 1 : i === 0 && r.s >= 1 ? 0 : 2;   // 被遺忘的勇者走到哪個結局：0 勸回他、1 他帶走了勇者、2 兩不相欠
const stGWhy = r => r.tr < 40 ? 0 : r.sad >= 3 ? 1 : 2, STG_WARN = ['你的勇者很不信任你。', '你送走的人，好幾位都是難過離開的。', '你太常把他往危險的地方送。'];   // 紀錄很差是因為哪一件：信任太低、難過離開太多、硬排太多
const stRecTxt = (r = stRec()) => { return stDgr(r.f) + (r.n ? `${r.f ? '、' : '；'}送走 ${r.n} 位勇者、其中 ${r.sad} 位是難過離開的` : ''); };   // 第一代還沒送走過人，不講難過離開
const stLedger = () => { const W = S.wall || []; return W.length ? W.slice(-3).map(w => `「第 ${w.gen} 代・${w.name}」`).join('、') : `「第 ${H().gen} 代・${H().name}」`; };
const STORY = {
  vil:{ n:'鐵匠的秘密', who:'鐵匠', tr:'閉眼劍柄', start:'鐵匠把你拉到爐子後面：「有件事想拜託你們，不走公會。我有個老客人，每隔十年來一次，不留名字，付的是舊王國的金幣……」',
    ch:[
      { n:'沒有名字的客人', z:0, c:2, need:[['cell', 0, 1], ['smith', 3]], wait:0,
        q:{ t:'老闆，野豬窩裡插著一把斷劍，看起來很舊了。劍柄上刻著一隻……閉著的眼睛。要怎麼辦？', o:['挖出來，看看附近還有什麼', '別碰，把記號拓下來就好', '帶回來，先別讓鐵匠知道'],
          r:['挖到半天被野豬圍住，還好撐過去了', '拓好了，我先把野豬牙帶回去', '包起來藏進背包了，鐵匠不會知道'],
          ev:[['斷劍柄', '燒焦的布條'], ['拓下來的記號'], ['斷劍柄']], cl:['劍埋在那裡至少幾十年，旁邊的布條上也有同一個眼睛', '鐵匠看到拓印，手抖了一下', '鐵匠不知道你手上有這把劍'] },
        back:'鐵匠把東西翻過去，很久沒說話。「……這把劍是我打的。很久、很久以前。」你問他多久，他只說：「久到你不會相信。」' },
      { n:'爐子底下的帳本', z:1, c:1, need:[['zone', 1]], wait:2,
        q:{ t:'老闆，帳本挖到了。可是……有人在看我。樹後面有個披斗篷的人，他一直沒走。我要怎麼辦？', o:['追上去，看他是誰', '別追，帶著帳本馬上回村子', '把有事務所名字那頁撕下來收著'],
          r:['追丟了……他叫了我的名字才消失，斗篷背面繡著閉眼記號', '繞路回來了，一路上都覺得有人跟著', '撕下來了，那頁我放在口袋'],
          ev:[['老帳本'], ['老帳本'], ['老帳本', '撕下來的帳本頁']], cl:['那個人知道他的名字', '回程一直有人跟著', '帳本少了一頁，只有你知道'] },
        back:() => `帳本最新幾頁寫著 ${stLedger()} 的劍，鐵匠這些年替你每一代勇者打的東西都記著。最舊一頁字已經褪色：「替${agName()}事務所的勇者打劍，劍柄照客人吩咐刻一隻閉著的眼睛。」日期是一百二十年前。`,
        after:'那天晚上，他房間門縫被塞了一封信，封口蓋著閉眼記號：「你的經紀人沒告訴你的事，比你想的還多。」' },
      { n:'第一把劍', z:1, c:3, need:[['zone', 1], ['cell', 1, 3], ['trust', 60]], wait:3, last:1,
        q:{ t:() => `老闆，那個人來了。他問我：「你的經紀人讓你受過幾次傷？」他還說你${stRecTxt()}。我要回答他嗎？`, o:['回答他，問他到底想要什麼', '不用理他，繼續走', '假裝跟他走，看他要去哪'],
          r:['他說：「我只是想知道，你會不會變成第二個我。」', '他讓開了，只說：「等你哪天累倒了，再來找我。」', '跟到第 4 層深處，有一間刻滿閉眼記號的小屋'],
          ev:[[], [], ['小屋的位置']], cl:['斗篷人說出了你這幾代的紀錄', '斗篷人讓他走了', '你知道組織的小屋在哪'] },
        q2:{ t:'他拿走鐵匠修好的舊劍，摸著劍柄說：「這把劍本來是要給我的。」老闆，我該怎麼做？', o:['當面問他：你是不是當年的那個勇者？', '劍交給他，我回家', '讓他走，我偷偷跟到小屋'],
          r:['他掀開帽子，臉很年輕，眼睛卻很老。他說：「你好好照顧他，我就不會再來。你要是像當年那樣……我會帶他走。」', '他拿了劍就走了。鐵匠鬆了一口氣：「有些事不知道比較好。」', '小屋牆上掛滿刻記號的劍，其中一把刻著我的名字。我抄了一張名單回來'],
          ev:[[], [], ['名單']], cl:() => ['第一位勇者還活著（鐵匠說：一百二十年前，你站在我爐子前面，跟現在一模一樣）', '劍物歸原主', (S.wall || []).length ? '名單上有好幾個你帶過的勇者' : '名單上寫滿了名字'], inf:[0, 0, 3] } } ] },
  mer:{ n:'消失的商隊', who:'商會的金老闆', tr:'商會的舊金秤', start:'金老闆壓低聲音：「一支商隊在荒地失蹤了，貨主不追究、也不報官……這不對勁。」',
    ch:[
      { n:'篷車殘骸', z:2, c:1, need:[['fam', 'mer'], ['cell', 2, 1]], wait:0,
        q:{ t:'老闆，篷車翻了，貨一件都沒少，只少了人。車底下有一個暗格，要撬開嗎？', o:['撬開來看', '不要碰，記下位置就好', '撬開，裡面的東西我先收著'], r:['暗格裡有一張貨單', '記下來了', '收好了，商會不會知道'],
          ev:[['貨單'], ['貨單'], ['貨單']], evL:1 /* 選這個的，證物傍晚才拿到（金老闆派人撬開帶來） */, cl:['貨單上寫：「貨物：一位，已付清」', '翻倒的篷車貨都還在', '暗格的東西只有你知道'] }, back:'貨單上寫著：「貨物：一位，已付清。」' /* 有動畫：結尾的紀錄在 storyplay.js stvBack */ },
      { n:'沙地裡的腳印', z:2, c:3, need:[['cell', 2, 3]], wait:2,
        q:{ t:'腳印往礦坑那邊去，中間有人被拖著走。前面有營火，要靠近嗎？', o:['靠過去聽他們說什麼', '繞開，先回來報告', '等他們睡了去翻行李'], r:['他們說要把人送去「最深處」', '繞開了，營火那邊有好幾個人', '翻到一枚舊金幣'],
          ev:[['舊王國金幣'], ['舊王國金幣'], ['舊王國金幣']], cl:() => ['他們要把人送去「最深處」', '營火邊有好幾個人，拖痕旁邊掉了一枚舊金幣', stvCoin() ? '舊金幣跟鐵匠的客人付的一樣' : '行李裡有一枚早就不能用的舊金幣'] }, back:'那枚舊王國金幣，跟鐵匠說的那個客人付的一模一樣。' },
      { n:'礦坑的貨倉', z:3, c:1, need:[['cell', 3, 1]], wait:3,
        q:{ t:'貨倉裡排著床，牆上記著每個人的名字和「累倒幾次」。其中一張床上的人還醒著，他求我帶他走。', o:['帶他走，問清楚', '不要惹事，先回來', '拿走他的名牌當證據'], r:['我把他帶出來了，等他喝口熱湯再問', '我走了，他一直看著我', '名牌拿到了'],
          ev:[['床頭名牌'], ['床頭名牌'], ['床頭名牌']], cl:() => [`那個人說，他的經紀人一直排他出門${stvTag() ? `。名牌上寫著${stvTag()}，是你以前帶過的` : ''}`, '那個人把床頭的名牌塞給他，請他帶出去', stvTag() ? `名牌上寫著${stvTag()}，是你以前帶過的` : '名牌上的字被磨掉了，只看得出「勇者」'] }, back:'「閉著的眼睛」把累壞的勇者偷偷載走，說是讓他們休息。' },
      { n:'最後一班車', z:3, c:3, need:[['cell', 3, 3]], wait:3, last:1,
        q:{ t:'一班篷車正要載人離開，車上的人是自己願意走的。有個人說他以前也是勇者。', o:['問他為什麼要走', '不要打擾他們', '偷偷在車上做記號'], r:['他說：「經紀人只看得到我能賺多少。」', '我讓他們先過去了', '記號做好了'], ev:[[], [], []], cl:['坐車的勇者不想回去', '你讓他們走了', '你在車上做了記號'] },
        q2:{ t:'車要開了。老闆，要攔下來嗎？', o:['攔下來，問出他們要去哪', '讓車走，跟商會照常做生意', '讓車走，之後再追蹤'], r:['問出來了：他們要去「最深處」。但坐車的人不全然感謝我', '車走了。金老闆說你很懂規矩', '記號會告訴我們車去哪'],
          ev:[[], [], []], cl:['車要去「最深處」', '商會很滿意', '你可以追蹤那班車'], inf:[0, 0, 3] } } ] },
  under:{ n:'雙面人', who:'情報販子灰鼠', tr:'兩面硬幣', start:'灰鼠在酒館後面攔住你：「有人花大錢買你事務所的消息，想知道是誰嗎？」',
    ch:[
      { n:'被賣掉的消息', z:3, c:2, need:[['fam', 'under'], ['cell', 3, 2], ['adult']], wait:0,
        q:{ t:'我拿到他們交易的時間了，要去偷看嗎？', o:['去看是誰買的', '不要冒險，回來', '去看，順便拿一份他們的抄本'], r:['買的人斗篷上有閉眼記號', '回來了', '抄本拿到了'],
          ev:[['近況抄本'], ['近況抄本'], ['近況抄本']], evL:1 /* 沒去的，傍晚灰鼠才拿來 */, cl:['買消息的人披著閉眼斗篷', '有人每個月買你的消息，灰鼠手上也多一份抄本', '抄本上寫的，都是你事務所裡的事'] }, back:'抄本上寫的，都是你事務所裡的事。' /* 有動畫：結尾的紀錄在 storyplay.js stvBack */ },
      { n:'送信的人', z:4, c:0, need:[['zone', 4]], wait:3,
        q:{ t:'送信的人走進海邊的燈塔。燈塔裡有人，我要不要進去？', o:['進去看看', '在外面守著', '等他們走了撿鑰匙'], r:['裡面堆滿了帳本，出來時我把鑰匙拔走了', '守了一晚，進出的人都蓋著臉', '鑰匙拿到了'],
          ev:[['燈塔的鑰匙'], ['燈塔的鑰匙'], ['燈塔的鑰匙']], cl:['燈塔裡堆滿帳本', '進出燈塔的人都蓋著臉，信只有送進去', '信只有送進燈塔，沒有拿出來的'] }, back:'燈塔是他們放消息的地方。' },
      { n:'燈塔裡的帳', z:4, c:2, need:[['cell', 4, 2]], wait:3,
        q:{ t:'燈塔裡記著一百二十年來每一代經紀人的紀錄，最上面一本寫的是你。要帶走嗎？', o:['帶走', '不要碰，放回去', '帶走，誰都不說'], r:['帶回來了', '放回去了', '帶回來了，我不會跟別人說'],
          ev:[['你的紀錄本'], [], ['你的紀錄本']], cl:() => [`你的那一本寫著：${stRecTxt()}`, '那本你沒有看', '只有你們兩個知道那本書'] },
        back:'一百二十年來，他們一直在看著每一代經紀人。' },
      { n:'灰鼠', z:4, c:3, need:[['cell', 4, 3]], wait:3, last:1,
        q:{ t:'灰鼠就是組織的人，他兩邊都賣。他說他其實想脫身。', o:['問他組織要什麼', '先不管他', '問他願不願意替我們做事'], r:['他說：「他們只是想證明經紀人都一樣。」', '他鬆了一口氣', '他說要看價錢'], ev:[[], [], []], cl:['組織想證明經紀人都一樣', '灰鼠想脫身', '灰鼠可以收買'] },
        q2:{ t:'老闆，灰鼠要怎麼處理？', o:['拆穿他', '放他走，叫他只賣假消息', '收買他，變成我們的線人'], r:['灰鼠被組織帶走了。每個村子都有他們的眼線', '灰鼠以後只會賣假消息給組織', '灰鼠變成我們的人了'],
          ev:[[], [], []], cl:['組織在每個村子都有眼線', '組織拿到的都是假消息', '你有了自己的線人'], inf:[0, 0, 5] } } ] },
  out:{ n:'最深處的聲音', who:'據點隊長', tr:'發光的貝殼', start:'據點隊長說：「每到滿月，海裡就有人在喊名字。派去的人都說，聽到的是自己的名字。」',
    ch:[
      { n:'滿月的聲音', z:4, c:3, need:[['fam', 'out'], ['cell', 4, 3]], wait:0,
        q:{ t:'我也聽到了……喊的是我自己的名字。聲音從水底傳上來，要潛下去嗎？', o:['潛下去', '不要，先回來', '潛下去，撿到什麼先收著'], r:['水底有一顆會發光的貝殼', '回來了，那聲音一直在耳邊', '撿到一顆貝殼，我先收著'],
          ev:[['不亮的貝殼'], ['不亮的貝殼'], ['不亮的貝殼']], evL:1 /* 沒潛下去的，傍晚據點隊長才拿來 */, cl:['水底有一顆會發光的貝殼，離開水就不亮了', '浪把一顆貝殼沖上了小漁港', '貝殼的事，沒有跟據點隊長說'] }, back:'貝殼貼在耳邊，聽得到很多人在睡覺的呼吸聲。' /* 有動畫：結尾的紀錄在 storyplay.js stvBack */ },
      { n:'冰裡的人', z:5, c:1, need:[['zone', 5], ['cell', 5, 1]], wait:3,
        q:{ t:'冰裡凍著一個穿舊式盔甲的人，他還有呼吸，手在動。要把他敲出來嗎？', o:['敲出來', '不要動他', '先拿他的徽章'], r:['冰太厚了，只敲下他的徽章', '我記下位置了', '徽章拿到了'],
          ev:[['舊盔甲徽章'], [], ['舊盔甲徽章']], cl:() => [`徽章上刻著「${agName()}事務所」，年份是一百二十年前`, `隔著冰，看得到徽章上刻著「${agName()}事務所」`, `徽章是他自己放手的，上面刻著「${agName()}事務所」`] }, back:'徽章的年份，是一百二十年前。' },
      { n:'睡著的勇者們', z:5, c:2, need:[['cell', 5, 2]], wait:3,
        q:{ t:'冰裡睡著一整排勇者，牌子上寫著不要吵醒他們。旁邊有一本日記，寫的是第一位勇者。', o:['翻開來看', '不要碰，回來', '帶走日記'], r:['日記只有前半本', '我回來了', '日記帶回來了'],
          ev:[['日記前半本'], [], ['日記前半本']], cl:['第一位勇者的日記只有前半本', '雪山裡睡著一整排勇者', '日記在你這裡，據點隊長不知道'] }, back:'雪山的冰裡，睡著一整排勇者。' },
      { n:'叫醒誰', z:5, c:3, need:[['cell', 5, 3]], wait:3, last:1,
        q:{ t:'老闆，日記裡寫到你了。', o:['念給我聽', '先不要念', '收起來，回去再看'], r:['「我的經紀人很會賺錢。他說下次就讓我休息。」', '我收好了', '我收好了，回去給你看'], ev:[['日記前半本'], ['日記前半本'], ['日記前半本']] /* 第 3 章沒拿的，這章才拿到 */, cl:['日記寫著：「他說下次就讓我休息。」', '你沒有聽日記怎麼寫你', '日記寫你的那一頁，你回來才看'] },
        q2:{ t:'能叫醒的只有一個。老闆，要叫醒誰嗎？', o:['叫醒一位', '誰都不叫醒，讓據點的人看守', '帶走日記，不跟任何人說'], r:() => [`他醒了。到了事務所，他看著你：「……老闆？」${stRec().s >= 0 ? '他笑了' : '他別過頭去'}`, '據點的人接手看守了', '日記我帶走了。後半本，要去別的地方找'],
          ev:[[], [], []], cl:['叫醒的人記得你', '雪山交給據點看守', '日記後半本在別的地方'], inf:[0, 0, 2] } } ] },
  noble:{ n:'精靈伯爵的請託', who:'精靈伯爵', tr:'伯爵的家徽', start:'精靈伯爵請你去喝茶，第一句話是：「好久不見。你又不記得我了，對吧？」',
    ch:[
      { n:'茶會', z:-1, need:[['fam', 'noble'], ['zone', 5]], wait:0,
        q:{ t:'（精靈伯爵：「一百二十年前，我是你的贊助人。你想記起來嗎？」）', o:['想', '現在這樣就好', '先聽他說，不表態'], r:['伯爵點點頭：「那你得幫我拿回一樣東西。」', '伯爵笑了：「你每次都這樣說。」', '伯爵看了你很久'],
          ev:[['伯爵的請帖'], ['伯爵的請帖'], ['伯爵的請帖']], cl:['伯爵是你以前的贊助人', '你說現在這樣就好', '你沒有表態'] } },
      { n:'遺失的家傳', z:5, c:0, need:[['zone', 5]], wait:2,
        q:{ t:'伯爵的懷錶被藏在雪怪窩裡，要硬搶嗎？', o:['硬搶', '等雪怪睡了再拿', '拿到後先打開看'], r:['搶到了，挨了幾下', '拿到了', '裡面有一張照片'], ev:[['懷錶'], ['懷錶'], ['懷錶']], cl:['懷錶被組織拿走過', '懷錶平安拿回來', '懷錶裡藏著半張照片'] } },
      { n:'合照', z:5, c:1, need:[['cell', 5, 1]], wait:3,
        q:{ t:'照片上是你、伯爵、和一個臉被刮掉的勇者。刮掉的地方底下還有字。', o:['把字刮出來', '不要再刮了', '收起來，不給伯爵看'], r:['字只剩一半，是一個名字的開頭', '照片收好了', '照片在我這裡'], ev:[['合照'], ['合照'], ['合照']], cl:['刮掉的地方是一個名字', '照片上是你們三個', '伯爵不知道照片在你這裡'] } },
      { n:'被拿走的記憶', z:5, c:3, need:[['cell', 5, 3]], wait:3,
        q:{ t:'長壽的人記憶會被組織拿走，你也被拿過一次。有個方法能記起來，但會很痛。', o:['把瓶子帶回來', '不要碰', '帶回來，先藏著'], r:['瓶子帶回來了', '我沒有拿', '藏好了'], ev:[['記憶的瓶子'], [], ['記憶的瓶子']], cl:['你的記憶被拿走過', '瓶子留在雪山', '瓶子藏在你這裡'] } },
      { n:'伯爵的選擇', z:-1, need:[], wait:3, last:1,
        q:{ t:'（伯爵跪了下來：「當年……是我把你的勇者交給他們的。」）', o:['為什麼？', '起來吧', '……'], r:['伯爵說：「因為我怕他死。」', '伯爵沒有起來', '伯爵等你開口'], ev:[['記憶的瓶子'], ['記憶的瓶子'], ['記憶的瓶子']] /* 第 4 章沒拿的，伯爵自己去拿來，這章才算 */, cl:['伯爵說他怕勇者死', '你讓伯爵起來', '你什麼都沒說'] },
        q2:{ t:'（瓶子就在桌上。要喝下去嗎？）', o:['喝下去，記起來', '原諒伯爵，不喝', '收起來，以後再決定'], r:['你想起了第一位勇者的名字。伯爵很久沒有說話', '伯爵哭了。貴族那邊以後會多照顧你', '伯爵欠你一個人情'],
          ev:[[], [], []], cl:['你記起第一位勇者的名字了', '你原諒了伯爵', '瓶子還在你這裡'], fam:[-20, 15, 0] } } ] },
  guild:{ n:'被遺忘的勇者', who:'公會長', tr:'第一位勇者的劍', start:'公會長帶你看歷代勇者牆：「這一格，從我爺爺那代就是空的。」',
    ch:[
      { n:'空的一格', z:-1, need:[['fam', 'guild'], ['zone', 6]], wait:0,
        q:{ t:'（公會長：「底下好像還有刻痕。要把牆拆開看嗎？」）', o:['拆開看', '不要拆，拓下來就好', '晚上偷偷來拆'], r:['刻痕是半個字和一個日期', '拓好了', '晚上拆開了，沒人看到'], evL:2,
          ev:[['刻痕的拓印'], ['刻痕的拓印'], ['刻痕的拓印']], cl:['名字只剩半個字，日期是一百二十年前', '牆上的名字被鏟掉了，只剩半個字', '你們晚上偷偷拆過那面牆'] } },
      { n:'日記後半本', z:6, c:0, need:[['zone', 6]], wait:2, warn:1,
        q:{ t:'日記最後一頁寫著你的名字和一句話。', o:['念給我聽', '不要念', '撕下來給我'], r:['「如果你看到這裡，代表你又在帶新的勇者了。」', '我收好了', '撕下來了'], ev:[['日記後半本'], ['日記後半本'], ['日記後半本']], cl:['他知道你還在帶勇者', '你沒有看最後一頁', '最後一頁在你這裡'] } },
      { n:'他的劍', z:6, c:1, need:[['cell', 6, 1]], wait:3, warn:1,
        q:{ t:'找到鐵匠當年打的那把劍了，劍上有新的血。', o:['順著血跡追', '把劍帶回去', '留在原地，看誰會來拿'], r:['血跡往城堡深處去', '劍帶回來了', '躲了一晚，來的是一個披斗篷的人'], ev:[[], [], []], cl:['他受傷了，還一個人在打', '劍放了一晚就不見了', '斗篷人回來拿劍'] } },
      { n:'盯上', z:6, c:2, need:[['cell', 6, 2]], wait:3, warn:1,
        q:{ t:'他找上我了。他問我：「你的經紀人會讓你活到老嗎？」', o:['你怎麼回答？', '不要回答他', '假裝考慮看看'], r:() => [stRec().s >= 0 ? '我說會。他沉默了很久' : '我說……我不知道', '我轉頭就走', '他說他會再來'], ev:[[], [], []], cl:['他在問你的勇者', '你的勇者沒有回答', '他會再來'] } },
      { n:'面對他', z:6, c:3, need:[['cell', 6, 3]], wait:3, last:1, final:1,
        q:{ t:() => `他拿出你${(S.wall || []).length ? '這幾代' : '帶我'}的紀錄念給我聽：${stRecTxt()}。老闆，你有什麼要說的？`, o:['我承認，但我在改', '我不需要跟你解釋', '……'], r:['他看著你：「是嗎。」', '他冷笑了一聲', '他等你開口'], ev:[[], [], []], cl:['你承認了', '你不肯解釋', '你什麼都沒說'] },
        q2:{ t:'（他看著你：「最後一次。你要我怎麼做？」）', o:['回來吧，跟我們一起', '你走吧', '……我不會讓你帶走他'], r:['', '', ''], ev:[[], [], []], cl:['', '', ''] } } ] } };
const ST_TR = { vil:['被偷襲時先察覺（路上遇怪少一半）', '強化裝備便宜一成', '開寶箱時鑰匙比較不容易斷'], mer:['素材委託、採購單多一成', '商會的案子報酬多一點', '找地下勢力便宜三成'],
  under:['被偷襲的機會少一點', '每個月壓力少一點', '地下勢力多帶回一件案子'], out:['瀕死時比較容易撐下來', '睡覺時體力多回一成', '每個月心情好一點'],
  noble:['名聲漲快一點', '跟貴族的交情漲得快', '貴族的案子報酬多一點'], guild:['戰力大漲，新勇者一進來比較信任你', '', '戰力漲一點'] };
const ST_END = { vil:['當面揭穿', '平安收場', '留一手'], mer:['攔下篷車', '照常做生意', '暗中追蹤'], under:['拆穿灰鼠', '只給假消息', '收買灰鼠'], out:['叫醒一位', '交給據點', '帶走日記'], noble:['想起名字', '原諒伯爵', '欠一個人情'], guild:['勸回他', '他帶走了勇者', '兩不相欠'] };

// ---------- 狀態 ----------
function stS(k){ S.story = S.story || {}; const h = H(); let s = S.story[k];
  if (!s || s.gen !== h.gen) { let ends = s ? s.ends || [] : [], b = s && s.bk; if (b && b.e === 1) { ends = ends.slice(0, -1); b = null; }   /* 還沒被帶走就先退休、過世、離開：不算那個結局 */ s = S.story[k] = { gen:h.gen, ch:0, ans:[], ev:[], cl:[], next:0, on:0, ends }; if (b) stFlush(b, '上一位勇者留下的：'); }
  if (k === 'out' && s.ev.includes('發光的貝殼')) s.ev = s.ev.map(e => e === '發光的貝殼' ? '不亮的貝殼' : e);   // §故-2-3-演聲：舊存檔的證物改名，跟最後的寶物分開
  if (k === 'out' && s.ch >= 1 && !(s.bk && s.bk.c === 0) && !s.ev.includes('不亮的貝殼')) s.ev.unshift('不亮的貝殼');   // 舊存檔第 1 章沒潛下去的：現在三個選項都會拿到，補一顆
  if (k === 'out' && !s.clv) { s.clv = 1; [[0, '貝殼貼在耳邊，聽得到有人在睡覺的呼吸'], [0, '聲音一直跟著他'], [0, '貝殼在你這裡'], [1, '徽章上是你事務所以前的名字'], [1, '冰裡的人還活著'], [1, '徽章在你這裡']].forEach(([c, x], i) => (s.cl || []).forEach(o => { if (o.ch === c && o.t === x) o.t = stTxt(STORY.out.ch[c].q.cl)[i % 3]; })); }   // 舊存檔案件簿裡的舊句子換成現在的
  if (k === 'noble' && s.ev.includes('伯爵的家徽')) s.ev = s.ev.map(e => e === '伯爵的家徽' ? '伯爵的請帖' : e);   // §故-2-3-演伯：舊存檔的證物改名，跟最後的寶物分開
  if (k === 'noble') (s.cl || []).forEach(o => { if (o.ch === 1 && o.t === '懷錶裡藏著照片') o.t = '懷錶裡藏著半張照片'; });
  if (k === 'guild' && !s.clv) { s.clv = 1; [[0, '刻痕的日期是一百二十年前'], [0, '牆上的名字被鏟掉了'], [0, '你偷偷看過那面牆'], [2, '血跡往深處去'], [2, '那把劍回到你手上']].forEach(([c, x]) => (s.cl || []).forEach(o => { if (o.ch === c && o.t === x && o.p != null) o.t = stTxt(STORY.guild.ch[c].q.cl)[o.p]; })); }   // §故-2-3-演公：舊存檔案件簿裡的舊句子換成現在的
  if ((k === 'noble' || k === 'guild') && s.on && !s.op && !s.bk && typeof stvSit === 'function' && stvSit(k, s.ch)) { s.op = 1; s.cur = []; stvQue(s); const mine = q => q && q.key === 'story' && q.data && q.data.k === k; if (S.qq) S.qq = S.qq.filter(q => !mine(q)); if (mine(S.q)) { S.q = null; if (typeof renderReplies === 'function') setTimeout(() => { try { renderReplies(); } catch (e) {} }, 0); /* 框也要收掉 */ } }   // 舊存檔停在伯爵、公會的問題框：改成「！」，從那一章的開頭演
  return s; }
// §故-2-3-演：結局的紀錄和改送的錢等演完才給；還沒看就換了勇者，換人時補上，不會不見
function stFlush(b, pre = ''){ if (b.g) { S.gold += b.g; finEv(b.g, '故事的謝禮'); } (b.ms || []).forEach(([a, n, t]) => ev(a, n, pre + t)); b.g = 0; b.ms = []; }
const stT = (k, v) => !!(S.stTr && S.stTr[k] === v);   // 拿到的寶物版本（每條一個，最新那次結局決定）
const stTxt = x => typeof x === 'function' ? x() : x;
function stNeedTxt(k, c){ const h = H(), L = [];
  (c.need || []).forEach(([t, a, b]) => { if (t === 'cell' && !(zoneOpen(a) && cellOpen(a) >= b)) L.push(`開到${ZONES[a].n}第 ${b + 1} 層`);
    if (t === 'zone' && !zoneOpen(a)) L.push(`${ZONES[a].n}開了`);
    if (t === 'smith' && (S.smUp || 0) < a) L.push(typeof featOn === 'function' && !featOn('up') ? '等「強化」開了，找鐵匠強化' : `找鐵匠強化 ${a} 次（${S.smUp || 0}／${a}）`);
    if (t === 'adult' && youth(h)) L.push('他滿 20 歲');   // 地下勢力不跟小孩談
    if (t === 'trust' && h.trust < a) L.push(`他對你的信任 ${a} 以上`);
    if (t === 'fam' && famLv(bzS(a).v) < 2) L.push(`跟${BIZ[a].n}「熟悉」`); });
  if (k === 'under' && c === STORY[k].ch[0] && S.op && !vsN('under')) L.push('先認識灰鼠');   // §F3-發-地：在酒館旁邊見過面，故事才開始
  Object.entries(GMP).forEach(([id, P]) => { if (k !== P.story || c !== STORY[k].ch[0]) return; const n = npc(id);   // §F3-發-長、金：在村子裡見過面，故事才開始
    if (S.byeV && S.byeV.id === id) L.push(`${P.who}先跟你道別`); else if (!(n && n.alive)) L.push(n ? `等新的${P.who}來` : `先認識${P.who}`); });
  return L; }
// 每個月看一次：條件、等待都到了，委託人派人把下一章送來
function stTick(){ if (!S) return; const h = H(); if (!h || ['dead', 'retired', 'left', 'dying'].includes(h.act)) return;
  for (const k in STORY) { const s = stS(k), D = STORY[k], c = D.ch[s.ch]; if (c && !s.op && !s.dq && !s.bk) { S.offers = S.offers.filter(o => !(o.story && o.story.k === k && (o.story.ch !== s.ch || !s.on)));   /* 上一代「先收著」留在板上的舊委託收掉，不會重複 */ if (c.z >= 0) s.on = stHas(k, s.ch) ? 1 : 0; }   /* 委託不見了（事務所被收購、公會冷凍、清空排程）：下次再送來 */ if (!c || s.on || s.bk /* 上一章的結尾還沒演 */ || S.day < (s.next || 0) || stNeedTxt(k, c).length) continue;
    s.on = 1; s.cur = [];
    if (s.sn !== s.ch + 1 && typeof stvHas === 'function' && stvHas(k, s.ch)) { stvStart(k, s); continue; }   // §故-2-3-演：這章有動畫，等你點鐵匠鋪或事務所
    if (s.ch === 0 && !s.sn) { ev('good', '故事', D.start); }
    if (c.z < 0) { stAsk(k, 0); continue; }
    stOffer(k, s.ch); ev('good', '故事', `${D.who}派人送來「${D.n}・第 ${s.ch + 1} 章：${c.n}」，在委託板上`); }
}
const stHas = (k, ch) => { const h = H(), y = o => !!(o && o.story && o.story.k === k && o.story.ch === ch); return y(h.mission) || y(h.offMis && h.offMis.o) || (S.offers || []).some(y) || (S.queue || []).some(y) || (S.wantQ || []).some(x => y(x.o)); };   // 這章的委託還在不在
function stOffer(k, ch){ const D = STORY[k], c = D.ch[ch], o = bzOffer(k, 3, c.z, c.c, 1, 1, `${D.n}・第 ${ch + 1} 章：${c.n}`, { payX:qUp(c.z, 2) /* 故事線的錢照原本的量 */, sp:'SS', story:{ k, ch }, until:S.day + 9999 }); S.offers.push(o); return o; }
// 這題有哪些選項：三個都看得到。最後一章的最後一題，前面同一類選過兩次以上才能選，不能選的變灰寫原因（方絢 12/24；原本不能選的整個不見，只剩一顆按鈕）
const stIdx = () => [0, 1, 2], ST_LOCK = '前面查到的還不夠';
function stLock(s, c, si){ const no = {}, all = (s.ans || []).concat(s.cur || []); if (!(si && c.last && !c.final)) return no;
  [0, 2].forEach(i => { if (all.filter(a => a === i).length < 2 && !(i === 2 && c === STORY.mer.ch[3] && (s.cur || [])[0] === 2) /* 商隊：剛剛在車上做了記號，就一定能追蹤 */) no[i] = ST_LOCK; }); return no; }
// 不能選的：查到的不夠＋他個性不肯的；中間那個一定留一條路
function stNo(h, k, s, c, si){ const no = stLock(s, c, si); if (!stTalk(k, s.ch)) stIdx().forEach(i => { const r = !no[i] && stRefuse(h, i); if (r) no[i] = r; }); if (Object.keys(no).length >= 3) delete no[1]; return no; }
// 現場停下來傳訊息問你（每章 1 次，最後一章 2 次）
function stAsk(k, si){ const s = stS(k), D = STORY[k], c = D.ch[s.ch], Q = si ? c.q2 : c.q, h = H(); if (!Q) return; if (typeof stvHas === 'function' && stvHas(k, s.ch)) { stvNest(k); return; }   // §故-2-3-演
  const idx = stIdx(), no = stNo(h, k, s, c, si);
  ask('story', stTxt(Q.t), idx.map(i => Q.o[i]), { k, ch:s.ch, si, idx, no, st:`${D.n}・第 ${s.ch + 1} 章` }, 1); }
// 個性強的勇者會拒絕他討厭的選項（故-4-3）
const stTalk = (k, ch) => k === 'guild' && ch >= 3;   // §故-2-3-演公：那兩章是在回答他的話，勇者不擋、也不會受傷
function stRefuse(h, i){ if (i === 2 && hx(h, 'H') > .75) return '要瞞著別人？我做不到';
  if (i === 0 && h.trait === 'careful') return '太危險了，我不要';
  if (i === 1 && (h.trait === 'hot' || h.trait === 'rash')) return '我不追我會睡不著'; return ''; }
function stAuto(h, idx, no){ const want = ['brave', 'curious', 'hot', 'rash'].includes(h.trait) ? 0 : ['careful', 'calm', 'loyal', 'timid'].includes(h.trait) ? 1 : hx(h, 'H') < .4 ? 2 : 1;
  const ok = idx.filter(i => !no[i]); return ok.includes(want) ? want : ok.includes(1) ? 1 : ok[0]; }
// 排隊的故事題：同一題只留一題，這章已經做完或回答過的拿掉（12/22 第二階段複查：開著紀錄頁時每 1.5 秒又排一題）
function stQq(){ if (!S.qq || !S.qq.some(q => q.key === 'story')) return; const seen = {}; S.qq = S.qq.filter(q => { if (q.key !== 'story') return true; const d = q.data || {}, s = stS(d.k), id = d.k + d.ch + (d.si || 0);
  if (typeof stvSit === 'function' && stvSit(d.k, d.ch)) return false;   // §故-2-3-演伯：在伯爵家演的章不再用問題框（舊存檔排著的拿掉）
  const m = H() && H().mission, away = STORY[d.k].ch[d.ch] && STORY[d.k].ch[d.ch].z >= 0 && !(m && m.story && m.story.k === d.k && m.story.ch === d.ch);   // 失敗、撤退、被叫回、離線放下：人不在現場就不問
  if (away || s.ch !== d.ch || (s.cur || []).length > (d.si ? 1 : 0) || seen[id]) return false; return seen[id] = true; }); }
QH.story = function(a, d){ const h = H(), k = d.k, s = stS(k), D = STORY[k], c = D.ch[d.ch]; if (!c || s.ch !== d.ch || (s.cur || []).length > (d.si ? 1 : 0)) return;
  if (!d.sit && typeof stvSit === 'function' && stvSit(k, d.ch)) return;   // §故-2-3-演伯：舊存檔開著的問題框不算數，改由「！」從頭演
  let i = a >= 0 ? d.idx[a] : stAuto(h, d.idx, d.no || {}); if (d.no && d.no[i]) i = stAuto(h, d.idx, d.no);
  if (a >= 0 && d.no && d.no[d.idx[a]]) say(d.no[d.idx[a]]);
  const Q = d.si ? c.q2 : c.q; s.cur = s.cur || []; s.cur.push(i); if (k === 'guild' && (d.ch === 3 || c.final && d.si)) s.rc = stRec();   // §故-2-3-演公：結果在選的那一刻就定了
  let r = stTxt(Q.r)[i]; if (r && d.si && (i === 1 || k === 'out') && typeof stvHas === 'function' && stvHas(k, d.ch)) r = r.split('。')[0]; if (r && !(c.final && d.si) && !d.sit) say(r);   // §故-2-3-演：鐵匠、金老闆說的那半句等回到村子才演
  if (i === 0 && !d.sit && !stTalk(k, d.ch) && h.mission && (h.mission.story && h.mission.story.k === k /* 補問這條時他可能正在打別條 */ || c.z < 0)) { h.hp = Math.max(.2, (h.hp ?? 1) - .15); adj('stress', 5); }
  if (i === 1) adj('stress', -2);
  if (i === 2) S.infamy = (S.infamy || 0) + 1;
  const lk = (ST_LIKE[k] || [])[i]; if (lk) bzS(k).a = clamp(bzS(k).a + lk, 0, 100);
  if (c.z < 0) { if (c.last && !d.si) { if (!stvHas(k, d.ch)) setTimeout(() => stAsk(k, 1), 1500); return; } stDone(k, true); return; }
  h.mission && (h.mission['stQ' + (d.si ? 2 : 1)] = 1); };
// 委託做完（resolveMission 之後）
function stAfter(h, o, win){ const st = o.story; if (!st) return; const k = st.k, s = stS(k), c = STORY[k].ch[st.ch]; if (s.ch !== st.ch) return;
  if (!win) { s.on = 0; s.cur = []; s.next = S.day + 1; stQq(); ev('warn', '故事', `「${STORY[k].n}」這章沒有完成，下個月${STORY[k].who}會再找你`); return; }
  // 離線或沒來得及問：他照個性自己決定
  const need = c.last ? 2 : 1; s.cur = s.cur || []; if (s.cur.length < need && typeof stvHas === 'function' && stvHas(k, s.ch)) { s.dq = 1; s.off = offline ? 1 : 0; return; }   // §故-2-3-演：還沒問到（離線、打太快），等你在的時候演給你看、讓你選
  while (s.cur.length < need) s.cur.push(stAuto(h, stIdx(), stLock(s, c, s.cur.length)));
  stDone(k, true); }
const stWt = (k, ch) => STORY[k].ch[ch] ? Math.ceil(STORY[k].ch[ch].wait * ((S.office.intel || 0) >= 4 ? .5 : 1)) : 0;   // 下一章要等幾個月
function stDone(k, win){ const h = H(), s = stS(k), D = STORY[k], c = D.ch[s.ch], cur = s.cur || [];
  [c.q, c.q2].forEach((Q, j) => { if (!Q || cur[j] == null) return; const i = cur[j];
    (Q.ev[i] || []).forEach(e => { if (!s.ev.includes(e)) s.ev.push(e); }); const cl = stTxt(Q.cl)[i]; if (cl) s.cl.push({ ch:s.ch, t:cl, p:i }); if (Q.inf && Q.inf[i]) S.infamy = (S.infamy || 0) + Q.inf[i]; if (Q.fam && Q.fam[i]) bzS(k).a = clamp(bzS(k).a + Q.fam[i], 0, 100); });
  s.ans.push(...cur); s.cur = []; s.on = 0; if (S.qq) S.qq = S.qq.filter(q => q.key !== 'story' || !q.data || q.data.k !== k);   // 這章做完了，還沒問到的不再問
  if (typeof stvHas === 'function' && stvHas(k, s.ch)) s.bk = { c:s.ch, i:cur[c.last ? 1 : 0], d:dk(), off:s.off || offline ? 1 : 0, wt:stWt(k, s.ch + 1), sm:stvCoin() ? 1 : 0, ...(k === 'under' && s.ch === 2 || k === 'out' && s.ch === 3 || k === 'guild' ? { rc:s.rc || stRec() } : 0) }, s.off = 0, stvQue(s); else if (c.back) ev('good', '故事', stTxt(c.back)); if (c.after && !s.bk) setTimeout(() => { if (!offline) ev('warn', '故事', c.after); }, 3000);
  if (c.warn && !s.bk && stRec().s <= -1) ev('bad', '警告', `${D.who}說：「他一直在看你怎麼對待勇者。再這樣下去，他會來帶走${h.name}。」`);
  if (c.last) { stEnd(k); return; }
  s.rc = null; s.ch++; s.next = S.day + stWt(k, s.ch); renderAll(); }   // v22.16：情報站 4 級線索櫃，下一章等一半
function stEnd(k){ const h = H(), s = stS(k), D = STORY[k], c = D.ch[s.ch]; let e = s.ans[s.ans.length - 1];
  if (c.final) { e = stGEnd(e, s.rc || stRec()); if (s.bk) s.bk.e = e; } s.rc = null;
  s.end = e; s.ch++; s.ends.push({ gen:h.gen, name:h.name, e });
  const n0 = stS('noble');   // 在伯爵家想起過名字的，是你先喊他
  const t = c.final ? [n0.end === 0 && n0.ch > 4 && !n0.bk ? '他把劍交給你，走進了事務所。' : '他把劍交給你，說他叫阿遠。', `他帶走了${h.name}。牆上只留下一句：「你還是沒變。」`, '他走了，說會一直看著你。'][e] : stTxt(c.q2.r)[e];
  const b = s.bk, out = (...m) => { if (b) (b.ms = b.ms || []).push(m); else ev(...m); };   // §故-2-3-演：有動畫的，結局和寶物等演完才寫
  out(e === 1 && c.final ? 'bad' : 'good', '結局', `「${D.n}」結局：${ST_END[k][e]}。${t}`); if (!offline && !b) say(e === 1 && c.final ? '……老闆，對不起' : pickS(['結束了……吧', '這件事我會一直記得', '原來是這樣']));
  logLife(`走完故事「${D.n}」${b ? '' : `（${ST_END[k][e]}）`}`);
  const eff = ST_TR[k][e]; S.stTr = S.stTr || {}; S.stTrSeen = S.stTrSeen || {}; const seen = S.stTrSeen[k] = S.stTrSeen[k] || [];
  if (eff) { if (seen.includes(e)) { const g = 400 * (Math.max(0, c.z) + 1); if (b) b.g = g; else { S.gold += g; finEv(g, '故事的謝禮'); } out('good', '故事', `這個結局以前走過了，${k === 'under' && e === 0 ? '灰鼠留下' : D.who + '改送'} ${fmt(g)} 金`); }
    else { const had = S.stTr[k] != null; seen.push(e); S.stTr[k] = e; if (b) b.x = eff; out('good', '寶物', `拿到「${D.tr}」${had ? '（換成新的效果）' : ''}：${eff}`); if (k === 'guild' && e === 0) h.trust = Math.min(100, h.trust + 10); } }
  if (c.final && e === 1 && !b) setTimeout(() => { try { die(`被第一位勇者帶走了`, 'left'); } catch (x) {} }, 2500);
  renderAll(); }
// 打到一半停下來（每 1.5 秒看一次）：一般章打到一半問 1 次；最後一章三分之一、三分之二各問 1 次
setInterval(() => { try { if (!S || offline) return; stS('noble'); stS('guild');   /* 舊存檔的問題框先換成「！」 */ stQq(); if (S.q || (S.qq || []).some(q => q.key === 'story')) return; const h = H(), o = h && h.mission; if (!o || !o.story || h.act !== 'mission' || !o.lv) return; if (o.lv.done) { if (stHold(h)) stvNest(o.story.k); return; }   // 打完了還沒問到：他停在現場，現在就演（方絢 12/24）
  const k = o.story.k, s = stS(k), c = STORY[k].ch[o.story.ch]; if (!c || s.ch !== o.story.ch) return; const f = o.lv.w ? wqFrac(h) : o.lv.kills / Math.max(1, o.lv.total), n = (s.cur || []).length;
  if (n === 0 && f >= (c.last ? .34 : .5)) stAsk(k, 0); else if (c.last && n === 1 && f >= .67) stAsk(k, 1); } catch (e) { console.error(e); } }, 1500);
// §故-2-3-演 打完了、現場那段還沒問：他停在現場，問完委託才算完成（方絢 12/24；原本先走回村子才演他在現場問你）。你出門、等到晚上 11 點、換週或離線還沒演到，就先收工，回村子再補問（stAfter 的 dq）
const stHold = h => { if (typeof stvOn !== 'function') return false;   /* 剛打開遊戲：main.js 先畫上面的字，storyplay.js 還沒載入 */ const o = h && h.mission; if (offline || S.agOut /* 你出門談案子：不讓他站一整天 */ || !o || !o.story || !o.lv || !o.lv.done || !o.win || h.act !== 'mission' || hourOf() >= 23 || !stvOn(o)) return false; const s = stS(o.story.k); return s.ch === o.story.ch && ((s.cur || []).length < stvNeed(o.story.k, s.ch) || STP.on === 'nest'); };
const stPause = h => !!(S.q && S.q.key === 'story' && h && h.mission && h.mission.story) || typeof stvPause === 'function' && stvPause(h);   // 問的時候他停在原地等你回

// ---------- 案件簿（故-3-3 甲：上面證物格、下面各章一行） ----------
function stView(k){ const D = STORY[k], s = stS(k), h = H(); let ends = s.ends || [];
  const late = s.bk && !D.ch[s.bk.c || 0].last && D.ch[s.bk.c || 0].q.evL === s.bk.i ? D.ch[s.bk.c].q.ev[s.bk.i] : [];   // §故-2-3-演：傍晚才看到的證物先不擺
  const evs = s.ev.filter(e => !late.includes(e)).slice(0, 8), slots = Math.max(5, evs.length);
  const evRow = `<div class="pb ns stev">${Array.from({ length:slots }, (_, i) => evs[i] ? `<span class="stec" title="${esc(evs[i])}">${stImg(evs[i], 36)}<small>${esc(evs[i])}</small></span>` : `<span class="stec off">${IC('問號', 2, 1)}<small>？</small></span>`).join('')}</div>`;
  const pe = s.bk ? s.bk.c || 0 : -1, pl = pe >= 0 && D.ch[pe].last;   // §故-2-3-演：結尾還沒演，那一章先不打勾、不寫線索和結局
  const rows = D.ch.map((c, i) => { const done = i < s.ch && i !== pe, cur = pe >= 0 ? i === pe : i === s.ch && s.ch < D.ch.length, cl = s.cl.filter(x => x.ch === i).map(x => x.t).join('；');
    if (done) return `<div class="pb ns strw ok"><b>✓ 第 ${i + 1} 章　${esc(c.n)}</b><small>${esc(cl || '—')}</small></div>`;
    if (cur) { const miss = stNeedTxt(k, c), wt = Math.max(0, (s.next || 0) - S.day), tx = s.dq ? `${h.name}有事要跟你說` : s.op || s.bk ? `${stvWho(k)}在等你，點一下${stvAt(k) === 'office' ? '事務所' : '鐵匠鋪'}` : s.on ? '委託已經送來，在委託板上' : [...miss, wt ? `再等 ${wt} 個月` : ''].filter(Boolean).join('、') || '快了';
      return `<div class="pb ns strw now"><b>第 ${i + 1} 章　${s.ch || s.on ? esc(c.n) : '？？？'}</b><small>${esc(tx)}</small></div>`; }
    return `<div class="pb ns strw lock"><b>第 ${i + 1} 章　？？？</b><small>${esc(i === D.ch.length - 1 ? '最後會怎麼樣，看你一路怎麼選' : '還沒解開')}</small></div>`; }).join('');
  const tr = S.stTr && S.stTr[k] != null && !(pl && s.bk.x) ? `<div class="pb ns strw tr">${stImg(D.tr, 36)}<div><b>${esc(D.tr)}</b><small>${esc(ST_TR[k][S.stTr[k]])}</small></div></div>` : '';
  if (pl) ends = ends.slice(0, -1);
  const old = ends.length ? `<div class="f14 mu bzc">看過的結局：${ends.map(e => `第 ${e.gen} 代・${esc(e.name)}：${ST_END[k][e.e]}`).join('、')}</div>` : '';
  return evRow + rows + tr + old; }
function stPop(k){ const D = STORY[k], s = stS(k); bzPop(stView(k), s.ch || s.on || (s.ends || []).length ? `${D.n}・${BIZ[k].n}` : `？？？・${BIZ[k].n}`, '問號'); }
const stAll6 = k0 => Object.keys(STORY).every(k => S.story && S.story[k] && (S.story[k].ends || []).length > (k !== k0 && S.story[k].bk && STORY[k].ch[S.story[k].bk.c || 0].last ? 1 : 0));   // 結局還沒演完的不算走完，不先講出結局；k0＝正在演結局的那一條
// 6 條都走完：把線索拼起來（故-5-1）
function stAllPop(){ const E = k => (S.story[k].ends || []).slice(-1)[0], g = E('guild');
  bzPop(`<div class="pb ns strw ok"><b>一百二十年前</b><small>你也開過一間事務所（鐵匠的帳本、舊盔甲的徽章、伯爵的合照）。</small></div>
    <div class="pb ns strw ok"><b>閉著的眼睛</b><small>他們把累壞的勇者偷偷帶走、凍在雪山裡睡著，說是在保護他們（貨單、床頭名牌、日記前半本）。</small></div>
    <div class="pb ns strw ok"><b>一直有人看著你</b><small>每一代經紀人的紀錄都在燈塔裡，你的記憶被拿走過一次（你的紀錄本、記憶的瓶子）。</small></div>
    <div class="pb ns strw ok"><b>第一位勇者</b><small>當年你排他去太危險的地方，他差點死，被組織救走。${g && g.e === 0 ? '現在他在你的事務所，偶爾會跟新來的勇者說當年的事。' : g && g.e === 1 ? '他帶走了你的一位勇者。' : '他還在某個地方看著你。'}</small></div>
    <div class="f14 mu bzc">六條故事都走完了。下一代勇者還可以再走一次，走到不同的結局。</div>`, '把線索拼起來', '問號'); }
