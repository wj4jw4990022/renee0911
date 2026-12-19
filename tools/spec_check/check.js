// §試-規格　勇者經紀人 · 規格檢查（開發者 12/19 選「規格檢查」交給 API 做）
// 用法（在 repo 最上層）：node tools/spec_check/check.js [選項]
//   --dry              不叫 AI、不花錢：只切段、找程式、估要花多少（建議先跑這個）
//   --model opus|sonnet 用哪個 AI（預設 opus）
//   --budget 8         最多花幾美元，快到了就停（預設 8）
//   --only F,G         只查這幾個分支（規格樹的 Z、A～K，「現況」寫 現況，「底層數值」寫 底層）
// 做的事：把規格樹切成一段一段（每段幾條），每段找出程式裡對應的地方（註解 §代號、規格裡寫到的函式名），
//        一起交給 AI，請它列出「規格寫的」跟「程式做的」不一樣的地方。只看標【初版】【定稿】或寫「做好／已推」的條目。
// 結果：檢查紀錄/規格檢查_日期時間/ 報告.md（照分支整理）、結果.json（每一條）。
// 只讀、不改遊戲程式和文件。API 金鑰不寫在任何檔案裡：用 `ant auth login` 登入，或在終端機設 ANTHROPIC_API_KEY。
const fs = require('fs'), path = require('path');
const ARG = (() => { const a = process.argv.slice(2), o = {}; for (let i = 0; i < a.length; i++) { if (!a[i].startsWith('--')) continue; const k = a[i].slice(2), v = a[i + 1] && !a[i + 1].startsWith('--') ? a[++i] : true; o[k] = v; } return o; })();
const MODELS = {   // 每百萬個字（token）幾美元：輸入、輸出、寫進快取、從快取讀（12 月價格，跟 AI 試跑工具同一張）
  opus:   { id:'claude-opus-5-5',   in:4, out:20, cw:5,   cr:0.20 },
  sonnet: { id:'claude-sonnet-5-5', in:2, out:10, cw:2.5, cr:0.10 } };
const M = MODELS[ARG.model || 'opus'] || (() => { console.log('--model 只能是 opus、sonnet'); process.exit(1); })();
const BUDGET = +ARG.budget || 8, DRY = !!ARG.dry, ONLY = ARG.only ? String(ARG.only).split(',') : null;
const ROOT = path.resolve(__dirname, '../..');
const SPEC = fs.readFileSync(path.join(ROOT, 'docs/勇者經紀人_遊戲規格樹狀分支表.md'), 'utf8').split('\n');
const MAP = fs.readFileSync(path.join(ROOT, 'docs/勇者經紀人_程式地圖.md'), 'utf8');
const JS = fs.readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js')).map(f => ({ f, L:fs.readFileSync(path.join(ROOT, 'js', f), 'utf8').split('\n') }));
const ver = (fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/<title>[^<]*?(v[\d.]+)/) || [])[1] || '';
const tok = s => { let c = 0, o = 0; for (const ch of s) { if (/[\u3000-\u9fff\uff00-\uffef]/.test(ch)) c++; else o++; } return Math.round(c * 1.1 + o / 3.2); };   // 估字數：中文一字約 1 個、其他約 3 個字元 1 個

// ── 1. 切段：「現況」「各分支細節（Z、A～K）」「底層數值」，每段最多約 1.2 萬字元，一條（最上層的 - ）不切開 ──
const parts = []; let sec = null, buf = [], head = '';
const flush = () => { if (sec && buf.join('').trim()) parts.push({ sec, head, text:buf.join('\n') }); buf = []; };
for (const l of SPEC) {
  const h2 = l.match(/^## (.+)/), h3 = l.match(/^### ([A-Z]) (.+)/);
  if (h2) { flush(); sec = /^現況/.test(h2[1]) ? '現況' : /^底層數值/.test(h2[1]) ? '底層' : null; head = h2[1]; continue; }
  if (h3) { flush(); sec = h3[1]; head = h3[1] + ' ' + h3[2]; continue; }
  if (!sec) continue;
  if (/^- /.test(l) && buf.join('\n').length + l.length > 12000) flush();
  buf.push(l); }
flush();
const chunks = parts.filter(p => !ONLY || ONLY.includes(p.sec));

// ── 2. 每段找程式：§代號、規格裡寫到的函式名（`name`、`name(…)`） ──
const fnAt = (L, i) => { let a = i; while (a > 0 && !/^(async )?function |^(const|let) \w+ ?=|^\/\/ [=─]/.test(L[a]) && i - a < 60) a--;
  let b = i + 1; while (b < L.length && !/^(async )?function |^(const|let) \w+ ?=/.test(L[b]) && b - i < 80) b++; return [a, b]; };
function codeFor(text){
  const codes = new Set([...text.matchAll(/^\s*- (?:\*\*)?([A-Z]\d+(?:-[0-9A-Za-z\u4e00-\u9fff]+)*|[\u4e00-\u9fff]-[0-9A-Za-z\u4e00-\u9fff]+)[ ：:（(【*]/gm)].map(m => m[1]));
  const names = new Set([...text.matchAll(/`([A-Za-z_$][\w$]*)(?:\([^`]*\))?`/g)].map(m => m[1]).filter(n => n.length > 2 && !/^(S|h|js|css|v\d+)$/.test(n)));
  const got = [], seen = new Set();
  const take = (f, L, a, b, why) => { const k = f + ':' + a; if (seen.has(k)) return; seen.add(k); got.push({ why, at:`js/${f}:${a + 1}`, src:L.slice(a, b).map(s => s.length > 400 ? s.slice(0, 400) + '…' : s).join('\n') }); };
  for (const c of codes) { const re = new RegExp('§' + c.replace(/[-]/g, '\\-') + '(?![0-9A-Za-z\\u4e00-\\u9fff-])');
    for (const { f, L } of JS) L.forEach((s, i) => { if (re.test(s)) { const [a, b] = fnAt(L, i); take(f, L, a, b, '§' + c); } }); }
  for (const n of names) { const re = new RegExp(`^(async )?function ${n.replace(/\$/g, '\\$')}\\(|^(const|let) ${n.replace(/\$/g, '\\$')} ?=`);
    for (const { f, L } of JS) L.forEach((s, i) => { if (re.test(s)) { const [, b] = fnAt(L, i); take(f, L, i, Math.min(b, i + 80), n); } }); }
  let out = '', cut = 0; for (const g of got) { const s = `// ===== ${g.at}（找它的原因：${g.why}）\n${g.src}\n`; if (out.length + s.length > 90000) { cut++; continue; } out += s; }
  return { codes:[...codes], names:[...names], code:out, n:got.length, cut }; }

const SYSTEM = `你在幫一個手機遊戲「勇者經紀人」（玩家當勇者的經紀人）對文件。開發者不會寫程式，用白話中文跟你溝通。
你會拿到：規格樹狀分支表的一段（開發者跟 Claude 討論後寫下的規則），和程式裡對應的段落（js/ 底下，網頁遊戲，全部共用一個全域範圍）。
你的工作：找出「規格寫的」跟「程式實際做的」不一樣的地方。

只查狀態寫【初版】【定稿】或寫「做好」「已推」「推上線」的條目（表示應該已經在遊戲裡）。【還沒做】【已定】【討論中】【待討論】【暫停】【未談】的不查。
種類只有四種：
- 數字不同：規格寫的數字（機率、金額、週數、門檻…）跟程式不一樣
- 做的不一樣：規則、條件、順序、對象跟規格不一樣
- 規格有、程式沒做：規格說做好了，但給你的程式裡明明該有的地方沒有
- 程式有、規格沒寫：程式做了規格沒提、而且會影響玩法的事（小細節不算）
規則：
- 只寫你看得到證據的。給你的程式只是一部分；如果某條規則的程式根本沒給你，不要猜它沒做，放進 not_seen。
- 規格裡同一件事有新舊兩種寫法時，以最新那句（版本號或日期比較新的）為準；新舊寫法互相矛盾也要列出來（種類寫「做的不一樣」，說明寫「規格自己前後矛盾」）。
- 每一條寫清楚：規格寫什麼、程式做什麼、程式在哪（檔名:行號）。用白話，不要技術名詞；函式名可以放在「程式在哪」。
- 把握：高＝程式和規格都看得很清楚；中＝大概是；低＝可能是我看漏了。
- 沒有發現就回空的 items。不要為了交差硬湊。`;
const SCHEMA = { type:'object', additionalProperties:false, required:['items', 'not_seen'], properties:{
  items:{ type:'array', items:{ type:'object', additionalProperties:false, required:['code', 'kind', 'spec', 'game', 'where', 'sure'], properties:{
    code:{ type:'string', description:'規格樹代號，沒有就寫所在那條的標題' }, kind:{ type:'string', enum:['數字不同', '做的不一樣', '規格有、程式沒做', '程式有、規格沒寫'] },
    spec:{ type:'string', description:'規格寫的（白話一兩句）' }, game:{ type:'string', description:'程式實際做的（白話一兩句）' }, where:{ type:'string' }, sure:{ type:'string', enum:['高', '中', '低'] } } } },
  not_seen:{ type:'array', items:{ type:'string' }, description:'規格說做好了、但沒給到程式所以沒辦法對的條目代號' } } };

const pad = n => String(n).padStart(2, '0'), now = new Date();
const OUT = path.join(ROOT, '檢查紀錄', `規格檢查_${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${DRY ? '_估價' : ''}`);

(async () => {
  const jobs = chunks.map((c, i) => { const g = codeFor(c.text); const user = `版本：${ver}\n分支：${c.head}\n\n【規格樹這一段】\n${c.text}\n\n【程式地圖裡相關的行】\n${MAP.split('\n').filter(l => g.codes.some(k => l.includes(k)) || g.names.some(n => l.includes(n))).slice(0, 60).join('\n')}\n\n【程式】\n${g.code || '（沒找到對應的程式）'}`;
    return { i, c, g, user, tin:tok(user) }; });
  const sysT = tok(SYSTEM), estOut = 2500;
  const est = jobs.reduce((a, j) => a + j.tin * M.in + estOut * 3 * M.out, 0) / 1e6 + sysT * M.cw / 1e6;   // 輸出含 AI 想事情的字，抓 3 倍
  console.log(`規格檢查（${ver}）：${jobs.length} 段，送出約 ${Math.round(jobs.reduce((a, j) => a + j.tin, 0) / 1000)} 千字，用 ${ARG.model || 'opus'} 估計約 ${est.toFixed(1)} 美元（上限 ${BUDGET}）`);
  jobs.forEach(j => console.log(`  ${pad(j.i + 1)} ${j.c.head.slice(0, 18)}：約 ${Math.round(j.tin / 1000)} 千字，代號 ${j.g.codes.length} 個、找到程式 ${j.g.n} 段${j.g.cut ? `（太多，${j.g.cut} 段沒放）` : ''}`));
  if (DRY) return;
  fs.mkdirSync(OUT, { recursive:true });
  let client; try { const A = require('@anthropic-ai/sdk'); client = new (A.default || A)(); } catch (e) { console.log('連不上 AI：' + e.message + '\n先在 tools/spec_check 裡跑 npm install，再用 `ant auth login` 登入，或在終端機設定 ANTHROPIC_API_KEY。'); process.exit(1); }
  let spent = 0; const all = [];
  for (const j of jobs) {
    if (spent + j.tin * M.in / 1e6 + estOut * 3 * M.out / 1e6 > BUDGET) { console.log(`快到上限 ${BUDGET} 美元了，停在第 ${j.i + 1} 段`); break; }
    process.stdout.write(`  ${pad(j.i + 1)}/${jobs.length} ${j.c.head.slice(0, 18)} … `);
    try {
      const st = client.beta.messages.stream({ model:M.id, max_tokens:32000, betas:['server-side-fallback-2026-07-01'], fallbacks:'default',
        system:[{ type:'text', text:SYSTEM, cache_control:{ type:'ephemeral' } }], messages:[{ role:'user', content:j.user }],
        output_config:{ effort:'high', format:{ type:'json_schema', schema:SCHEMA } } });
      const r = await st.finalMessage(), u = r.usage || {};
      spent += ((u.input_tokens || 0) * M.in + (u.output_tokens || 0) * M.out + (u.cache_creation_input_tokens || 0) * M.cw + (u.cache_read_input_tokens || 0) * M.cr) / 1e6;
      if (r.stop_reason === 'refusal') { console.log('AI 不肯回答這段'); all.push({ ...j.c, text:undefined, err:'refusal' }); continue; }
      const t = r.content.filter(b => b.type === 'text').map(b => b.text).join(''); const o = JSON.parse(t);
      all.push({ sec:j.c.sec, head:j.c.head, ...o }); console.log(`${o.items.length} 條，累計 ${spent.toFixed(2)} 美元`);
    } catch (e) { console.log('出錯：' + e.message); all.push({ sec:j.c.sec, head:j.c.head, err:e.message }); }
    fs.writeFileSync(path.join(OUT, '結果.json'), JSON.stringify({ ver, at:now.toISOString(), model:M.id, spent, parts:all }, null, 1));
  }
  // 報告：先列把握高的
  const R = ['# 規格檢查報告', '', `- 版本 ${ver}，${M.id}，花了 ${spent.toFixed(2)} 美元。只對標【初版】【定稿】或「做好／已推」的條目。`, '- 「把握」低的可能是 AI 看漏，改之前要再查一次程式。', ''];
  const items = all.flatMap(p => (p.items || []).map(x => ({ ...x, head:p.head })));
  const rank = { 高:0, 中:1, 低:2 };
  for (const k of ['數字不同', '做的不一樣', '規格有、程式沒做', '程式有、規格沒寫']) { const a = items.filter(x => x.kind === k).sort((x, y) => rank[x.sure] - rank[y.sure]); if (!a.length) continue;
    R.push(`## ${k}（${a.length} 條）`, '', '| 代號 | 規格寫的 | 程式做的 | 程式在哪 | 把握 |', '|---|---|---|---|---|');
    a.forEach(x => R.push(`| ${x.code} | ${x.spec.replace(/\|/g, '／')} | ${x.game.replace(/\|/g, '／')} | ${x.where.replace(/\|/g, '／')} | ${x.sure} |`)); R.push(''); }
  const ns = all.flatMap(p => p.not_seen || []); if (ns.length) R.push('## 沒對到程式的條目', '', ns.join('、'), '');
  const er = all.filter(p => p.err); if (er.length) R.push('## 沒查完的段', '', er.map(p => `- ${p.head}：${p.err}`).join('\n'), '');
  fs.writeFileSync(path.join(OUT, '報告.md'), R.join('\n')); console.log(`\n寫好了：${path.join(OUT, '報告.md')}（共 ${items.length} 條，花 ${spent.toFixed(2)} 美元）`);
})();
