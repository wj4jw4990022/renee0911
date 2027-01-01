// 圖片素材清單 第 1 步：把遊戲程式裡存的圖都撈出來，存成 JSON（不跑遊戲、不改圖）。用法：node tools/asset_list/extract.js > /tmp/assets.json
const fs = require('fs'), vm = require('vm'), path = require('path'), R = path.join(__dirname, '..', '..'), J = f => fs.readFileSync(path.join(R, 'js', f), 'utf8');
const ctx = { Image: function(){}, console, MAT_IMG: {}, document: { createElement: () => ({ getContext: () => ({}) }) } }; vm.createContext(ctx);
for (const f of ['art.js', 'front.js', 'icons6.js', 'capart.js']) vm.runInContext(J(f).replace(/^const /gm, 'var '), ctx);
const out = [], add = o => out.push(o);
const ART = ctx.ART, pix = (px, w, h, map) => ({ w, h, rows: Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => { const c = px[y * w + x]; return c === ' ' || c === '.' || c == null ? null : map(c); })) });
const IX = {}; for (let i = 0; i < ART.ch.length; i++) IX[ART.ch[i]] = ART.pal[i];
// 勇者、人物底圖（Kenney 16×16，遊戲裡照髮色膚色換色；這裡用原本顏色）
const LET = { '#': '#3f2631', H: '#bd6c4a', h: '#763b36', S: '#f7c282', s: '#e19a65', C: '#c0cbdc', c: '#8b9bb4', k: '#262b44', P: '#9b4ca3', p: '#d176d0', m: '#52607c', G: '#25956a', g: '#43e1b3', o: '#eaa56c', x: '#aab7cc', r: '#e84537' };
for (const k in ART.ken) add({ g: 'ken', k, ...pix(ART.ken[k], 16, 16, c => LET[c] || '#888') });
for (const k in ART.emo) { const e = ART.emo[k]; const p = pix(e.px, e.w * e.n, e.h, c => IX[c]); add({ g: 'emo', k, w: e.w * e.n, h: e.h, rows: p.rows, n: e.n }); }
for (const k in ART.eq) add({ g: 'eq', k, ...pix(ART.eq[k], 16, 16, c => IX[c]) });
for (const k in ART.bld) { const B = ART.bld[k]; add({ g: 'bld', k, ...pix(B.px, B.w, B.h, c => { const v = ART.bpal[ART.bch.indexOf(c)]; return v === 'W' ? '#9ad0f0' : v === 'Wh' ? '#e8f6ff' : v; }) }); }
for (const grp of ['mon', 'ride', 'wild', 'room']) for (const k in ART[grp]) { const M = ART[grp][k]; add({ g: grp, k, ...pix(M.px, M.w, M.h, c => M.pal[ART.mch.indexOf(c)]) }); }
for (const k in ART.ui) add({ g: 'ui', k, w: ART.ui[k][0], h: ART.ui[k][1], url: ART.ui[k][2] });
for (const k in ctx.BFRONT) add({ g: 'front', k, w: ctx.BFRONT[k][0], h: ctx.BFRONT[k][1], url: ctx.BFRONT[k][2] });
for (const k in ctx.CAPART) add({ g: 'front', k: 'CAPART.' + k, w: ctx.CAPART[k][0], h: ctx.CAPART[k][1], url: ctx.CAPART[k][2], src: 'capart.js' });   // 王都六棟
for (const [n, o] of [['k6', ctx.K6IMG], ['k6b', ctx.K6IMG2], ['fac', ctx.FACIMG]]) for (const k in o) add({ g: n, k, url: o[k] });
// 其他檔案裡直接寫的圖（data URL）
const lit = (src, re) => { const m = src.match(re); return m ? vm.runInNewContext('(' + m[1] + ')') : null; };
const ui = J('ui.js'), life = J('life.js'), loot = J('loot.js'), data = J('data.js'), map = J('map.js'), of5 = J('office5.js');
const wx = lit(ui, /Object\.assign\(ART\.ui, (\{"晴".*?\})\);/s); for (const k in wx) add({ g: 'ui+', k, w: wx[k][0], h: wx[k][1], url: wx[k][2], src: 'ui.js 天氣' });
const tc = lit(ui, /\/\*TUTIC\*\/(\{.*?\})\/\*TUTIC-END\*\//s); for (const k in tc) add({ g: 'ui+', k, w: tc[k][0], h: tc[k][1], url: tc[k][2], src: 'ui.js 教學卡、選單' });
const lp = lit(life, /Object\.assign\(ART\.ui, (\{\s*'體力藥水'.*?\})\);/s); for (const k in lp) add({ g: 'ui+', k, w: lp[k][0], h: lp[k][1], url: lp[k][2], src: 'life.js 藥水' });
{ const m = ui.match(/const R = (\[.*?\])[,;]?\s*P = (\{.*?\}), c =/s); const Rr = vm.runInNewContext(m[1]), P = vm.runInNewContext('(' + m[2] + ')'); add({ g: 'ui+', k: '地圖', src: 'ui.js 小地圖', w: 16, h: 16, rows: Rr.map(r => [...r].map(c => P[c] || null)) }); }
const tre = lit(data, /const TRE_IMG = (\{.*?\});/s); for (const k in tre) add({ g: 'tre', k, url: tre[k] });
const mat = lit(loot, /const MAT_IMG = (\{.*?\});/s); for (const k in mat) add({ g: 'mat', k, url: mat[k] });
const ch = lit(loot, /const CHEST_IMG = (\{.*?\});/s); for (const k in ch) ch[k].forEach((u, i) => add({ g: 'chest', k: k + (i ? '_開' : '_關'), url: u }));
const key = lit(loot, /const KEY_IMG = (\[.*?\]);/s); key.forEach((u, i) => add({ g: 'chest', k: '鑰匙' + i, url: u }));
const cg = map.match(/BFRONT\.capgate = \[(\d+), (\d+), '([^']+)'\]/); add({ g: 'front', k: 'capgate', w: +cg[1], h: +cg[2], url: cg[3], src: 'map.js' });
const o5 = of5.match(/const OF5_ORIG = '([^']+)'/); add({ g: 'misc', k: 'OF5_ORIG', url: o5[1], src: 'office5.js' });
const GI = JSON.parse(loot.match(/const GEARIC = \/\*GEARIC\*\/(\{.*?\})\/\*END\*\//s)[1]);
for (const k in GI) { const ic = GI[k]; add({ g: 'gear', k, w: ic.r[0].length, h: ic.r.length, rows: ic.r.map(r => [...r].map(c => c === '.' ? null : '123'.includes(c) ? (ic.d || [])[+c - 1] || '#c0c0c0' : ic.p[c] || '#888')) }); }
// 套裝件自己的圖示（tset.js SET_IC，§套-9）：照那一套的顏色上色
{ const ts = J('tset.js'), SD = [...ts.matchAll(/\{ n:'([^']+)套', e:'[^']+', c:(\[[^\]]+\])/g)].map(m => [m[1], vm.runInNewContext(m[2])]), XP = lit(ts, /const SET_XP = (\{.*?\});/) || {}, SI = lit(ts, /const SET_IC = (\[.*?\] \} \]);/s) || [], SN = { body:'衣服', head:'護額', hand:'手套', foot:'鞋子' };
  SI.forEach((o, z) => { for (const sl in o) add({ g: 'gear', k: 'set' + z + '_' + sl, n: SD[z][0] + SN[sl] + '（套裝件）', src: 'tset.js SET_IC', w: 16, h: 16, rows: o[sl].map(r => [...r].map(c => c === '.' ? null : '123'.includes(c) ? SD[z][1][+c - 1] : XP[c] || '#888')) }); }); }
// 程式裡用文字畫的小圖（顏色在程式裡另外上，這裡用示意色）
const SKIP = ['art.js', 'front.js', 'fountain.js', 'icons6.js', 'capart.js'], DEMO = ['#3f2631', '#e8c070', '#c85a3c', '#5aa046', '#5ca0e8', '#b07848', '#f4f0e0', '#9a7ac8', '#e89a9a', '#888888'];
for (const f of fs.readdirSync(path.join(R, 'js')).filter(f => f.endsWith('.js') && !SKIP.includes(f)).sort()) {
  const s = J(f); const re = /([A-Za-z_$][\w$]*)\s*[:=]\s*\[((?:\s*'[^'\n]{4,}'\s*,?){4,})\]/g; let m;
  while ((m = re.exec(s))) { const it = [...m[2].matchAll(/'([^'\n]*)'/g)].map(x => x[1]); const L = new Set(it.map(x => x.length));
    if (L.size > 2 || !it.every(x => /^[ .a-zA-Z0-9#*+@%&$_-]+$/.test(x)) || it.every(x => /^[a-z_]+$/.test(x)) || it.every(x => /^#[0-9a-fA-F]{6}$/.test(x))) continue;
    if (!it.some(x => x.includes('.'))) continue;
    if (f === 'tset.js' && ['body', 'head', 'hand', 'foot'].includes(m[1])) continue;   // 套裝件圖示上面已經照真的顏色收了
    const ln = s.slice(0, m.index).split('\n').length, w = Math.max(...it.map(x => x.length)), syms = [...new Set(it.join('').replace(/[. ]/g, ''))];
    add({ g: 'code', k: m[1], src: f + ':' + ln, w, h: it.length, rows: it.map(r => Array.from({ length: w }, (_, x) => { const c = r[x]; if (!c || c === '.' || c === ' ') return null; return c === '#' || c === 'k' ? DEMO[0] : DEMO[1 + (syms.indexOf(c) % 9)]; })) }); } }
// 隱藏事件、大事背景的小圖：照程式裡的色盤上色，外框 2 格是 haSpr 畫的時候自動加的
{ const ha = J('hidart.js'), HC = lit(ha, /const HA_C = (\{.*?\});/s) || {}, EP = lit(ha, /const EVB_PAL = (\{.*?\});/s) || {}, RAW = {};
  for (const m of ha.matchAll(/^\s*(\w+):(\[(?:'[^'\n]*',?\s*)+\])/gm)) RAW[m[1]] = vm.runInNewContext(m[2]);
  out.filter(o => o.g === 'code' && o.src.startsWith('hidart.js')).forEach(o => { const pal = /^(fire\d|heart)$/.test(o.k) ? EP : HC[o.k], rows = RAW[o.k]; if (!pal || !rows) return;
    const w = o.w + 4, h = o.h + 4, G = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => { const r = rows[y - 2], c = r && r[x - 2]; return c && c !== '.' ? (pal[c] || pal[c.toLowerCase()] || '#3f2631') : null; }));
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!G[y][x]) for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const r = rows[y + dy - 2], c = r && r[x + dx - 2]; if (Math.abs(dx) + Math.abs(dy) <= 2 && c && c !== '.' && G[y][x] == null) G[y][x] = 'INK'; }
    o.rows = G.map(r => r.map(c => c === 'INK' ? '#3f2631' : c)); o.w = w; o.h = h; o.real = 1; }); }
// 找東西的委託（seekfx.js）：同一套上色加框
{ const sk = J('seekfx.js'), SP = lit(sk, /const SK_PAL = (\{.*?\});/s) || {}, SC = lit(sk, /const SK_COW = (\{.*?\});/s) || {}, RAW = {};
  for (const m of sk.matchAll(/([\w]+)\s*[:=]\s*(\[(?:'[^'\n]*',?\s*)+\])/g)) RAW[m[1]] = vm.runInNewContext(m[2]);
  out.filter(o => o.g === 'code' && o.src.startsWith('seekfx.js') && RAW[o.k]).forEach(o => { const pal = /^SK_/.test(o.k) ? SC : SP, rows = RAW[o.k], w = o.w + 4, h = o.h + 4, at = (x, y) => { const c = rows[y - 2] && rows[y - 2][x - 2]; return c && c !== '.' ? pal[c] || '#3f2631' : null; };
    o.rows = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => { let c = at(x, y); if (!c) for (let dy = -2; dy <= 2 && !c; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.abs(dx) + Math.abs(dy) <= 2 && at(x + dx, y + dy)) { c = '#3f2631'; break; } return c; })); o.w = w; o.h = h; o.real = 1; }); }
// 名字：素材照 loot.js matName、寶物照 data.js TREASURES、怪物照 map.js MON_NAMES
{ const L = loot.split('\n'), c = { ZONES: [], MON2: [], ELITE_N: [] }; vm.createContext(c);
  try { vm.runInContext(L.slice(L.findIndex(l => l.startsWith('// 每種怪一種素材')), L.findIndex(l => l.startsWith('const matName = ')) + 1).join('\n').replace(/^const /gm, 'var '), c); } catch (e) {}
  const TR = lit(data, /const TREASURES = (\{.*?\n\});/s) || {}, MN = lit(map, /const MON_NAMES = (\[.*?\]);/s) || [], EN = lit(data, /const ELITE_N = (\[.*?\]);/s) || [];
  out.forEach(o => { try {
    if (['mat', 'k6'].includes(o.g) && c.matName) o.n = c.matName(o.k);
    if (o.g === 'tre' && TR[o.k]) o.n = TR[o.k].n;
    if (o.g === 'mon') { const m = o.k.match(/^z(\d)([a-eg])$/); if (m) o.n = m[2] === 'g' ? (lit(data, /const GATE_N = (\[.*?\]);/s) || [])[+m[1]] + '（守門）' : m[2] === 'e' ? EN[+m[1]] : MN[+m[1]]['acbd'.indexOf(m[2])]; else o.n = { abyss: '深淵魔王', boneking: '骸骨魔王' }[o.k]; }
  } catch (e) {} }); }
process.stdout.write(JSON.stringify(out));
