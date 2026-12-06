// 平衡試算：怪物每區倍數、經驗倍數 → 三種情況（只靠自己／好裝備／加朋友）各幾個月推完（只算公式，不開遊戲）
const ARGS=process.argv.slice(2);process.argv=['','',...'data combat loot sim'.split(' ')];
const c=require('./load.js'),vm=require('vm');
vm.runInContext(`
S={day:0,vault:{},office:{},artists:[],npcs:[],dex:{}};
var mk=(lv,z,col,f,age)=>{const h={cls:'warrior',lv,br:lv>=15?'sword':null,job:lv>=45?3:lv>=30?2:lv>=15?1:0,age,sta:100,health:100,charms:[],perks:[],traits:[],trait:'calm',gear:{}};
 ['w','body','head','hand','foot','acc','acc2','sub'].forEach(s=>{ if(s==='sub'&&!subOf(h))return; h.gear[s]={slot:s,z,c:col,x:[],f}; }); return h;};
var mexp=(z,cl)=>{const byK={};MON2[z].forEach(r=>byK[r[1]]=r[8]);return CELL_MIX[cl].reduce((a,p,i)=>a+p*byK[['弱','普通','偏強','強敵'][i]],0);};
var PWC={};
var CAP=999,NEED=45;var run=(mode,ZM,EX,KPM,half)=>{let lv=1,exp=0,open={0:0},ck={},boss1=false,m,log=[],far=0;const gate=[0,0,0,12,22,30,36];
 const zD=(z,cl)=>ZONES[z].D*CELL_D[cl]*ZM[z];
 const pw=(z0,age)=>{const k=mode+lv+'|'+z0+'|'+Math.floor(age);if(PWC[k])return PWC[k];return PWC[k]=power2(mk(lv,z0,mode==='self'?1:3,mode==='self'?0:5,age))*(mode==='friend'?1.4:1);};
 const need=(half?.5:1)*NEED;
 for(m=0;m<12*32;m++){const age=18+m/12;let best=[0,0];
  for(let zz=0;zz<7;zz++){if(zz>=3&&lv<gate[zz])break;if(zz>=5&&!boss1)break;if(open[zz]==null)break;for(let cc=0;cc<=open[zz];cc++)if(pw(zz,age)>=zD(zz,cc)*1.3)best=[zz,cc];}
  const [bz,bc]=best;far=Math.max(far,bz*4+bc);
  exp+=KPM*mexp(bz,bc)*EXP_X*EX;while(lv<CAP&&exp>=expNeed(lv)){exp-=expNeed(lv);lv++;}
  const key=bz+'_'+bc;ck[key]=(ck[key]||0)+KPM;
  if(bc===open[bz]&&ck[key]>=need){if(bc<3)open[bz]=bc+1;else if(bz<6&&open[bz+1]==null)open[bz+1]=0;}
  if(!boss1&&open[2]===3&&pw(2,age)>=BOSS.D*ZM[2])boss1=true;
  if(bz===6&&bc===3&&pw(6,age)>=BOSS2.D*ZM[6])return {y:+(m/12).toFixed(1),lv,far:CELL_N[6][3]};
 }
 return {y:null,lv,far:ZONES[Math.floor(far/4)].n+CELL_N[Math.floor(far/4)][far%4]};};
`,c);
const T=(ZM,EX,cap=999,need=45)=>(vm.runInContext('CAP='+cap+';NEED='+need+';PWC={}',c),0)||['self','good','friend'].map(md=>[md,vm.runInContext(`run('${md}',${JSON.stringify(ZM)},${EX},15,false)`,c)]);
module.exports={T,c,vm};
if(require.main===module){const a=JSON.parse(ARGS[0]||'[1,1,1,1,1,1,1]');console.log(JSON.stringify(T(a,+(ARGS[1]||1))));}
