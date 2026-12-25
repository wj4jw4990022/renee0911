// 用法：node tools/fastsim/sum.js 輸出資料夾　　把每一格幾百場整理成一行，不用讀原始紀錄
const fs = require('fs'), path = require('path'), dir = process.argv[2];
const av = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN, pc = x => isNaN(x) ? '－' : (100 * x).toFixed(0) + '%';
for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.jsonl')).sort()) {
  const L = fs.readFileSync(path.join(dir, f), 'utf8').trim().split('\n').map(x => JSON.parse(x)), R = L.filter(r => !r.fail && r.res), n = R.length; if (!n) { console.log(f, '沒有算完的'); continue; }
  const W = R.filter(r => r.win), p = W.length / n, z = 1.96, d = 1 + z * z / n, mid = (p + z * z / 2 / n) / d, hw = z * Math.sqrt(p * (1 - p) / n + z * z / 4 / n / n) / d;   // 95% 範圍
  const mk = k => { const a = R.filter(r => r.mk[k]); return pc(av(a.map(r => r.mk[k][0]))) + '／' + pc(av(a.map(r => r.mk[k][1]))); }, pal = R.filter(r => r.comp), solo = R.filter(r => !r.comp), win = a => pc(av(a.map(r => r.win)));
  console.log(`【${f.slice(0, -6)}】${n} 場${L.length > n ? `（另有 ${L.length - n} 場沒算完）` : ''}　贏 ${pc(p)}（${pc(mid - hw)}～${pc(mid + hw)}）　平常戰力 ${Math.round(av(R.map(r => r.pw0))) / 10}k　重傷 ${pc(av(R.map(r => +!!r.res.heavy)))}　輕傷 ${pc(av(R.map(r => +!!r.res.light)))}　倒下 ${pc(av(R.map(r => +!!r.res.nd)))}
   他的血／魔王的血：14:10 ${mk(14.17)}　15:40 ${mk(15.67)}　17:00 ${mk(17)}　18:00 ${mk(18)}　過程中血最低平均 ${pc(av(R.map(r => r.minHp)))}（贏的那些 ${pc(av(W.map(r => r.minHp)))}）　第一天就輸 ${pc(av(R.map(r => +(!r.win && r.end[0] === r.first[0]))))}
   有朋友一起打 ${pc(pal.length / n)}：贏 ${win(pal)}；自己打：贏 ${win(solo)}　開打到結束 ${Math.round(av(R.map(r => r.sec1)))} 秒（×1）${R.some(r => r.err.length) ? '　※有程式錯誤，先看 err' : ''}`); }
