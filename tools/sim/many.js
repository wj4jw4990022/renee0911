// §試-數值　勇者經紀人 · 數值模擬（v22.75 起；開發者 12/19 選「數值模擬」）
// 用法：node tools/sim/many.js [每種玩法幾局=4] [跑幾年=2] [同時開幾局=4] [玩法,玩法…]
//   例：node tools/sim/many.js 6 3          → 五種玩法各 6 局、各跑 3 年
//       node tools/sim/many.js 4 2 4 新手,存錢
// 做的事：照 tools/sim/run.js 的作法，在電腦上開看不到的瀏覽器，用真的遊戲程式、全新存檔快跑；
//        每週照「玩法」幫玩家經營一次（接委託、跑業務、打造、強化、捐鐵匠鋪、蓋設施），問題一律選第一個。
//        每個月記一行：錢（照遊戲自己的帳本分類：賺進、花掉）、等級、戰力、開到哪一區、鐵匠鋪、設施、委託做完／放棄。
//        想花錢但錢不夠的那一刻也記下來（差多少），用來找「錢卡在哪」。
// 結果：模擬紀錄/數值模擬_日期時間/結果.json（每局每月一行）；再跑 node tools/sim/report.js 那個資料夾 → 報告.md
// 不叫 AI、不花錢。只讀遊戲、不改遊戲程式。
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/node22/lib/node_modules/playwright'); } })();
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../..');
const PER = +process.argv[2] || 4, YEARS = +process.argv[3] || 2, PAR = +process.argv[4] || 4, PORT = +(process.env.PORT || 8795);
const ALL = ['放著不管', '新手', '存錢', '裝備優先', '接滿委託'];
const PICK = process.argv[5] ? process.argv[5].split(',') : ALL;
const MIME = { html:'text/html', js:'text/javascript', css:'text/css', png:'image/png', jpg:'image/jpeg', json:'application/json', woff2:'font/woff2', webmanifest:'application/manifest+json', svg:'image/svg+xml' };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); const f = p.endsWith('/') ? p + 'index.html' : p;
  if (!f.startsWith(ROOT) || /\/sw\.js$/.test(f)) { r.writeHead(404); return r.end(); }
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type':MIME[f.split('.').pop()] || 'application/octet-stream', 'cache-control':'no-store' }); r.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const pad = n => String(n).padStart(2, '0'), now = new Date();
const OUT = path.join(ROOT, '模擬紀錄', `數值模擬_${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}`);

// 快轉時鐘（同 tools/sim/run.js）
const CLOCK = `(() => { let vt = 0; const q = []; performance.now = () => vt; const T0 = window.setTimeout.bind(window);
  window.requestAnimationFrame = cb => { q.push(cb); return q.length; };
  window.setTimeout = (f, ms, ...a) => T0(f, (ms || 0) / 25, ...a);
  const pump = () => { const t0 = Date.now(); while (Date.now() - t0 < 12 && q.length) { vt += 100; q.splice(0).forEach(cb => { try { cb(vt); } catch (e) { console.error(e); } }); } T0(pump, 0); }; T0(pump, 0); })()`;

// 頁面裡：自動回答、每週經營、每月記帳
const INPAGE = (STRAT, YEARS) => `(() => { if (window.__m) return; const M = window.__m = { err:[], mon:[], short:[], ev:{}, strat:${JSON.stringify(STRAT)} };
  const E = (w, e) => { const s = w + ' ' + String(e && e.message || e).slice(0, 120); if (!M.err.includes(s) && M.err.length < 40) M.err.push(s); };
  const vis = b => b && b.offsetParent && !b.disabled;
  const busy = () => { const m = document.getElementById('mission'); return (m && m.classList.contains('on')) || !!document.getElementById('thea') || (S && S.q); };
  const tap = () => { try {
    const go = [...document.querySelectorAll('button')].filter(vis).find(b => /^(就是他|就這樣，去事務所)/.test(b.innerText.trim())); if (go) { go.click(); return; }
    if (S && S.q) { try { answer(0); } catch (e) { E('answer', e); } return; }
    const ep = document.getElementById('evp'); if (ep && ep.classList.contains('on')) { const o = [...ep.querySelectorAll('[data-ea]')].filter(b => vis(b) && b.getAttribute('aria-disabled') !== 'true')[0] || [...ep.querySelectorAll('button')].filter(vis)[0]; if (o) { o.click(); return; } }
    const opt = [...document.querySelectorAll('#thOpts button, #qbox button, #replies button, #dying button, #end button, #sumov button')].filter(vis)[0]; if (opt) { opt.click(); return; }
    if (document.getElementById('thea')) { ['thTap', 'thSub', 'thL', 'thCv', 'thea'].forEach(c => { const e = document.querySelector('#thea .' + c) || document.getElementById(c); if (e) e.click(); }); return; }
    const mi = document.getElementById('mission'); if (mi && mi.classList.contains('on')) { const B = document.getElementById('mBox'), bs = [...B.querySelectorAll('button')].filter(vis), nm = b => b.innerText.replace(/\\s+/g, ' ').trim();
      const p = bs.find(b => /^敲/.test(nm(b))) || bs.find(b => /^換上$/.test(nm(b))) || bs.find(b => /^(去看看|都看完了|知道了|好)/.test(nm(b))) || bs.find(b => b.dataset.bz && /^(nego|take)/.test(b.dataset.bz)) || (vis(document.getElementById('popOk')) && document.getElementById('popOk')) || bs.find(b => b.id === 'popX') || bs[bs.length - 1];
      if (p) p.click(); return; }
    const tb = document.getElementById('tutB'); if (tb && !tb.hidden) { const ok = tb.querySelector('[data-t1ok]'); if (ok) { ok.click(); return; } }
    const x = [...document.querySelectorAll('button')].filter(vis).find(b => /^(✕|都看完了|知道了|關閉|好|繼續|整個教學都關掉)$/.test(b.innerText.trim())); if (x) x.click(); } catch (e) { E('tap', e); } };
  // 玩法：res＝花錢時留多少；order＝錢先花在哪
  const ST = { '放著不管':null,
    '新手':     { res:300, order:['proc', 'craft', 'forge', 'donate', 'fac'], q:3, biz:1 },
    '存錢':     { res:0,   order:['donate', 'fac', 'proc', 'craft'], q:3, biz:1, forgeW:1 },
    '裝備優先': { res:50,  order:['proc', 'craft', 'forge'], q:3, biz:1 },
    '接滿委託': { res:300, order:['proc', 'craft', 'forge', 'donate', 'fac'], q:Q_MAX, biz:1, deep:1 } }[M.strat];
  const short = (what, need) => { if (S.gold < need) M.short.push({ d:S.day, w:S.wk, what, need:Math.round(need), gold:Math.round(S.gold) }); };
  const manage = () => { const h = H(); if (!h || !ST || ['dead', 'retired', 'left', 'dying'].includes(h.act)) return; const P = power(h), R = ST.res;
    const run = { proc(){ ['p0','l0','p1','l1'].forEach(k => { try { const n = Math.floor(((S.mat || {})[procSrc(k)] || 0) / 3); if (n > 0) { if (S.gold > procFee(k) * n + 100) procSend(k, n); else short('加工', procFee(k) * n + 100); } } catch (e) {} }); },
      craft(){ const z = topZ(); for (const sl of CRAFT_SLOTS) { if (sl === 'sub' && !subOf(h)) continue; const it = gearOf(h)[sl]; if (it && (it.z ?? -1) >= z) continue; if (smLack(sl, z) > 0) continue; const Rc = rcpOf(sl, z), bg = bodyBuy(Rc).reduce((a, x) => a + x.g, 0);
          if (S.gold < Rc.gold + bg + Math.min(R, 150)) { short('打造', Rc.gold + bg); continue; } SM.sl = sl; SM.z = z; SM.add = null; const g0 = S.gold; smithMake(h); if (S.gold < g0) { M.ev['打造'] = (M.ev['打造'] || 0) + 1; break; } } },
      forge(){ for (const sl of ST.forgeW ? ['w'] : ['w', 'body', 'head', 'hand', 'foot']) { const it = gearOf(h)[sl]; if (!it || (it.f || 0) >= FORGE_MAX) continue; const p = forgeP(it), need = forgeNeed(it); if (forgeLack(need)) continue; if (S.gold < p + R) { short('強化', p); continue; }
          const f0 = it.f || 0; SM.fs = sl; smithForge(h, () => { try { closeMission(); renderAll(); } catch (e) {} }); if ((it.f || 0) > f0) M.ev['強化'] = (M.ev['強化'] || 0) + 1; } },
      donate(){ const l = smithLv(), c = smithCost(l); if (l >= smLvMx()) return; if (S.gold >= c + R) { smithyDonate(); if (smithLv() > l) M.ev['捐鐵匠鋪'] = (M.ev['捐鐵匠鋪'] || 0) + 1; } else short('捐鐵匠鋪', c); },
      fac(){ if (S.build) return; for (const k of ['gym', 'lounge', 'intel', 'guest', 'dorm']) { const l = facLv(k); if (l >= officeMax(k) || (typeof facLock === 'function' && facLock(k))) continue; const c = officeCost(k, l); if (S.gold >= c + R) { facBuild(k); if (S.build) { M.ev['蓋設施'] = (M.ev['蓋設施'] || 0) + 1; break; } } else { short('蓋設施', c); break; } } } };
    for (const k of ST.order) { if (busy()) break; try { run[k](); } catch (e) { E(k, e); } }
    try { if (ST.deep) S.plan = topZ() + 1; const pool = [...(S.agTasks || []), ...(S.offers || [])].filter(o => (!o.D || o.D <= P * (ST.deep ? 1 : .95)) && (!o.until || o.until > S.day + 1) && !o.post);
      while (S.queue.filter(x => x.kind !== 'rest').length < ST.q && pool.length && S.queue.length < Q_MAX) { const o = pool.shift(); enqueue(o); M.ev['接委託'] = (M.ev['接委託'] || 0) + 1; } } catch (e) { E('排程', e); }
    try { if (ST.biz && featOn('biz') && !bzAway() && !busy()) { const k = (M.bz = (M.bz || 0) + 1) % 2 ? 'guild' : 'vil'; if (!bzLock(k)) { const c = bzCost(k, 'talk', 0); if (S.gold >= c + 50) { bizGo(k, 'talk', 0); if (S.agOut) M.ev['跑業務'] = (M.ev['跑業務'] || 0) + 1; } else short('跑業務', c); } } } catch (e) { E('業務', e); } };
  // 每月記一行：遊戲自己的帳本（finClose 收的 S.finH）＋狀態
  const snap = () => { const h = H(); if (!h) return; let P = 0; try { P = Math.round(power(h) * 100); } catch (e) {}
    const fh = (S.finH || []).slice(-1)[0] || {}, y = typeof yr === 'function' ? yr() : {};
    M.mon.push({ d:S.day, gold:Math.round(S.gold), wallet:Math.round(h.wallet || 0), fin:fh.d === S.day - 1 ? fh.c : null, lv:h.lv, P, act:h.act, zone:(() => { try { return topZ(); } catch (e) { return null; } })(),
      fame:Math.round(S.fame || 0), rank:(() => { try { return rankOf(); } catch (e) { return null; } })(), smith:(() => { try { return smithLv(); } catch (e) { return null; } })(), office:JSON.stringify(S.office || {}),
      kills:h.kills || 0, trust:Math.round(h.trust || 0), mood:Math.round(h.mood || 0), mis:(y.mis || 0) + (y.ag || 0), age:h.age, ev:M.ev }); M.ev = {}; };
  let lastWk = -1, lastDay = -1;
  setInterval(() => { try { if (!S || !S.hero) { tap(); return; }
      S.speed = S.day >= ${YEARS * 12} ? 1 : 10; S.paused = S.day >= ${YEARS * 12};
      if (S.day !== lastDay) { if (lastDay >= 0) snap(); lastDay = S.day; }
      const wk = S.day * 4 + (S.wk || 0); if (wk !== lastWk && !busy()) { lastWk = wk; manage(); }
      tap(); } catch (e) { E('loop', e); } }, 20);
  // 委託做完／放棄：看遊戲紀錄
  try { const o = window.ev; if (typeof o === 'function') window.ev = function(kind, tag, txt){ try { if (/委託/.test(tag || '') || /放棄/.test(txt || '')) { const k = kind === 'bad' || /放棄|失敗|沒完成/.test(txt || '') ? '委託沒完成' : /完成/.test(tag + (txt || '')) ? '委託完成' : null; if (k) M.ev[k] = (M.ev[k] || 0) + 1; } } catch (e) {} return o.apply(this, arguments); }; } catch (e) { E('ev包', e); }
})()`;
const STATE = `(() => { try { const h = S && S.hero; return { day:S ? S.day : -1, wk:S ? S.wk : 0, gen:S ? S.gen : 0, act:h ? h.act : '', name:h ? h.name : '', cls:h ? h.cls : '' }; } catch (e) { return { day:-1 }; } })()`;

async function one(br, strat, i){
  const ctx = await br.newContext({ viewport:{ width:393, height:852 }, isMobile:true, locale:'zh-TW', timezoneId:'Asia/Taipei' });
  await ctx.addInitScript(CLOCK); const pg = await ctx.newPage(); const perr = [];
  pg.on('pageerror', e => { const s = String(e.message).slice(0, 160); if (!perr.includes(s) && perr.length < 20) perr.push(s); });
  const t0 = Date.now(); let why = '跑完', st = {}, last = -1, lastAt = Date.now();
  try { await pg.goto(`http://localhost:${PORT}/index.html`); await sleep(5000); await pg.evaluate(INPAGE(strat, YEARS));
    for (;;) { await sleep(3000); st = await pg.evaluate(STATE).catch(() => ({})); const k = (st.day || 0) * 4 + (st.wk || 0);
      if (k !== last) { last = k; lastAt = Date.now(); }
      if (st.day >= YEARS * 12) break; if (st.gen > 1) { why = '第一代結束（' + st.act + '）'; break; }
      if (Date.now() - lastAt > 120000) { why = '卡住 2 分鐘沒前進'; break; } }
    const m = await pg.evaluate(`({ mon:__m.mon, short:__m.short, err:__m.err, cls:H() && H().cls, name:H() && H().name, ver:document.title })`);
    return { strat, i, why, sec:Math.round((Date.now() - t0) / 1000), perr, ...m };
  } catch (e) { return { strat, i, why:'失敗：' + e.message, perr }; } finally { await ctx.close().catch(() => {}); } }

(async () => { await new Promise(r => srv.listen(PORT, r)); fs.mkdirSync(OUT, { recursive:true });
  const br = await chromium.launch({ executablePath:process.env.CHROME || (fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined), headless:true, args:['--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--mute-audio'] });
  const jobs = []; PICK.forEach(s => { for (let i = 0; i < PER; i++) jobs.push([s, i]); });
  console.log(`數值模擬：${PICK.join('、')} 各 ${PER} 局、各 ${YEARS} 年，同時 ${PAR} 局 → ${OUT}`);
  const res = []; let done = 0;
  await Promise.all(Array.from({ length:PAR }, async () => { while (jobs.length) { const [s, i] = jobs.shift(); const r = await one(br, s, i); res.push(r); done++;
      console.log(`  [${done}] ${s} 第 ${i + 1} 局：${r.why}，${r.mon ? r.mon.length : 0} 個月，${r.sec || '?'} 秒${r.err && r.err.length ? '；經營出錯 ' + r.err.length : ''}`);
      fs.writeFileSync(path.join(OUT, '結果.json'), JSON.stringify({ at:now.toISOString(), years:YEARS, per:PER, runs:res })); } }));
  await br.close(); srv.close(); console.log('存好了：' + path.join(OUT, '結果.json')); process.exit(0); })();
