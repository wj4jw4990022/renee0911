// 勇者經紀人 · AI 扮新手自動試跑（§試-AI）
// 用法（在這個資料夾裡）：node run.js [選項]
//   --model opus|sonnet|haiku   用哪個 AI（預設 opus＝最聰明；sonnet 便宜一半；haiku 最便宜、比較笨）
//   --budget 3                  這一局最多花幾美元，快到了就停（預設 8）
//   --steps 300                 最多走幾步（預設 300）
//   --until 5                   玩到第幾週就停（從第 1 週算，預設 5＝第一個月玩完）
//   --save 存檔.json            從存檔接著玩（不加＝全新開始）
//   --local                     玩這個資料夾裡的遊戲（還沒推上線的改動）；不加＝玩線上版（GitHub 上最新推上線的那版）
//   --dry                       不叫 AI、不花錢：只開遊戲、拍 3 張畫面、估一步要花多少，用來檢查工具會不會動
// 做的事：在電腦上開一個看不到的瀏覽器（手機大小 393×852），用真的遊戲程式。
//        每一步把畫面截圖和「能按的東西」交給 AI，AI 扮新手決定按哪裡，並寫下卡住、太多、看不懂、喜歡的地方。
//        AI 想事情的時候，遊戲時間停住，不會趁機跑掉。
// 結果放在 repo 的 試跑紀錄/AI試跑_日期時間/：紀錄.md（每一步）、報告.md（AI 整理的重點）、畫面/（截圖）。
// 只讀遊戲、不改遊戲程式。API 金鑰不寫在任何檔案裡：用 `ant auth login` 登入，或在終端機設 ANTHROPIC_API_KEY。
const http = require('http'), fs = require('fs'), path = require('path');

// ── 選項 ──
const ARG = (() => { const a = process.argv.slice(2), o = {}; for (let i = 0; i < a.length; i++) { if (!a[i].startsWith('--')) continue; const k = a[i].slice(2), v = a[i + 1] && !a[i + 1].startsWith('--') ? a[++i] : true; o[k] = v; } return o; })();
const MODELS = {   // 每百萬個字（token）幾美元：輸入、輸出、寫進快取、從快取讀
  opus:   { id: 'claude-opus-5-5',   in: 4,   out: 20,  cw: 5,     cr: 0.20, fb: true },
  sonnet: { id: 'claude-sonnet-5-5', in: 2,   out: 10,  cw: 2.5,   cr: 0.10, fb: true },
  haiku:  { id: 'claude-haiku-5-5',  in: 0.1, out: 0.5, cw: 0.125, cr: 0.01, fb: false },
};
const M = MODELS[ARG.model || 'opus'] || (() => { console.log('--model 只能是 opus、sonnet、haiku'); process.exit(1); })();
const BUDGET = +ARG.budget || 8, MAX_STEPS = +ARG.steps || 300, UNTIL_WK = +ARG.until || 5, DRY = !!ARG.dry;
const ROOT = path.resolve(__dirname, '../..'), PORT = +(process.env.PORT || 8792);
const LIVE = 'https://wj4jw4990022.github.io/renee0911/', LOCAL = !!ARG.local;
const W = 393, H = 852, SCALE = 2;   // 手機大小；截圖用 2 倍（786×1704），字才看得清楚

// ── 輸出資料夾 ──
const pad = n => String(n).padStart(2, '0'), now = new Date();
const RUN = path.join(ROOT, '試跑紀錄', `AI試跑_${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${DRY ? '_檢查' : ''}`);
fs.mkdirSync(path.join(RUN, '畫面'), { recursive: true });
const LOG = fs.createWriteStream(path.join(RUN, '紀錄.md'), { flags: 'a' });
const log = s => { LOG.write(s + '\n'); };
const say = s => { console.log(s); };

// ── 本機網頁伺服器：照 tools/sim/run.js，不給 service worker（免得吃到舊檔） ──
const MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', jpg: 'image/jpeg', json: 'application/json', woff2: 'font/woff2', webmanifest: 'application/manifest+json', svg: 'image/svg+xml' };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); const f = p.endsWith('/') ? p + 'index.html' : p;
  if (!f.startsWith(ROOT) || /\/sw\.js$/.test(f)) { r.writeHead(404); return r.end(); }
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[f.split('.').pop()] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(d); }); });

// ── 遊戲時鐘：遊戲載入前放進頁面。時間只在我們說「走」的時候才走，AI 想事情時整個遊戲停住 ──
const CLOCK = `(() => { let vt = 0; const q = []; const rp = performance.now.bind(performance);
  performance.now = () => vt;
  window.requestAnimationFrame = cb => { q.push(cb); return q.length; };
  window.cancelAnimationFrame = () => {};
  const T0 = window.setTimeout.bind(window);
  // 遊戲裡的「等幾秒再…」也照這個時鐘算（不然 AI 想事情時真實時間在走，例如問題的開場一句演完了選項卻沒浮上來）
  const tq = []; let tid = 1;
  const add = (f, ms, a, iv) => { const id = tid++; tq.push({ id, at: vt + Math.max(0, +ms || 0), f, a, iv }); return id; };
  const del = id => { const i = tq.findIndex(t => t.id === id); if (i >= 0) tq.splice(i, 1); };
  window.setTimeout = (f, ms, ...a) => add(f, ms, a, 0); window.clearTimeout = del;
  window.setInterval = (f, ms, ...a) => add(f, ms, a, Math.max(10, +ms || 0)); window.clearInterval = del;
  const fire = () => { for (let k = 0; k < 500; k++) { let b = -1; tq.forEach((t, i) => { if (t.at <= vt && (b < 0 || t.at < tq[b].at)) b = i; }); if (b < 0) return; const t = tq[b];
      if (t.iv) t.at += t.iv; else tq.splice(b, 1); try { typeof t.f === 'function' ? t.f(...t.a) : (0, eval)(t.f); } catch (e) { console.error(e); } } };
  // run(遊戲毫秒, 快幾倍)：照真實速度（或快幾倍）讓遊戲走一段
  window.__clk = { run: (ms, pace) => new Promise(res => { const end = vt + ms, step = 1000 / 30, r0 = rp(), v0 = vt;
    const tick = () => { const want = Math.min(end, v0 + (rp() - r0) * (pace || 1));
      while (vt + step <= want) { vt += step; fire(); q.splice(0).forEach(cb => { try { cb(vt); } catch (e) { console.error(e); } }); }
      if (vt + step <= end) T0(tick, 8); else res(); };
    tick(); }) };
})()`;

// ── 頁面裡用的：找出能按的東西、遊戲時間 ──
const INPAGE = `(() => { if (window.__ai) return;
  const vis = e => { const r = e.getBoundingClientRect(); if (r.width < 6 || r.height < 6) return null; if (r.bottom < 0 || r.right < 0 || r.top > innerHeight || r.left > innerWidth) return null;
    const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0 || cs.pointerEvents === 'none') return null; return r; };
  const top = (e, r) => { const x = Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), y = Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2)); const h = document.elementFromPoint(x, y); return h && (h === e || e.contains(h)); };
  const SEL = 'button, a[href], input, select, textarea, [onclick], [role=button], [role=tab], [data-a], [data-ea], [data-bz], [data-spd], [tabindex]';
  window.__ai = {
    list() { document.querySelectorAll('[data-aiid]').forEach(e => e.removeAttribute('data-aiid'));
      const c = new Set(document.querySelectorAll(SEL));
      document.querySelectorAll('body *').forEach(e => { if (!c.has(e) && getComputedStyle(e).cursor === 'pointer') c.add(e); });
      const out = []; let n = 0;
      for (const e of c) { if (e.disabled || e.getAttribute('aria-disabled') === 'true') continue; const r = vis(e); if (!r || !top(e, r)) continue;
        let a = e.parentElement, dup = false; while (a) { if (c.has(a) && vis(a) && top(a, r)) { dup = true; break; } a = a.parentElement; } if (dup) continue;   // 同一塊只留最外層
        const t = (e.innerText || e.value || e.getAttribute('aria-label') || e.title || (e.querySelector('img') || {}).alt || '').replace(/\\s+/g, ' ').trim().slice(0, 40) || '（沒有字的圖示）';
        e.setAttribute('data-aiid', ++n); out.push({ n, t, x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), w: Math.round(r.width), h: Math.round(r.height) }); }
      { const g = document.getElementById('tutG'); const r = g && !g.hidden && g.getBoundingClientRect();   // 教學的黃框（畫在地圖上的人、東西，清單抓不到）：照畫面上看得到的位置給
        if (r && r.width > 6 && r.height > 6 && !out.some(o => Math.abs(o.x - (r.left + r.width / 2)) < 8 && Math.abs(o.y - (r.top + r.height / 2)) < 8)) out.push({ n: ++n, t: '（黃框圈起來的地方）', x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), w: Math.round(r.width), h: Math.round(r.height), g: 1 }); }
      return out; },
    stamp() { try { if (typeof S === 'undefined' || !S || !S.hero) return { txt: '開場', wk: 0 }; const wk = S.day * 4 + (S.wk || 0) + 1; return { txt: '第' + (Math.floor(S.day / 12) + 1) + '年' + (S.day % 12 + 1) + '月第' + ((S.wk || 0) + 1) + '週 ' + (typeof clock24 === 'function' ? clock24(hourOf()) : ''), wk }; } catch (e) { return { txt: '?', wk: 0 }; } },
    sig() { const q = '#pkFade, .ov.on, .ov.on .box, #sheet, #tutB, #tutG, #qbox, #bqb';   // 畫面上會滑進來、淡入淡出的東西現在的位置：拿來判斷演完了沒
      return [...document.querySelectorAll(q)].map(e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return (e.id || e.className) + ':' + Math.round(r.top) + ',' + Math.round(r.height) + ',' + (+cs.opacity).toFixed(2) + ',' + e.className + ',' + (e.hidden ? 'h' : ''); }).join('|') + (document.getElementById('pkFade') ? '|fade' : ''); },
    dbg() { try { if (typeof S === 'undefined' || !S || !S.hero) return '';   // 時間為什麼停住：給 Claude 查問題用，AI 看不到
      const o = []; if (S.q) o.push('有問題等回答「' + String(S.q.text || '').slice(0, 20) + '」' + (S.q.bub ? '（頭上泡泡）' : ''));
      if (typeof tutHold === 'function' && tutHold()) o.push('教學黃框停鐘'); if (typeof sheetT !== 'undefined' && sheetT) o.push('選單開著（' + sheetT + '）');
      if (typeof G_MUL !== 'undefined') o.push('時間倍數 ' + (+G_MUL).toFixed(2)); if (typeof uiHold === 'function' && uiHold()) o.push('互動選單停鐘');
      ['mission', 'evp', 'end', 'dying'].forEach(id => { const e = document.getElementById(id); if (e && e.classList.contains('on')) o.push(id + ' 開著'); });
      o.push('他在：' + (S.hero.act || '')); return o.join('、'); } catch (e) { return '查不到：' + e.message; } },
  }; })()`;

// ── AI 回答的格式 ──
const SCHEMA = { type: 'object', additionalProperties: false, required: ['seen', 'why', 'action', 'feel', 'memo'], properties: {
  seen: { type: 'string', description: '一句話：你看到什麼畫面' },
  why: { type: 'string', description: '一句話：你為什麼要這樣做' },
  action: { type: 'object', additionalProperties: false, required: ['kind', 'id', 'x', 'y', 'seconds'], properties: {
    kind: { type: 'string', enum: ['tap', 'tap_xy', 'wait', 'give_up'], description: 'tap＝按清單上的編號；tap_xy＝按截圖上的位置（清單沒有時，例如地圖上的人）；wait＝等一下讓時間走；give_up＝完全不知道怎麼辦' },
    id: { type: 'integer', description: 'tap 時填編號，其他填 0' },
    x: { type: 'integer', description: 'tap_xy 時填截圖上的 x 像素，其他填 0' },
    y: { type: 'integer', description: 'tap_xy 時填截圖上的 y 像素，其他填 0' },
    seconds: { type: 'integer', description: 'wait 時等幾秒（3～60），其他填 0' } } },
  feel: { type: 'object', additionalProperties: false, required: ['stuck', 'overload', 'confused', 'like', 'note'], properties: {
    stuck: { type: 'boolean' }, overload: { type: 'boolean' }, confused: { type: 'boolean' }, like: { type: 'boolean' },
    note: { type: 'string', description: '口語一兩句；有困惑就照抄畫面上那幾個字。沒感覺就寫空字串' } } },
  memo: { type: 'string', description: '寫給下一步自己的筆記，最多 150 字' } } };

const PERSONA = fs.readFileSync(path.join(__dirname, '新手.md'), 'utf8');
let client = null, spent = 0, tok = { in: 0, out: 0, cw: 0, cr: 0 };
const cost = u => ((u.input_tokens || 0) * M.in + (u.output_tokens || 0) * M.out + (u.cache_creation_input_tokens || 0) * M.cw + (u.cache_read_input_tokens || 0) * M.cr) / 1e6;
async function ask(content, system, maxTok, schema) {
  const req = { model: M.id, max_tokens: maxTok, system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }], messages: [{ role: 'user', content }], output_config: { effort: 'low' } };
  if (schema) req.output_config.format = { type: 'json_schema', schema };
  if (M.fb) { req.betas = ['server-side-fallback-2026-07-01']; req.fallbacks = 'default'; }
  const r = await client.beta.messages.create(req);
  const u = r.usage || {}; spent += cost(u); tok.in += u.input_tokens || 0; tok.out += u.output_tokens || 0; tok.cw += u.cache_creation_input_tokens || 0; tok.cr += u.cache_read_input_tokens || 0;
  if (r.stop_reason === 'refusal') throw new Error('AI 拒絕回答這一步');
  const txt = r.content.filter(b => b.type === 'text').map(b => b.text).join('');
  return { txt, u };
}

const sleep = ms => new Promise(r => setTimeout(r, ms));
const flags = f => [f.stuck && '卡住', f.overload && '太多', f.confused && '看不懂', f.like && '喜歡'].filter(Boolean);

(async () => {
  let chromium; try { ({ chromium } = require('playwright')); } catch (e) { say('還沒裝好：先在這個資料夾跑 npm install（或直接用 試跑.command）'); process.exit(1); }
  if (!DRY) { try { const Anthropic = require('@anthropic-ai/sdk'); client = new (Anthropic.default || Anthropic)(); } catch (e) { say('連不上 AI：' + e.message + '\n先用 `ant auth login` 登入，或在終端機設定 ANTHROPIC_API_KEY。'); process.exit(1); } }
  if (LOCAL) await new Promise(r => srv.listen(PORT, r));
  const browser = await chromium.launch({ headless: true, args: ['--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--mute-audio'] });
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: SCALE, hasTouch: false, locale: 'zh-TW' });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await page.addInitScript(CLOCK);
  if (ARG.save) { const js = fs.readFileSync(path.resolve(ARG.save), 'utf8'); await page.addInitScript(s => { if (!sessionStorage.getItem('__ai_loaded')) { localStorage.setItem('guyongzhe_v1', s); sessionStorage.setItem('__ai_loaded', '1'); } }, js); }
  await page.goto(LOCAL ? `http://localhost:${PORT}/index.html` : LIVE, { waitUntil: 'load', timeout: 60000 });
  await sleep(1500); await page.evaluate(INPAGE); await page.evaluate(() => __clk.run(3000, 3));
  const ver = await page.title();
  say(`開始：${ver}｜${DRY ? '檢查模式（不叫 AI、不花錢）' : `AI ${M.id}｜最多 ${BUDGET} 美元、${MAX_STEPS} 步、玩到第 ${UNTIL_WK} 週`}`);
  log(`# AI 扮新手試跑｜${ver}\n\n- 玩的是：${LOCAL ? '資料夾裡的版本' : '線上版'}\n- 開始：${now.toLocaleString('zh-TW')}\n- AI：${DRY ? '（檢查模式）' : M.id}｜上限 ${BUDGET} 美元、${MAX_STEPS} 步、第 ${UNTIL_WK} 週\n- 起點：${ARG.save ? '存檔 ' + path.basename(ARG.save) : '全新開始'}\n`);

  const hist = []; let memo = '（剛打開遊戲，什麼都還不知道）', stuckRun = 0, giveUp = 0, why = '走完設定的步數', est = 0;
  for (let i = 1; i <= MAX_STEPS; i++) {
    await page.evaluate(INPAGE);
    // 等跳出來的卡片滑上來、轉場黑幕淡掉再拍：有的動畫跟著遊戲時鐘走，時鐘一停就停在半路（例：簽約後的黑幕、新功能卡只滑一半）
    { let last = '', same = 0; for (let k = 0; k < 10 && same < 2; k++) { await page.evaluate(() => __clk.run(250)); const sg = await page.evaluate(() => __ai.sig()); same = sg === last && !/fade/.test(sg) ? same + 1 : 0; last = sg; } }
    await sleep(500);   // 照真實時間跑的動畫（CSS）也等它演完
    const st = await page.evaluate(() => __ai.stamp()), dbg = await page.evaluate(() => __ai.dbg()), items = await page.evaluate(() => __ai.list());
    if (st.wk >= UNTIL_WK) { why = `玩到第 ${UNTIL_WK} 週了`; break; }
    const fn = `${String(i).padStart(3, '0')}.jpg`, img = await page.screenshot({ type: 'jpeg', quality: 80 });
    fs.writeFileSync(path.join(RUN, '畫面', fn), img);
    const list = items.map(o => `${o.n}.「${o.t}」位置(${o.x * SCALE},${o.y * SCALE}) 大小${o.w * SCALE}×${o.h * SCALE}`).join('\n') || '（畫面上沒有找到可以按的按鈕）';
    const recent = hist.slice(-8).map(h => `第${h.i}步：${h.act}${h.note ? `（感受：${h.note}）` : ''}`).join('\n') || '（這是第一步）';
    const text = `第 ${i} 步。\n\n你的筆記：${memo}\n\n最近幾步：\n${recent}\n\n畫面上可以按的東西（位置是截圖上的像素）：\n${list}\n\n看截圖，決定下一步。`;
    if (DRY) { say(`第 ${i} 步｜${st.txt}｜能按 ${items.length} 個：${items.slice(0, 6).map(o => o.t).join('、')}`); log(`## 第 ${i} 步｜${st.txt}\n![](畫面/${fn})\n\n${list}\n\n遊戲狀態：${dbg}\n`);
      if (i === 1) { const sys = PERSONA.length, chars = sys + text.length; est = (chars * 0.9 + Math.ceil(786 / 28) * Math.ceil(1704 / 28)) * M.in / 1e6 + 500 * M.out / 1e6; }
      if (i >= 3) { why = '檢查模式拍完 3 張'; break; }
      await page.evaluate(() => __clk.run(1500)); continue; }
    if (spent + (est || 0.05) > BUDGET) { why = `快到花費上限 ${BUDGET} 美元`; break; }
    let a;
    try { const r = await ask([{ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: img.toString('base64') } }, { type: 'text', text }], PERSONA, 4000, SCHEMA);
      est = Math.max(est * 0.7, cost(r.u)) || cost(r.u); a = JSON.parse(r.txt); }
    catch (e) { say(`第 ${i} 步 AI 出錯：${e.message}`); log(`## 第 ${i} 步｜${st.txt}\n（AI 出錯：${e.message}）\n`); if (/401|403|auth|credit|billing|額度/i.test(e.message)) { why = 'AI 帳號出錯：' + e.message; break; } await sleep(3000); continue; }
    memo = a.memo || memo; const ac = a.action || {}, fl = flags(a.feel || {});
    let did = '';
    if (ac.kind === 'tap') { const o = items.find(x => x.n === ac.id); if (o) { await page.mouse.click(o.x, o.y); did = `按「${o.t}」`; } else did = `想按編號 ${ac.id}，但沒有這個`; }
    else if (ac.kind === 'tap_xy') { const x = Math.round(ac.x / SCALE), y = Math.round(ac.y / SCALE); await page.mouse.click(x, y); const hit = await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? (e.innerText || e.id || e.tagName).replace(/\s+/g, ' ').trim().slice(0, 20) : ''; }, [x, y]); did = `按畫面 (${ac.x},${ac.y})${hit ? `（那裡是「${hit}」）` : ''}`; }
    else if (ac.kind === 'wait') { const s = Math.max(3, Math.min(60, ac.seconds || 5)); did = `等 ${s} 秒`; }
    else { did = '不知道怎麼辦'; giveUp++; }
    if (ac.kind !== 'give_up') giveUp = 0;
    stuckRun = a.feel && a.feel.stuck ? stuckRun + 1 : 0;
    hist.push({ i, act: did, note: (a.feel && a.feel.note) || '' });
    say(`第 ${i} 步｜${st.txt}｜${did}${fl.length ? '｜' + fl.join('、') + '：' + a.feel.note : ''}｜已花 $${spent.toFixed(2)}`);
    log(`## 第 ${i} 步｜${st.txt}${fl.length ? '｜**' + fl.join('、') + '**' : ''}\n![](畫面/${fn})\n\n- 看到：${a.seen}\n- 想：${a.why}\n- 做：${did}\n${a.feel && a.feel.note ? `- 感受：${a.feel.note}\n` : ''}${dbg ? `- 遊戲狀態（查問題用，AI 看不到）：${dbg}\n` : ''}`);
    if (giveUp >= 3) { why = '連續 3 步不知道怎麼辦'; break; }
    if (stuckRun >= 10) { why = '連續 10 步都覺得卡住'; break; }
    // 讓遊戲走一段：按完東西走 1.5 秒（照真實速度，動畫才演得完）；「等」用 4 倍速走
    if (ac.kind === 'wait') { const s = Math.max(3, Math.min(60, ac.seconds || 5)); await page.evaluate(ms => __clk.run(ms, 4), s * 1000); }
    else await page.evaluate(() => __clk.run(1500));
  }

  const end = await page.evaluate(() => __ai.stamp()).catch(() => ({ txt: '?' }));
  log(`\n---\n停下來的原因：${why}（遊戲時間 ${end.txt}）\n\n花費：${spent.toFixed(2)} 美元（輸入 ${tok.in}、輸出 ${tok.out}、快取寫 ${tok.cw}、快取讀 ${tok.cr} 個 token）\n${errs.length ? `\n遊戲程式錯誤：\n${[...new Set(errs)].slice(0, 10).map(e => '- ' + e).join('\n')}\n` : ''}`);
  say(`停下來了：${why}（${end.txt}）｜共花 $${spent.toFixed(2)}`);
  if (DRY) say(`估計一步大約 $${est.toFixed(3)}（${M.id}），100 步大約 $${(est * 100).toFixed(2)}`);

  await new Promise(r => LOG.end(r));
  // ── 最後請 AI 整理成報告（只送文字，不送圖） ──
  if (!DRY && hist.length) { try {
    const all = fs.readFileSync(path.join(RUN, '紀錄.md'), 'utf8').replace(/!\[\]\([^)]*\)\n?/g, '');
    const sys = '你是遊戲企劃的助理。下面是一位 AI 扮演的新手玩家一步一步玩「勇者經紀人」的紀錄。開發者是新手友善派：一次只開一個新東西、只講一件事。請用白話中文、不用技術名詞，整理成報告。';
    const ask2 = `${all}\n\n請照這個格式寫（Markdown）：\n# 新手試跑報告\n一句話總結。\n## 一、卡住的地方（最嚴重的先寫）\n每條：遊戲時間、第幾步、發生什麼、畫面上的字照抄。\n## 二、一次太多的地方\n## 三、看不懂的字或圖示\n## 四、新手喜歡的地方\n## 五、建議先改的 3 件事（附理由）\n沒有就寫「沒有」。不要編紀錄裡沒有的事。`;
    if (spent < BUDGET) { const r = await ask([{ type: 'text', text: ask2 }], sys, 8000, null); fs.writeFileSync(path.join(RUN, '報告.md'), r.txt + `\n\n---\n${ver}｜AI ${M.id}｜${hist.length} 步｜停在 ${end.txt}（${why}）｜共花 ${spent.toFixed(2)} 美元\n`); say('報告寫好了：報告.md'); }
  } catch (e) { say('報告沒寫成：' + e.message); } }
  say(`結果在：${RUN}`);
  await browser.close(); if (LOCAL) srv.close(); process.exit(0);
})().catch(e => { console.error('出錯了：', e); process.exit(1); });
