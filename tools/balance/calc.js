process.argv=['','',...'data combat loot sim'.split(' ')];
const c=require('./load.js'),vm=require('vm');
const out=vm.runInContext(`(()=>{
S={day:0,vault:{},office:{},artists:[],npcs:[],dex:{}};
const mk=(lv,z,col,f,cls,br)=>{const h={cls,lv,br:lv>=15?br:null,job:lv>=45?3:lv>=30?2:lv>=15?1:0,age:25,sta:100,health:100,charms:[],perks:[],traits:[],trait:'calm',gear:{}};
 ['w','body','head','hand','foot','acc','acc2','sub'].forEach(s=>{ if(s==='sub'&&!subOf(h))return; h.gear[s]={slot:s,z,c:col,x:[],f}; }); return h;};
const P=(lv,z,col,f,cls='warrior',br='sword')=>power2(mk(lv,z,col,f,cls,br));
const zD=(z,cl)=>ZONES[z].D*CELL_D[cl];
// 怪物平均經驗（照格子的怪物比例）
const ORD=[0,1,2,3];
const mexp=(z,cl)=>{const L=MON2[z];const byK={};L.forEach(r=>byK[r[1]]=r[8]);const k=['弱','普通','偏強','強敵'];return CELL_MIX[cl].reduce((a,p,i)=>a+p*byK[k[i]],0);};
// 表 1：各等級戰力
const T1=[];for(const lv of [1,5,10,15,20,25,30,35,40,45,50,55,60]){const z=Math.min(6,Math.floor(lv/9));T1.push([lv,z,P(lv,z,1,0),P(lv,z,3,5),P(lv,z,3,5)*1.4]);}
// 表 2：各區各層建議戰力、安全要的戰力(×1.3)、每隻平均經驗
const T2=[];for(let z=0;z<7;z++)for(let cl=0;cl<4;cl++)T2.push([ZONES[z].n,CELL_N[z][cl],Math.round(zD(z,cl)),Math.round(zD(z,cl)*1.3),Math.round(mexp(z,cl)*EXP_X)]);
// 表 3：推進模擬（照公式一個月一個月算，不是開遊戲）
const run=(mode,KPM)=>{let lv=1,exp=0,z=0,cl=0,open={0:0},ck={},m=0,log=[],boss1=false;const gate=[0,0,0,12,22,30,36];
 for(m=0;m<12*40;m++){const age=18+m/12;
  const pw=(z0)=>{const h=mk(lv,z0,mode==='self'?1:3,mode==='self'?0:5,'warrior','sword');h.age=age;return power2(h)*(mode==='friend'?1.4:1);};
  // 找最深、安全的格子
  let best=null;for(let zz=0;zz<7;zz++){if(zz>=3&&lv<gate[zz])break;if(zz>=5&&!boss1)break;if(open[zz]==null)break;const gz=Math.max(0,Math.min(zz,6));for(let cc=0;cc<=open[zz];cc++){if(pw(Math.min(zz,Math.max(0,zz)))>=zD(zz,cc)*1.3)best=[zz,cc];}}
  if(!best)best=[0,0];const [bz,bc]=best;
  exp+=KPM*mexp(bz,bc)*EXP_X;while(exp>=expNeed(lv)){exp-=expNeed(lv);lv++;}
  const key=bz+'_'+bc;ck[key]=(ck[key]||0)+KPM;
  if(bc===open[bz]&&ck[key]>=45){if(bc<3){open[bz]=bc+1;log.push([m,ZONES[bz].n+' '+CELL_N[bz][bc+1],lv]);}else if(bz<6&&open[bz+1]==null){open[bz+1]=0;log.push([m,ZONES[bz+1].n+' 開放（等級／魔王另算）',lv]);}}
  if(bz===2&&bc===3&&!boss1&&pw(2)>=BOSS.D){boss1=true;log.push([m,'打倒骸骨魔王',lv]);}
  if(bz===6&&bc===3&&pw(6)>=BOSS2.D){log.push([m,'打倒深淵魔王',lv]);break;}
 }
 return {log,end:m,lv};};
return {T1,T2,R:{self:run('self',15),good:run('good',15),friend:run('friend',15)},BOSS:BOSS.D,BOSS2:BOSS2.D};
})()`,c);
console.log(JSON.stringify(out));
