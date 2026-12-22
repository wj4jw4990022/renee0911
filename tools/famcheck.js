// 家人紀錄檢查（§B7）：把 js 裡提到爸媽、老家的句子全部列出來，看媽媽過世、爸媽住村子裡、爸媽都過世時哪些還會說
//   node tools/famcheck.js          只列「還會說」的，新寫的台詞加完跑一次，看清單裡有沒有不該說的
//   node tools/famcheck.js all      連擋掉的也列
const fs = require('fs'), vm = require('vm'), all = process.argv[2] === 'all';
const src = fs.readFileSync(__dirname + '/../js/family.js', 'utf8') + ';globalThis.famOk = famOk;'; const box = { H:() => null, S:null }; vm.createContext(box); vm.runInContext(src, box);
const ok = { st:'ok' }, dead = { st:'dead' };
const CASE = { 媽媽過世:{ home:'far', mom:dead, dad:ok }, 爸媽住村子裡:{ home:'village', mom:ok, dad:ok }, 住村子裡又都過世:{ home:'village', mom:dead, dad:dead } };
const L = []; for (const f of fs.readdirSync(__dirname + '/../js').filter(f => f.endsWith('.js') && f !== 'family.js')) {
  fs.readFileSync(__dirname + '/../js/' + f, 'utf8').split('\n').forEach((l, i) => { l = l.replace(/\/\*.*?\*\//g, '').replace(/(^|\s)\/\/.*$/, ''); for (const m of l.matchAll(/'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g)) (m[1] || m[2] || m[3] || '').split('|').forEach(t => { if (/爸|媽|老家|家裡來信|寄回家|寫信回/.test(t) && t.length < 120) L.push([`${f}:${i + 1}`, t]); }); }); }
for (const [n, F] of Object.entries(CASE)) { const y = L.filter(([, t]) => box.famOk(t, F)), x = L.filter(([, t]) => !box.famOk(t, F)); console.log(`\n== ${n}：${L.length} 句裡擋掉 ${x.length}、還會說 ${y.length}`); y.forEach(([w, t]) => console.log(`  會說 ${w}  ${t}`)); if (all) x.forEach(([w, t]) => console.log(`  不說 ${w}  ${t}`)); }
