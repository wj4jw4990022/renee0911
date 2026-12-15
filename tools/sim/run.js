// 勇者經紀人 · 電腦快跑（v21.31，後台數據用）
// 用法：node tools/sim/run.js [幾位勇者=3] [跑幾年=2] [hard]
//   不加 hard＝放著不管，存 simdata/latest.json；加 hard＝硬排（排程一有空格就塞打得過的委託、沒委託就叫他去最深的區），存 simdata/hard.json
// 做的事：在電腦上開一個看不到的瀏覽器，用真的遊戲程式、全新存檔，一位一位快跑，問題一律選第一個；
//        每週的數字由遊戲自己的 js/stats.js 記，跑完收進 simdata/latest.json，後台頁 stats.html 的「電腦快跑的」就看得到。
// 只讀遊戲、不改遊戲。跟真人玩不一樣的地方：沒人排委託、沒人買東西、問題都選第一個，所以是「放著不管」的樣子。
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), { spawn } = require('child_process');
const ROOT = path.join(__dirname, '../..'), N = +process.argv[2] || 3, YEARS = +process.argv[3] || 2, HARD = process.argv[4] === 'hard', PORT = 8791, DBG = 9344;
const CHROME = process.env.CHROME || path.join(os.homedir(), 'Library/Caches/ms-playwright/chromium-1140/chrome-mac/Chromium.app/Contents/MacOS/Chromium');
const MIME = { html:'text/html', js:'text/javascript', css:'text/css', png:'image/png', json:'application/json', woff2:'font/woff2', webmanifest:'application/manifest+json' };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); const f = p.endsWith('/') ? p + 'index.html' : p;
  if (!f.startsWith(ROOT) || /\/sw\.js$/.test(f)) { r.writeHead(404); return r.end(); }   // 不給 service worker，免得吃到舊檔
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type':MIME[f.split('.').pop()] || 'application/octet-stream', 'cache-control':'no-store' }); r.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const getJSON = u => new Promise((res, rej) => http.get(u, r => { let d = ''; r.on('data', c => d += c); r.on('end', () => { try { res(JSON.parse(d)); } catch (e) { rej(e); } }); }).on('error', rej));

// 遊戲載入前先放進頁面：把遊戲看到的時鐘調快。畫面照樣一格一格演（打怪、委託要靠畫面演才會前進），只是每一格都當成過了 0.1 秒、一格接一格不等
const CLOCK = `(() => { let vt = 0; const q = []; performance.now = () => vt; const T0 = window.setTimeout.bind(window);
  window.requestAnimationFrame = cb => { q.push(cb); return q.length; };
  window.setTimeout = (f, ms, ...a) => T0(f, (ms || 0) / 25, ...a);   // 遊戲裡「等幾秒再…」也跟著變快
  const pump = () => { const t0 = Date.now(); while (Date.now() - t0 < 12 && q.length) { vt += 100; q.splice(0).forEach(cb => { try { cb(vt); } catch (e) { console.error(e); } }); } T0(pump, 0); }; T0(pump, 0); })()`;
// 遊戲載入後放進頁面：自動回答（問題一律選第一個）、關掉跳出來的卡片
const INPAGE = `(() => { if (window.__sim) return; window.__sim = { err:[] };
  window.addEventListener('error', e => __sim.err.push(String(e.message).slice(0, 160)));
  const vis = b => b.offsetParent && !b.disabled;
  const tap = () => { try {
    const go = [...document.querySelectorAll('button')].filter(vis).find(b => /^(就是他|就這樣，去事務所)/.test(b.innerText.trim())); if (go) { go.click(); return; }   // 開場：你是誰、選勇者
    if (S && S.q) { try { answer(0); } catch (e) { __sim.err.push('answer ' + e.message); } return; }
    const opt = [...document.querySelectorAll('#thOpts button, #qbox button, #replies button, #evp button, #dying button, #mission button, #end button')].filter(vis)[0]; if (opt) { opt.click(); return; }
    if (document.getElementById('thea')) { ['thTap', 'thSub', 'thL', 'thCv', 'thea'].forEach(c => { const e = document.querySelector('#thea .' + c) || document.getElementById(c); if (e) e.click(); }); return; }   // 大事對話：點一下繼續
    const x = [...document.querySelectorAll('button')].filter(vis).find(b => /^(✕|都看完了|知道了|關閉|好|繼續|整個教學都關掉)$/.test(b.innerText.trim())); if (x) x.click(); } catch (e) { __sim.err.push('tap ' + e.message); } };
  const hard = () => { const h = S.hero; if (!h || ['dead', 'retired', 'left', 'dying'].includes(h.act)) return; S.plan = topZ() + 1;   // 硬排：沒委託就去最深的區
    const P = power(h), pool = [...(S.agTasks || []), ...(S.offers || [])].filter(o => (!o.D || o.D <= P) && (!o.until || o.until > S.day + 1));
    while (S.queue.length < Q_MAX && pool.length) { const o = pool.shift(); S.queue.push({ ...o, kind:o.ag ? 'ag' : 'offer', share:o.share || .1, comp:null }); if (o.ag) S.agTasks = S.agTasks.filter(x => x.id !== o.id); else S.offers = S.offers.filter(x => x.id !== o.id); } };
  setInterval(() => { try { if (${HARD} && S && S.hero && !S.q) hard(); if (S && S.hero) { S.speed = S.day >= ${YEARS * 12} ? 1 : 10; S.paused = S.day >= ${YEARS * 12}; } tap(); } catch (e) { __sim.err.push('loop ' + e.message); } }, 20); })()`;
const STATE = `(() => { try { const h = S && S.hero; return JSON.stringify({ day:S ? S.day : -1, wk:S ? S.wk : 0, gen:S ? S.gen : 0, act:h ? h.act : '', name:h ? h.name : '', err:(window.__sim || {}).err || [], btn:[...document.querySelectorAll('button')].filter(b => b.offsetParent && !b.disabled).map(b => b.innerText.replace(/\\s+/g, ' ').trim().slice(0, 14)).filter(Boolean).slice(0, 12) }); } catch (e) { return JSON.stringify({ day:-1, err:[String(e)] }); } })()`;

async function one(i){ const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'gysim-'));
  const ch = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${DBG}`, `--user-data-dir=${prof}`, '--window-size=393,852', '--mute-audio', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', 'about:blank'], { stdio:'ignore' });
  try { let t = null; for (let k = 0; k < 40 && !t; k++) { await sleep(500); try { t = (await getJSON(`http://127.0.0.1:${DBG}/json`)).find(x => x.type === 'page'); } catch (e) {} } if (!t) throw new Error('瀏覽器沒開起來');
    const ws = new WebSocket(t.webSocketDebuggerUrl); let id = 0; const P = {}; ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && P[m.id]) { P[m.id](m); delete P[m.id]; } }; await new Promise(r => ws.onopen = r);
    const ev = async code => { const r = await new Promise(res => { const n = ++id; P[n] = res; ws.send(JSON.stringify({ id:n, method:'Runtime.evaluate', params:{ expression:code, returnByValue:true } })); }); return r.result && r.result.result ? r.result.result.value : null; };
    const cmd = (method, params) => new Promise(res => { const n = ++id; P[n] = res; ws.send(JSON.stringify({ id:n, method, params:params || {} })); });
    await cmd('Page.enable'); await cmd('Page.addScriptToEvaluateOnNewDocument', { source:CLOCK }); await cmd('Page.navigate', { url:`http://localhost:${PORT}/index.html` });
    await sleep(5000); await ev(INPAGE);
    let last = -1, lastAt = Date.now(), st = {}, why = '跑完';
    for (;;) { await sleep(2000); st = JSON.parse(await ev(STATE) || '{}'); const k = (st.day || 0) * 4 + (st.wk || 0);
      if (k !== last) { last = k; lastAt = Date.now(); process.stdout.write(`\r  第 ${i + 1} 位 ${st.name || ''}：第 ${Math.floor(st.day / 12) + 1} 年 ${st.day % 12 + 1} 月   `); }
      if (st.day >= YEARS * 12) break; if (st.gen > 1) { why = '第一代結束了（退休、離開或過世）'; break; }
      if (Date.now() - lastAt > 90000) { why = '卡住 90 秒沒前進，畫面上的按鈕：' + (st.btn || []).join('｜'); break; } }
    const data = JSON.parse(await ev(`localStorage.getItem('gy_stats')`) || 'null'), ver = await ev('document.title');
    console.log(`\n    ${why}${st.err && st.err.length ? '；程式錯誤：' + [...new Set(st.err)].slice(0, 5).join(' / ') : ''}`); ws.close();
    return { data, ver, why, err:st.err || [] };
  } finally { ch.kill(); await sleep(500); try { fs.rmSync(prof, { recursive:true, force:true }); } catch (e) {} } }

(async () => { await new Promise(r => srv.listen(PORT, r)); const out = { v:1, cols:null, rows:[], note:[] }; let ver = '';
  console.log(`快跑 ${N} 位勇者，各 ${YEARS} 年（${HARD ? '硬排委託' : '放著不管'}、問題選第一個）`);
  for (let i = 0; i < N; i++) { try { const r = await one(i); ver = r.ver || ver; if (r.data && r.data.rows.length) { out.cols = r.data.cols; out.rows.push(...r.data.rows); } out.note.push({ i, why:r.why, err:[...new Set(r.err)].slice(0, 8) }); } catch (e) { console.log('\n    失敗：' + e.message); out.note.push({ i, why:'失敗：' + e.message }); } }
  out.ver = ver; out.at = new Date().toISOString(); out.years = YEARS;
  if (out.rows.length) { out.mode = HARD ? '硬排' : '放著不管'; const fn = HARD ? 'simdata/hard.json' : 'simdata/latest.json'; fs.writeFileSync(path.join(ROOT, fn), JSON.stringify(out)); console.log(`存好了：${fn}（${out.rows.length} 週，${ver}）`); } else console.log('沒有收到數據');
  srv.close(); process.exit(0); })();
