// §試-數值　數值模擬的報告：node tools/sim/report.js 模擬紀錄/數值模擬_xxx → 同一個資料夾的 報告.md
// 不叫 AI、不花錢：只把 結果.json 的數字整理成表（每種玩法取中間那局的數字＝中位數）。
const fs = require('fs'), path = require('path');
const DIR = process.argv[2]; if (!DIR) { console.log('用法：node tools/sim/report.js 資料夾'); process.exit(1); }
const R = JSON.parse(fs.readFileSync(path.join(DIR, '結果.json'), 'utf8'));
const med = a => { a = a.filter(x => x != null && isFinite(x)).sort((x, y) => x - y); return a.length ? a[Math.floor(a.length / 2)] : null; };
const N = v => v == null ? '－' : Math.round(v).toLocaleString('en');
const FIN = { cut:'抽成', ag:'委託', biz:'跑業務', mat:'賣素材', recycle:'回收', loan:'借錢', care:'照顧', office:'事務所設施', shop:'買東西', smith:'鐵匠', trav:'旅費', upkeep:'維持費', wage:'薪水', other:'其他' };
const strats = [...new Set(R.runs.map(r => r.strat))];
const L = [];
L.push(`# 數值模擬報告（${R.runs[0] && R.runs[0].ver || ''}）`, '');
L.push(`- 每種玩法 ${R.per} 局、各跑 ${R.years} 年，問題一律選第一個。表上的數字＝那種玩法各局的中位數。`);
L.push('- 玩法：放著不管＝什麼都不做；新手＝接 3 件打得過的委託、每週跑業務、有錢就打造強化（留 300 金）再捐款蓋設施；存錢＝先捐鐵匠鋪和蓋設施、只強化武器；裝備優先＝打造強化優先、不捐款；接滿委託＝排程塞滿、叫他去最深的區。', '');
L.push('## 一、每局怎麼結束', '', '| 玩法 | 局 | 怎麼結束 | 程式出錯 |', '|---|---|---|---|');
for (const s of strats) R.runs.filter(r => r.strat === s).forEach(r => L.push(`| ${s} | ${r.i + 1} | ${r.why} | ${[...(r.perr || []), ...(r.err || [])].slice(0, 2).join('；') || '沒有'} |`));
// 每月的錢
const months = Math.max(...R.runs.map(r => (r.mon || []).length), 0);
L.push('', '## 二、事務所每月賺進／花掉（金，中位數）', '');
for (const s of strats) { const rs = R.runs.filter(r => r.strat === s && r.mon); if (!rs.length) continue;
  L.push(`### ${s}`, '', '| 月 | 賺進 | 花掉 | 月底剩 | 花最多的 | 等級 | 戰力 | 開到第幾區 | 鐵匠鋪 |', '|---|---|---|---|---|---|---|---|---|');
  for (let m = 0; m < months; m++) { const rows = rs.map(r => r.mon[m]).filter(Boolean); if (!rows.length) continue;
    const inc = rows.map(x => x.fin ? Object.values(x.fin).filter(v => v > 0).reduce((a, b) => a + b, 0) : null), out = rows.map(x => x.fin ? -Object.values(x.fin).filter(v => v < 0).reduce((a, b) => a + b, 0) : null);
    const cat = {}; rows.forEach(x => x.fin && Object.entries(x.fin).forEach(([k, v]) => { if (v < 0) cat[k] = (cat[k] || 0) - v; })); const top = Object.entries(cat).sort((a, b) => b[1] - a[1])[0];
    const d = rows[0].d, lab = `${Math.floor((d - 1) / 12) + 1} 年 ${(d - 1) % 12 + 1} 月`;
    L.push(`| ${lab} | ${N(med(inc))} | ${N(med(out))} | ${N(med(rows.map(x => x.gold)))} | ${top ? (FIN[top[0]] || top[0]) : ''} | ${N(med(rows.map(x => x.lv)))} | ${N(med(rows.map(x => x.P)))} | ${N(med(rows.map(x => x.zone != null ? x.zone + 1 : null)))} | ${N(med(rows.map(x => x.smith)))} |`); }
  L.push(''); }
// 錢不夠
L.push('## 三、想花錢但錢不夠（每局平均幾次、差多少）', '', '| 玩法 | 想做的事 | 每局幾次 | 那時候身上有 | 要 | 第一次在 |', '|---|---|---|---|---|---|');
for (const s of strats) { const rs = R.runs.filter(r => r.strat === s && r.short); const all = rs.flatMap(r => r.short); const by = {}; all.forEach(x => (by[x.what] = by[x.what] || []).push(x));
  Object.entries(by).sort((a, b) => b[1].length - a[1].length).forEach(([w, a]) => { const f = a.reduce((p, x) => x.d * 4 + x.w < p.d * 4 + p.w ? x : p);
    L.push(`| ${s} | ${w} | ${(a.length / rs.length).toFixed(1)} | ${N(med(a.map(x => x.gold)))} | ${N(med(a.map(x => x.need)))} | ${Math.floor(f.d / 12) + 1} 年 ${f.d % 12 + 1} 月第 ${f.w + 1} 週 |`); }); }
// 做了什麼
L.push('', '## 四、整段時間做了幾次（每局平均）', '');
const K = ['接委託', '委託完成', '委託沒完成', '跑業務', '打造', '強化', '捐鐵匠鋪', '蓋設施'];
L.push('| 玩法 | ' + K.join(' | ') + ' |', '|---|' + K.map(() => '---').join('|') + '|');
for (const s of strats) { const rs = R.runs.filter(r => r.strat === s && r.mon); if (!rs.length) continue; L.push(`| ${s} | ` + K.map(k => (rs.reduce((a, r) => a + r.mon.reduce((b, m) => b + ((m.ev || {})[k] || 0), 0), 0) / rs.length).toFixed(1)).join(' | ') + ' |'); }
fs.writeFileSync(path.join(DIR, '報告.md'), L.join('\n') + '\n'); console.log('寫好了：' + path.join(DIR, '報告.md'));
