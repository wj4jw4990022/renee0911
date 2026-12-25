// 用法：node tools/fastsim/boss.js 設定檔.json 每格幾場 輸出資料夾 [同時幾個=4] [第一個亂數=1000]
//   設定檔：[{ "cell":"戰士_沒貼", "root":"試玩版資料夾", "start":"hard-8", "cls":"warrior", "lv":81, "scroll":0 }, …]
//   scroll：不寫＝不貼；0＝初階貼滿、1＝中階…；cls、lv 不寫＝照存檔。root 是 tools/duet/build.py 做出來的資料夾
//   每一場寫一行到 輸出資料夾/格子名.jsonl，看結果只跑 node tools/fastsim/sum.js 輸出資料夾
const fs = require('fs'), path = require('path'), P = require('./page.js'), I = require('./inpage.js');
const [cf, n, out, par = 4, seed0 = 1000] = process.argv.slice(2), cells = JSON.parse(fs.readFileSync(cf, 'utf8')), PT = +process.env.PORT || 8700, MS = 1000 / 30;   // 每格 1/30 秒＝手機真的在畫的速度。改大會變慢半拍，結果不準
(async () => { const roots = [...new Set(cells.map(c => c.root))], port = {}; for (let i = 0; i < roots.length; i++) { port[roots[i]] = PT + i; await P.serve(roots[i], PT + i); }
  fs.mkdirSync(out, { recursive:true }); const jobs = []; for (let k = 0; k < +n; k++) for (const c of cells) jobs.push([c, +seed0 + k]);
  const launch = () => P.chromium.launch(process.env.CHROME ? { executablePath:process.env.CHROME } : {});
  await Promise.all(Array.from({ length:+par }, async () => { let b = await launch(); for (let j; (j = jobs.shift());) { const [c, seed] = j, t = Date.now(); let r;
    try { const p = await P.open(b, port[c.root], c.start, seed); r = await p.evaluate(I.fight, [MS, c, I.PURE, I.prep.toString()]); await p.close(); }
    catch (e) { r = { fail:String(e).slice(0, 300) }; try { await b.close(); } catch (_) {} b = await launch(); }
    fs.appendFileSync(path.join(out, c.cell + '.jsonl'), JSON.stringify({ ...r, seed, sec:(Date.now() - t) / 1000 }) + '\n'); } await b.close(); }));
  process.exit(); })();
