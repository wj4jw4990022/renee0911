// §K3-1-1 大事台詞裡（）寫的動作，有沒有都對到他做得出來的動作：node tools/bigact_check.js
// 沒對到的不會顯示字，他只停一下；看到有列出來，就到 js/bigact.js 的 RULE 補一行
const fs = require('fs'), path = require('path'), vm = require('vm'), J = f => fs.readFileSync(path.join(__dirname, '../js', f), 'utf8');
const c = {}; c.window = c; vm.createContext(c); vm.runInContext(J('talk.js').replace('const BIGT', 'var BIGT'), c); vm.runInContext(J('bigact.js'), c);
const L = []; const add = (no, t, first) => String(t || '').split('｜').forEach(x => { if (/（/.test(x)) L.push([no, x.replace(/^【.*?】/, ''), first]); });
for (const no in c.BIGT) { const E = c.BIGT[no]; [E.open, Object.values(E.tone || {}).flat(), Object.values(E.openBy || {}), Object.values(E.openF || {}).flat(), Object.values(E.openP || {}).flat().map(x => x.t)].flat().forEach(t => add(no, t, 1));
  E.rounds.forEach(R => { R.him.flat().forEach(x => add(no, x.t)); Object.values(R.bad || {}).forEach(t => add(no, t)); }); (E.end || []).forEach(e => add(no, e.t)); }
{ const s = { BIG_SIX:0 }; vm.createContext(s); vm.runInContext(J('six_talk.js').replace('const BIG_SIX', 'var BIG_SIX').split('const SIX_KEEP')[0], s);   // 六種個性的整段開場、回答、收尾（six_talk.js）
  for (const no in s.BIG_SIX) { const B = s.BIG_SIX[no]; Object.values(B.op).flat().forEach(o => o.forEach((t, i) => add(no, t.replace('~', ''), i ? undefined : 1))); [B.him, B.bad].forEach(g => Object.values(g).forEach(o => Object.values(o).forEach(t => add(no, t.replace('~', ''))))); Object.values(B.end).flat().forEach(t => add(no, t.replace('~', ''))); } }
const bad = new Set(), act = new Set();
L.forEach(([no, t, first]) => { const g = c.baSeg(t, first); if (!g.list.length && !(first && g.way)) bad.add(`${no} 拆完是空的：${t}`); g.list.forEach(x => { if (x.a) { act.add(x.a); if (!c.BA[x.a]) bad.add(`${no} 沒有這個動作：${x.a}`); } if (x.say && /[（）]/.test(x.say)) bad.add(`${no} 會看到括號：${x.say}`); });
  (t.match(/（[^）]*）/g) || []).forEach((p, i) => p.slice(1, -1).split(/[，、。]/).forEach(x => { if (x && !c.BA_NOTE.test(x) && !/^最後一條/.test(x) && !(first && !i && c.BA_IN.test(x)) && !c.baRule(x)) bad.add(`${no} 沒對到動作：${x}`); })); });
console.log(`大事動作：${L.length} 句，用到 ${act.size} 種動作，要看的 ${bad.size} 個`); bad.forEach(x => console.log('  ' + x));
