// §A2 §A3 §K2　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · map.js：地圖、鏡頭、角色／怪物／建築造型、任務演出、交通、事件小窗格
// 這幾個檔案共用同一個全域範圍，要照 index.html 裡的順序載入
'use strict';
// ================= 地圖 =================
// §K-順-7 畫面畫小一級再放大（方絢 12/30「放進試玩版，先修好兩個小差別」）：大地圖和副本的畫布畫小張（大地圖寬 540 點；副本一格圖 2 點），讓瀏覽器放大，手機每一格要送上螢幕的點：大地圖約剩四成、副本約六分之一；像素圖放大後看起來一樣
//   pxText：字不能跟著變粗，所以照原本的細度另外寫，再疊到畫布上面（只疊有字的小塊，§K-順-9），原本寫在畫布上的字（fillText、strokeText）改寫到那一張
//   先後照舊：字寫完以後才畫的東西（圖、色塊：例如晚上的暗色、走到字前面的人）如果蓋到字，也在那一張上把字照樣擦掉那麼多，所以晚上字會跟著暗、被擋住的字不會露出來
//   色塊（fillRect）蓋到字：完全不透明的直接把字擦掉；半透明的在字上照樣塗同一個顏色（source-atop），晚上的暗色、夕陽色塗出來跟原本一樣；圖（drawImage）蓋到字：照圖的形狀把字擦掉
//   裁切（clip）裡面畫的不管（所以用裁切畫、又蓋滿整個畫面的場景，開頭要自己 pxClr，像 pipScene）：原本就有用裁切讓燈光、雨不蓋到名字和對話的（scene.js sceKeep），字層不知道裁切的形狀，寧可不動
//   PXS＝大地圖一格畫幾點（1.5＝畫布寬 540：平常鏡頭 2 倍剛好是整 3 倍。CAMZ × PXS 一定要是 3：人是照整數倍畫的，不是 3 的話小孩、特寫、演出裡的人會突然變大變小）、PXD＝副本最多畫幾點；設 0 就回到原本的畫法
const PXS = 1.5, PXD = 2;
// §K2-5 鏡頭（方絢 1/2 選「甲：多看 1 成，往下一點」）：CAMZ＝平常的遠近，左右看得到 180 格（原本 160）；CAMY＝他的腳在畫面多高（原本 .5）；特寫照舊是 CAMZ 的 1.35 倍，一起遠一點。camAt＝平常的鏡頭，他的腳放在 CAMY 那麼高；特寫不用 camAt，照舊放中間
const CAMZ = 360 / 180, CAMY = .57, camAt = (x, y, z) => Object.assign([x, y, z], { lo:1 });
function pxText(c, g){ const o = document.createElement('canvas'), og = o.getContext('2d'), el = document.createElement('div'); el.className = 'pxw'; el.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:0'; el.setAttribute('aria-hidden', 'true'); c.insertAdjacentElement('afterend', el); c._px = o; o.el = el; o.vw = []; o.tx = []; o.on = 0; o.dt = 0;
  const ask = () => { if (!o.on) { o.on = 1; Promise.resolve().then(() => { o.on = 0; if (c === cv) mgPut(); try { pxPut(c); } catch (e) { console.error(e); } }); } }; o.ask = ask;   // 這一格全部畫完（這段程式跑完、螢幕更新前）才把字貼上去
  const PR = ['font', 'fillStyle', 'strokeStyle', 'lineWidth', 'lineJoin', 'lineCap', 'textAlign', 'textBaseline', 'globalAlpha'], FT = g.fillText, ST = g.strokeText, DI = g.drawImage, FR = g.fillRect, MT = g.measureText, SV = g.save, RS = g.restore, CL = g.clip; let cd = 0; const cs = []; o.rs = () => { cd = 0; cs.length = 0; };
  g.save = function(){ SV.call(g); cs.push(cd); }; g.restore = function(){ RS.call(g); if (cs.length) cd = cs.pop(); }; g.clip = function(...a){ CL.apply(g, a); cd = 1; };
  const at = m => { const k = o.width / c.width; og.setTransform(m.a * k, m.b * k, m.c * k, m.d * k, m.e * k, m.f * k); };
  // 給別的檔用（方絢 12/30「先修」）：g.pxClip＝[x, y, 寬, 高]，下一個字只露出這一塊（一顆一顆冒出來的「……」，tone.js tonePaint）；g.pxAtop(畫法)＝用不是長方形的形狀蓋住字（圓形黑幕，feel2.js flIris），畫法拿到的是字那一層，照主畫布現在的位移和顏色塗在有字的地方
  g.pxClip = null; g.pxAtop = draw => { if (!o.tx.length) return; og.save(); at(g.getTransform()); og.globalAlpha = g.globalAlpha; og.globalCompositeOperation = 'source-atop'; og.fillStyle = g.fillStyle; try { draw(og); } catch (e) {} og.restore(); };
  // g.pxImg(圖, …跟 drawImage 一樣的參數)＝把一張小圖畫在字那一層（頭上的表情符號：畫在小一級的畫布上會比原本小兩成、也比較糊，方絢 12/30「修」）。之後才畫又蓋到它的東西照樣擦得掉；正在裁切裡面就不管，回 false 讓原本的畫法畫
  g.pxImg = (im, ...a) => { if (cd || !im || g.globalCompositeOperation !== 'source-over') return false; const m = g.getTransform(), n = a.length, b = n === 2 ? box(m, a[0], a[1], im.width, im.height) : n === 4 ? box(m, a[0], a[1], a[2], a[3]) : box(m, a[4], a[5], a[6], a[7]); og.save(); at(m); og.globalAlpha = g.globalAlpha; og.imageSmoothingEnabled = false; try { og.drawImage(im, ...a); } catch (e) {} og.restore(); o.tx.push(b); o.dt = 1; ask(); return true; };
  // 一個長方形照現在的位移、放大算出在畫布上佔哪一塊
  const box = (m, x, y, w, h) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [px, py] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) { const X = m.a * px + m.c * py + m.e, Y = m.b * px + m.d * py + m.f; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; } return [x0, y0, x1, y1]; };
  const rep = fn => function(t, x, y, ...a){ o.dt = 1; ask(); const m = g.getTransform(); at(m); o.pd = Math.max(o.pd || 0, fn === 'strokeText' ? g.lineWidth * Math.hypot(m.a, m.b) * (g.lineJoin === 'miter' ? 1.5 : .6) : 0); /* 這一格最粗的描邊：貼的時候多留一圈 */ for (const p of PR) og[p] = g[p]; const q = g.pxClip; if (q) { og.save(); og.beginPath(); og.rect(q[0], q[1], q[2], q[3]); og.clip(); try { og[fn](t, x, y, ...a); } finally { og.restore(); } } else og[fn](t, x, y, ...a);
    try { const w = MT.call(g, t).width + 4, fz = parseFloat((/([\d.]+)px/.exec(g.font) || [0, 12])[1]) * 1.5, al = g.textAlign, lx = al === 'center' ? x - w / 2 : al === 'right' || al === 'end' ? x - w : x; const b = box(m, lx - 2, y - fz, w, fz * 2), L = o.tx[o.tx.length - 1]; if (L && b[0] <= L[2] + 2 && b[2] >= L[0] - 2 && b[1] <= L[3] && b[3] >= L[1]) { L[0] = Math.min(L[0], b[0]); L[1] = Math.min(L[1], b[1]); L[2] = Math.max(L[2], b[2]); L[3] = Math.max(L[3], b[3]); } /* 一個字一個字寫的同一行、描邊寫好幾次的：併成一塊 */ else o.tx.push(b); } catch (e) {} };
  // 字寫完以後才畫、又蓋到字的：在字那一張上照樣擦掉（只擦有蓋到的那幾塊）
  const wipe = (m, r, draw, op) => { const H = o.tx.filter(b => b[0] < r[2] && b[2] > r[0] && b[1] < r[3] && b[3] > r[1]); if (!H.length) return; const k = o.width / c.width; og.save(); og.setTransform(1, 0, 0, 1, 0, 0); og.beginPath(); for (const b of H) og.rect(b[0] * k, b[1] * k, (b[2] - b[0]) * k, (b[3] - b[1]) * k); og.clip(); at(m); og.globalAlpha = g.globalAlpha; og.globalCompositeOperation = op; og.imageSmoothingEnabled = false; try { draw(); } catch (e) {} og.restore(); };
  const over = () => o.tx.length && !cd && (g.globalCompositeOperation === 'source-over' || g.globalCompositeOperation === 'multiply');
  g.fillText = rep('fillText'); g.strokeText = rep('strokeText');
  g.drawImage = function(im, ...a){ DI.call(g, im, ...a); if (!over() || !im) return; const n = a.length, m = g.getTransform(), r = n === 2 ? box(m, a[0], a[1], im.width, im.height) : n === 4 ? box(m, a[0], a[1], a[2], a[3]) : box(m, a[4], a[5], a[6], a[7]); wipe(m, r, () => og.drawImage(im, ...a), 'destination-out'); };
  g.fillRect = function(x, y, w, h){ FR.call(g, x, y, w, h); if (!over()) return; const m = g.getTransform(); wipe(m, box(m, x, y, w, h), () => { og.fillStyle = g.fillStyle; og.fillRect(x, y, w, h); }, g.globalAlpha === 1 && /^#/.test(g.fillStyle) ? 'destination-out' : 'source-atop'); };   // §K-順-7-補2：完全不透明的色塊直接把字擦掉（只塗同一個顏色的話，字邊會留一圈淡淡的印子）；半透明的照樣塗在字上
  return o; }
function pxSize(c, w, h){ const o = c._px; if (o && (o.width !== w || o.height !== h)) { o.width = w; o.height = h; } }
function pxRs(c){ if (c._px) c._px.rs(); }   // 畫布改大小、重設時：瀏覽器會把 save 和裁切清掉，我們記的那份也歸零
// §K-順-9 字只疊有字的小塊（方絢 1/3「副本和大地圖一起改」）：真手機測到副本卡頓就是字那一層（跟畫面一樣大的透明圖，沒字也整張疊）。現在字先寫在不顯示的圖上（o），每一格畫完把有字的那幾塊貼到小張的透明畫布（o.vw，最多 4 張，放在 o.el 裡）；沒字就全部收起來。字的位置、大小、清楚程度跟原本一樣
function pxPut(c){ const o = c._px, V = o.vw, W = o.width, H = o.height; if (o.hold) return; /* 定格 1 秒：字跟照片一起停，照片拿掉才一起動（lagsw.js lfzRun） */ if (!W || !H || !c.width) return; const k = W / c.width, cw = c.clientWidth, ch = c.clientHeight, pd = 4 + (o.pd || 0) * k; o.pd = 0; if (!cw || !ch) return;
  const st = pxStep(cw * (window.devicePixelRatio || 1) / W), sy = pxStep(ch * (window.devicePixelRatio || 1) / H), fl = (v, s) => Math.max(0, Math.floor(v / s) * s), B = [];
  for (const b of o.tx) { const r = [fl(b[0] * k - pd, st), fl(b[1] * k - pd, sy), Math.min(W, Math.ceil(b[2] * k + pd)), Math.min(H, Math.ceil(b[3] * k + pd))]; if (r[2] > r[0] && r[3] > r[1]) B.push(r); }
  const ar = r => (r[2] - r[0]) * (r[3] - r[1]), un = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
  for (;;) { let bi = -1, bj = 0, bv = 1e12; for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const a = B[i], b = B[j], hit = a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3], v = hit ? -1e9 : ar(un(a, b)) - ar(a) - ar(b); if (v < bv) { bv = v; bi = i; bj = j; } }
    if (bi < 0 || bv > 12000 && B.length <= 4) break; B[bi] = un(B[bi], B[bj]); B.splice(bj, 1); }   // 疊到的一定併成一塊（不然同一個字會貼兩次）；靠得近的也併；最多 4 塊
  for (let i = 0; i < Math.max(V.length, B.length); i++) { const r = B[i]; let v = V[i]; if (!r) { if (v.on) { v.on = 0; v.style.display = 'none'; } continue; }
    if (!v) { v = V[i] = document.createElement('canvas'); v.width = v.height = 0; v.style.cssText = 'position:absolute;left:0;top:0;display:none;transform-origin:0 0'; v.g = v.getContext('2d'); o.el.appendChild(v); }
    const w = r[2] - r[0], h = r[3] - r[1]; if (v.width < w || v.height < h || v.width * v.height > 4 * (w + 64) * (h + 64)) { v.width = Math.ceil(w / 64) * 64; v.height = Math.ceil(h / 64) * 64; v.cw = 0; } else v.g.clearRect(0, 0, v.width, v.height);
    if (v.cw !== cw || v.ch !== ch || v.ow !== W || v.oh !== H) { v.cw = cw; v.ch = ch; v.ow = W; v.oh = H; v.style.width = v.width * cw / W + 'px'; v.style.height = v.height * ch / H + 'px'; }
    v.g.drawImage(o, r[0], r[1], w, h, 0, 0, w, h); const t = `translate(${r[0] * cw / W}px,${r[1] * ch / H}px)`; if (v.tf !== t) v.style.transform = v.tf = t; if (!v.on) { v.on = 1; v.style.display = 'block'; } } }
const pxStep = s => { for (let i = 1; i <= 40; i++) if (Math.abs(i * s - Math.round(i * s)) < .03) return i; return 1; };   // 小塊的左上角要剛好落在手機的一點上，字邊才不會糊
function pxClr(c){ const o = c._px; if (o) { if (o.dt) { const g = o.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, o.width, o.height); o.dt = 0; } /* 上一格沒寫字就不用擦 */ o.tx.length = 0; o.ask(); } }   // 裁切記到哪不在這裡歸零（副本那張是畫到一半才清）；畫壞重設畫布時 main.js 會叫 o.rs
// §K-順-10 大地圖的調色先在小張圖上算好再放大（方絢 1/3「改，顏色跟現在一樣」）：原本是瀏覽器把地圖放大到整個螢幕，再每一點重算鮮豔、對比、亮度（css #cv 的 filter），真手機測到關掉它 31.5→60 格。
//   現在地圖畫完一格，就交給顯示晶片照同樣的算式調好色，寫在一樣小張的 #cvg（疊在 #cv 正上方，字的小塊下面），#cv 變透明但照樣收手指。算式跟 css 那行要一樣，改一邊要改兩邊。手機不支援、中途被系統收走，就自動用回 css 的做法
const MG = { g:null, on:0, raw:0 }, MG_F = 'saturate(1.22) contrast(1.05) brightness(1.04)';
function mgInit(){ try { const c = document.createElement('canvas'); c.id = 'cvg'; c.setAttribute('aria-hidden', 'true'); c.width = c.height = 1;
    const G = c.getContext('webgl', { alpha:false, antialias:false, depth:false, stencil:false, failIfMajorPerformanceCaveat:true /* 沒有顯示晶片、用軟體硬撐的會更慢：直接用 css */ }); if (!G) return; MG.c = c; MG.G = G; if (!mgMake()) return; cv.insertAdjacentElement('afterend', c); cv._mg = c;
    c.addEventListener('webglcontextlost', e => { e.preventDefault(); MG.ok = 0; mgShow(0); }); c.addEventListener('webglcontextrestored', () => { try { mgMake(); } catch (e) { MG.ok = 0; } }); } catch (e) { MG.ok = 0; } }
function mgMake(){ const G = MG.G, P = G.createProgram(), sh = (t, s) => { const o = G.createShader(t); G.shaderSource(o, s); G.compileShader(o); G.attachShader(P, o); };
  sh(G.VERTEX_SHADER, 'attribute vec2 p; varying vec2 v; void main(){ v = vec2(p.x, 1. - p.y); gl_Position = vec4(p * 2. - 1., 0, 1); }');
  sh(G.FRAGMENT_SHADER, 'precision highp float; varying vec2 v; uniform sampler2D t; uniform float r; void main(){ vec4 q = texture2D(t, v); vec3 c = q.rgb + vec3(18., 22., 31.) / 255. * (1. - q.a); if (r < .5) { const float s = 1.22; c = clamp(mat3(.213 + .787 * s, .213 - .213 * s, .213 - .213 * s, .715 - .715 * s, .715 + .285 * s, .715 - .715 * s, .072 - .072 * s, .072 - .072 * s, .072 + .928 * s) * c, 0., 1.); c = clamp(c * 1.05 - .025, 0., 1.); c = clamp(c * 1.04, 0., 1.); } gl_FragColor = vec4(c, 1); }');
  G.bindAttribLocation(P, 0, 'p'); G.linkProgram(P); if (!G.getProgramParameter(P, G.LINK_STATUS)) return MG.ok = 0; G.useProgram(P); MG.r = G.getUniformLocation(P, 'r');
  G.bindBuffer(G.ARRAY_BUFFER, G.createBuffer()); G.bufferData(G.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), G.STATIC_DRAW); G.enableVertexAttribArray(0); G.vertexAttribPointer(0, 2, G.FLOAT, false, 0, 0);
  G.bindTexture(G.TEXTURE_2D, G.createTexture()); for (const k of ['MIN', 'MAG']) G.texParameteri(G.TEXTURE_2D, G['TEXTURE_' + k + '_FILTER'], G.NEAREST); for (const k of ['S', 'T']) G.texParameteri(G.TEXTURE_2D, G['TEXTURE_WRAP_' + k], G.CLAMP_TO_EDGE); G.pixelStorei(G.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); return MG.ok = 1; }
function mgShow(v){ if (MG.on !== v) { MG.on = v; cv.classList.toggle('mg', !!v); } }   // 開：看 #cvg；關：看 #cv 加 css 調色
function mgPut(){ if (!MG.ok || MG.old || !cv.width || !cv.height) return; const G = MG.G, c = MG.c; if (c.width !== cv.width || c.height !== cv.height) { c.width = cv.width; c.height = cv.height; G.viewport(0, 0, c.width, c.height); }
  try { G.uniform1f(MG.r, MG.raw); G.texImage2D(G.TEXTURE_2D, 0, G.RGBA, G.RGBA, G.UNSIGNED_BYTE, cv); G.drawArrays(G.TRIANGLE_STRIP, 0, 4); if (G.isContextLost()) { MG.ok = 0; mgShow(0); } else mgShow(1); } catch (e) { MG.ok = 0; mgShow(0); console.error(e); } }
const cv = $('cv'), ctx = cv.getContext('2d'); if (PXS) { pxText(cv, ctx); mgInit(); } let HERO_SCR = null, HERO_BT = null, BQ_R = null, HERO_TOP = null, NPC_OFF = null, ENC_AT = -1e9; const BUB_R = [];   // v20.84：這一格畫了哪些對話泡泡
let VG = ctx;   // v22.35（開發者 12/16「為什麼玩遊戲手機這麼燙」）：背景先畫好存起來時，畫背景的程式改畫到存起來的那張（平常就是畫面本身）
cv.addEventListener('click', e => { $('alerts').classList.remove('open'); $('bell').classList.remove('open'); const r = cv.getBoundingClientRect(), sx = (e.clientX - r.left) / r.width * 360, sy = (e.clientY - r.top) / r.height * SH;
  if (performance.now() - V.noClick < 350) return;
  { const px = (e.clientX - r.left) * cv.width / r.width, py = (e.clientY - r.top) * cv.height / r.height; if (bubTap(px, py)) return; if (HERO_SCR && performance.now() - HERO_SCR.at < (PIP.shown ? 3000 : 400) && Math.hypot(px - HERO_SCR.x, py - HERO_SCR.y) < HERO_SCR.r && typeof openCmd === 'function' && !heroHidden(H())) { openCmd(); return; } }
  if (pipHit()) return;   // v21.38（錯 Q）：先看有沒有點到他（屋內也算），沒點到才被屋內畫面攔下   // v19.29：照畫面上他的位置判斷有沒有點到他（村子上面幾層、樓梯上原本點不到）
  if (vilMiniHit(sx, sy)) return; mapClick(cam.x + (sx - 180) / cam.z, cam.y + (sy - SH / 2) / cam.z); });
let mons = [];
// v17.36：每區 4 隻，區域橫切成 4 格、一隻一格，不會擠在一起（打倒的那隻重生前看不到，所以畫面上通常 3～4 隻）
const HERO_WALK = 50, WILD_K = HERO_WALK / 34;   // 12/21（方絢「基礎移動速度增加到50」、選「直接 50」）：勇者走路村裡、野外都是 50（原本 34，各乘 1.2 約 41），WILD_K、VIL_K 都＝50÷34；路程時間（legHours）跟著短；騎馬＝50 的 2.5 倍（125）；你自己走路 40 在 agwalk.js AG_WALK_K
const ROAD1_MIN = 300;   // §A2-寬（方絢 1/1）：每一區第一層能打怪的路至少幾格
// §C1-4-數 每一層住幾隻（方絢 1/2 選「多幾群」那組）：草原 8／10／10／10、森林 6／8／12／12、荒地以後每區 6／12／12／16。他在不在、有沒有接委託都一樣
const MON_NZ = [[8, 10, 10, 10], [6, 8, 12, 12], [6, 12, 12, 16]], monN = (z, c) => MON_NZ[Math.min(z, 2)][clamp(c || 0, 0, 3)];
// §C3-繩 荒地、魔王城第 4 層：魔王站在最右邊，平常的怪、守門、委託只到 wldEnd
const wBoss = (z, c) => c === 3 && (z === 2 || z === 6), wldEnd = z => ZONES[z].rect0[0] + (z === 2 ? 515 : 525), wldR = (z, c) => wBoss(z, c || 0) ? wldEnd(z) : ZONES[z].rect0[2] - 20;   // wldR：他隨便走走最右邊站到哪
// v19.64（開發者 15:51「門口到安全點末端的位置不要有怪物」「怪物是站在平面道路上的，會飛的可以稍微騰空」）
const monLo = (z, c = cellOf(z)) => { const R = ZONES[z].rect; return c === 0 && typeof safeEnd === 'function' ? Math.max(R[0] + 14, safeEnd(z) + 34) : R[0] + 14; };   // v19.84（開發者 12/6「會站在農田上，這是不對的，應該在平地上，農田是給工人進去耕作的」）：怪物離農田（安全點）再遠 34 格，勇者站在怪的左邊打也不會踩進農田
const G_LAST = {};
const GATE_K = 2;   // 守門畫大 2 倍（開發者 12/9 說了兩次「要比較大隻」）
const monGY = z => ZONES[z].rect[3] - 5;   // 怪物腳底＝這層的路面（畫的時候 y＋4）
const FLY_UP = 8.5;   // 會飛的怪離地幾格（drawMonster 是 7 格、上下晃 1.5 格）
const MFLY = new Set(['z0c', 'z2d', 'z3c', 'z5d', 'z5e', 'z6a', 'z6c']);   // 蜜蜂、禿鷹、蝙蝠、冰晶、小惡魔、惡魔之眼：稍微騰空
const monHiC = (z, c) => { if (c !== 0 || ![0, 1, 2, 4, 5].includes(z) || typeof VINEX !== 'function') return null; const r = ZONES[z].rect0, lo = typeof safeEnd === 'function' ? Math.max(r[0] + 14, safeEnd(z) + 34) : r[0] + 120, v = VINEX(z, 0) - 26; return v - lo >= ROAD1_MIN ? v : null; };   /* §A2-寬：藤蔓前面那段不到 300 格的，怪一樣站到藤蔓後面 */   // 12/15（檢查員：怪變 6 隻後）：安全區到藤蔓中間放不下一格 28 時（森林、荒地、海岸、雪山入口層），怪就站到藤蔓後面那段，不再全擠在同一點
const monHi = (z, c = cellOf(z)) => monHiC(z, c);   // v19.72：有出口的路線，入口那層的怪只到往下的藤蔓前   // v19.67：草原最上層的怪只在農田和藤蔓、岔路口中間
const monSlot = (m, c = cellOf(m.z)) => { if (m.rg) return m.rg;   /* §C1-4：換到別處重生的那隻，在牠出現的地方附近晃 */ const R = ZONES[m.z].rect, lo = monLo(m.z, c), end = monHi(m.z, c) ?? (R[2] - 14 - (m.z === 2 || m.z === 6 ? 56 : 0)), n = monN(m.z, c), w = (end - lo) / n, i = (m.s ?? 0) % n; return [lo + w * i + 9, lo + w * (i + 1) - 9]; };   // 每格左右各留 9，相鄰兩隻至少隔 18；荒地、魔王城右邊留給魔王
const RESPAWN_D = 120;   // §C1-4（方絢 1/1 選 120）：新的一隻離他至少多遠；野外打怪（草原，下面 respawn）、討伐委託（wildmis.js wqPlace）共用
// §C1-4 §D1-5-5 重生一隻（草原、委託打完、紮營；成群的怪交給 pack.js）
function respawn(m, fade){ if (m.gp != null) { if (!(m.mhp > 0)) pkDie(m); return; }   /* §C1-群：成群的怪由 pack.js 補 */ if (fade && m.z === 0 && !m.amb && !m.ambDel /* 偷襲的那隻不是住在這裡的 */ && !offline && mons.includes(m)) return grsDie(m);   /* §C1-4-再 */ m.wl = null; m.mMet = 0;   /* v22.39：重生＝新的一隻，怪物出手的計時重算 */ m.mhp = null; m.swp = 0;   /* §D1-5-5：新的一隻是滿血 */ m.rg = null; const [a, b] = monSlot(m); m.x = rand(a, b);
  // §C1-4（方絢 1/1「再離得遠一點，而不是生在勇者身邊，這樣子永遠在原地就可以一直打」，選 120）：他在這一層時，新的一隻離他至少 120（約他走 2.4 秒；原本 80）。
  // 自己那格放不下，就換到路上離他 120 以外、跟別隻至少隔 28 的地方，之後在那附近晃（m.rg，左右各 5）；找不到就只隔 18；整條路都放不下（路太短），在離他最遠的那一段裡挑，再不行放最遠那一頭、那裡站了別隻就往回讓一點。路多長照 monLo、monHi 算，地圖加寬不用改這裡。
  // 委託打完、紮營時那一層的怪重生也照這條（v22.39 開發者 12/16「怪物復活不能是在勇者身邊」）
  try { const h = S && H(), D = RESPAWN_D, here = h && !['dead', 'retired', 'left'].includes(h.act) && (h.zone === m.z || (h.act === 'mission' && h.mission && h.mission.z === m.z) || (h.act === 'camp' && h.campZ === m.z) || (typeof SCN !== 'undefined' && SCN && SCN.z === m.z)), far = x => Math.abs(x - h.x);
    const O = mons.filter(o => o !== m && o.z === m.z && !o.amb && o.gp == null), free = (x, g) => O.every(o => Math.abs(o.x - x) >= g);
    if (here && (far(m.x) < D || !free(m.x, 18))) { const R = ZONES[m.z].rect, lo = monLo(m.z) + 9, hi = (monHi(m.z) ?? (R[2] - 14 - (m.z === 2 || m.z === 6 ? 56 : 0))) - 9; let x = null;
      for (let k = 0; k < 8 && x == null; k++) { const v = rand(a, b); if (far(v) >= D && free(v, 18)) x = v; }   // 先在自己那格找
      if (x == null) { const mx = Math.max(far(lo), far(hi)), D2 = mx >= D ? D : mx * .7;   // 路太短（兩頭都不到 120）：在離他最遠那一段（最遠距離的七成以外）裡挑，不會全排在盡頭
        for (const g of [28, 18]) for (let k = 0; k < 40 && x == null; k++) { const v = rand(lo, hi); if (far(v) >= D2 && free(v, g)) x = v; }
        if (x == null) { const e = far(hi) >= far(lo) ? hi : lo, sd = e === hi ? -1 : 1; x = e; for (let v = e; Math.abs(v - e) <= 90 && far(v) >= 40; v += sd * 6) if (free(v, 18)) { x = v; break; } }
        m.rg = [Math.max(lo, x - 5), Math.min(hi, x + 5)]; }
      m.x = x; }
  } catch (e) {} m.y = monGY(m.z); m.ph = typeof cellSpecies === 'function' ? cellSpecies(m.z, Math.random() * 6) : Math.random() * 6; m.wx = m.x; m.born = fade ? performance.now() : 0; }   // fade：剛重生的怪先藏起來再淡入
function initMons(){ mons = []; GRL = {}; GR_C = null; ZONES.forEach((Z, z) => { for (let i = 0, n = monN(z, cellOf(z)); i < n; i++) { const m = { z, s:i }; respawn(m); mons.push(m); } }); }
// §C1-4-住（方絢 1/2「當天收工的瞬間，怪物會一瞬間全復活」）：草原四層各自記住自己的怪，他收工、換層、回村、做委託都不重排、不補滿。
//   mons 裡放的是他現在這一層的（GR_C），其他三層在 GRL；他換到別層，兩邊互換，每隻留在原地。位置不存檔，重開遊戲重新站；等著再出現的記在 S.grw（存檔）{ 層:[{ s 第幾隻, t 還剩幾秒 }] }
const GR_AGAIN = 20;   // §C1-4-再 草原打倒一隻，幾秒後再出現一隻
let GRL = {}, GR_C = null, GR_T = 0, GR_S = null;
const grsW = c => (S.grw = S.grw || {})[c] = S.grw[c] || [];
const grsLive = () => mons.filter(m => m.z === 0 && !m.amb && !m.ambDel), grsFresh = c => Array.from({ length:monN(0, c) }, (_, s) => s).filter(s => !grsW(c).some(w => w.s === s)).map(s => grsNew(c, s)), grsOf = c => c === GR_C ? grsLive() : GRL[c] = GRL[c] || grsFresh(c);
const grsSet = (c, N) => { if (c === GR_C) mons = mons.filter(m => m.z !== 0 || m.amb).concat(N); else GRL[c] = N; };
function grsNew(c, s, o){ const m = { z:0, s, mhp:null, rg:null, born:0, y:WY1 + c * DH - 5 }, [a, b] = monSlot(m, c); m.x = m.wx = rand(a, b); m.ph = cellSpecies(0, Math.random() * 6, c); return Object.assign(m, o); }
function grsSwap(){ if (!S) return; if (GR_S !== S) { GR_S = S; GR_C = null; GRL = {}; }   /* 換了一份存檔（重開、新的一局）：重新站 */ const c = cellOf(0), h = H(); if (c === GR_C) return; if (GR_C == null) { GR_C = c; grsSet(c, grsFresh(c)); if (h && h.target && h.target.z === 0 && !h.target.gate && !h.target.roam && !mons.includes(h.target)) { h.target = null; h.fighting = false; } return; }
  const L = grsLive(), N = grsOf(c); if (h && L.includes(h.target)) { h.target = null; h.fighting = false; }
  L.forEach(m => { m.mhp = null; m.mMet = 0; m.swp = 0; m.mob = 0; m.mo = 0; m.pa = 1; m.ss = null; m.wx = m.x; }); GRL[GR_C] = L; delete GRL[c]; mons = mons.filter(m => !L.includes(m)); GR_C = c; grsSet(c, N); }
// 新的一隻站哪：離他 120 以外（他在這一層時）、跟別隻隔 28（找不到隔 18），盡量挑畫面上看不到的地方；路太短就放離他最遠那一頭
function grsSpot(c, L){ const h = H(), lo = monLo(0, c) + 9, hi = (monHi(0, c) ?? ZONES[0].rect0[2] - 14) - 9, on = h && Math.abs(h.y - (WY1 + c * DH)) < DH / 2, far = x => on ? Math.abs(x - h.x) : 1e9;
  for (const [g, hid] of [[28, 1], [18, 1], [28, 0], [18, 0]]) for (let k = 0; k < 40; k++) { const x = rand(lo, hi); if (far(x) >= RESPAWN_D && !(hid && pkSeen(x, c)) && L.every(o => Math.abs(o.x - x) >= g)) return x; } return far(hi) >= far(lo) ? hi : lo; }
// 看得到的那幾隻；剛要淡入、還藏著的先放回去等，不會直接跳出來
const grsSeen = (c, now) => { const X = grsOf(c).filter(m => m.born && now - m.born < 900); if (X.length) { grsSet(c, grsOf(c).filter(m => !X.includes(m))); X.forEach(m => grsW(c).push({ s:m.s, t:0 })); } return grsOf(c); };
const grsAdd = (c, s, now) => { const L = grsOf(c), x = grsSpot(c, L), lo = monLo(0, c) + 9; grsSet(c, [...L, grsNew(c, s, { x, wx:x, born:now, rg:[Math.max(lo, x - 9), x + 9] })]); };
// 打倒：從那一層拿掉，照自己的時間倒數
function grsDie(m){ mons = mons.filter(o => o !== m); grsW(GR_C).push({ s:m.s, t:GR_AGAIN }); }
// 每一刻（main.js，在 pkTick 前面）：四層等著再出現的各自倒數，他在哪、在做什麼都一樣；委託正在演的那一層先倒數，演完才站出來
function grsTick(dt){ if (!S || offline) return; grsSwap(); const now = performance.now(); for (const c of [0, 1, 2, 3]) { const W = grsW(c); if (!W.length || (S.grx || {})[c]) continue; W.forEach(w => { w.t -= dt; }); if (scnRow(0) === c) continue;
  const w = W.find(w => w.t <= 0); if (!w) continue; grsOf(c); /* 還沒排過的先照名單排好，編號才不會重複 */ W.splice(W.indexOf(w), 1); if (grsOf(c).length < monN(0, c)) { grsAdd(c, w.s, now); W.forEach(q => { if (q.t < 1.2) q.t = 1.2; }); /* 一次站出來一隻，不會一批一起冒出來 */ } } }
// 委託做完把怪放回來（wildmis.js wqHold）：剩下的留在原地、種類不變；缺的照平常一隻 20 秒後再出現，接委託以前就在等的照原本剩的時間；比平常多站的慢慢淡掉
function grsPut(c, L, now){ const n = monN(0, c), lo = monLo(0, c) + 9, end = (monHi(0, c) ?? ZONES[0].rect0[2] - 14) + 2, out = L.filter(e => e.x > end); if (out.length) { mobFade(out.filter(e => !(e.born && now - e.born < 900)), now); L = L.filter(e => e.x <= end); }   /* 委託時走到平常不住的那段路（第 1 層藤蔓右邊）的：慢慢淡掉，照 20 秒再出現，不會跳回來 */ const old = grsW(c).map(w => w.t).sort((a, b) => a - b);
  grsSet(c, L.slice(0, n).sort((a, b) => a.x - b.x).map((e, s) => grsNew(c, s, { x:e.x, wx:e.x, ph:wqPh(0, e.type, e.left), wl:!!e.left, born:e.born || 0, rg:[Math.max(lo, e.x - 9), Math.max(lo, e.x + 9)] })));
  S.grw[c] = Array.from({ length:Math.max(0, n - L.length) }, (_, i) => ({ s:L.length + i, t:old[i] ?? GR_AGAIN })); if (L.length > n) mobFade(L.slice(n), now); }
// 怪物攻村用：整層的怪都去攻村，先清空、不倒數（存檔）；打完 dead 隻照平常再出現，其他的馬上回來，去攻村以前就在等的照原本剩的時間
function grsEmpty(c){ if ((S.grx = S.grx || {})[c]) return; S.grx[c] = 1; const W = grsW(c), old = W.map(w => w.t); grsSet(c, []); S.grw[c] = Array.from({ length:monN(0, c) }, (_, s) => ({ s, t:old[s] ?? null })); }   // t 是 null＝去攻村的
function grsBack(c, dead, now = performance.now()){ if (!(S.grx || {})[c]) return; delete S.grx[c]; let k = dead || 0; S.grw[c] = grsW(c).filter(w => { if (w.t != null) return true; if (k-- > 0) { w.t = GR_AGAIN; return true; } return false; }); grsSet(c, grsFresh(c).map(m => Object.assign(m, { born:now }))); }
// 他不在的那幾層：照樣在自己那格附近慢慢走
function grsDraw(c, now, dt, frz){ grsOf(c).forEach(m => { m.y = WY1 + c * DH - 5; let a = 1; if (m.born) { const q = (now - m.born) / 1000; if (q < .9) return; a = Math.min(1, (q - .9) / .6); if (a >= 1) m.born = 0; } if (RAID) { a *= crFade(m); if (a <= 0) return; }
  if (!frz) { if (m.wx == null) m.wx = m.x; if (Math.abs(m.wx - m.x) < .5) { if (Math.random() < dt * .25) { const [sa, sb] = monSlot(m, c); m.wx = clamp(m.x + rand(-18, 18), sa, sb); } } else { m.x += Math.sign(m.wx - m.x) * Math.min(Math.abs(m.wx - m.x), 5 * dt); m.wl = m.wx < m.x; } }
  const g = ctx.globalAlpha; ctx.globalAlpha = g * a; drawMonster(ctx, zoneMon(0), m.x, Math.round(m.y + 4), 'idle', Math.floor(now / 240 + m.ph) % 4, false, m.wl ?? m.ph > 3, m.ph); ctx.globalAlpha = g; }); }
const TREES = [[22,40],[70,96],[30,160],[118,30],[112,180],[60,20],[20,110],[95,140],[130,120],[45,70]];
const ROCKS = [[180,30],[250,55],[320,25],[210,70],[300,70]];
const fz = n => +(n / Math.sqrt(Math.max(1, cam.z))).toFixed(1);
// ================= v10：三張地圖（村子／周邊／遠方） =================　§A2-1 §K2
let userView = null, viewMan = 0;
const curView = () => heroMap(H());   // v17.11：只有一條路
const MAPN = { vil:'村子', out:'周邊', far:'遠方' };
// ================= v17.5：村子＝一條橫向街道（建築全排在上方，鏡頭跟著勇者左右捲動） =================　§A3 §A3-5 §A3-6
// 勇者在模擬裡的座標（h.x / h.y）不動，村子裡另外有一個「街上的位置」V.x / V.y，
// 依照他正在做的事走到對應建築的門口；要進屋的事（睡覺、看病、在家耍廢……）走到門口就進去。
const VH = 170, V_BASE = 118, V_WALK = 130, V_DOOR = 122, V_GAP = 6, VROAD_B = V_WALK + 4;   // v19.45（開發者 02:29「道路的寬度只有兩條走道」）：村子的路＝建築腳下 V_BASE+2 到 VROAD_B，兩條走道（124、130），勇者走外面那條
// 依勇者一天的動線排：村口 → 出門前會經過的鐵匠、公會 → 中間的事務所 → 休閒、休息、看病 → 住宅區
// v19.3（K2 村莊第四版 design-wip design/ui/k2/tiers4.png，12/4 06:13 定）：楓之谷式一張連續村子、上下三層、走階梯上下；建築改正面（design/buildings_front/full，照 AI 原大小）
//   每一層都用同一套「街上座標」（地面 V_BASE、走路 V_WALK），畫的時候往上平移 VOFF[層]；下層＝大街（村口接野外），中層＝住宅區＋冒險準備區，上層＝山丘
const V_GROUND = V_BASE - 3, V_ROAD = 124, V_ROAD_B = 150, VD = {};   // V_ROAD～V_ROAD_B：車道（人行道在上面 V_BASE～V_ROAD）
const VOFF = [0, -114, -218], VTOP = -320;   // v19.45（開發者 02:29「層與層之間不重疊建築」）：每層拉開到最高的建築（事務所 4 級 92、勇者的家 4 階 83）也碰不到上一層的路
const VFRONT = { gate:'gate', station:'station', stable:'stable', smith:'smith', guild:'guild', tavern:'tavern', stage:'fountain', inn:'inn', clinic:'clinic', temple:'temple', arena:'arena', mayor:'chief', tailor:'tailor', shop:'shop', monument:'monument', grave:'graveyard', lot:'site' };
const HOUSE_IMG = ['house', 'bluehouse', 'redhouse', 'longhouse'];
const fName = (k, i, st, hm) => k === 'office' ? 'office_' + clamp(st || 1, 1, 4) : k === 'home' ? (n => typeof ydRoofNm === 'function' ? ydRoofNm(n) : n)('home_' + clamp((hm || 0) + 1, 1, 4)) /* §錢-5 翻新過的換屋頂顏色 */ : k === 'house' ? HOUSE_IMG[i] : VFRONT[k];
const fW = (k, i) => k === 'office' ? Math.max(...[1, 2, 3, 4].map(j => BFRONT['office_' + j][0])) : k === 'home' ? Math.max(...[1, 2, 3, 4].map(j => BFRONT['home_' + j][0])) : BFRONT[fName(k, i)][0];
const VLAY = [
  [1, [['garden', '菜園', 0, 56], ['house', '民宅', 0], ['well', '水井', 0, 30], ['house', '民宅', 1], ['laundry', '晒衣繩', 0, 44], ['gapT', '', 0, 50], ['lot', '空地'], ['house', '民宅', 2], ['gapH', '', 0, 54] /* §錢-5：家左邊的院子（花圃，之後蓋小工坊） */, ['home', '勇者的家'], ['gapL', '', 0, 60]]],   // v19.48（開發者 12/6 02:42）：冒險準備區（公會、鐵匠、裁縫、商店、診所）搬到大街中間
  [2, [['gapU', '', 0, 88] /* §村-3 歷代故事館 */, ['grave', '墓園'], ['gapV', '', 0, 80] /* §村-1 大樹和長椅 */, ['monument', '歷代勇者紀念碑'], ['mayor', '村長家'], ['temple', '神殿'], ['arena', '鬥技場']]],
  [0, [['gapW', '', 0, 64], ['tailor', '裁縫店'], ['stage', '廣場'], ['pond', '池塘', 0, 78], ['office', '你的事務所'], ['gapY', '', 0, 56], ['gapM', '', 0, 48], ['guild', '冒險者公會'], ['smith', '鐵匠鋪'], ['shop', '商店'], ['gapS', '', 0, 48], ['tavern', '酒館'], ['inn', '旅館'], ['clinic', '診所'], ['stable', '馬廄'], ['station', '驛馬車站'], ['gate', '村口']]],   // 12/16（開發者「依照目前的玩法，重新規劃村莊房屋位置」→ 草圖 村子重新排 選甲）：酒館、旅館、商店搬到村口那頭，裁縫店搬最左；池塘不占街位，畫在廣場右後方的草地上（開發者「池塘做在廣場的右後方，就像事務所的後院訓練室一樣」）；gapY＝原本池塘那格，留給事務所後院；12/23（方絢「釣魚時的站位不對，應該是在池塘旁」）：池塘那格加寬，池水靠右、左邊空出一塊草地給他坐，左邊的廣場、裁縫店、階梯一起往左挪
];
// v21.89（開發者 12/14「各個房屋距離有點太遠，是否可以重繪房屋大小？」→ 看過草圖「可以」）：房子換成窄版，房子之間的空地也縮小
const VSLOTS = [], VT = {}, VSTAIR = [], VSTAIRS = [[], []];   // v22.40（開發者 12/16「村莊內的樓梯太少 走太遠」選乙）：VSTAIRS[a]＝第 a 層和上一層之間的全部階梯（第一座就是 VSTAIR[a]）；大街多兩座：事務所後院和公會中間、最左邊（12/16 重排後）
//   VSTAIR[a]＝第 a 層和第 a+1 層之間的階梯：lo＝下面那層的 x、hi＝上面那層的 x
{ const put = (t, [k, n, i, w], x) => { const b = { k, n, i:i || 0, t, w:w || fW(k, i || 0), x }; b.h = BFRONT[fName(k, b.i, 1, 0)] ? BFRONT[fName(k, b.i, 1, 0)][1] : 20; VSLOTS.push(b); return b; };
  let x = 150, gT = 0, gL = 0;
  VLAY[0][1].forEach(e => { const b = put(1, e, x); if (e[0] === 'gapT') gT = x + b.w / 2; if (e[0] === 'gapL') gL = x + b.w / 2; x += b.w + 5; });
  const midEnd = x;
  let r = gT - 40; [...VLAY[1][1]].reverse().forEach(e => { const w = e[3] || fW(e[0], e[2] || 0); r -= w; put(2, e, r); r -= 5; });
  VSTAIR[1] = { lo:gT - 26, hi:gT + 22 };   // 中層 ↔ 上層：草坡上的土階
  VSTAIR[0] = { lo:gL + 34, hi:gL - 14 };   // 大街 ↔ 中層：勇者的家旁邊的木階梯
  VSTAIRS[1].push(VSTAIR[1]); VSTAIRS[0].push(VSTAIR[0]);
  x = -14; VLAY[2][1].forEach(e => { if (e[0] === 'stable') x = Math.max(x + 4, VSTAIR[0].lo + 40); if (e[0] === 'gate') x += 6;   /* v19.48：馬廄、驛站往村口靠 */ if (e[0] === 'office') x += 20;   /* v21.89：左邊留給「宿舍」小屋（officeProps 畫在房子左邊 26 格） */ const b = put(0, e, x); if (e[0] === 'gapS') { VSTAIR[0].lo = x + b.w / 2; VSTAIR[0].hi = VSTAIR[0].lo - 46; } if (e[0] === 'gapM') VSTAIRS[0].push({ lo:x + b.w / 2, hi:x + b.w / 2 - 46 }); if (e[0] === 'gapW') VSTAIRS[0].push({ lo:x + 27, hi:x + 73 });   /* v19.50：台地↔大街的階梯落在商店和診所中間的空地（12/16 重排後＝商店和酒館中間） */ x += b.w + 6 + (e[0] === 'office' ? 12 : 0);   /* 右邊留給「客房」小屋 */ });
}
let VW = Math.max(...VSLOTS.map(b => b.x + b.w)) + 18;
VSLOTS.forEach(b => { b.door = Math.round(b.x + b.w / 2); b.dx = b.door; b.dy = V_DOOR; b.r = [b.x, V_BASE + VOFF[b.t] - b.h, b.w, b.h]; if (!['house', 'gapT', 'gapL', 'gapH', 'gapU', 'gapV'].includes(b.k)) { VD[b.k] = b.door; VT[b.k] = b.t; } });
VSLOTS.splice(0, VSLOTS.length, ...VSLOTS.filter(b => !b.k.startsWith('gap')));
// 要上下層時走哪一座：從 x 走到階梯、爬上（下）去、再走到 tx，加起來最短的那座
function stairOf(a, up, x, tx){ let best = VSTAIR[a], bc = 1e9; VSTAIRS[a].forEach(s => { const c = Math.abs(x - (up ? s.lo : s.hi)) + Math.abs((up ? s.hi : s.lo) - (tx ?? x)); if (c < bc) { bc = c; best = s; } }); return best; }
const pondCx = b => b.x + b.w - 22;   // 池水的中心：靠這格右邊
{ const cx = pondCx(VSLOTS.find(b => b.k === 'pond')); VD.pond = cx - 14;   // 池塘前面的路上（告白、求婚、約會在這裡演；池塘中心在 VD.pond + 14）
  Object.defineProperty(VD, 'bank', { value:cx - 29, enumerable:false }); Object.defineProperty(VT, 'bank', { value:VT.pond || 0, enumerable:false }); }   // §A3-9 池塘左邊的草地：釣魚、看星星在這裡
const CK_BRX = VD.gate - 104, CK_BRY = 160; Object.defineProperty(VD, 'ckbr', { value:CK_BRX, enumerable:false }); Object.defineProperty(VT, 'ckbr', { value:0, enumerable:false }); const DK_FNX = VD.stable - 6; Object.defineProperty(VD, 'dkfn', { value:DK_FNX, enumerable:false }); Object.defineProperty(VT, 'dkfn', { value:0, enumerable:false });   /* §G2-缺 修柵欄的地方 */   // §惡-7-1 村口小橋的左岸（路下面的草地）
const V_BANK = V_BASE - 1;   // 草地上腳踩的高度（goal 的第三格：到了那裡再從路上走上去）

// ================= v17.11：一條長路（村子在最左邊，村口在右端直接接著野外） =================　§A2-1 §A3
// 村子和野外共用同一條橫軸。勇者「在村子裡」時，模擬座標就停在村口（GX, GY）；x 超過村口就是在野外。
const GX = VD.gate, GY = V_WALK;
const inVil = h => h.x <= GX + 1.5;
// §D4-2 12/20（開發者「新手教學的時候受傷了，會直接瞬移到村莊門口，很不自然」）：受傷後從受傷的地方一跛一跛走回村子（h.hw = { k:'light'|'heavy', d }，sim.js injure 設）
//   輕傷走六成快、重傷撐著樹枝走四成五快；走 2.8 秒停 0.7 秒喘口氣（停下來站著、身體一起一伏，頭上照受傷表情冒「好痛」）；到村口重傷的有人擡擔架接去診所，輕傷的自己走進診所；進了診所才開始快轉
const HW_SPD = { light:.6, heavy:.45 }, hwOn = h => !!(h && h.hw && h.act === 'bed'), hwPause = now => now % 3500 > 2800;
const RY0 = 136, RY1 = 148, WY0 = RY1 - 14, WY1 = RY1 - 4;   // v20.49（開發者 12/7 截圖圈起來「淺綠色那一條才是道路，現在站的是剖面圖的土地」）：走動範圍移到淺綠色草地上 134～144（下面的土塊是剖面）   // v19.78（開發者 12/6「勇者與怪物應該貼著地面，現在卻懸浮了」）：走動的範圍 WY0～WY1 從路面上方 136～148 移到路面上 148～158（路面 146～162），RY1 還是地面線
   // v19.59（12/6 14:24 開發者選甲：照草圖 02-03 改成樹腳下一條細路）：勇者和怪物走在細路上；野外勇者和怪物活動的範圍（v17.34：路面縮成和村子一樣 124～150，怪物站在路上）
// 依序：草原、森林、王都、荒地、礦坑、海岸、雪山、魔王城；越遠越長
const WSEG = [['z', 0, 760], ['z', 1, 600], ['cap', -1, 800], ['z', 2, 660], ['z', 3, 600], ['z', 4, 585], ['z', 5, 600], ['z', 6, 656]];   /* §A2-寬（方絢 1/1「野外的地圖要跟草原一樣，都是整體拉大的」→ 選「至少 300 格」）：每一區第一層能打怪的路至少 300 格，整區加寬（草原 +130、森林 +160、荒地 +190、礦坑 +100、海岸 +55、雪山 +30、魔王城 +16） */   // v19.61 草原加寬（02-05）、v19.64 再加寬放草藥田、v19.65 每條路線加寬 180、v19.67（開發者 16:01 選甲）草原再加寬 200，農田和岔路口中間一片打怪區   // v19.70：王都加寬（城堡、兩棟皇室房屋、驛站、一台馬車）
const WSEG_OLD64 = [430, 260, 140, 290, 320, 350, 390, 460];   // 舊存檔換算位置用
const WSEG_OLD71 = [630, 440, 800, 470, 500, 530, 570, 640];   // §A2-寬：加寬前的寬度（舊存檔換算位置、算「多出來的路不算時間」用）
const CAP = { x0:0, x1:0 };
let WW = VW + 24;
WSEG.forEach(([t, z, w]) => { const x0 = WW, x1 = WW + w; if (t === 'z') { ZONES[z].rect0 = [x0, WY0, x1, WY1]; Object.defineProperty(ZONES[z], 'rect', { configurable:true, get(){ const c = cellOf(z); return [x0, WY0 + c * DH, x1, WY1 + c * DH]; } }); ZONES[z].map = 'wild'; ZONES[z].wk = WSEG_OLD71[WSEG.findIndex(q => q[0] === 'z' && q[1] === z)] / w; } else { CAP.x0 = x0; CAP.x1 = x1; } WW = x1 + 14; });   // v19.4：rect 跟著勇者在第幾格往下移
WW += 40;
// §A2-寬（方絢 1/1 選甲「趕路時時鐘放慢，剛好抵掉地圖變長，一天打的隻數和現在差不多」）：路變長、他走路一樣快，多出來的那一截不算遊戲時間
//   wideCut(a, b)＝這段路裡有多少格是加寬多出來的（照各區加寬的比例算，跟王都的 capCut 同一個做法）；算路程時間的地方都扣掉它，到的鐘點就跟加寬前一樣
//   畫面上他照 50 走，時鐘在野外走路時放慢（wild.js wideSlow、main.js slowMul）
//   多出來的路都算在每一區「安全區右邊」那一段（大門、據點、安全區沒變寬）：wideLead(z)＝那一段從哪裡開始，wideK(z)＝那一段 舊長÷新長
const wideLead = z => ZONES[z].rect0[0] + (typeof safeEnd === 'function' ? Math.max(14, safeEnd(z) - ZONES[z].rect0[0] + 34) : 240);
const wideK = z => { const Z = ZONES[z], r = Z.rect0, n = r[2] - wideLead(z); return n > 0 ? clamp((n - (r[2] - r[0]) * (1 - Z.wk)) / n, .2, 1) : 1; };
const wideCut = (a, b) => { const lo = Math.min(a, b), hi = Math.max(a, b); let s = 0; ZONES.forEach((Z, z) => { const r = Z.rect0; if (r && Z.wk < 1) s += Math.max(0, Math.min(hi, r[2]) - Math.max(lo, wideLead(z))) * (1 - wideK(z)); }); return s; };
const wideOld = x => x - GX - ZONES.reduce((s, Z) => s + (Z.rect0 && Z.rect0[2] <= x ? (Z.rect0[2] - Z.rect0[0]) * (1 - Z.wk) : 0), 0);   // §A2-寬：這個位置在加寬前離村口多遠（車費照遠近算的，價錢才不會跟著變）
const CARX = ZONES[0].rect0[0] + 260, CARY = RY1 - 22;   // §動-景-11（方絢 12/23「搬到草原入口」）：旅行商隊停在草原入口、草藥田和坑洞中間的空地，道路後面（他和怪從前面走過去）；原本在王都出口，還沒開王都看不到、點不到
const CAPCOACH = () => CAP.x0 + 262;
// v19.73（開發者 16:47「王都跟村子一樣是有拱門的」）：王都入口的石拱門（兩根石柱、藍色尖頂、火把、藍底金冠掛旗；Claude 照村口大門的大小和外框畫）
BFRONT.capgate = [114, 66, 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAHIAAABCCAYAAACLp4LQAAAOQElEQVR42u1cbWwcxRl+7jg255U53HQxRnG3lmW5UeUiOSBQY4ItZD7Ev6hWCApJ2ySISGkpTVFRRKsoRZWF1EKKmooq2LTQCANRkUqJCJgIUxJERLCKQpVezckstnI1a+tyDedwOOf+2Hv3ZmZn9vaSu/P5lPnjvZ3dmXk/5n3ej1mHUOXW29m9SNdj8fEQ6qgtJW1hXG510ULV1tZXD3wDABBdcR63b/m8LnamSNuVoQXctf1MVWlbsh2Z+qSzbnfHf04l6ndHXsbIOtqRROh0a4+H8HoR4lLRVnXTOt3ag6bOjS7B9dSWkrZINTWWCAXgEAygF1isB2dnqWlbMmfnXDqCy22ZOTuksaq2aurYsnV8/GhraFqFladeqgptVd+RrPmptybSNp+arh9nh9VYUXj0e7q1Z1l6sLVEW1WBKhUfkV7XQ1tq2kLV0liVOWWJXk5YWWu0VQ0jmzo3ejQ1FR+pC6ysBdrC1dLYoAH1csDKWqStahhJGivT3HrBx6WkLVQtjWXNjGh2RIJrGSuD0BZpuQ+NsYWq0na5sFwnLVwJjZ3r2qDUWL9AutaxsthupEa7sZq0hcpNKC32UtuqqWMAaqdmWeu0hSpNKGmkyh1n78vwpBaEuRxoC1eS0EjLfSXHY6IZYsevRSHWCm1lw0iZyWGxwq/5lbRqoQBdqTWUc9xQObW2km2pzOtyoa3sGLnniZ0AgL279oP9TY3uA8Cvf3MPsmHD0yeOUSsYSeuV0ablbDz68Ise2rScLX2n3LSVPbNDC6dmGlnnvm54nm1pjkHTY8hmbOk4xXaHyIRK97N0ibRlM1kPbUAWAP2V86dmvVbSxA4zxvWTsESByu5PWGmP1qpMHDG7kv2itWFpY5WQaJDdY2ljd2/N7kg/bVMJka5lu5Zl8tBz9+e133lv25YDnACeP7Sbe2/zwKCyP5uxPe+z42u64XlftfZi9IrKWokdWTZBkubu3bUf373tW3gDQPi6G4WnrCKjWMid+QC55jV4f+QFKWP8BF4SBEjGKDbu3l37cfPGexH++6iENhl9/O/cmb8CAN47+u/aTQiI5jWo5omYwToHe57Y6ZoxVoAeDc/3+T1T1JIoTCRdT1hp7N21vyTaVLhfbrNaEdPKmtgOM4YJKy0VRoF5jsNDz01YgpAzWWi6wb1HQmOFddtD71zUOo/uu1WJaZxAc2klbTLFYsdgaZM5cTUtSGqi0xNUa1nNDdIaujbgre9N49bX7guUiDi8bgRrhxwcvbidVZwuEmxB2FrF+FwxQWo5G9aknQ8xDJcwlnHkXLDPA8Bp6zwXc5FwKS5jdwaZ4p8Mf15SNomaGOfK5iMzunfXfpy2zmO1GYU1mciLpUAfS5voWFm2VrHdWNYUnaw5sVSBmM0Dg3jzuWsAON8SbttywDWRLc0x9/n2tlaXoSwj6Vr8TS15djTw2sRnaS6R2exc7NpovWRGNw8M4s1D33Rp2zwwyJl/ijkr4bH6CpJ1u2UueCmpK3L1X97TA+g6ACD6tTBe3tODbVsOuBio6QZHqD2VREtzzDFNYQNmWztMI4sOM+Zc53+7inN1f3Alu7ofDU2rXCbTeCQgUqoO05nfnkpyysPi9uaBQYe2fGNpCxqaBeGzH8/DqgF3hkPo7exe7O3sXozuvs69Fvv9nB1WQADQ9J0p7hnxd1CPkv09fCSD0ZMp9/e5dATD1293E/GH143g8LoRro/afGoar5+Yw/CRTNFQxGhtkZr3YrSJPFCZV5GnMt778TyiGnD1gxnsfErH0CMOATvDIQw90oLeQXD96Oz2fHF0eDyCu7ttTFi8s3P7wKfSaxJWciYNjcHImNmF5EzeIwTc8YgpT79iYcd6ExNWGq/+83Mkz46iMeaUi1665Qd5E5oX+PWjEtPaj7tuWokOM4anX7Gw9U6dCzcIt7NhA8jvpsTklIuRLP770caOR7TJeN73y7XAY8eBvAC3PZ7EEAC6vuuPrcADU1KeR8QBo7uvwxDgDPJIC76YXcCDz9juJENCfxRA7yD/+djd3QscLlAjDLl94FPu2s1dtrXDmky4OET3Cu59QSmI8aI3WMpXXmRaAWDHejOvGGA8zaw7L6UN29tagZztml5am4o2CrlMI4vkDLDajELFczx23OXptseTWPWzBmx7PImnthvOhnpgSsnziGh/f37S+f1ZXxT3vu+YrExfFG8/dhyZvqi0/1nBfhewIBsolVUsfSXGZ8NHMtix3nTvpa1TAK5Fy9X9aIwtYOtHz2Bfyw5cqac8Y+1MjLgY6Xxkc41HmLQzuZhS9Jb1WOBUHT0j0kY8Y/nM8nf6t/PI9EWxdzKCzyZSXP+v8u+TMD3q+1ZiUr6adgDWecSRknSukGZrRDzzI1SaMsvx5lnTDdecfvjucay5ZS0sW8OT+8YwzxRpz6Uj6FzXx5lR1xFKeNNulEH68N3j2HpnZ15RBLN4kd5kJuP4dw59aekzpz/5AuErvwIAnr8Sns+uuIDZL//n4bm0jPPD2xqUC5ufC6FhZQFvnz0676kSsGmsDjMWKOh+/tBu13yxDDaNrAcTSfinPozjyX1jAIC5rg042P9nbHj3T2iMLeBcOuIbUw5fvx2bRr+PladeAgD89KFedK3p9MxFimjZmrsmUtRSaZOl6GQ8n59zxNKwctHDb5HnStMKALP/vYCvX3uFHFfyg87PhZD5asHXdWYdHbEyIVYpshkbHaYBazLhMUGyXX3mrO4KUdZEIRJ20v2CaXXak/vG8PyhtT4lNn43mUYBNorRRryghIeMZ6envoRpXAU9muUEJwoxbqXc3egxraIQ/vZxFvi4PKUsNmAuJcwQw41MhjfDv/jx7zitJqHIdqEoRFXlZvPAoCuUhQu5wPQWo81N6vvEke/Fc3gvfjbAbCs8yjAWHw9FSIgyrZqw0kIV3PYkgulecibtyY9S39Bz9ytTVN4idNqT09R0A8NHHFNnTSaUWCMT4ELyL47pEU70UfjhKURNOiD6o4F2zpSLaycTLJpNkTY3oyMk3gl+yPuV8ZRbl615CtpszTSicjhoYk1vV1YDCu65gWy44A5QrJWcccIHx7SgaKJ5wkoDYYML8MV1tTTH3IwJixEUShA20jlSOj86DSCVLBxLFLNAtCsfffhFqVJTZmf0ZAr9NxhcVYdCFVkpjYtLmRhZ5v2KPOVlYXv6WIGHg5oCyhuyixNddGqrzaibUruYSkn/DU1Fa4V+2MgKcSw+HhqLj4dIoKn4yEX9RxHK7PTf0AQtZ3uqOixPuJAj/5fSjBRHqswsCyF+shB5ESFNFPOCl1qL9JvUHxs1YZxsoDnnU9PY+tEzSMVHXAFOCDsO8XHn+w0Ad/9jI4Din71JGRn2hlXsbpSlFDMZODuOqaSUq43Fx0MRsaQTtNQi5hzZGiK55w7Gkn1XH7RisQM+DoHMoyVCOlp7Flkh+hHdCyxOswKWmXiPomkcdidnRJz3KivhnmkA6XP8mISRQfgrVmDoHqsMEb/dJDuGIavZqeqRlIt08FHu1jsmqlBtVwmL8JFN03HMP/r7UK8kB+knTNWzFLuOnkwxwhHCj7Z2zjmRKSmFVM7zhscpUvFWpF9VWlPmWtncqLMgMQ0lY2LW1Typ5yYxN8UyOvIUnVU0U1TKGZhKHXoOmpIU/YIJi+U/OTWFPHMmA9gZTXniIixjmuwAk+jgFCvPuOagCPNLJbwazU+5Sq3ys7tVavEkjpzMK9V1/7kjYqyi5RIe2x+EQNl2t2wNpuGUp9iYyo3l8rFnNqy5eVXNR9gOdmkVF6SIkSq8ptIarUmkj+Vb4WgIzy+nTJd2fQMVjy1by8+XLi5Iwiu2bCSaPzZ+8tVqBiPNNvnpMrONPL3CvJatVhY271rJpgrKZYG+CrNF6GhpjrmKK2KtM1dWSMTwimAaNhfTi+sL+5k61XUQ01gsX+oxOaQ8RUxXNUyxH3Z7DoAx8bXKDyhmooMclmaPgMrGjKhym9KtnXPMA1XN2Z0p87qClrE4XAhrvs/UAqaq4ltPNoZhvpj9knnw5DCyJltmHWSCj8jiNNPwTubci3HeKj3P4iql6Jy/4DIZKgxhTQq9q8auymOkZWvKfG5icgqJ2UbcdM0UutZ0+u4gNkY+bc0odmVMweMCjFCe2p5K5jNMaY/F4wQZa4xB17MlEU15RnJogMKRQSM/Fus2+5loh5DWoq56NTCS8qpia29rRXsbYORPA/qZZipd0ak8R0FE6MkWhREnqWKgaw1jAQVs5jDSZ23SnKA9lZSmsOh8qK4DTYbBYYkKezTdcA5f5eySwoGliAW1nA07o3lMKWsmXTzLn5RwUnSXRpssNHR3JJWxejZtkh4L9G+tOHEkA/GrI++ZHU2Oh2LFRZL2k+FOLQiz1Pd0HUifK/x+/cQcIleEpbtesXW4Zxcu5HDzxnvx/sgL6O3sXnSPGvzhtVcAAFfNnwAAvPHOv3DHrd+WDkl9slpkz6ZNZWPmsYMHpeMdO3iwItkZVqmDruVSaKPPFdiar4rv2YyNtz+Y4fjOfoLhYiQJkF5KzDYqvp4CErONPKAzE1IJqsOMeQROjRakWigFvccOFsZjY8gd63e7BdVyCVNWYKezttmwwa2FaOu7sZmzHKIQWIZTH0sb5bJVReNSQqOIyhVW5Tapr3Bf8z3CIE6csu2SzBh7Iq8asaRYb6Wsk8pPoBNyMuVnIYT6PDBDxYd8YTox24g7FGEW9UkzO+x5Fe/29zMN/oyfsNLcxLQwXS/saDHTk5jNeEtIYXXet1J51mKfiru0GXycuHBhUqpopPys10pQVApvVX1j8fFQSDQty6lVCiOXIw/KXsopJzOC/DePaq3fby21oIT/B+qyEWwRg3UHAAAAAElFTkSuQmCC']; { const im = new Image(); im.src = BFRONT.capgate[2]; BFIMG.capgate = im; }   // v19.74：外部 AI 畫的王都入口拱門；12/17 換成 Google AI 模式重畫、轉遊戲色盤、2 格外框的版本（114×66，畫風跟勇者一致）
let CAPB = null;   // 勇者在馬車旁說要去哪（不存檔）
const MSPOT_B = { endorse:'stage', variety:'stage', meet:'stage', arena:'arena', trial:'clinic', smith:'smith', coach:'arena', charity:'stage', banquet:'station', guardWh:'station', bouncer:'tavern', graveWatch:'grave' };   // 村子裡的事務所任務在哪棟
const V = { t:0, st:null, x:null, y:V_WALK, mv:false, left:false, inside:null, pk:null, p:0, fa:1, cx:null, tagId:null, tagT:0, exiting:0, wander:null, wait:0, pan:null, panT:0, drag:null, noClick:0 };
const vilPos = new Map();
let vilHits = [];
// 原本的判斷（照模擬座標）；外面包一層：勇者要出村子時，畫面上先讓他走到村口
// §新-1 v23.07（Duet v23.06 三局：開場說「我先去草原」，狀態卻寫「回家中」，選「不用」的真的先走回家）：開場那天（h.noBf）6 點答完就直接出村，不等 7 點
let huntWake = h => h && h.noBf === dk() ? 0 : Math.max(7, typeof CKB !== 'undefined' && CKB.wake ? CKB.wake(h) : 0);   // §惡-7-1：早上要修橋、有事要演的那天晚一點出門
function heroMapRaw(h){
  if (h.act === 'hunt' && h.zone >= 0) return hourOf() < huntWake(h) && !h.campOut && h.postWake !== dk() /* 住據點、分部的早上人在那邊 */ && !(h.allDay && h.allDay.d >= dk()) /* §夜-3-5：整晚沒回村，換週那一瞬間也算在野外 */ ? 'vil' : ZONES[h.zone].map;
  if (h.act === 'camp' && h.campZ >= 0 && ZONES[h.campZ]) return ZONES[h.campZ].map;   // v21.05：營地   // v17.10：7:00 前在家準備
  if (h.act === 'mission' && h.mission) { if (MSPOT[h.mission.ag] || h.mission.ug) return 'vil'; const z = h.mission.z;
    const ph = mPhase(h); if (ph === 'prep') return 'vil'; if (ph === 'home') return inVil(h) ? 'vil' : 'wild';   // v17.13：還在回村的路上就照實際位置
    if (ph === 'back' && z >= 0 && ZONES[z]) return inVil(h) ? 'vil' : 'wild';   // v17.7：通勤，晚上在村子
    if (ph === 'free') return inVil(h) ? 'vil' : 'wild';   // v22.38（開發者 12/16 截圖：接了夜裡的委託，白天他卡在村口一整天、畫面只剩天空）：夜裡的委託白天是自由時間，人在村子裡就算村子（原本照委託那區算成野外，村子裡的他不會走、鏡頭對到上一層的高度）
    if (z >= 0 && ZONES[z]) return ZONES[z].map; }
  return inVil(h) ? 'vil' : 'wild';
}
// v23.13（方絢 12/23，細跑 12/22「出門那一刻他會不見一格」）：剛決定出門、還沒輪到 vilTick 記下「要往村口走」的那一格，也照樣算在村子裡；原本那一格把他畫去野外，看起來像眨一下
const vLeaving = h => V.lastRaw === 'vil' && V.x != null && !offline && !['dead', 'retired', 'left'].includes(h.act) && !heroHidden(h);
function heroMap(h){ const m = heroMapRaw(h); return m !== 'vil' && h === H() && (V.exiting ? performance.now() < V.exiting : vLeaving(h)) ? 'vil' : m; }
// v19.3：勇者在第幾層（V.t）、正在走階梯（V.st）；畫面座標＝街上座標往上平移 VOFF[層]
const villagePos = h => { if (V.st) { const q = V.st, k = clamp(q.p, 0, 1); return [q.x0 + (q.x1 - q.x0) * k, V_WALK + VOFF[q.from] + (VOFF[q.to] - VOFF[q.from]) * k]; } return [(V.x ?? VD.office) + (typeof strollDx === 'function' ? strollDx() : 0), V.y + VOFF[V.t || 0]]; };
// 這件事要去哪棟、要不要進屋
// v21.10（開發者 12/9 截圖「顯示在酒館可是卻在事務所前面」）：有大事要談、他在事務所門口等你——走路和上面的字都看這一個
const lzByed = z => !!z && !!z.bye2 && z.bye2 === z.k + '|' + (z.id || '');   // §I7-15 v23.07：跟這位朋友的這段聊天已經道別過（換成跟你吃飯、你改了今晚行程就不算，檢查員 12/21）
const lzTwo = () => { const z = S.lz; return !!z && z.day === dk() && !z.done && !lzByed(z) && (!!z.with || z.k === 'boss' || !!z.vs || z.k === 'eat' /* §A3-10-約 約了人過招、在朋友家吃飯：結束再談 */ || !!(S.bq && S.bq.q.key === 'lzJoin' && S.bq.q.bid === z.bid)); };   // v21.51（開發者 12/13 說「修」）：你正陪著他（陪他去、約好一起出去）——想談大事也等這段結束，不會喝到一半跑去事務所、上面還寫在酒館
const bigLate = () => !!S && S.bigLate === dk() && hourOf() < 22.5;   // §I7-15 v23.07：陪你吃喝那晚陪完才說有事，一起走回事務所（wrap.js wpBigTick），這晚 22:30 前都可以談
const bigWant = h => { try { const hr = hourOf(); return !(typeof rfDay === 'function' && rfDay(h)) /* §F3-洞-裂 去裂縫那天傍晚再談 */ && typeof DR !== 'undefined' && !DR && bigNext(h) >= 0 && hr >= 8 && (hr <= 21.5 || bigLate()) && !lzTwo() && !busyAway(h) && h.act !== 'hunt' /* 宿醉賴床那天要出門打怪，大事開不了（drama.js bigTick），不去門口白等 */ && !sleeping() && heroMap(h) === 'vil'; } catch (e) { return false; } };   // 他有大事想當面談（不管你在不在）
const bigWait = h => !(S && S.agOut) && bigWant(h);   // §H9-1a（方絢 12/22 選「三件都改」）：你出門時他不去門口站著等，照常過日子，你回來他再來（原本從早上 8 點站到晚上 9 點半，像卡住）
const offDoor = () => V.x != null && !V.inside && !V.st && !V.exiting && (V.t || 0) === (VT.office || 0) && Math.abs(V.x - VD.office) < 8, bigAt = h => bigWait(h) && offDoor();   // 真的走到門口了，上面才寫「在事務所門口」；還在路上寫「走去事務所」
// §A3-12 還沒到傍晚就回村：7:00～17:00 到家的進屋休息（打贏守門那天照舊到 17:30）；已經在屋裡的待到晚餐開始（18:00），直接接晚餐，不先走出來站半小時又進去（檢查員第二輪）；17:00 後才到家的不進去，免得進去又馬上出來。17:30 挑到休閒的照休閒走（lzNow 排在前面）
const earlyIn = (h, hr) => hr >= 7 && (hr < 17 || hr < 17.5 && gateHm(h) || hr < MEAL_T.dn[0] && (V.inside === 'home' || V.pk === 'home'));
// §A3-12 人已經站在家門口不動（右下不寫「回家中」，ui.js）
const homeDoor = () => V.x != null && !V.inside && !V.pk && !V.st && !V.exiting && !V.mv && (V.t || 0) === (VT.home || 0) && Math.abs(V.x - VD.home) < 4;
function vilGoal(h){
  const hr = hourOf();
  if (bigWait(h)) return ['office', 0];   // v19.3（A3-2）：有事才進事務所：要談大事時他先走到事務所門口
  if (vCarry()) return [bedPlace(h), 1];   // v17.9：失敗受傷，被擡去診所（§D4-2b 第一個月擡回家）
  if (tourRound() >= 0) return ['arena', 0];   // 武鬥大會
  if (typeof rfDay === 'function' && rfDay(h) && S.dun.at === 'v') return ['rift', 0];   // §F3-洞-裂 今天去異空裂縫
  if (sleeping()) return h.act === 'drink' ? ['tavern', 1] : ['home', 1];
  if (h.act === 'bed') return [bedPlace(h), 1];   // §D4-2b 12/20：第一個月回家躺
  if (errOn(h)) return [errGoal(h), 0];   // v21.73：下班先去商店買東西；87-17：櫃子有藥水先去事務所拿
  if (gjOn(h)) return ['smith', 0];   // v22.24：他自己做裝備、強化，走去鐵匠鋪拿
  { const r = routineNow(h); if (r === 'bf' || r === 'dn' || r === 'bath') return ['home', 1]; if (r === 'dnT') return ['tavern', 1]; }   // v18.22：吃飯、洗澡
  if (vgoOn(h)) return [VGO.k, 0];   // §F3-洞-裂 去家旁邊看怪聲、拿東西到事務所門口（dungeon.js）
  { const z = lzNow(h); if (z) return z; }   // v17.87：收工後的休閒
  if (typeof CKB !== 'undefined' && CKB.brOn && CKB.brOn(h)) return ['ckbr', 0, CK_BRY];   // §惡-7-1 停權時早上去村口修橋
  if (h.act === 'slack') return ['home', 1];
  if (h.act === 'home') return ['home', hr >= 20 || earlyIn(h, hr) ? 1 : 0];   // §A3-12（方絢 12/31 選「進屋休息，傍晚再出來」）：還沒到傍晚就回村的（撤退、逃回來、半天、躲雨、打贏守門）：進屋休息，17:30 再出來吃晚餐、休閒。原本只有打贏守門那天進屋，其他的站在門口等、字還寫「回家中」。體力照舊不多回（staRate 只認打贏守門）
  if (h.act === 'drink') return ['tavern', hr >= 19 ? 1 : 0];
  if (h.act === 'strike') return ['office', 0];
  if (h.act === 'side') return ['stage', 0];
  if (h.act === 'train') return ['arena', 0];
  if (h.act === 'rest') return ['home', 1];   // v17.89：在家休息就進屋（原本站在家門口的路上）
  if (h.act === 'mission' && h.mission) { const ph = mPhase(h);   // v17.7：任務期間不在工作時，照常在村子裡生活
    if (ph === 'prep') return ['home', hr >= 22.5 ? 1 : 0];   // v17.93：出發前一晚也進屋睡
    if (ph === 'nout') return ['gate', 0];
    if (ph === 'free' && nightJob(h.mission) && hr < 9) return ['home', 1];   // v18.7：晚上要上工，早上睡晚一點
    if (ph === 'home' || ph === 'free' || ph === 'back') return hr >= 22.5 ? ['home', 1] : null; }
  if (h.act === 'mission' && h.mission && h.mission.ag === 'patrol') return null;   // v17.90：夜間巡邏＝在街上來回走
  if (h.act === 'mission' && h.mission && MSPOT_B[h.mission.ag]) return [MSPOT_B[h.mission.ag], h.mission.ag === 'trial' || h.mission.ag === 'banquet' ? 1 : 0];   // v17.51：代言、綜藝、見粉絲都站在廣場前面的路上
  if (h.act === 'hunt' && hr < 7) return ['home', 0];
  if (h.act === 'hunt' || h.act === 'mission') return ['gate', 0];
  return null;   // 閒晃
}
// v17.56：勇者在屋裡時，門口上方冒的表情泡泡（和勇者頭上同一套 Kenney 泡泡；畫在夜色之後，晚上也看得清楚）
function insideEmo(h){ const k = V.inside;
  if (k === 'home') return sleeping() ? '想睡' : h.act === 'slack' ? '累' : h.mood < 35 ? '難過' : '開心';
  if (k === 'tavern') return h.mood < 35 ? '難過' : youth(h) ? '開心' : '喝醉';   // v21.51 少年
  if (k === 'clinic') return h.act === 'mission' && h.mission && h.mission.ag === 'trial' ? '緊張' : bedIll(h) ? '生病' : EMO_OF.hurt;
  if (k === 'office') return '認真';
  return '開心'; }
function doorEmo(now){ const h = H(), wx = VD[V.inside]; if (wx == null) return; const wy = V_BASE - 22 + VOFF[VT[V.inside] || 0] + Math.sin(now / 500) * 1.5, sx = 180 + (wx - cam.x) * cam.z, sy = SH / 2 + (wy - cam.y) * cam.z;
  drawEmo(ctx, insideEmo(h), sx + 14, sy, now, .8 * cam.z); }
// 每一格畫面更新勇者在街上的位置
// v17.38：門前小路。sx＝小路接到人行道的點（VD[k]），dx、dy＝真正的門口
// v21.26（錢-4，草圖 草圖_住哪裡就在哪裡睡.png）：住馬廄的回馬廄、住旅館的回旅館；程式裡「家」這個目的地不變，只是門口換到那一棟
const HOME_AT = { stable:'stable', dorm:'inn', single:'inn' };
let HOME_B = 'home';
function homeSync(h){ try { const k = h && !h.house && typeof homeK === 'function' ? HOME_AT[homeK(h)] || 'home' : 'home';
  if (VD.home0 == null) { VD.home0 = VD.home; VT.home0 = VT.home; }
  const b = VD[k] != null ? k : 'home'; if (b === HOME_B) return; HOME_B = b; VD.home = b === 'home' ? VD.home0 : VD[b]; VT.home = b === 'home' ? VT.home0 : VT[b]; } catch (e) {} }
function vDoor(k){ if (k === 'home' && HOME_B !== 'home') k = HOME_B; const b = VSLOTS.find(b => b.k === k && b.door === VD[k]) || VSLOTS.find(b => b.k === k); if (!b || b.dx == null) return null;
  return { sx:VD[k], dx:b.dx, dy:Math.min(b.dy, V_DOOR) }; }
function vOnPath(){ const d = vDoor(V.pk); if (!d) { V.pk = null; V.p = 0; V.fa = 1; return; } V.x = d.sx + (d.dx - d.sx) * V.p; V.y = V_DOOR + (d.dy - V_DOOR) * V.p; if (VT[V.pk] != null) V.t = VT[V.pk]; }   // 12/19：門前小路一定在那棟的那一層（原本可能留在上一層，出門時走在空中）
const vPathLen = k => { const d = vDoor(k); return d ? Math.max(4, Math.hypot(d.dx - d.sx, d.dy - V_DOOR)) : 4; };
// 每一格畫面更新勇者在街上的位置
// v17.93：遊戲時間倍率（×1／×3／×10、睡著再 ×3）；村子裡走路、進門、閒晃停頓都乘上它，才不會時鐘跑很快人卻慢慢走
let G_MUL = 1;
// v21.64（開發者 12/13「勇者在村莊走路的速度太快了，移動速度跟野外一樣」）：村子裡走路＝野外的 34（跛腳一樣打折）；走得慢的份用時鐘放慢補回來（V.slow，main.js slowMul），幾點到照舊
// 12/21：村子裡走路、走階梯、走門前小路都是 50（VIL_K＝WILD_K＝50÷34）；時鐘放慢的份照原本 34 算（V.slow 除回 VIL_K），所以時間流速跟原本一樣，只是比較早走到
const VIL_K = WILD_K, V_SPD = 34 * VIL_K, vLame = h => (typeof lgWalk === 'function' ? lgWalk(h) : 1) /* §I2-3i 散步 */ * (hasP(h, 'lame') ? [.7, .85, .95][h.aid || 0] : 1) * (hwOn(h) && !vCarry() ? HW_SPD[h.hw.k] || .6 : 1);   // §D4-2：受傷走回來比較慢（被擡著的照擡的人走）
function vilTick(dt0, now){ homeSync(H()); if (S.hero && S.hero.horse) hsVilTick(S.hero, heroMapRaw(S.hero));   /* §I5：馬拴著、跟著他（horse.js） */
  const dt = dt0 * Math.max(0, Math.min(G_MUL, 30)), h = H(), raw = heroMapRaw(h), alive = !['dead', 'retired', 'left'].includes(h.act) && !heroHidden(h);
  if (V.lastRaw === 'vil' && raw !== 'vil' && alive && V.x != null && !offline) { V.exiting = now + 3000; V.exT = 0; }   // §D3-3a v23.09（方絢 12/22）：出門前不再憑空補藥水，改成公會每天送到事務所櫃子（gldpot.js）   // 要出門：先走到村口（v21.64：走多久都等他，走到才出發）
  else if (V.exiting && raw === 'vil') V.exiting = 0;   // v21.64：還沒走到村口就改變主意：從現在的地方接著走，不跳回村口
  else if (V.lastRaw && V.lastRaw !== 'vil' && raw === 'vil') { V.inAt = V.homeAt = now; /* §E1-2-1 */ turnHome(h); /* §F4-序 */ V.x = VD.gate; V.y = V_WALK; V.t = 0; V.st = null; V.exiting = 0; V.pk = null; V.p = 0; V.fa = 1; if (hwOn(h) && h.hw.k === 'heavy' && !offline && !carryOn()) S.carry = { day:dk(), ph:'meet' }; }   // 回村：從村口走進來（§D4-2：重傷撐著樹枝走到村口，診所的人擡著空擔架走出來接）
  V.slow = 1; if (V.exiting) { V.exT = (V.exT || 0) + (gpMornStay() || dareStay() || bqStayOn() || typeof trkOn === 'function' && trkOn(h) /* §I2-3k：走去鬥技場試新招（自己有 90 秒上限） */ ? 0 : dt) /* 在事務所門口問藥水錢、等小弟：不算 */; V.exiting = V.exT > 120 ? 0 : now + 3000; }   // 120 秒還走不到（卡住）就直接出發
  V.lastRaw = raw; if (CH) CH.e += dt * 1000;
  if (raw !== 'vil' && !V.exiting) { GPM = null; V.inside = null; V.pk = null; V.p = 0; V.fa = 1; return; }
  if (CH && !V.inside) { const c = chasePos(now); V.t = 0; V.st = null; V.x = c.hx; V.y += clamp(V_WALK - V.y, -40 * dt, 40 * dt); V.mv = c.run; V.left = false; V.pk = null; V.p = 0; V.fa = 1; return; }   // v17.90：抓小偷
  if (vMeet()) { if (V.x == null || V.inside || V.pk || V.st || (V.t || 0) !== 0 || V.exiting) S.carry.ph = 'carry'; else { carryMeetTick(dt, dt0); return; } }   // §D4-2 v23.06：擔架還沒走到他身邊，他在原地等（不在大街上就直接擡）
  if (typeof qwOn === 'function' && qwOn()) { V.mv = false; return; }   // §I2-3l：停在原地低頭說話
  if (!V.exiting) GPM = null; let goal = V.exiting ? (V.x != null && gpMorn(h, now) ? [gpMornGo(), 0] : V.x != null && dareMorn(h, now) ? ['office', 0] /* §D2-敢：膽小、謹慎的先來問你 */ : V.x != null && typeof trkMorn === 'function' && trkMorn(h, now) ? ['arena', 0] /* §I2-3k：說好試新招，先去鬥技場的稻草人前 */ : hsExitGoal(h)) /* §D3-3a：櫃子還有小弟送的藥水，先拿再出門；§I5：有馬的先到住的地方門口上馬，再騎去村口 */ : vilGoal(h), tx;
  const inGoal = goal && goal[1] ? goal[0] : null;
  if (V.x == null && inGoal && vDoor(inGoal)) { V.t = VT[inGoal] || 0; V.pk = inGoal; V.p = 0; V.fa = 1; vOnPath(); V.inside = null; return; }   // 剛載入：v20.82（開發者 12/7「勇者還沒走到家，卻跳出在家睡覺的動畫」）不再直接放進屋裡，從門前小路走進去、進了門小窗才出來
  // 在門前小路上（或屋裡），但現在要去別的地方：先在門口淡入，再沿小路走出來
  if (V.pk && V.pk !== inGoal) { V.inside = null;
    if (V.fa < 1) { V.fa = Math.min(1, V.fa + dt / .4); V.mv = false; vOnPath(); return; }
    V.p = Math.max(0, V.p - dt * 26 * VIL_K / vPathLen(V.pk)); vOnPath(); V.mv = true; const d = vDoor(V.pk); V.left = d ? d.sx < d.dx : false;
    if (V.p > 0) return; V.pk = null; }
  // 正在進門：沿小路走到門口，再淡出
  if (V.pk && V.pk === inGoal) {
    if (V.p < 1) { V.p = Math.min(1, V.p + dt * 26 * VIL_K / vPathLen(V.pk)); vOnPath(); V.mv = true; const d = vDoor(V.pk); V.left = d ? d.dx < d.sx : true; V.inside = null; return; }
    V.mv = false; V.fa = Math.max(0, V.fa - dt / .4); vOnPath(); V.inside = V.fa <= 0 ? V.pk : null;
    if (V.inside && V.inside === bedPlace(h) && vCarry()) S.carry.done = 1; if (V.inside === 'clinic' && typeof clinTutTry === 'function') clinTutTry(h); return; }
  // v19.3：走階梯：一階一階往上／往下，走完換到那一層
  if (V.st) { const q = V.st; q.p += dt * V_SPD / Math.max(20, Math.hypot(q.x1 - q.x0, VOFF[q.to] - VOFF[q.from])); V.mv = true; V.left = q.x1 < q.x0; V.inside = null;
    if (q.p >= 1) { V.t = q.to; V.x = q.x1; V.y = V_WALK; V.st = null; } return; }
  V.gk = goal ? goal[0] : ''; if (llStay() || gmStay() /* §F3-發-長 公會長來認識他 */ || typeof cpyStill === 'function' && cpyStill() /* §I2-11 轉過來跟你說話 */ || typeof ydHold === 'function' && ydHold() /* §錢-5：先從塔上下來、從溫泉起來 */ || rxStill() /* §K總-10-12 等旁邊的人回他 */) { V.mv = false; return; }   // §I7-12：停下來跟村民聊
  if (goal) { tx = VD[goal[0]]; V.wander = null; }
  else { if (!V.wander || (Math.abs(V.x - V.wander) < 2 && (V.wait -= dt) <= 0)) { V.wait = rand(2, 6); const tl = VSLOTS.filter(b => b.t === (V.t || 0) && (b.k !== 'gapU' || vbGot('hall'))), [a0, a1] = TIERX[V.t || 0]; V.wander = Math.random() < .5 && tl.length ? pick(tl).door + rand(-10, 10) : clamp((V.x ?? VD.office) + rand(-60, 60), Math.max(a0, tl.length ? Math.min(...tl.map(b => b.x)) - 20 : a0) + 20, a1 - 20); } tx = V.wander; }
  if (V.x == null) { V.x = tx; if (goal) V.t = VT[goal[0]] || 0; }
  let onT = true;   // 12/19（開發者「走到半路瞬移到家，隔天起床就走在空中」，住馬廄）：還不在目的地那一層時，走向的是階梯口、不是門口。原本走到階梯口也算到了門口，時間跑快時來不及爬階梯就走進門前小路，人瞬移到那棟門口、高度還留在上面那層
  { const tt = goal ? (VT[goal[0]] ?? 0) : (V.t || 0);
    if (tt !== (V.t || 0)) { onT = false; const nx = V.t + Math.sign(tt - V.t), a = Math.min(V.t, nx), up = V.t === a, SA = stairOf(a, up, V.x ?? tx, tx), here = up ? SA.lo : SA.hi, there = up ? SA.hi : SA.lo;
      tx = here; if (Math.abs(V.x - here) < 2 && Math.abs(V.y - V_WALK) < 1) { V.st = { from:V.t, to:nx, p:0, x0:here, x1:there }; return; } } }
  if (turnStay()) { V.mv = false; V.left = true; /* 迎接的人站在村子那一側，面向他 */ return; }   // §F4-序：有人在村口迎接，說完話才往裡面走
  if (V.exiting && bqStay(dt0)) { V.mv = false; return; }   // §I2-7：早上有事想問你，站著等你點
  if (rnGate(dt0)) { V.mv = false; return; }   // §I4-10-雨-1：走出村口前停下來收傘、戴帽兜
  if (V.pk || V.st || Math.abs(V.y - V_WALK) < .5) V.gr = 0; else if (V.y < V_DOOR - 1 || V.y > V_WALK + 6 /* §惡-7-1 橋邊在路的下面 */) V.gr = 1;
  const down = V.gr && !(goal && goal[2] && onT && Math.abs(tx - V.x) < 3);   // §A3-9 從草地、後院離開：先直直走回路上，再往左右走（不斜著走）
  const d = tx - V.x, far = Math.abs(d), sp0 = V_SPD * vLame(h), sp = down ? 0 : sp0 * hsVilSp(h) * dt * (hwOn(h) && !vCarry() && hwPause(now) && !V.pk ? 0 : 1);   // §D4-2：一跛一跛，走幾步停一下
  V.mv = far > (goal && goal[2] && onT ? .01 : 1.5) /* 要走上草地、進後院的：左右要走到剛好，才往上走 */; if (V.mv && (goal || V.exiting)) V.slow = sp0 / (typeof lgWalk === 'function' ? lgWalk(h) : 1) /* §I2-3i 散步多出來的那一成不讓時鐘跟著變快，才真的比較早到 */ / VIL_K / (V.exiting ? 150 : far > 150 ? 130 : 70);   // 原本的速度，拿來算時鐘要放慢多少
  if (V.mv) { V.left = d < 0; V.x += Math.sign(d) * Math.min(far, sp); }
  const atDoor = goal && onT && far < 3 && (!goal[2] || far < .5 || Math.abs(V.y - V_WALK) > 1), ty = atDoor && goal[1] ? V_DOOR : atDoor && goal[2] ? goal[2] : V_WALK;
  V.y += clamp(ty - V.y, -40 * VIL_K * dt, 40 * VIL_K * dt); if (Math.abs(ty - V.y) > .5) V.mv = true;
  V.inside = null;
  if (atDoor && inGoal && Math.abs(V.y - V_DOOR) < 1) { if (vDoor(inGoal)) { V.pk = inGoal; V.p = 0; } else { V.inside = inGoal; V.fa = 1; } }   // 走到小路口：接著走小路
  if (V.exiting && !V.t && Math.abs(V.x - VD.gate) < 3) V.exiting = 0;
}
// 狀態字：要進屋的事（睡覺、喝酒、看病）在勇者還沒進門前寫「回家中」「走去酒館」
function vWalkTxt(h){ if (typeof VS !== 'undefined' && (GMT || VS) && gmStay()) return `在跟${(GMT || VS).n.name}說話`; if (offline || heroMap(h) !== 'vil' || V.x == null || V.exiting) return ''; const g = vilGoal(h); if (g && g[0] === 'home' && V.inside === 'home' && h.act === 'home' && earlyIn(h, hourOf())) return '在家休息'; /* §A3-12 */ if (!g || V.inside === g[0]) return '';
  if (!g[1] && (VD[g[0]] == null || !V.st && Math.abs(V.x - VD[g[0]]) < 4)) return '';   // v20.84（12/8 試跑「還在走樓梯，上面就寫在鬥技場自主練習」）：要去的是屋外的地方（鬥技場、廣場……），還沒走到也寫「走去…」
  return { home:'回家中', tavern:'走去酒館', clinic:'走去診所', bank:'走去池塘', ygaz:'走去涼亭', yshop:'走去小工坊', yspring:'走去溫泉池', ytower:'走去觀星塔', ckbr:'走去村口的小橋', dkfn:'走去村口修柵欄', rift:'走去異空裂縫', rift2:'去看旁邊的怪聲' }[g[0]] || '走去' + ((VSLOTS.find(b => b.k === g[0]) || {}).n || ''); }

// ================= v17.87：收工後的休閒（開發者 11/27：勇者自己決定；你「請喝一杯」「一起吃飯」那晚就跟你去） =================　§I2-3 §A3
// 收工後到 22:30，一晚選一件；花他自己的錢包；22:00 結算（早點睡隔天早上才加體力）。離線補跑時不演也不算。
// v21.66（開發者 12/13「勇者下午就在看星星，很奇怪」）：天黑（20 點，畫面上的星星出來）才躺下看；之前先在廣場散步等。下雨下雪不看星星
const STAR_H = 20, starUp = () => hourOf() >= STAR_H, clearSky = () => !S.weather || S.weather === 'clear';
const LZ = {
  chat:  { n:'找朋友聊天',   g:['stage', 0], txt:z => `和${z.nm}聊天` },
  date:  { n:'約會',         g:['stage', 0], txt:z => `和${z.nm}約會` },
  drink: { n:'自己去喝一杯', g:['tavern', 1], txt:() => '在酒館喝一杯' },
  tchat: { n:'在酒館聊天',   g:['tavern', 1], txt:z => `在酒館和${z.nm}聊天` },
  walk:  { n:'散步',         g:['stage', 0], txt:() => '在廣場散步' },
  fish:  { n:'釣魚',         g:['bank', 0, V_BANK],  txt:() => '在池塘邊釣魚' },
  shop:  { n:'逛街',         g:['shop', 0],  txt:() => '逛街買東西' },
  train: { n:'自主練習',     g:['arena', 0], txt:z => z.vs ? `在鬥技場跟${z.vs.n}過招` : '在鬥技場自主練習' },
  eat:   { n:'去朋友家吃飯', get g(){ return vcEatDoor(); }, txt:z => `在${z.nm}家吃飯` },   // v21.55：民宅小卡約的
  grave: { n:'去墓園',       g:['grave', 0], txt:z => `在墓園送${z.nm}` },   // v21.56（js/bye.js）
  read:  { n:'看書',         g:['home', 1],  txt:() => '在家看書' },
  sleep: { n:'早點睡',       g:['home', 1],  txt:() => '累了，早點睡' },
  nap:   { n:'補眠',         g:['home', 1],  txt:() => '在家補眠，晚上要上工' },   // v18.7：夜間任務的白天
  pray:  { n:'去神殿祈禱',   g:['temple', 0], txt:() => '在神殿祈禱' },   // v18.33 開發者 12/1：新增 6 種
  horse: { n:'照顧馬',       g:['home', 0], txt:() => `在門口幫${(H().horse || {}).name || '馬'}刷毛` },
  kids:  { n:'陪小孩玩',     g:['stage', 0], txt:() => '在廣場陪小孩玩' },
  guild: { n:'去公會交流',   g:['guild', 0], txt:() => '在公會和冒險者聊天' },
  stars: { n:'看星星',       get g(){ return starUp() ? ['bank', 0, V_BANK] : ['stage', 0]; },  txt:() => !starUp() ? '在廣場等天黑' : lzLie(H()) ? '躺在草地上看星星' : '去池塘邊看星星' },   // 還在走、還沒躺下，不先寫「躺」
  // §錢-5（方絢 12/24）：自己家院子裡的四件，蓋好了才會去（js/yard.js）
  ytea:    { n:'在涼亭喝茶', g:['ygaz', 0, V_BANK],    txt:() => '在院子的涼亭喝茶' },
  yshop:   { n:'在小工坊做東西', g:['yshop', 0, V_BANK], txt:() => '在小工坊敲敲打打' },
  yspring: { n:'泡溫泉',     g:['yspring', 0, V_BANK], txt:() => '在院子泡溫泉' },
  ystar:   { n:'上觀星塔',   g:['ytower', 0, V_BANK],  txt:() => starUp() ? '在觀星塔上看星星' : '在觀星塔上調望遠鏡' },
  arm:   { n:'比腕力',       g:['tavern', 1], txt:() => '在酒館比腕力' },
  boss:  { n:'和老闆出去',   g:['tavern', 1], txt:z => ({ meal:'和老闆一起吃飯', walk:'和老闆一起散步', party:'在酒館開慶功宴' })[z.dk || (z.meal ? 'meal' : '')] || '和老闆喝一杯' },
};
const LZ_OFF = {}, LZ_CALM = ['walk', 'fish', 'read', 'sleep', 'sofa', 'ytea', 'yspring'];   // §I2-5b 家裡出事那段時間，晚上只去散步、池塘邊、在家看書、早點睡（12/22 第二階段重跑：媽媽剛過世還說要去酒館比腕力）
const LZ_SAY = { chat:['今天跟朋友聊了好多', '工作完聊個天真放鬆'], date:['今晚約會！', '嘿嘿，今天約好了'], drink:['今天想自己喝一杯', '來一杯就回家'], tchat:['酒館今天好熱鬧'],
  walk:['去廣場走走', '晚上的噴水池很漂亮'], fish:['去池塘釣魚', '今天會釣到大魚嗎'], shop:['去逛逛有什麼新東西', '想買點東西犒賞自己'], train:['再練一下！', '今天的動作還不夠好'], read:['今天在家看書', '這本書好好看'], sleep:['好累……先睡了', '今天早點睡'], nap:['晚上要上工，先睡一下', '補個眠，晚上才有精神'],
  ytea:['去涼亭泡壺茶', '院子裡坐一下'], yshop:['去工坊做點東西', '椅子壞了，我來修'], yspring:['去泡溫泉！', '泡一下，全身都鬆了'], ystar:['今晚上塔看星星', '去調一下望遠鏡'],
  pray:['去神殿走走', '想去神殿祈禱一下'], horse:['去看看我的馬', '該幫牠刷毛了'], kids:['廣場的小孩找我玩', '答應小孩要陪他們玩'], guild:['去公會看看有什麼消息', '找公會的人聊聊'], stars:['今晚天氣好，想看星星', '晚上去池塘邊躺一下'], arm:['今天去酒館比腕力！', '上次輸了，今天要贏回來'] };   // v18.33
// 現在是不是收工後的空檔（人在村子裡、22:30 前）
function lzFree(h){ const hr = hourOf();
  if (offline || h.dayOut || typeof rfDay === 'function' && rfDay(h) /* §F3-洞-裂 */ || heroMapRaw(h) !== 'vil' || typeof cnAway === 'function' && cnAway(h) /* 去王都比賽了 */ || (h.bedDays || 0) > 0) return false;   // v18.7：白天出去打怪的那天，回村後直接準備上工
  if (h.act === 'mission' && h.mission && nightJob(h.mission)) return mPhase(h) === 'free' && hr >= 9 && hr < DAY_OUT_BACK && h.dayHunt !== dk();   // v18.7：夜間任務的白天也自己找事做
  if (hr >= 22.5 || hr < 12) return false;
  if (h.act === 'mission' && h.mission) { const o = h.mission, k = mKind(o); if (!k || o.ug) return false;
    return k === 'slot' ? mPhase(h) === 'free' && hr >= mWin(o)[1] : ['home', 'back'].includes(mPhase(h)); }   // v21.84：收工走到村子就算有空（上面已經確定人在村子），先去商店再吃晚餐
  return ['idle', 'home', 'rest'].includes(h.act) && hr >= 17.5; }
const lzBoss = h => h.date && h.date.day === dk() && !S.agOut ? { meal:h.date.k === 'meal' ? 1 : 0, dk:h.date.k } : null;   // v21.39：約好的那晚（你出門沒回來就去不成）
// 照個性、心情、錢包挑一件
function lzPick(h){
  const X = hx(h, 'X'), O = hx(h, 'O'), C = hx(h, 'C'), w = h.wallet || 0, ok = n => n && n.alive && !n.dark && !['rival', 'rival2'].includes(n.role) && !((n.sick || 0) > dk());
  if (h.sta < 25) return { k:'sleep' };
  const pt = h.partner && npc(h.partner), fr = S.npcs.filter(n => ok(n) && n.aff >= 50 && n.id !== h.partner && !gmAway(n.id)), any = S.npcs.filter(n => ok(n) && !GMP[n.id] /* 公會長、金老闆不去酒館 */);
  const W = { chat:fr.length ? .5 + X * 1.5 + dw(h, 'social') : 0,
    date:ok(pt) && w >= 20 && !(typeof CKB !== 'undefined' && CKB.fight(h)) ? 1.2 + dw(h, 'romance') : 0,
    drink:w >= 30 ? .3 + (hasP(h, 'drinker') ? 1.5 : 0) + (h.mood < 35 ? .8 : 0) + (h.stress > 60 ? .6 : 0) : 0,
    tchat:w >= 15 && any.length ? .3 + X : 0, walk:.5 + (1 - X) * .6 + (h.trait === 'calm' ? .4 : 0),
    fish:.3 + (1 - X) * .5 + (hx(h, 'C') < .3 ? .4 : 0), shop:w >= 60 && !errGot(h) && hx(h, 'H') >= .3 ? .3 + (h.goal === 'seiko' ? 1 : 0) : 0,
    pray:.15 + (h.mood < 40 ? .8 : 0) + (h.stress > 60 ? .4 : 0), horse:typeof horseOk === 'function' && horseOk(h) ? .35 + (h.trait === 'calm' ? .3 : 0) : 0, kids:.2 + X * .6,
    guild:.25 + C * .3 + O * .3, stars:hourOf() >= 17 && clearSky() ? .2 + (1 - X) * .4 : 0,   /* v18.33：看星星只排在傍晚以後 */ arm:w >= 10 ? .05 + (h.trait === 'hot' ? .8 : 0) + X * .2 : 0,
    train:h.sta >= 40 ? .2 + C * .8 + (h.trait === 'hot' ? .4 : 0) + dw(h, 'status') * .5 : 0, read:.3 + (1 - X) * .5 + O * .5, sleep:h.sta < 45 ? .8 : .15 };
  if (typeof ydLz === 'function') ydLz(h, W);   // §錢-5
  Object.keys(LZ_OFF).forEach(k => W[k] = 0); if (famGrief(h)) Object.keys(W).forEach(k => { if (!LZ_CALM.includes(k)) W[k] = 0; });
  let r = Math.random() * Object.values(W).reduce((a, b) => a + b, 0), k = 'walk';
  for (const [kk, v] of Object.entries(W)) { r -= v; if (v > 0 && r <= 0) { k = kk; break; } }
  const who = k === 'chat' ? pick(fr) : k === 'date' ? pt : k === 'tchat' ? pick(any) : null;
  return { k, id:who ? who.id : null, nm:who ? who.name : '' };
}
// v21.88（開發者 12/14「改」）：自己付錢的休閒，錢包不夠就不去，改去散步。你陪他去（with）、已經付過的（paid）、自己開的酒館不算
const lzCost = (h, z) => z.with || z.paid ? 0 : z.k === 'date' || z.k === 'shop' ? 20 : z.k === 'tchat' ? 15 : z.k === 'drink' && !h.ownTavern ? 30 : 0;
const LZ_POOR = ['錢包空空的……去散步好了', '錢不夠，今天先不去了', '……算了，散步不用錢'];
function lzPoor(h, z){ if (z.done || lzCost(h, z) <= (h.wallet || 0)) return; z.k = 'walk'; z.id = null; z.nm = ''; if (S.bq && S.bq.q.key === 'lzJoin' && !S.bq.open) { S.bq = null; if (typeof bqDraw === 'function') bqDraw(); }   // 問「要不要陪」的泡泡跟著收掉
  if (!S.q) say(errGot(h) ? '今天花太多了……去散散步好了' : pick(LZ_POOR)); }
// 每一格：挑活動、22:00 結算、隔天早上加減體力
function lzTick(h, hr){
  if (h.date && typeof dateCheck === 'function') dateCheck(h, hr);   // v21.39：約好了卻沒去成
  if (h.lzNext && h.lzNext.day < dk() && hr >= 6.5) { adj('sta', h.lzNext.v); h.lzNext = null; }
  if (S.lz && S.lz.day !== dk()) S.lz = null;
  if (!S.lz && h.qGo === dk()) return;   // v21.92：正要走回村子上工，不排休閒、不逛街
  if (errTick(h, hr)) return;   // v21.73：買完東西才挑晚上要做什麼
  if (typeof potTipTick === 'function') potTipTick(h, hr);   // v22.51：買完藥水回家，茵祭司提醒可以自己做（tip51.js）
  if (gjOn(h)) return;   // v22.24：先去鐵匠鋪拿裝備，再挑晚上要做什麼
  if (!S.lz) { if (!lzFree(h)) return; const dm = h.act === 'mission' && h.mission && nightJob(h.mission); if (dm && hr >= 17.5) return;   // v18.7：白天模式太晚就不另外找事
    if (typeof lifeLzHook === 'function' && lifeLzHook(h)) return; const b = lzBoss(h), fz = !b && typeof lzForce === 'function' ? lzForce(h) : null;   // v17.102：收工時問一件小事
    S.lz = b ? { day:dk(), k:'boss', meal:b.meal, dk:b.dk } : { day:dk(), ...(fz || lzPick(h)) }; S.lz.t0 = hr;   // v23.07：幾點挑的（lzDnWait）
    if (['stars', 'ystar', 'yspring'].includes(S.lz.k) && (dm || !clearSky()) || S.lz.k === 'yshop' && !clearSky()) S.lz.k = 'walk';   // v21.66：白天、下雨下雪沒有星星看，改散步
    if (dm) { S.lz.dm = 1; if (h.lzAm && h.lzAm.day === dk()) { S.lz.half = 1; if (S.lz.k === h.lzAm.k && S.lz.k !== 'boss') Object.assign(S.lz, lzPick(h)); }   // v18.10：白天分上午、下午兩件（下午盡量換一件）
      if (S.lz.k === 'sleep') S.lz.k = 'nap'; if (S.lz.k === 'drink') S.lz.k = 'walk'; }   // 晚上要上工：不喝酒，累了就補眠
    if (!b && (!fz || fz.own)) S.lz.own = 1;   // 他自己挑的（你叫他去的、約好的沒有這個記號）
    lzPoor(h, S.lz);
    if (typeof lzJoinAsk === 'function') lzJoinAsk(h);   // v17.102：陪他
    if (S.lz.k === 'sleep' || S.lz.k === 'nap') S.lz.done = 1;   // v17.94：早點睡不再另外加，躺下就照時數回體力
    if (LZ_SAY[S.lz.k] && chance(.35)) { if (lzDnWait(h, S.lz)) S.lz.sayAft = 1; else if (!S.q) say(pick(lzSayL(S.lz))); }   // v18.19：還有問題沒回答時不插話；v23.07：要先回家吃晚餐的，吃完出門才講
    return; }
  const z = S.lz;
  if (['visit', 'gone', 'private'].includes(h.act) && !z.done) { z.done = 1; if (z.k === 'boss' && h.date && h.date.day === dk()) { dateCancel(h, 1); sys(`（${h.name}${h.act === 'visit' ? '回老家了' : '不在村子'}，今晚的約取消，沒有收錢）`); } return; }   // §I2-5c（方絢 12/23「修」）：他出發回老家了，今晚的休閒不算
  if (z.own && !z.done && !z.with && z.k !== 'boss' && z.k !== 'nap' && !LZ_CALM.includes(z.k) && famGrief(h) && !(S.bq && S.bq.q.key === 'lzJoin' && S.bq.open)) {   // §I2-5b 早就挑好才收到壞消息：他自己挑的改去散步（你叫他去的、約好的、比腕力照舊；你正在回「要不要陪」就等你回完）
    Object.assign(z, { k:'walk', id:null, nm:'', sayAft:0, vs:null, vs2:null, vsId:null, id2:null, nm2:'', hs:null, bye:null, paid:0 }); if (S.bq && S.bq.q.key === 'lzJoin') { S.bq = null; bqDraw(); } }
  if (z.sayAft && !lzDnWait(h, z)) { z.sayAft = 0; if (!S.q && !z.done && LZ_SAY[z.k]) say(pick(lzSayL(z))); }   // v23.07：吃完晚餐出門時講要去做什麼
  if (z.dm && !z.half && hr >= 13 && hr < 17.5) { if (!z.done && z.k !== 'boss') { z.done = 1; lzSettle(h, z); } h.lzAm = { day:dk(), k:z.k }; S.lz = null; return; }   // v18.10：上午那件 13:00 結算，下午另外挑
  if (z.done && z.k !== 'boss' && !z.dm && hr < 21.5) { const b = lzBoss(h); if (b) { S.lz = { day:dk(), k:'boss', meal:b.meal, dk:b.dk }; return; } }   // §I2-7 v23.04（Duet v23.03 第 5 局：約吃飯他說「好，走」，最後卻「今晚沒辦法」）：那晚原本的休閒已經結束（早點睡、逛完了），你約了還是改跟你去
  if (z.done) return;
  if (z.k !== 'boss') { const b = lzBoss(h); if (b) { z.k = 'boss'; z.meal = b.meal; z.dk = b.dk; return; } }   // 玩家晚上才約：那晚改跟你去
  lzPoor(h, z);   // v21.88：中途才改成要花錢的（你叫他去、路上買了東西）也要看錢包
  if (z.with && !z.talk && typeof lzTalk === 'function') lzTalk(h, z);   // v18.33：陪他去，到了地方問一題
  if (z.treat && z.treat === z.k && !z.trAt && lzOn(h) && (LZ[z.k].g[1] ? V.inside === LZ[z.k].g[0] : lzAt(h, z.k))) z.trAt = 1;   // §I2-3e：說好你請客的那攤，他真的到了才算（結算時看這個付錢）
  if (z.k === 'arm' && z.res == null && !z.g5 && !offline && !(S.bq && S.bq.open) /* 你正在看那一題 */ && hr >= 20.9 && hr < 21.5 && V.inside === 'tavern') armRes(h, z);   // §I2-10
  const endH = z.dm ? 18.5 : 22;   // v18.7：白天模式 18:30 結算（晚上要上工）
  if (hr < endH || z.k === 'boss') { if (z.k === 'boss' && hr >= endH) { z.done = 1; if (typeof dateSettle === 'function') dateSettle(h); } return; }
  z.done = 1; lzSettle(h, z);
}
function lzSettle(h, z){
  if (z.with) soloZero(h);   // §I2-3g：陪過他，「說不陪」的次數從頭算
  if (offline || z.k === 'grave') return; if (z.bye) { const T = (S.byeT || []).find(x => x.id === z.id); if (T) byeDone(T); } const pay = v => { if (z.paid) return; if (z.with) { S.gold -= v; finAdd('treat', -v); return; } const c = Math.min(h.wallet || 0, v); h.wallet -= c; };   // v17.102：陪他去的話你出錢
  if (z.treat && z.treat === z.k && z.trAt) { z.treat = 0; const g = Math.min(20, Math.max(0, S.gold)); if (g) { S.gold -= g; finAdd('treat', -g); sysSee(`（說好你請客，事務所付了 ${g} 金）`); } }   // §I2-3e
  const b0 = z.with ? { mood:h.mood, stress:h.stress } : null;
  switch (z.k) {
    case 'chat': adj('mood', 4); adj('stress', -4); llSettleAff(z, 3); /* affd：道別時已經跳過、加過（§I7-12） */ whyAdd('pal', 8); break;
    case 'date': adj('mood', 8); adj('stress', -6); llSettleAff(z, 4); pay(20); break;
    case 'drink': adj('mood', 6); adj('stress', -8); if (!h.ownTavern) pay(30); if (!youth(h) && hasP(h, 'drinker') && chance(.5)) { h.lzNext = { day:dk(), v:-10 }; if (chance(.5)) say('……好像喝太多了'); } break;
    case 'tchat': adj('mood', 3); llSettleAff(z, 2); whyAdd('pal', 6); pay(15); break;
    case 'walk': adj('stress', -5); break;
    case 'fish': adj('stress', -6); if (z.ll && (z.ll.k === 'fish' || z.ll.got) ? z.ll.big && !z.ll.got : !famGrief(h) && chance(.2)) { const g = z.ll && z.ll.k === 'fish' ? z.ll.big : ri(10, 40); /* §I2-3f 晚上排好的大魚，演過就算過了；沒演到才在這裡給 */ h.wallet += g; gladSay(`釣到大魚！賣了 ${g} 金`); } break;
    case 'shop': adj('mood', 5); pay(z.with ? ri(20, 60) : Math.min(ri(20, 60), h.wallet || 0)); break;
    case 'eat': vcSettle(h, z); break;
    case 'train': if (z.vs) { vcSettle(h, z); break; } if (!lgTr(h)) gainExp(2); /* §I2-3i：拿到練習那筆就不再加 */ adj('sta', -5); adj('stress', 2); break;
    case 'read': adj('stress', -4); if (hx(h, 'O') >= .6) adj('mood', 3); break;
    // v18.33（12/1 開發者）：新增 6 種
    case 'pray': adj('stress', -6); adj('mood', h.mood < 40 ? 6 : 3); break;
    case 'horse': adj('stress', -4); adj('mood', 2); if (h.horse) h.horse.bond = Math.min(100, (h.horse.bond || 0) + 3); break;
    case 'kids': adj('mood', 5); adj('stress', -3); adj('sta', -3); if (chance(.3)) pfAdd(h, 1); break;
    case 'guild': adj('stress', -2); adj('mood', 2); gainExp(1); if (!z.with && chance(.15)) { const o = offerOne(); sys(`（${h.name}在公會聽到一件委託「${o.n}」）`); } break;
    case 'stars': case 'ystar': adj('stress', -7); adj('mood', 3); break;
    case 'ytea': adj('stress', -5); adj('mood', 3); break; case 'yshop': adj('stress', -3); adj('mood', 4); break; case 'yspring': adj('stress', -8); adj('mood', 3); break;   // §錢-5：只有心情，不加戰力
    case 'arm': if (z.res == null) armRes(h, z); break;   // §I2-10：21 點就比出輸贏了，讓你看得到他吃燉肉或甩手（grass5.js）
  }
  if (b0 && typeof lzWithEnd === 'function') lzWithEnd(h, z, b0);
}
const lzOn = h => S.lz && S.lz.day === dk() && !S.lz.gone && lzFree(h) ? S.lz : null;
const lzEndH = z => z.dm ? (!z.half && hourOf() < 13 ? 13 : 18.5) : 22;   // v21.51：這一段休閒幾點結束（跟 lzTick 同一套）
// §I2-3b v23.07（方絢 12/21「勇者聊到一半突然回家吃飯」→ 選「先回家吃晚餐，吃完再去」）：傍晚的休閒要去酒館、家以外的地方時，晚餐吃完（18:42）才出門，免得做到一半被晚餐叫回家
const lzTavK = z => !!z && z.day === dk() && z.k !== 'boss' && !!LZ[z.k] && !['eat', 'grave'].includes(z.k) && LZ[z.k].g[0] === 'tavern';   // 在酒館做的休閒：晚餐就在酒館吃
function lzDnWait(h, z){ z = z || lzOn(h); if (!z || z.dm || z.done || z.k === 'boss' || ['eat', 'grave'].includes(z.k) || z.vs || !LZ[z.k]) return false;
  const g = LZ[z.k].g; if (!g || g[0] === 'tavern' || g[0] === 'home') return false;
  if (z.t0 == null || z.t0 < 17) return false;   /* 舊存檔沒記幾點挑的：照舊 */   // 中午就收工、下午已經在外面的，照舊（檢查員第 1 條）
  return hourOf() < MEAL_T.dn[1] || routineNow(h) === 'dn'; }   // 跑腿晚回來、晚餐延後的，也等吃完（檢查員第 4 條）
function lzNow(h){ const z = lzOn(h); if (!z || lzByed(z)) return null; if (typeof hidGv === 'function' && hidGv(z)) return LZ.grave.g;   /* §I7-13b 墓園的哭聲：走去墓園 */   /* §I7-15：道別過，不再走回聊天的地方 */ if (lzDnWait(h, z)) return ['home', 1]; if (z.k === 'boss' && z.done && z.bigAsk && !S.agOut && bigLate() && bigAny()) return ['office', 0];   /* §I7-15 v23.07：陪完一起走回事務所談 */ return z.k === 'boss' ? (z.dk === 'walk' ? ['stage', 0] : ['tavern', 1]) : LZ[z.k].g; }
function lzTxt(h){ const z = lzOn(h); if (z && lzByed(z)) return ''; if (z && typeof hidGv === 'function' && hidGv(z)) return '在墓園附近散步'; return z ? (lzDnWait(h, z) ? '等著吃晚餐，吃完再出門' : z.party && z.k === 'drink' ? '在酒館慶功' : (LS && !LS.rm && !LS.duo && lsTxt(h)) /* §I2-3h 這一段在做什麼；約你出去的在 duo.js 接到 LZ.boss.txt */ || LZ[z.k].txt(z)) : ''; }
// v21.45（開發者 12/12「在廣場散步沒有動畫」，錯 AK）：散步到了廣場，沿著噴水池左右慢慢走、走到邊上停一下；跟你約的那晚你跟在旁邊
const lzWalkK = z => !!z && (z.k === 'walk' || (z.k === 'stars' && !starUp()) || (z.k === 'boss' && z.dk === 'walk'));
let LZ_W = null;   // { t0, dx, mv, left, rest }：只在這次開著的頁面裡
function strollDx(){ const h = H(), now = performance.now(), z = h && lzOn(h); if (typeof CKB !== 'undefined' && CKB.brDx) { const d = CKB.brDx(h, now); if (d != null) return d; }   /* §惡-7-1 在橋邊來回搬石頭 */
  const on = lzWalkK(z) && heroMap(h) === 'vil' && V.x != null && !V.mv && !V.inside && !V.st && Math.abs(V.x - VD.stage) < 4;
  if (!on) { if (LZ_W) { if (V.x != null && !V.inside && !V.st) V.x += LZ_W.dx; LZ_W = null; } return 0; }   // 散完：從他走到的地方接著走，不跳回中間
  if (!LZ_W) LZ_W = { t0:now, dx:0 };
  if (typeof llOn === 'function' && (llFz() || lsFz() /* §I2-3h 坐下、玩水時停在原地 */)) { LZ_W.t0 += now - (LZ_W.tl || now); LZ_W.tl = now; LZ_W.mv = LZ_W.rest = false; return LZ_W.dx; } LZ_W.tl = now;   // §I2-3f 有人來聊天、有小事：先停下來，演完從原地接著走
  const P = 17000, p = ((now - LZ_W.t0) % P) / 1000, W = 28; let dx, mv = true, left = false;
  if (p < 3.5) dx = W * p / 3.5; else if (p < 6) { dx = W; mv = false; left = true; } else if (p < 13) { dx = W - 2 * W * (p - 6) / 7; left = true; } else if (p < 14.5) { dx = -W; mv = false; } else dx = -W + W * (p - 14.5) / 2.5;
  LZ_W.dx = dx; LZ_W.mv = mv; LZ_W.left = left; LZ_W.rest = !mv; return dx; }
const lzAt = (h, k) => { const z = lzOn(h); return z && z.k === k && !lzByed(z) && (k !== 'stars' || starUp()) && heroMap(h) === 'vil' && V.x != null && !V.mv && !V.inside && Math.abs(V.x - VD[LZ[k].g[0]]) < 4 && !(LZ[k].g[0][0] === 'y' && !V.st && (V.t || 0) !== VT[LZ[k].g[0]] /* §錢-5：鐵匠鋪剛好在小工坊正下面那條街 */); };
// §I2-3c（方絢 12/22「勇者動作跟經紀人動作，對不起來」）：躺下、蹲下只在這裡判斷，大畫面的他、陪他的你、左上那格都照這裡畫，不要各寫各的
//   你陪他去的話，等你也走到他旁邊，兩個人才一起躺、一起蹲；「到了問一題」也等你到（life.js lzTalk）
function lzMeHere(h){ const z = lzOn(h); if (!z || !z.with || S.agOut || (typeof ME_HM !== 'undefined' && ME_HM)) return true;   // 他自己去的、你已經走了：不用等你
  return !!(ME_F && !ME_F.out && ME_F.at); }
const lzLie = h => lzAt(h, 'stars') && lzMeHere(h);   // 看星星：天黑、走到池塘邊才躺
const lzCrouch = h => (lzAt(h, 'fish') || lzAt(h, 'pray') || lzAt(h, 'ytea')) && lzMeHere(h);   // 釣魚蹲在岸邊、祈禱跪著
const lzHomeward = h => { const z = lzOn(h); return !!z && !!z.with && routineNow(h) === 'bath'; };   // 21:54 他先回家洗澡（22:00 才結算）：從這時起就算陪完，你從站的地方走回事務所，不會先不見、22:00 又冒出來
const lzHeroPose = (h, now) => Object.assign({ lie:lzLie(h), moving:V.mv || !!(LZ_W && LZ_W.mv) || (lzAt(h, 'kids') && Math.floor(now / 1600) % 2 === 1), left:lzAt(h, 'pray') || lzAt(h, 'fish') ? false : LZ_W && !V.mv ? LZ_W.left : V.left, crouch:lzCrouch(h) }, typeof llOn === 'function' && !V.mv ? llPose(h) || lsPose(h) /* §I2-3h */ : null, typeof ydPose === 'function' ? ydPose(h, now) : null, typeof CKB !== 'undefined' && CKB.brPose ? CKB.brPose(h, now) : null, typeof lgHerbPose === 'function' ? lgHerbPose(h, now) : null /* §I2-3i-釣 採止血草 */);   // §I2-3f 小事、聊天的動作（lzlife.js）：ox 左右、up 往上幾格
// 聊天、約會：朋友站在勇者右邊，兩人頭上輪流冒泡泡
// v18.33：你（老闆）的小人：陪他去的時候站在旁邊
const BOSS_P0 = { seed:'boss-you', name:'老闆', sex:'m', age:34, _cloth:'#2d3a5c' };
const bossP = () => S && S.agLook ? (typeof agApply === 'function' && !ME_LOOK.look && agApply(), ME_LOOK) : BOSS_P0;   // v20.64（開發者「經紀人的樣子沒有改」）：陪他去的你，照你捏的樣子畫
const KID_P = [{ seed:'kid-a', name:'', sex:'f', age:9, _cloth:'#f28fb0' }, { seed:'kid-b', name:'', sex:'m', age:8, _cloth:'#6fcf97' }];
const GUILD_P = { seed:'guild-adv', name:'', sex:'m', age:28, _cloth:'#9a6a3a' };
function sprSmall(p, x, y, now, opt, k){ ctx.save(); ctx.translate(x, y); ctx.scale(k, k); drawSprite(ctx, p, 0, 0, false, now, opt); ctx.restore(); }
// v20.84（12/8 試跑「陪他去，你在終點突然冒出來」）：答應陪他去之後，你從他後面淡淡地走出來、一路跟在他後面（走他走過的路，樓梯也是），到了地方再站到他旁邊
// 鬥技場練習、騎馬、陪小孩、公會：你站他左邊（右邊有木頭人、馬、小孩、公會的人）
let ME_F = null, ME_D = 1; const ME_TR = [], ME_MEET = { z:null, go:null };
// 從事務所門口（大街）走到第 t 層的 x：要換層就先走到階梯、爬上去（跟勇者走同一座階梯）
function meetPath(x, t){ const P = []; let cx = VD.office;
  for (let a = 0; a < t; a++) { const S0 = stairOf(a, true, cx, x); P.push({ x:S0.lo, y:V_WALK + VOFF[a] }, { x:S0.hi, y:V_WALK + VOFF[a + 1] }); cx = S0.hi; }
  P.push({ x, y:V_WALK + VOFF[t] }); return P; }
// §I2-3d：從你現在站的地方（可能在上面幾層、或階梯上）走到第 t 層的 x；不同層一定走階梯，不斜著飄過去
function meetFrom(p, x, t){ let c = 0, dd = 1e9; VOFF.forEach((o, i) => { const e = Math.abs(p.y - (V_WALK + o)); if (e < dd) { dd = e; c = i; } });
  const P = []; let cx = p.x;
  if (dd > 1) { const up = p.y < V_WALK + VOFF[c], a = up ? c : c - 1; if (a >= 0 && a + 1 < VOFF.length) { const S0 = stairOf(a, !up, cx, cx); cx = up ? S0.lo : S0.hi; P.push({ x:cx, y:V_WALK + VOFF[c] }); } }   // 在階梯上：先走完這一段
  for (let a = c; a < t; a++) { const S0 = stairOf(a, true, cx, x); P.push({ x:S0.lo, y:V_WALK + VOFF[a] }, { x:S0.hi, y:V_WALK + VOFF[a + 1] }); cx = S0.hi; }
  for (let a = c - 1; a >= t; a--) { const S0 = stairOf(a, false, cx, x); P.push({ x:S0.hi, y:V_WALK + VOFF[a + 1] }, { x:S0.lo, y:V_WALK + VOFF[a] }); cx = S0.lo; }
  P.push({ x, y:V_WALK + VOFF[t] }); return P; }
const lzSide = k => k === 'chat' || k === 'date' /* §I2-3c：朋友站他右邊 */ || k === 'fish' /* 釣竿往右甩 */ || k === 'stars' /* 右邊是池塘 */ || k === 'horse' || k === 'kids' || k === 'guild' || k === 'train' || k === 'ytrain' ? -1 : 1;   // 後院：你站他左邊，右邊是木樁和對練的人
const lzOff = z => typeof hidGv === 'function' && hidGv(z) ? 16 /* §I7-13b 墓園：鬼魂在他左邊，你站右邊 */ : lzSide(z.k) * (z.k === 'ytea' ? 27 /* 涼亭裡對面那張凳子 */ : z.k === 'stars' && starUp() ? 24 /* 兩個人躺著，隔開一點 */ : z.k === 'ytrain' && z.vs2 ? 20 /* 他跟人對練會往後退 */ : 16);   // 你站他旁邊多遠
function meFollow(now){
  const h = H(), z = lzOn(h), vg = z && heroMap(h) === 'vil' ? vilGoal(h) : null, g = z && (vg && ['dn', 'dnT'].includes(routineNow(h)) && meWith() ? vg : lzNow(h));   // §I2-3d：正陪著他、他先去吃晚餐：你跟著一起走去吃
  if (!z || S.agOut || !(z.with || z.k === 'boss') || lzDnWait(h, z) /* v23.07：他先回家吃晚餐，你還在事務所，吃完才一起出門 */ || !g || heroMap(h) !== 'vil' || V.x == null || V.inside || V.exiting || !vg || vg[0] !== g[0]) {   // 只有往你們要去的地方走、在那裡的時候才跟著；其他時候（他進屋、散了要回家）你慢慢淡掉
    ME_TR.length = 0; if (!ME_F || heroMap(h) !== 'vil') { ME_F = null; return; }
    if (!ME_F.out) ME_F.out = now; const a = 1 - (now - ME_F.out) / 400; if (a <= 0) { ME_F = null; return; }
    ctx.save(); ctx.globalAlpha = a * Math.min(1, (now - ME_F.born) / 600); drawSprite(ctx, bossP(), Math.round(ME_F.x), Math.round(ME_F.y), false, now, { moving:false, left:ME_F.left, noEmo:true }); ctx.restore(); return; }
  const [hx, hy] = villagePos(h);
  const at = !g[1] && !V.mv && !V.st && Math.abs(V.x - VD[g[0]]) < 4;
  ME_TR.push({ t:now, x:hx, y:hy }); while (ME_TR.length > 2 && now - ME_TR[1].t > 600) ME_TR.shift();
  let tx, ty;
  if (at) { tx = (LZ_W ? hx : V.x) + (LZ_W ? lzSide(z.k) * 18 : lzOff(z)); ty = (g[2] || V_WALK) + VOFF[V.t || 0]; }
  else if (V.y < V_WALK - .5 && !V.pk && !V.st && !vg[1] && (vg[2] || V.y < V_DOOR - 1)) { tx = V.x + lzOff(z); ty = V_WALK + VOFF[V.t || 0]; }   // §A3-9 他正從路上走上草地（或走下來）：你先在路上走到他旁邊那一格，等他站好再直直走上去
  else { const p = ME_TR.find(q => now - q.t <= 170) || ME_TR[ME_TR.length - 1]; const mv = hx - ME_TR[0].x; if (Math.abs(mv) > .5) ME_D = Math.sign(mv);
    tx = p.x; ty = p.y; if (Math.hypot(tx - hx, ty - hy) < 14) { tx = hx - ME_D * 14; ty = hy; } }   // 他停下來（或剛起步）時，你站在他後面一步，不疊在他身上
  // v21.96（開發者 12/15「玩家跟勇者互動約出門，也是玩家要走路到勇者旁邊」→ 選丙「約在目的地見」）：答應的那一刻你從事務所門口走出來，自己走到那個地方等他，他到了才一起
  if (ME_MEET.z !== z) { ME_MEET.z = z; ME_MEET.g = g[0]; ME_MEET.go = meetPath(VD[g[0]] + lzOff(z), VT[g[0]] || 0); if (ME_F) ME_F.out = 1; }
  else if (ME_MEET.g !== g[0]) { ME_MEET.g = g[0]; if (ME_MEET.go) ME_MEET.go = ME_F && !ME_F.out ? meetFrom(ME_F, VD[g[0]] + lzOff(z), VT[g[0]] || 0) : null; }   // §I2-3d：你還在路上、他改去吃晚餐：從你站的地方改走去那裡
  if (ME_MEET.go && at && (!ME_F || ME_F.out || !ME_MEET.go.length)) ME_MEET.go = null;   // 他先到了、你也到了：照舊站他旁邊
  if (ME_MEET.go) { if (!ME_F || ME_F.out) ME_F = { x:VD.office, y:V_WALK, born:now, last:now, left:VD[g[0]] < VD.office, hx, hy };
    const W = ME_MEET.go[0] || { x:VD[g[0]] + lzOff(z), y:V_WALK + VOFF[VT[g[0]] || 0] }; tx = W.x; ty = W.y;
    if (Math.hypot(tx - ME_F.x, ty - ME_F.y) < .6 && ME_MEET.go.length) { ME_MEET.go.shift(); }
    if (!ME_MEET.go.length && !at) ME_F.left = ME_F.x > V.x; }   // 到了，面向他來的方向等
  if (!ME_F || ME_F.out) ME_F = { x:tx - ME_D * 24, y:ty, born:now, last:now, left:ME_D < 0, hx, hy };
  const dt = Math.min(.1, (now - ME_F.last) / 1000), hs = ME_MEET.go ? 0 : dt > 0 ? Math.hypot(hx - ME_F.hx, hy - ME_F.hy) / dt : 0; ME_F.last = now; ME_F.hx = hx; ME_F.hy = hy;
  if (at && g[2] && ME_F.y < V_WALK + VOFF[V.t || 0] - 1) ME_F.gr = 1; else if (ME_F.y > V_WALK + VOFF[V.t || 0] - .6) ME_F.gr = 0;
  if (ME_F.gr && !at) { tx = ME_F.x; ty = V_WALK + VOFF[V.t || 0]; }   // 離開草地：先直直走回路上
  const dx = tx - ME_F.x, dy = ty - ME_F.y, dist = Math.hypot(dx, dy), step = Math.min(dist, Math.max(40 * Math.max(0, G_MUL || 0), hs * 1.15) * dt);   // 跟他一樣快（落後時快一點點）；問你問題、時間停住時，你也站住
  if (dist > .01) { ME_F.x += dx / dist * step; ME_F.y += dy / dist * step; }
  if (Math.abs(dx) > .3) ME_F.left = dx < 0; else if (at || (ME_MEET.go && !ME_MEET.go.length)) ME_F.left = ME_F.x > villagePos(h)[0];
  ME_F.at = at && !ME_MEET.go && dist < (LZ_W ? 3 : .5);
  ctx.save(); ctx.globalAlpha = Math.min(1, (now - ME_F.born) / 600);
  ME_F.lie = ME_F.at && lzLie(h); ME_F.crouch = ME_F.at && lzCrouch(h); ME_F.mv = step > .05;   // §I2-3c：跟他同一個判斷；左上那格（agwalk.js agcWhere）也讀這三個
  const DP = ME_F.pose = typeof duMe === 'function' ? duMe(h) : null, bx = Math.round(ME_F.x + (DP ? DP.ox || 0 : 0)), by = Math.round(ME_F.y - (DP ? DP.up || 0 : 0));   // §I2-3j 你也有自己的動作（duo.js）
  drawSprite(ctx, bossP(), bx, by, ME_F.lie, now, Object.assign({ moving:ME_F.mv, left:ME_F.left, crouch:ME_F.crouch, noEmo:true }, DP && DP.o)); if (DP && DP.prop) DP.prop(bx, by);
  ctx.restore();
}
function lzShow(now){ const h = H(), mr = gpMornShop(), er = mr || errOn(h), z = er ? { k:'shop' } : lzOn(h); if (!z || heroMap(h) !== 'vil' || V.x == null || V.mv || V.inside) return; const k = z.k, g = er ? ['shop', 0] : lzNow(h); if (!g || g[1] || Math.abs(V.x - VD[g[0]]) >= 4) return;
  const x = villagePos(h)[0], y = (V_WALK + VOFF[V.t || 0]), t = Math.floor(now / 1600) % 2;
  if (lzWalkK(z) && LZ_W && LZ_W.rest) { const me = k === 'boss' && ME_F && ME_F.at; if (me && t) emoAt('開心', ME_F.x, y - 18, now); else emoAt(me ? '想到了' : hourOf() >= 18.5 ? '開心' : '想到了', x, y - 24, now); return; }   // 走到噴水池邊停一下：跟你去的那晚兩人輪流冒泡泡
  if (lzWalkK(z)) return;
  if (k === 'pray') emoAt(t ? '認真' : '想到了', x, y - 24, now);   // 金光改到夜色之後畫（lzTopFx）
  if (k === 'horse') { const up = Math.floor(now / 400) % 2; drawRideSpr(ctx, 'horse_stand', x + 18, y + 1, true); if (!lsOn() || lsIs('hbrush')) pR2(x + 7, y - 9 - up * 2, 3, 2, '#8a5a3a'); if (t) emoAt('戀愛', x + 18, y - 20, now); }   // 牽出來刷毛
  if (k === 'kids' && !lsPals(k, x, y, now)) { const j = Math.floor(now / 260) % 2; sprSmall(KID_P[0], x + 15, y - j * 2, now, { moving:true, left:true, noEmo:true }, .58); sprSmall(KID_P[1], x + 27, y - (1 - j) * 2, now, { moving:true, left:true, noEmo:true }, .58); if (t) emoAt('開心', x + 21, y - 13, now); }   // 12/1 草圖修改：小孩縮小
  if (k === 'shop' && (er || !lsOn())) { const ph = er ? ((mr ? GPM.sb : errGot(h)) ? 2 + Math.floor(now / 1600) % 2 : Math.floor(now / 1600) % 2) : Math.floor(now / 1600) % 4;   /* v21.74：買完才提紙袋 */ if (ph >= 2) { pR2(x + 6, y - 10, 6, 6, '#c98a4a'); pR2(x + 6, y - 10, 6, 1, '#8a5a3c'); pR2(x + 7, y - 12, 1, 2, '#3f2631'); pR2(x + 10, y - 12, 1, 2, '#3f2631'); }   // v20.41（開發者「勇者去逛街沒有動畫」）：在店門口挑東西（想一想）→ 提著紙袋開心
    emoAt(ph < 2 ? (ph ? '疑惑' : '想到了') : '開心', x, y - 24, now); if (ph === 3 && Math.floor(now / 200) % 2) pR2(x - 8, y - 18, 2, 2, '#f2c14e'); }
  if (k === 'guild' && !lsPals(k, x, y, now)) { drawSprite(ctx, GUILD_P, x + 16, y, false, now, { moving:false, left:true, noEmo:true }); emoAt(t ? '想到了' : '開心', t ? x + 16 : x, y - 18, now); }
  // 看星星的星星改到夜色之後畫（lzTopFx），才亮得起來
  if (z.with && ME_F && ME_F.at && !t) emoAt(k === 'grave' ? '難過' : '開心', ME_F.x, ME_F.y - 18, now);   // v20.84：你畫在 meFollow（一路跟著他走過來）
}
// v22.24（開發者 12/16「繼續，不用草圖」）：他自己做裝備、強化——走到鐵匠鋪門口，鐵匠在鐵砧上敲三下（第三下火花是那件的稀有度顏色），做好他舉起來看、開心；頭上彈出那件的圖示（wallet.js gjTick）　§E3
// 12/20（開發者「鐵匠敲鐵的畫面還是舊的，要跟現在的風格一致」）：鐵砧、木墩、鎚子、燒紅的料重畫成像素圖（haSpr，外框兩格粗）；鎚子分四格姿勢（舉高 → 揮下 → 砸到），鐵匠砸下去身體往下沉一格；
//   料從他手上拋到鐵砧、放上去慢慢燒紅；每一下砸到料閃白、火花四散往下掉、四邊冒震動線；第三下火花是那件的稀有度顏色（菁英以上多一圈光）；做好那件從鐵砧飛到他手上，他舉起來看
const GJ_IM = {}; function gjImg(u){ let im = GJ_IM[u]; if (!im) { im = GJ_IM[u] = new Image(); im.src = u; } return im.complete && im.naturalWidth ? im : null; }
const GJ_ANV = () => haSpr('gj_anv', ['..LLLLLLLLLLLLL.', 'LMMMMMMMMMMMMMMD', '.MMMMMMMMMMMMMDD', '...MMMMMMMMMDD..', '......MMMMD.....', '......MMMMD.....', '....MMMMMMMMD...', '...MMMMMMMMMMD..', '..WWWWWWWWWWWww.', '..WwWWWWWWwWWww.', '..WWWWwWWWWWWww.'],
  { L:'#a0a8bc', M:'#5a6078', D:'#3a3e52', W:'#a0683a', w:'#7a4a28' });   // 鐵砧（左邊尖角、上面亮邊、中間細腰）坐在木墩上
const GJ_HA = [-75, -118, -152, 166, 100];   // 鎚子五格：舉高（往後上方）→ 揮到一半 → 快砸到 → 砸在料上；還沒開始敲、敲完了垂在身邊
function gjHam(i){ const k = 'gj_ham' + i; if (typeof HA_SPC !== 'undefined' && HA_SPC[k]) return HA_SPC[k];
  const R = 15, L = 13, a = GJ_HA[i] * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), rows = [];
  for (let y = -R; y <= R; y++) { let s = ''; for (let x = -R; x <= R; x++) { const u = x * ux + y * uy, v = -x * uy + y * ux;   // u：沿著柄；v：橫過柄
      s += u >= L - 4.4 && u <= L + .4 && Math.abs(v) <= 3.1 ? (v < -1.8 ? 'h' : v > 1.8 ? 'd' : 'm') : u >= 1 && u < L - 4.4 && Math.abs(v) <= .55 ? 'b' : '.'; } rows.push(s); }
  return haSpr(k, rows, { h:'#ebf3f6', m:'#c0cbdc', d:'#8c9cb5', b:'#bd6c4a' }); }
function gjShow(now){ const h = H(), J = h && h.gjob; if (!J || !gjAt(h)) return; gjDraw(h, J, villagePos(h)[0], V_WALK + VOFF[V.t || 0], now); }
// J.at＝演到第幾毫秒；第 7 個月「把武器打亮」也用同一段（grass5.js）
function gjDraw(h, J, x, y, now){
  const p = J.at || 0, ax = x + 15, ay = y - 7, sm = npc('chen');
  const it = J.t === 'craft' ? J.it : gearOf(h)[J.sl], col = it && ICOL[it.c] ? ICOL[it.c].c : '#f2c14e';
  const A = GJ_ANV(); ctx.drawImage(A, ax - 9, y - 12);   // 鐵砧面在 ay（y-7）
  // 第幾下、這一下走到哪（交給鐵匠那段 s<0）
  const s = J.ok ? 3 : p < GJ_HIT ? -1 : Math.min(2.999, (p - GJ_HIT) / (GJ_DONE - GJ_HIT) * 3), n = Math.floor(s), k = s - n, hit = s >= 0 && !J.ok && k >= .66;
  const hf = s < 0 || J.ok ? 4 : k < .12 ? 3 : k < .22 ? 2 : k < .32 ? 1 : k < .56 ? 0 : k < .61 ? 1 : k < .66 ? 2 : 3;   // 鎚子第幾格
  const sx = x + 31, sy = y + (hit && k < .8 ? 1 : 0);   // 砸下去身體沉一格
  if (sm && sm.alive) drawSprite(ctx, sm, sx, sy, false, now, { moving:false, left:true, noEmo:true });
  const ham = () => { const HM = gjHam(hf); ctx.drawImage(HM, sx - 6 - (HM.width >> 1), sy - 12 - (HM.height >> 1)); };   // 鎚子拿在他右手（面向左），畫在料上面
  if (!J.ok) {
    // 料：先從他手上拋到鐵砧，放上去慢慢燒紅；砸到那一下閃白
    const fl = Math.min(1, p / 500), heat = clamp((p - 500) / 900, 0, 1), flash = hit && k < .74;
    const mx = Math.round(x + 4 + (ax - 3 - x - 4) * fl), my = Math.round(y - 12 + (ay - 2 - y + 12) * fl - Math.sin(fl * Math.PI) * 9);
    if (heat > .2 || s >= 0) { ctx.save(); ctx.globalAlpha = (s >= 0 ? .35 + .15 * Math.sin(now / 160) : heat * .35) + (flash ? .3 : 0); const g = ctx.createRadialGradient(ax, ay - 1, 1, ax, ay - 1, 10); g.addColorStop(0, '#ffb347'); g.addColorStop(1, 'rgba(255,140,40,0)'); ctx.fillStyle = g; ctx.fillRect(ax - 10, ay - 11, 20, 20); ctx.restore(); }
    const C0 = flash ? '#fff3c4' : heat < .5 && s < 0 ? '#c9c2b4' : heat < 1 && s < 0 ? '#e0703a' : '#f08a3a', C1 = flash ? '#ffffff' : heat < .5 && s < 0 ? '#e8e2d4' : '#ffd27a';
    lfeArt(mx, my, [[0, 0, 7, 2, C0], [1, 0, 4, 1, C1]]);
    ham();
    if (s < 0) { J.sn = -1; emoAt(fl < 1 ? '開心' : '想到了', x, y - 24, now); }
    else {
      if (hit && J.sn !== n) { J.sn = n; if (typeof SFX === 'function') SFX(n === 2 ? 'anvil' : 'anvil_soft'); }   // 音效（sfx.js，另一串做）：每一下砸到只響一次，第三下比較響
      if (hit && k < .95) { const q = (k - .66) / .29, c = n === 2 ? col : '#f2c14e';   // 火花：往上噴、再往下掉；第三下才看得出是什麼顏色
        for (let i = 0; i < 10; i++) { const an = -Math.PI * (.08 + i / 9 * .84), r = 2 + q * (7 + (i % 3) * 4), big = i % 4 === 0 && q < .5;
          ctx.save(); ctx.globalAlpha = q < .7 ? 1 : (1 - q) / .3; pR2(Math.round(ax + Math.cos(an) * r), Math.round(ay - 2 + Math.sin(an) * r + q * q * 10), big ? 2 : 1, big ? 2 : 1, i % 2 ? c : '#fff3c4'); ctx.restore(); }
        if (k < .74) { pR2(ax - 5, ay - 4, 11, 1, '#fff'); pR2(ax - 1, ay - 6, 3, 1, '#fff'); }   // 砸到那一瞬間的白光
        if (n === 2 && it && it.c >= 3) { const rr = 3 + q * 12; ctx.save(); ctx.globalAlpha = 1 - q; ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(ax, ay - 2, rr, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }   // 菁英以上：一圈光擴出去
        if (k < .8) [[-1, -1], [1, -1], [-1.4, 0], [1.4, 0]].forEach(([dx, dy]) => { for (let j = 0; j < 3; j++) pR2(Math.round(ax + dx * (6 + j)), Math.round(ay - 3 + dy * (5 + j)), 1, 1, n === 2 ? col : '#fff'); }); }   // 砸到的震動線
      if (!J.hush) emoAt(n === 2 && hit ? '驚訝' : '認真', x, y - 24, now);
      if (sm && sm.alive && n === 2 && k < .5) emoAt('認真', sx, y - 22, now); } }
  else {   // 做好了：那件從鐵砧飛到他手上，他舉起來看，旁邊一圈小亮點；鐵匠笑
    ham();
    const u = it ? itURL(h, J.sl, it) : '', im = u && gjImg(u), bob = Math.floor(now / 300) % 2, e = Math.min(1, (p - GJ_DONE) / 450);
    const X = Math.round(ax - 7 + (x + 2 - ax + 7) * e), Y = Math.round(ay - 16 + (y - 31 - bob - ay + 16) * e - Math.sin(e * Math.PI) * 8);
    pR2(X - 2, Y - 2, 18, 18, '#3f2631'); pR2(X, Y, 14, 14, col); pR2(X + 1, Y + 1, 12, 12, '#2a2030'); if (im) ctx.drawImage(im, X + 1, Y + 1, 12, 12);   // 外框兩格、稀有度顏色一圈
    if (e >= 1) { flArm(h, 1, 'up'); flArm(h, -1, 'up'); }   // 兩隻手舉高（feel.js）
    if (e >= 1) for (let i = 0; i < 4; i++) { const an = now / 400 + i * Math.PI / 2; if (Math.floor(now / 150 + i) % 3) pR2(Math.round(x + 9 + Math.cos(an) * 12), Math.round(y - 24 - bob + Math.sin(an) * 12), 1, 1, i % 2 ? col : '#fff3c4'); }
    if (e >= 1 && !J.sq) { J.sq = 1; if (typeof SFX === 'function') SFX('quench'); }   // 飛到他手上那一刻響一次
    if (e >= 1) emoAt(J.no ? '無言' : '開心', x - 6, y - 26, now); if (sm && sm.alive && Math.floor(now / 1600) % 2) emoAt(J.no ? '沮喪' : '開心', sx, y - 22, now); }
}
// §錢-2 ② 87-17（開發者 12/20「他要藥水先用事務所櫃子裡的」「要有動畫」）：他走到事務所門口，藥水櫃在門邊；櫃門打開 → 架上的藥水一瓶一瓶飛進他手裡 → 抱著藥水、櫃門關上（wallet.js errTick 算時間、BOX_FX）
// 新畫的圖外框一律 2 格粗（#3f2631）
const BOX_COL = { h:['#ff5f62', '#ffb0aa'], s:['#7fdc6a', '#c8f8b0'], m:['#58b4f8', '#b8e2ff'] }, BOX_OL = '#3f2631';
function boxBottle(x, y, t){ const c = BOX_COL[t] || BOX_COL.h; x = Math.round(x); y = Math.round(y);
  pR2(x + 1, y, 5, 4, BOX_OL); pR2(x, y + 3, 7, 8, BOX_OL); pR2(x + 3, y + 2, 1, 2, '#c9a27a'); pR2(x + 2, y + 5, 3, 4, c[0]); pR2(x + 2, y + 5, 1, 2, c[1]); }
function boxCab(cx, y, open, now){ const y0 = y - 24, W = '#9a6a3e', WL = '#c98a4a', WD = '#6b452d';
  pR2(cx - 4, y0 - 6, 8, 6, BOX_OL); pR2(cx - 2, y0 - 4, 4, 2, '#f2e6c8'); pR2(cx - 1, y0 - 4, 2, 2, '#e0503c');   // 門楣上的小牌子（紅點＝藥）
  pR2(cx - 9, y0, 18, 24, BOX_OL); pR2(cx - 7, y0 + 2, 14, 20, '#4a2e22');
  // 架上照櫃子裡真的剩多少畫（血量、體力、魔力各一層，一層最多 4 瓶）
  const bx = typeof potBox === 'function' ? potBox() : {}, rows = [['h', y0 + 3], ['s', y0 + 10], ['m', y0 + 17]];
  rows.forEach(([t, ry]) => { const n = Math.min(4, [0, 1, 2].reduce((a, i) => a + (bx[potKey(t, i)] || 0), 0)), c = BOX_COL[t]; for (let i = 0; i < n; i++) { pR2(cx - 6 + i * 3, ry + 1, 2, 4, c[0]); pR2(cx - 6 + i * 3, ry, 2, 1, '#c9a27a'); } pR2(cx - 7, ry + 5, 14, 2, WL); });
  if (open < 1) { const w = Math.round(7 * (1 - open));   // 兩片門往外開：還沒開完時門板蓋住一部分
    if (w > 0) { pR2(cx - 7, y0 + 2, w, 20, W); pR2(cx + 7 - w, y0 + 2, w, 20, W); pR2(cx - 7, y0 + 2, w, 1, WL); pR2(cx + 7 - w, y0 + 2, w, 1, WL);
      if (open < .15) { pR2(cx - 1, y0 + 2, 2, 20, BOX_OL); pR2(cx - 3, y0 + 11, 1, 2, '#f2c14e'); pR2(cx + 2, y0 + 11, 1, 2, '#f2c14e'); } } }
  if (open > .15) { const k = Math.round(4 * open); pR2(cx - 9 - k, y0 + 1, k + 2, 22, BOX_OL); pR2(cx + 7, y0 + 1, k + 2, 22, BOX_OL); if (k > 2) { pR2(cx - 7 - k, y0 + 3, k - 2, 18, W); pR2(cx + 9, y0 + 3, k - 2, 18, W); } }   // 打開的門板在兩邊
  pR2(cx - 8, y, 4, 2, WD); pR2(cx + 4, y, 4, 2, WD); }   // 櫃腳
// 檢查員 12/20：櫃子平常就立在事務所門左邊（跟房子一起畫、一起被夜色調暗），拿藥水時才開門；開門、飛藥水都照畫面的毫秒算（wallet.js errTick 等動畫演完）
let BOX_POS = null;   // 這一格櫃子畫在哪（世界座標），藥水從這裡飛出去
const boxOn = () => { if (gpMornAt()) return !!BOX_FX; const h = H(), E = h && typeof errDay === 'function' ? errDay(h) : null; return !!(E && E.box && !E.bx && BOX_FX && errAtK(h, 'office')); };
function boxOpenAt(now){ if (!boxOn()) return 0; const F = BOX_FX; if (!F.t0) return clamp((now - F.a - 250) / 450, 0, 1); return now < F.cl ? 1 : clamp(1 - (now - F.cl) / 350, 0, 1); }
function boxCabFixed(cx, gy, now){ BOX_POS = [cx, gy]; boxCab(cx, gy, boxOpenAt(now), now); }
function boxShow(now){ if (!boxOn() || !BOX_POS) return; const h = H(), F = BOX_FX;
  const x = villagePos(h)[0], y = V_WALK + VOFF[V.t || 0], [cx, gy] = BOX_POS, hand = [x - 8, y - 12];
  const fl = []; (F.L || []).forEach(o => { for (let i = 0; i < Math.min(o.n, 3); i++) fl.push(o.t); }); const fN = Math.min(6, fl.length);
  if (F.t0) { let got = 0;
    for (let i = 0; i < fN; i++) { const s = F.t0 + i * BOX_G, q = (now - s) / BOX_D; const t = fl[i], ry = { h:3, s:10, m:17 }[t] || 3;
      if (q < 0) continue; if (q >= 1) { got++; continue; }
      const sx = cx - 4, sy = gy - 24 + ry - 2, e0 = q * q * (3 - 2 * q), e = F.put ? 1 - e0 : e0 /* 放回去：從他手上飛到架上 */, bx = sx + (hand[0] - sx) * e, by = sy + (hand[1] - sy) * e - Math.sin(q * Math.PI) * 12;   // 從架上跳出來，畫一道弧飛到他手上
      boxBottle(bx - 3, by - 5, t); if (Math.floor(now / 90) % 2) pR2(Math.round(bx + 3), Math.round(by - 7), 1, 1, '#fff3c4'); }
    const hold = F.put ? fN - fl.filter((_, i) => now >= F.t0 + i * BOX_G).length : got; for (let i = Math.min(3, hold) - 1; i >= 0; i--) boxBottle(hand[0] - 3 + i * 4, hand[1] - 4 + (i % 2), fl[i]);   // 抱在胸前的（最多畫 3 瓶）
    emoAt(!fN ? '疑惑' : got >= fN ? '開心' : '認真', x, y - 26, now); }   // 櫃子剛好被拿空：歪頭
  else if (F.put) { for (let i = fN - 1; i >= 0; i--) boxBottle(hand[0] - 3 + i * 4, hand[1] - 4 + (i % 2), fl[i]); emoAt('認真', x, y - 24, now); }   // 抱著要放回去的，等櫃門打開
  else emoAt(boxOpenAt(now) < 1 ? '想到了' : '認真', x, y - 24, now); }
// 12/1 草圖修改：祈禱的金光、看星星的星星畫在夜色之後（才亮得起來）
function lzTopFx(now){ const h = H(), pray = lzAt(h, 'pray'), tw = lzAt(h, 'ystar') && starUp(), stars = lzAt(h, 'stars') && hourOf() >= 18.5 || tw; if (!pray && !stars) return; const z = cam.z, sx = 180 + (V.x - cam.x) * z, sy = SH / 2 + (villagePos(h)[1] - (tw ? 40 : 0) - cam.y) * z;
  ctx.save();
  if (pray) { const gl = .55 + .2 * Math.sin(now / 500), gr = ctx.createRadialGradient(sx, sy - 10 * z, z, sx, sy - 10 * z, 20 * z); gr.addColorStop(0, `rgba(255,232,140,${gl})`); gr.addColorStop(1, 'rgba(255,232,140,0)'); ctx.fillStyle = gr; ctx.fillRect(sx - 20 * z, sy - 30 * z, 40 * z, 40 * z);
    for (let i = 0; i < 6; i++) { const a = ((now / 1100) + i / 6) % 1; ctx.fillStyle = `rgba(255,240,170,${1 - a})`; ctx.fillRect(sx + (-12 + i * 5 + Math.sin(now / 300 + i) * 1.5) * z, sy - (12 + a * 24) * z, 2 * z, 2 * z); } }
  if (stars) { for (let i = 0; i < 14; i++) { const px = sx + (-62 + ((i * 37) % 124)) * z, py = sy - (88 + ((i * 23) % 44)) * z, tw = (Math.floor(now / 450) + i) % 4, r = (i % 3 ? 1.2 : 2) * z;
      if (tw) { ctx.fillStyle = tw === 3 ? '#ffffff' : '#fff2b0'; ctx.fillRect(px, py, r, r); if (i % 3 === 0 && tw === 3) { ctx.globalAlpha = .55; ctx.fillRect(px - r, py + r * .35, r * 3, r * .3); ctx.fillRect(px + r * .35, py - r, r * .3, r * 3); ctx.globalAlpha = 1; } } }
    const f = (now % 6000) / 6000; if (f < .15) { const p = f / .15, x0 = sx + (40 - p * 70) * z, y0 = sy - (128 - p * 24) * z; ctx.strokeStyle = `rgba(255,255,255,${1 - p})`; ctx.lineWidth = z * .8; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + 12 * z, y0 - 4 * z); ctx.stroke(); } }
  ctx.restore(); }
function lzGuest(now){ const h = H(); for (const k of ['chat', 'date']) { if (!lzAt(h, k)) continue; const n = npc(S.lz.id); if (!n || !n.alive) return;
  const x = V.x + 16; V.left = false; drawSprite(ctx, n, x, (V_WALK + VOFF[V.t || 0]), false, now, { moving:false, left:true }); const um = f9UmbIf(n, x, V_WALK + VOFF[V.t || 0], now, false, true);
  const b = Math.floor(now / 1600) % 4, t = b % 2 === 0;   // §I7-15 v23.07：朋友開心 → 他想到了 → 朋友想到了 → 他開心（他開心時跳兩下，wrap.js）
  emoAt(k === 'date' ? '戀愛' : (b === 0 || b === 3) ? '開心' : '想到了', t ? x : V.x, (V_WALK + VOFF[V.t || 0]) - 22 - (t ? um : 2) + (!t && typeof hopNow === 'function' ? hopNow() : 0), now); } }

// ================= v18.7：接了夜間任務，白天勇者自己決定做什麼（開發者 11/29 22:28「也可以出去打怪」） =================　§夜-2
// 夜間任務＝檯面下的案子、王都晚宴、夜間巡邏（19 點以後才開工）。早上 6:30～9:00 決定一次：
// 出去打怪（照個性、體力；只去來得及傍晚回村、還能打 3 小時以上的區域），或留在村子裡（睡懶覺到 9 點，之後照個性找事做，見上面的休閒）。
// 白天打太累（回村時體力低於 35）晚上有機會出錯：事務所名聲少拿一半。白天受傷臥床的話晚上的工作就去不了。
const nightJob = o => !!o && (!!o.ug || mWin(o)[0] >= 19);
const DAY_OUT_BACK = 19.25;   // 最晚這時候回到村子（19:45 出門上工）
function dayOutPlan(h){
  if (h.sta < 60 || h.health < 50 || (h.burn || 0) > 70 || (h.bedDays || 0) > 0 || S.weather === 'storm' || (h.goal === 'health' && h.sta < 75)) return null;
  const p = .25 + (['hot', 'brave'].includes(h.trait) ? .2 : 0) + (hx(h, 'H') < .3 || h.goal === 'etf' ? .2 : 0) + (hx(h, 'C') - .5) * .4 - (hx(h, 'C') < .3 ? .3 : 0) - (h.goal === 'health' ? .15 : 0) + (h.sta - 60) / 200;
  if (!chance(clamp(p, .05, .8))) return null;
  for (let z = ownChoice() - 1; z >= 0; z--) { if (danger(ratio(h, zD(z))).i > 0) continue;   // 白天順便打：只去安全的區域
    const tg = missionTGo(h, { z }), end = Math.min(17.5, DAY_OUT_BACK - tg - .25); if (end - (7 + tg) >= 3) return { z, end }; }
  return null;
}
function dayOutTick(h, hr){
  const D = h.dayOut;
  if (D) {
    const a = h.act;
    if (D.day !== dk() || !h.mission || ['dead', 'retired', 'left'].includes(a)) { h.dayOut = null; if (a === 'hunt' && h.mission) dayOutBack(h, D); return; }
    if (a === 'dying') return;
    if (a === 'bed' || (h.bedDays || 0) > 0 || a === 'gone') { dayOutMiss(h); return; }
    if (a === 'hunt' && !offline) { if (hr >= D.end && !GWIN) { huntBanner(h); goHome(); if (chance(.5)) say(pickS(['今天先打到這裡，回去準備上工', '該回去了，晚上還有工作'])); } return; }
    if (offline || (inVil(h) && !h.leg) || hr >= DAY_OUT_BACK + .3) dayOutBack(h, D);   // 回到村子（或來不及了）→ 回到夜間任務的作息
    return;
  }
  if (offline || h.act !== 'mission' || !nightJob(h.mission) || mPhase(h) !== 'free' || hr < 6.5 || hr >= 9 || h.dayPick === dk() || qNoHunt() /* §F3-序-洞：排進副本的那週、留下來養的那週不打怪 */) return;
  h.dayPick = dk();
  const P = dayOutPlan(h); if (!P) return;
  const Z = ZONES[P.z]; h.dayOut = { day:dk(), end:P.end }; h.dayHunt = dk(); startHunt(P.z);
  sys(`${h.name}晚上才上工，白天自己去${Z.n}打怪（${fmtH(P.end)} 收工）`);
  if (chance(.6)) say(pickS([`晚上才上工，白天先去${Z.n}打一下`, `白天閒著也是閒著，去${Z.n}賺點錢`, `去${Z.n}活動一下身體，晚上前回來`]));
}
function dayOutBack(h, D){
  h.dayOut = null; h.act = 'mission'; h.zone = -1; h.target = null; h.fighting = false; h.leg = null;
  if (offline || !inVil(h)) { h.x = GX; h.y = GY; }
  h.tx = GX; h.ty = GY;
  if (h.mission && h.sta < 35 && chance(.6)) h.mission.tired = 1;
}
function dayOutMiss(h){ const o = h.mission; h.dayOut = null; h.mission = null; if (!o) return;
  if (o.ug) { if (typeof ugSkipped === 'function') ugSkipped(o); return; }
  if (vsBiz(o)) gvFail(o, 'lose');   // §F3-發-貴、地：沒去成照打輸算
  repAdd(-3, '勇者白天打怪受傷，晚上的工作開天窗'); ev('bad', '缺席', `${h.name}白天打怪受了傷，晚上的「${o.n}」去不了了`); }
function dayOutTired(h, o){ if (offline) return;
  if (o.tired === 2) { if (!o.ug && o.fame) addFame(-Math.round(o.fame * .5)); adj('mood', -4);   // v21.63：委託中累倒，跟白天打怪沒關係，話分開
    ev('warn', '太累了', `${h.name}做到一半累倒，「${o.ug ? '晚上的工作' : o.n}」出了不少錯${o.ug ? '' : '（名聲少拿一半）'}`); say(pickS(['……做到後面，整個人都沒精神', '好累……下次讓我先休息再出門'])); return; }
  if (!o.ug && o.fame) addFame(-Math.round(o.fame * .5)); adj('mood', -4);
  ev('warn', '太累了', `${h.name}白天打怪打太累，「${o.ug ? '晚上的工作' : o.n}」一直出錯${o.ug ? '' : '（名聲少拿一半）'}`); say(pickS(['……白天打太久了，晚上整個人都沒精神', '好累……下次白天不要跑那麼遠'])); }

// ================= v18.22：吃飯、洗澡（開發者 11/30 21:07「勇者會正常吃飯，正常洗澡」） =================　§B5 §I4-9
// 早餐 6:00～6:36、午餐 12:00～12:36（在野外打怪時坐下吃便當）、晚餐 18:00～18:42（要去酒館的在酒館吃）、洗澡 21:54～22:30（睡前）
const MEAL_T = { bf:[6, 6.6], lunch:[12, 12.6], dn:[18, 18.7], bath:[21.9, 22.5] };
const inT = (hr, k) => hr >= MEAL_T[k][0] && hr < MEAL_T[k][1];
const TAV_LZ = ['drink', 'chat', 'tchat', 'date'];
// §夜-3-2（方絢 1/1「全部照建議改」）：18:00 以後還在村外、沒吃到晚餐的，回到家補吃一頓（0.7 小時；21:48 以後才到家的直接洗澡睡覺）。h.noDn＝哪一天，meals.dnAt＝幾點坐下
const dnHome = (h, hr) => { if (h.noDn !== dk()) return false; const m = h.meals && h.meals.d === dk() ? h.meals : {}; return m.dn ? m.dnAt != null && hr >= m.dnAt && hr < m.dnAt + .7 : hr >= 18 && hr < 21.8; };
const dnLate = h => { const hr = hourOf(); return dnHome(h, hr) || !!(errDay(h) && h.err.end) && hr >= 18 && hr < Math.min(MEAL_T.bath[0], h.err.end + .7); };   // 下班先去買東西那天，晚餐延後
function routineNow(h){ try {
  if (!h || offline || h !== H() || typeof rfDay === 'function' && rfDay(h) /* §F3-洞-裂 */ || ['bed', 'gone', 'private', 'visit', 'dead', 'retired', 'left', 'dying', 'train'].includes(h.act)) return null;
  if (tourRound() >= 0 || vCarry() || bigWait(h) || (typeof ltrWait === 'function' && ltrWait(h)) || (typeof CKB !== 'undefined' && CKB.wait && CKB.wait(h))) return null;   /* v21.10：在事務所門口等你，就不算在吃飯 */
  const hr = hourOf(), hm = heroMap(h);
  if (hm !== 'vil') return h.act === 'hunt' && h.zone >= 0 && inT(hr, 'lunch') && !h.target && !GWIN && !gateHm(h) /* 剛打贏守門：先演勝利畫面，不坐下吃便當 */ && h.gbDk !== dk() /* 打守門那天出門前在村口吃過了（daily.js gbento） */ ? 'lunch' : null;
  if (h.act === 'hunt' && hr >= huntWake(h)) return null;   // §夜-3d：傍晚做完村裡的工作正要出村，還在村裡走的那段不算在家吃晚餐
  if (h.act === 'mission' && h.mission) { const ph = mPhase(h); if (ph === 'work' || ph === 'slot' || ph === 'nout') return null; if (h.mission.ug && hr >= 19) return null; }
  if (h.act === 'drink' && hr >= 19) return null;
  if (inT(hr, 'bf') && h.noBf !== dk()) return 'bf';   // v23.06：開場答完第一題直接去草原，那天不回家吃早餐（tut1.js QH.t1Ask）
  if (errOn(h)) return null;   // v21.73：先買完東西再吃晚餐
  if (hr < 22 && lzOn(h) && (S.lz.k === 'eat' || S.lz.k === 'grave' || S.lz.vs)) return null;   // v21.55：在朋友家吃、約了過招，不先回家
  const z0 = lzOn(h), bz = z0 && z0.k === 'boss' && !z0.done && hr < 22 ? z0 : null;   // v21.95（開發者 12/15「跟玩家約好吃飯，一起走進酒館，但又走回家吃晚餐」）：跟你約好的那晚，晚餐就在酒館吃；約散步就邊走邊散，不先回家；22:00 結束前也不回家洗澡
  if (bz && bz.dk === 'walk') return null;
  if (inT(hr, 'dn') || (!lzBoss(h) && dnLate(h))) return bz || lzTavK(S.lz) ? 'dnT' : 'dn';   // v23.07：只有在酒館做的休閒才在酒館吃（原本找朋友聊天、約會也走去酒館吃，聊到一半被叫走）
  if (inT(hr, 'bath') && !bz && !(S.lz && TAV_LZ.includes(S.lz.k) && hr < 22.5 && S.lz.k === 'drink')) return 'bath';
  return null; } catch (e) { return null; } }
function routineTxt(h){ if (typeof otMealPh === 'function' && otMealPh(h) && (h.mission || h.act === 'hunt')) return otMealPh(h) === 'gripe' ? '坐在路邊不想走' : `在${ZONES[h.mission ? h.mission.z : h.zone].n}生火吃${hourOf() < 12 ? '早餐' : '晚餐'}`;   // v22.42
  const r = routineNow(h); if (!r) return ''; if (r === 'lunch') return `在${ZONES[h.zone].n}吃午餐`; { const z = lzOn(h); if (r === 'dnT' && z && z.k === 'boss') return LZ.boss.txt(z); }   // v21.95：跟你約的那晚，上面寫「和老闆一起吃飯」
  return { bf:'在家吃早餐', dn:'在家吃晚餐', dnT:'在酒館吃晚餐', bath:'在家洗澡' }[r]; }
// v18.24（11/30 21:45 開發者「讓吃飯有意義」）：每餐一次——早餐、晚餐體力 +3，午餐體力 +6，洗澡壓力 −3、心情 +2（離線也照時間算）
const MEAL_FX = { bf:h => adj('sta', 3), lunch:h => { adj('sta', 6); if (typeof maxMp === 'function') { const M = maxMp(h); h.mpv = Math.min(M, (h.mpv ?? M) + M * .2); } } /* v18.25：午餐也回 2 成魔力 */, dn:h => adj('sta', 3), dnT:h => adj('sta', 3), bath:h => { adj('stress', -3); adj('mood', 2); } };
function mealTick(h){ if (!h || h !== H()) return; const hr = hourOf();
  let k = offline ? null : routineNow(h);
  if (!offline && hr >= 18 && hr < 21.8 && h.noDn !== dk() && heroMap(h) !== 'vil' && !(h.meals && h.meals.d === dk() && h.meals.dn)) h.noDn = dk();   // 到了晚餐時間人還在外面（dnHome）
  if (offline && !['bed', 'gone', 'private', 'visit', 'dead', 'retired', 'left', 'dying', 'train'].includes(h.act)) {
    const work = h.act === 'mission' && h.mission && !(typeof isFight === 'function' && isFight(h.mission)) && ['work', 'slot', 'nout', 'nwork'].includes(mPhase(h));   // v21.32（清單 122）：離線停在要打的委託上＝沒在工作，照常吃飯洗澡
    if (inT(hr, 'lunch') && h.act === 'hunt') k = 'lunch'; else if (!work && inT(hr, 'bf')) k = 'bf'; else if (!work && inT(hr, 'dn')) k = 'dn'; else if (!work && inT(hr, 'bath') && h.act !== 'drink') k = 'bath'; }
  if (!k) return; const m = h.meals && h.meals.d === dk() ? h.meals : (h.meals = { d:dk() })   /* v21.47：吃飯洗澡的效果每週各一次（原本一個月一次） */, kk = k === 'dnT' ? 'dn' : k;
  if (m[kk]) return; m[kk] = 1; if (kk === 'dn') m.dnAt = hr; MEAL_FX[k](h); }
// 午餐開始時說一句（一天一次）
function lunchSay(h){ if (h.lunchD === dk()) return; h.lunchD = dk(); if (chance(.6)) say(voLine('lunch', { b:pick(['飯糰', '燉肉', '烤餅', '醃菜炒飯']) })); }
// 便當（世界座標，勇者腳邊）
function drawBento(x, y, now){ FD(MEAL_FS.bento(), x - 1, y + 1);   // §動-村-7 v23.01：便當外框兩格；飯糰一口一口送到嘴邊
  const c = now % 3000; if (c < 1600) { const t = Math.min(1, c / 500), up = c < 1200 ? t : Math.max(0, 1 - (c - 1200) / 400); FD(MEAL_FS.onigiri(), Math.round(x + 1 - 5 * up), Math.round(y - 1 - 2 * up)); }
  else if (Math.floor(now / 400) % 3 === 0) { ctx.globalAlpha = .6; pR(x + 2, y - 7, 1, 2, '#ffffff'); ctx.globalAlpha = 1; } }

// ================= v17.90：蹲下、夜間巡邏、抓小偷、釣魚 =================　§A3-9 §夜-2
function heroCrouch(h, now){ if (skOn(h)) return skCrouch(h, now);   // §F4-找：找東西的委託，翻的時候才蹲
  const s = SCN; if (!s || s.off || !s.work || h !== H() || h.act !== 'mission') return false;
  return Math.abs((h.tx ?? h.x) - h.x) < .6 && Math.abs((h.ty ?? h.y) - h.y) < .6 && Math.floor(now / 700) % 2 === 0; }   // 到了採集點：一蹲一起
const lzAt2 = (h, k) => { const z = lzOn(h); return !!z && z.k === k; };
const NIGHT_AG = ['patrol', 'guardWh', 'bouncer', 'graveWatch'];   // v21.17：夜班都提燈
const patrolOn = h => h.act === 'mission' && h.mission && NIGHT_AG.includes(h.mission.ag) && mPhase(h) === 'slot' && hourOf() >= 20;
let CH = null;   // 抓小偷的追逐（×1 時 6.5 秒；v17.93 跟著遊戲速度走，CH.e＝已演的毫秒）
function chaseTick(h, hr, now){
  if (offline || fstPend() /* 新來的第一天先演完，才會碰到小偷 */) return;
  if (!S.chR || S.chR.day !== dk()) { const pat = h.act === 'mission' && h.mission && h.mission.ag === 'patrol'; S.chR = { day:dk(), at:pat ? rand(20.5, 25) : rand(9, 19), go:chance(pat ? .35 : .04) }; }
  if (CH) { if (CH.e > 6500) { CH = null; thiefCaught(h); renderAll(); } return; }
  if (!S.chR.go || S.chR.done || hr < S.chR.at || hr >= 26) return;
  if (busyAway(h) || (typeof famQuiet === 'function' && famQuiet(h))) return;   // 方絢 12/22 家裡來信：人在老家還在村子抓小偷；剛回來那週也不追
  if (heroMap(h) !== 'vil' || V.inside || V.x == null || V.exiting || V.mv || sleeping() || vCarry()) return;
  const ok = S.npcs.filter(n => n.alive && !n.dark && !['rival', 'rival2'].includes(n.role));
  S.chR.done = 1; CH = { t0:now, e:0, x0:clamp(V.x, 80, VW - 200), vic:ok.length ? pick(ok).id : null }; }
// 追逐中勇者的位置：小偷搶完往右跑，勇者跟在後面，最後撲倒
function chasePos(now){ const p = CH.e / 1000, k = clamp((p - .8) / 4.2, 0, 1);
  return { p, hx:CH.x0 + k * 120, tx:CH.x0 + 22 + k * 124 + (p > 5 ? 4 : 0), run:p > .8 && p < 5 }; }
function chaseDraw(now){ if (!CH) return; const c = chasePos(now), y = V_WALK, v = CH.vic && npc(CH.vic);
  if (v) { const vx = CH.x0 - 22; drawSprite(ctx, v, vx, y, false, now, { moving:false, left:false, noEmo:true }); if (c.p < 4) emoAt('驚訝', vx, y - 22, now - CH.t0); }
  if (c.p < 5) { rPerson('hood', c.tx, y + 1, false, null, c.run ? Math.floor(now / 120) % 2 : 0); pR2(c.tx + 4, y - 10, 5, 5, '#3f2631'); pR2(c.tx + 5, y - 9, 3, 3, '#9a7a5a'); }   // 抱著錢袋
  else { const cv = rideCanvas('hood', 'room'); ctx.save(); ctx.translate(c.tx, y); ctx.rotate(Math.PI / 2); ctx.drawImage(cv, -cv.width, -Math.floor(cv.width / 2)); ctx.restore();   // 跌倒、錢袋掉地上
    pR2(c.tx + 10, y - 4, 6, 5, '#3f2631'); pR2(c.tx + 11, y - 3, 4, 3, '#9a7a5a'); pR2(c.tx + 12, y - 2, 2, 1, '#f7c94a'); }
  if (c.run) { for (let i = 0; i < 3; i++) pR2(c.tx - 14 - i * 2, y - 8 + i * 3, 6, 1, 'rgba(255,255,255,.6)'); if (Math.floor(now / 1500) % 2 === 0) emoAt('生氣', c.hx, y - 22, now % 1500); } }
// 夜間巡邏：勇者手上的提燈照出一圈光
// 提燈的光（畫在夜色之後，螢幕座標）
function patrolLight(now){ const h = H(); if (!patrolOn(h) || heroMap(h) !== 'vil' || V.inside || V.x == null) return; const wx = V.x + (V.left ? -7 : 7), wy = (V_WALK + VOFF[V.t || 0]) - 6, f = .85 + .15 * Math.sin(now / 180);
  const x = 180 + (wx - cam.x) * cam.z, y = SH / 2 + (wy - cam.y) * cam.z, r = 40 * cam.z; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, `rgba(255,200,110,${.5 * f})`); g.addColorStop(1, 'rgba(255,200,110,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, r, r * .7, 0, 0, 7); ctx.fill(); ctx.restore(); }
function patrolDraw(now){ const h = H(); if (!patrolOn(h) || heroMap(h) !== 'vil' || V.inside || V.x == null) return; const x = V.x + (V.left ? -7 : 7), y = (V_WALK + VOFF[V.t || 0]) - 9, f = .85 + .15 * Math.sin(now / 180);
  pR2(x - 2, y - 3, 5, 7, '#3f2631'); pR2(x - 1, y - 2, 3, 5, '#fadc6e'); pR2(x - 1, y - 4, 3, 1, '#8b9bb4'); }
// 釣魚：池塘（12/16 搬到廣場右後方，池水 pondBack 跟房子一起畫在人後面；釣竿浮標 pondDraw 畫在人前面），勇者蹲在岸邊甩竿，浮標上下動，偶爾沉下去＋驚訝
// v19.42（定案草圖 02-01 村莊三層第四版）：瀑布（山丘流下來、穿過台地、落進大街前面的池塘）、公會門口的委託板、診所右邊往大街的階梯式草坡、大街上的柵欄小樹乾草、最前面一排圓樹叢
function vilExtras(now){ if (typeof CKB !== 'undefined' && CKB.brBack) CKB.brBack(now); }   // §惡-7-1 村口路邊的小溪和石橋（crook.js）
function vilHedge(now){}   // v19.49：大街前面的圓樹叢拿掉（開發者 02:51）
// 12/16：池塘搬到廣場右後方（路後面的草地上，跟房子同一排、畫在人後面），外框兩格粗、水面會閃、兩邊蘆葦會晃；小窗（agwalk.js）也用這個畫
function pondBack(g, cx, gy, now){ if (typeof lgBush === 'function') try { lgBush(g, cx, gy, now); } catch (e) {}   /* §I2-3i-釣 岸邊那叢止血草 */ const cy = gy - 6, sw = Math.round(Math.sin(now / 700)), gl = Math.floor(now / 900) % 3;
  g.fillStyle = '#3f2631'; g.beginPath(); g.ellipse(cx, cy, 22, 6.5, 0, 0, 7); g.fill(); g.fillStyle = '#4082c8'; g.beginPath(); g.ellipse(cx, cy, 20, 4.5, 0, 0, 7); g.fill();
  g.fillStyle = '#549cdc'; g.beginPath(); g.ellipse(cx + 2, cy + 1, 13, 2.6, 0, 0, 7); g.fill(); g.fillStyle = '#bee6fa'; g.fillRect(cx - 10 + gl * 2, cy - 1, 4, 1); g.fillRect(cx + 6 - gl, cy + 1, 3, 1);
  [[cx - 21, 0], [cx + 12, 1]].forEach(([x, k]) => { for (let i = 0; i < 3; i++) { const hh = 8 + (i + k) % 2 * 3; g.fillStyle = '#2a5a2a'; g.fillRect(x + i * 2 + (i === 1 ? sw : 0), cy - hh, 2, hh); g.fillStyle = '#6aa84a'; g.fillRect(x + i * 2 + (i === 1 ? sw : 0), cy - hh, 1, hh - 1); } g.fillStyle = '#8a5a34'; g.fillRect(x + 2 + sw, cy - 12 - k * 2, 2, 3); }); }
function pondDraw(now, g = ctx){ const h = H(); if (!lzAt(h, 'fish')) return; const cx = VD.pond + 14, cy = V_BASE + VOFF[VT.pond || 0] - 4, hw = 180 / cam.z; if (g === ctx && Math.abs(cx - cam.x) > hw + 40) return;   // 釣竿和浮標（畫在人前面）；池水本身在 vilProp 跟房子一起畫；左上小格子也用這個畫（g）
  if (typeof lgHerbDraw === 'function' && lgHerbDraw(now, g, h)) return;   // §I2-3i-釣 岸邊的草叢；他去採的那幾秒釣竿放在地上（lzgrow.js）
  if (typeof llOn === 'function' && llRod(now, g)) return;   // §I2-3f 釣到東西那段（lzlife.js）
  const [x, y] = villagePos(h), hx = x + 6, hy = y - 8, bx = cx + 2, by = cy - 1 + Math.round(Math.sin(now / 420)), P = (X, Y, w, q, c) => { g.fillStyle = c; g.fillRect(Math.round(X), Math.round(Y), w, q); };
  g.strokeStyle = '#8a5a3a'; g.lineWidth = 1; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + 13, hy - 12); g.stroke(); g.strokeStyle = 'rgba(240,240,240,.85)'; g.beginPath(); g.moveTo(hx + 13, hy - 12); g.lineTo(bx, by - 1); g.stroke();
  P(bx - 1, by - 2, 3, 2, '#e84537'); P(bx - 1, by, 3, 1, '#f4eee0'); }
// 鏡頭：村子永遠讓整條街的高度剛好塞滿畫面，左右跟著勇者（或玩家滑到的地方）
function vilCam(h, hm, now){
  const z = SH / VH, panning = V.pan != null && ((V.drag && V.drag.moved) || now - V.panT < 3500);
  if (!panning) V.pan = null;
  const x = panning ? V.pan : hm === 'vil' && V.x != null ? villagePos(h)[0] : VD.office;
  return [x, hm === 'vil' ? villagePos(h)[1] - 20 : VH / 2, z];
}
// v21.38（開發者 12/11 晚，清單 137）：拿掉手指左右滑（鏡頭一直跟著他、留在他的場景）；改成雙指放大縮小（電腦用滾輪），以他為中心，最小就是原本的大小，放開後維持
let UZ = 1; try { UZ = clamp(+localStorage.getItem('gy_zoom') || 1, 1, 3); } catch (e) {}
const PTS = new Map(); let PINCH = null;
const uzSet = v => { UZ = clamp(v, 1, 3); try { localStorage.setItem('gy_zoom', UZ.toFixed(2)); } catch (e) {} };
cv.style.touchAction = 'none';
cv.addEventListener('wheel', e => { e.preventDefault(); if (V.look) return; uzSet(UZ * (e.deltaY < 0 ? 1.1 : 1 / 1.1)); }, { passive:false });
['gesturestart', 'gesturechange', 'gestureend'].forEach(k => document.addEventListener(k, e => e.preventDefault()));   // iPhone 自己的雙指縮放整頁：擋掉，交給遊戲
cv.addEventListener('pointerdown', e => { PTS.set(e.pointerId, [e.clientX, e.clientY]); if (PTS.size === 2) { const [a, b] = [...PTS.values()]; PINCH = { d0:Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, z0:UZ }; } });   // v20.62（開發者「在村子亂點畫面，會一直跳來跳去」）：只按一下還沒滑時 V.pan 是空的，鏡頭被拉到村子最左邊 → 要真的滑了才算在拖
cv.addEventListener('pointermove', e => { if (!PTS.has(e.pointerId)) return; PTS.set(e.pointerId, [e.clientX, e.clientY]); if (PINCH && PTS.size === 2 && !V.look) { const [a, b] = [...PTS.values()]; uzSet(PINCH.z0 * Math.hypot(a[0] - b[0], a[1] - b[1]) / PINCH.d0); V.noClick = performance.now(); } });
const vEnd = e => { PTS.delete(e.pointerId); if (PINCH && PTS.size < 2) { PINCH = null; V.noClick = performance.now(); } V.drag = null; };
cv.addEventListener('pointerup', vEnd); cv.addEventListener('pointercancel', vEnd); cv.addEventListener('pointerleave', vEnd);
// v19.3：三層村子的地形（照 tiers4：階梯式草坡、泥土路邊長草、商業區鋪石；只用 Kenney 顏色、外框 #3f2631）
const VC = { sky0:'#a7cdea', sky1:'#cfe3f2', mt:'#b4cbe0', mt2:'#c4d6e8', g:'#76a94f', g2:'#62943f', gd:'#557f37', dirt:'#c9a571', dirt2:'#b08a5e', spot:'#c49a68', st:'#a8a29b', st2:'#8f8a84', ol:'#3f2631', tree:'#97c793', tree2:'#7fb77a', treeO:'#747777' };   // v19.44：照開發者 12/6 02:24 傳的參考圖（02-02）的顏色
const tierX = t => t === 0 ? [0, VW] : t === 1 ? [-30,   /* v19.44：左邊一路是草坡，不露天空 */ Math.max(VSTAIR[0].hi - 30, ...VSLOTS.filter(b => b.t === 1).map(b => b.x + b.w)) + 70] : [Math.min(...VSLOTS.filter(b => b.t === 2).map(b => b.x)) - 40, VSTAIR[1].hi + 34];
const TIERX = [0, 1, 2].map(tierX);
function vilSky(now){ const y0 = VTOP - 120, y1 = V_BASE + VOFF[2]; const g = ctx.createLinearGradient(0, y0, 0, y1 + 60); g.addColorStop(0, VC.sky0); g.addColorStop(1, VC.sky1); ctx.fillStyle = g; ctx.fillRect(-240, y0 - 1200, WW + 260, VH - y0 + 1200);   /* v19.63：往上鋪滿，鏡頭往上看不會有接縫 */   /* v19.29：天空往右鋪到整張地圖（原本只到村子尾巴，村口到草原之間上面沒畫，露出深色底） */ ctx.fillStyle = '#4a352e'; ctx.fillRect(VW - 20, VH, ZONES[0].rect0[0] - VW + 24, 3 * DH + 400);   /* 村口到草原之間的地底也補土色 */
  ctx.fillStyle = VC.mt; ctx.beginPath(); ctx.moveTo(-240, y1 + 30); for (let x = -240, i = 0; x <= VW + 400; x += 420, i++) ctx.lineTo(x + 210, y1 - 120 - (i * 53 % 60)), ctx.lineTo(x + 420, y1 + 10); ctx.lineTo(VW + 400, VH); ctx.lineTo(-240, VH); ctx.fill();   // v19.44：參考圖是幾座大的淡藍山
  ctx.fillStyle = '#fff'; [[60, 40], [330, 24], [620, 46], [900, 30]].forEach(([x, dy]) => { const cx = (x - now / 900) % (VW + 80) + 40, cy = VTOP + dy; ctx.fillRect(cx, cy, 26, 6); ctx.fillRect(cx + 5, cy - 4, 15, 4); }); }
const VTREE = {};   // v19.47（開發者 12/6 02:38「背景後面的樹是較暗的，呈現遠景的感覺，加點模糊也可以」）：森林的樹先暗化、淡淡糊一點再存起來
function vTree(n, t){ const k = n + t; if (VTREE[k]) return VTREE[k]; const src = rideCanvas(n, 'wild'), c = document.createElement('canvas'); c.width = src.width + 2; c.height = src.height + 2; const g = c.getContext('2d');
  if ('filter' in g) g.filter = `blur(${t === 2 ? .7 : .45}px)`; g.drawImage(src, 1, 1); g.filter = 'none'; g.globalCompositeOperation = 'source-atop'; g.fillStyle = t === 2 ? 'rgba(52,78,92,.42)' : 'rgba(40,62,56,.34)'; g.fillRect(0, 0, c.width, c.height); return VTREE[k] = c; }
function vilTrees(x0, x1, y, t){   // v19.45：跟野外森林後排同一套（treeD 深、treeM 中），兩排錯開；v19.47 暗化＋淡淡糊，越高的層越淡越遠
  try { const put = (n, x, b) => { const cv = vTree(n, t); VG.drawImage(cv, Math.round(x) - 1, Math.round(b) - cv.height + 1); };
    for (let i = 0, x = x0 - 6; x < x1; x += 13, i++) put(['treeD', 'treeD', 'atreeD', 'treeD', 'streeD'][i % 5], x, y - 6 + (i * 5) % 7);
    for (let i = 0, x = x0 + 4; x < x1; x += 17, i++) put(['treeM', 'streeM', 'treeM', 'atreeM', 'treeM', 'satreeM'][i % 6], x, y + 2 + (i * 3) % 5); } catch (e) {} }
// v19.49（開發者 12/6 02:51）：山丘的陰影改成像素畫法（一條一條色帶＋格子混色），比較深、遊戲裡看得出來；台地、山丘的右端不是一刀切，是圓圓地一階一階降到下面那層
const TIER_G = ['#76a94f', '#82b45c', '#8ebd6b'];
function pxBands(x0, x1, y, bands){ bands.forEach(([c, h, dith]) => { VG.fillStyle = c; if (!dith) VG.fillRect(x0, y, x1 - x0, h); else for (let yy = 0; yy < h; yy++) for (let x = x0 + ((yy + (y | 0)) % 2); x < x1; x += 2) VG.fillRect(x, y + yy, 1, 1); y += h; }); return y; }
function vilTier(t, now){ const x0 = Math.min(TIERX[t][0], -220), x1 = TIERX[t][1],   /* v19.54：鏡頭一直在勇者中間，村子左邊再往外補一段草坡和路 */ back = V_BASE + VOFF[t] - 10, bot = t ? V_BASE + VOFF[t - 1] - 8 : VH, G = TIER_G[t], D = k => monMix(G, '#1e3a14', k);
  if (t > 1) vilTrees(x0 - 6, x1 + 6, back + 2, t);   // 樹只在最上面山丘後面（v19.51 開發者 03:01「第二層（台地）背景不要樹」；大街 02:51 也不要）
  VG.fillStyle = G; VG.fillRect(x0, back, x1 - x0, bot - back);
  if (t > 0) { const R = 6, N = Math.ceil((bot - back) / R); for (let i = 0; i < N; i++) { const yy = back + i * R, q = i / Math.max(1, N - 1), ww = Math.round(6 + 64 * Math.sin(q * Math.PI / 2)); VG.fillStyle = G; VG.fillRect(x1, yy, ww, Math.min(R, bot - yy)); VG.fillStyle = D(.35); VG.fillRect(x1 + ww - 2, yy, 2, Math.min(R, bot - yy)); VG.fillStyle = monMix(G, '#ffffff', .12); VG.fillRect(x1 + ww - 10, yy, 8, 1); } }   // 右端：一階一階圓圓地降下去
  const edgeAt = y => { if (t === 0) return x1; const N = Math.ceil((bot - back) / 6), i = clamp(Math.floor((y - back) / 6), 0, N - 1); return x1 + Math.round(6 + 64 * Math.sin(i / Math.max(1, N - 1) * Math.PI / 2)) - 2; };   // §美-1 v23.09（第 4 條）：這一排山坡的右邊到哪裡——陰影跟著圓圓的坡邊走，不再直直切掉
  const bandE = (y, bands) => bands.forEach(([c, h, dith]) => { VG.fillStyle = c; for (let yy = 0; yy < h; yy++, y++) { const xe = edgeAt(y); if (!dith) VG.fillRect(x0, y, xe - x0, 1); else for (let x = x0 + ((yy + (y | 0)) % 2); x < xe; x += 2) VG.fillRect(x, y, 1, 1); } });
  if (t < 2) (t ? bandE : (y, b) => pxBands(x0, x1, y, b))(back, [[D(.45), 2], [D(.3), 2], [D(.3), 2, 1], [D(.15), 3, 1]]);   // 後面那層山丘的坡腳壓在這層上面：一條陰影
  if (t > 0) akGrassShade(VG, x0, edgeAt, back + 44, bot - 4, G, t); else akGrassShade(VG, x0, () => VW - 4, back + 10, V_BASE - 2, G, 5);
  { const FL = ['#ffffff', '#fac846', '#f49696', '#badaf6', '#ffec96'], H2 = bot - back - 14; if (H2 > 6) for (let x = x0 + 3, i = 0; x < x1; x += 2.5, i++) {   // v19.51（開發者 03:01「山丘上有小花小草的小點點」）：草坡上撒小草、小花（像素點）
      const r = ((Math.round(x * 4) * 9301 + t * 4973 + i * 131) % 9973) / 9973, yy = Math.round(back + 10 + ((i * 7919 + t * 31) % 997) / 997 * H2); x = Math.round(x);
      if (r < .55) { VG.fillStyle = D(.32); VG.fillRect(x, yy, 1, 2); VG.fillRect(x + 2, yy - 1, 1, 3); }   // 小草
      else if (r < .8) { const c = FL[i % FL.length]; VG.fillStyle = c; VG.fillRect(x, yy - 1, 1, 1); VG.fillRect(x - 1, yy, 3, 1); VG.fillRect(x, yy + 1, 1, 1); VG.fillStyle = '#fac846'; VG.fillRect(x, yy, 1, 1); }   // 小花
      else { VG.fillStyle = monMix(G, '#ffffff', .25); VG.fillRect(x, yy, 1, 1); } } }
  for (let x = x0 + 4; x < x1; x += 17) { const yy = back + 14 + (x * 7 % (bot - back - 20 > 0 ? bot - back - 20 : 10)); VG.fillStyle = D(.25); VG.fillRect(x + (x * 13 % 11), yy, 2, 2); VG.fillRect(x + (x * 13 % 11) + 3, yy - 2, 1, 2); if (x * 11 % 5 === 0) { VG.fillStyle = VC.spot; VG.fillRect(x + 2, yy + 5, 8, 2); VG.fillRect(x + 4, yy + 4, 4, 1); } }
  if (t === 0) { VG.fillStyle = VC.st; VG.fillRect(x0, V_BASE + 2, VW - x0, VROAD_B - V_BASE - 2); VG.fillStyle = VC.st2; for (let y = V_BASE + 5; y < VROAD_B; y += 5) for (let x = x0 + (y / 5 % 2) * 5; x < VW; x += 10) VG.fillRect(x, y, 8, 1); VG.fillStyle = VC.dirt2; VG.fillRect(x0, VROAD_B, VW - x0, 1.5);
    VG.fillStyle = G; VG.fillRect(-240, VROAD_B + 1.5, VW + 260, VH - VROAD_B + 30); pxBands(-240, VW + 20, VROAD_B + 1.5, GRASS_SH ? [[D(.42), 2], [D(.3), 2], [D(.3), 2, 1], [D(.18), 3], [D(.18), 3, 1]] : [[D(.3), 2], [D(.15), 2, 1]]); akGrassShade(VG, -240, () => VW + 18, VROAD_B + 14, VH - 4, G, 9); return; }   // 大街前面：草地（不放樹叢）
  const gy = V_BASE + VOFF[t] + 2, py = gy, ph = VROAD_B - V_BASE - 2, cx0 = (g0 => g0 && g0.t === t ? g0.x - 20 : x1)(VSLOTS.find(b => b.k === 'guild'));
  VG.fillStyle = VC.dirt; VG.fillRect(x0 + 4, py, cx0 - x0 - 4, ph);   // 建築腳下的路
  if (cx0 < x1) { VG.fillStyle = VC.st; VG.fillRect(cx0, py, x1 - cx0 - 4, ph); VG.fillStyle = VC.st2; for (let y = py + 4; y < py + ph; y += 5) for (let x = cx0 + ((y / 5 | 0) % 2) * 5; x < x1 - 8; x += 10) VG.fillRect(x, y, 8, 1); }
  VG.fillStyle = VC.dirt2; VG.fillRect(x0 + 2, gy, x1 - x0 - 4, 2); VG.fillRect(x0 + 4, py + ph, x1 - x0 - 8, 2);
  { const H1 = ph + 2, top = cx0 < x1 ? VC.st : VC.dirt, sd = cx0 < x1 ? VC.st2 : VC.dirt2; for (let i = 0; i < H1; i++) { const q = (i + .5) / H1 * 2 - 1, w = Math.round(13 * Math.sqrt(1 - q * q)); VG.fillStyle = i < 2 || i > H1 - 3 ? sd : top; VG.fillRect(x1 - 4, py + i, w, 1); VG.fillStyle = sd; VG.fillRect(x1 - 4 + w, py + i, 2, 1); }   // 路尾收成圓的
    VG.fillStyle = D(.32); [[13, 3], [17, 8], [12, 14], [20, 15]].forEach(([dx, dy]) => { VG.fillRect(x1 + dx, py + dy, 1, 3); VG.fillRect(x1 + dx + 2, py + dy - 1, 1, 4); }); }   // 路尾旁邊幾撮草
  bandE(py + ph + 2, [[D(.5), 2], [D(.4), 3], [D(.4), 2, 1], [D(.28), 4], [D(.28), 2, 1], [D(.16), 5], [D(.16), 3, 1]]);   // 路下面的山丘坡面：深→淺一條一條
}
// v19.52（開發者 12/6 09:46「階梯的陰影畫反了；山丘跟階梯是一體的，所以山丘的層次感也會是一起的」）：
//   土階是踩進山坡裡的，不是凸出來的——影子落在每一階的上緣（上一階的邊擋住光）和兩側的土壁，不畫在右下；
//   階梯跟著山坡一起變暗變亮：靠上面那條路的地方跟山坡一樣深，往下慢慢變亮，經過下一層坡腳那條陰影也一起暗
function hillK(a, y){ const yr = VROAD_B + VOFF[a + 1] + 2, dy = y - yr, back = V_BASE + VOFF[a] - 10, db = y - back;
  let k = dy < 2 ? .5 : dy < 5 ? .4 : dy < 7 ? .34 : dy < 11 ? .28 : dy < 13 ? .22 : dy < 18 ? .16 : dy < 21 ? .1 : 0;   // 跟 vilTier 路下面的色帶同一套
  if (db >= 0 && db < 9) k = Math.max(k, db < 2 ? .45 : db < 4 ? .3 : db < 6 ? .25 : .15);   // 下一層坡腳的陰影
  return k; }
function vilStair(a, S2){ if (!S2) { VSTAIRS[a].forEach(s => vilStair(a, s)); return; } const ylo = V_BASE + VOFF[a] + 2, yhi = VROAD_B + VOFF[a + 1] + 1, n = Math.max(9, Math.round((ylo - yhi) / 7));
  const rnd = i => ((i * 9301 + a * 49297 + 233) % 233280) / 233280, DK = '#1e3a14', sh = (c, y, extra) => monMix(c, DK, Math.min(.85, hillK(a, y) * .9 + (extra || 0)));
  for (let i = 0; i < n; i++) { const k0 = i / n, k1 = (i + 1) / n, cx = S2.lo + (S2.hi - S2.lo) * (k0 + k1) / 2 + Math.round((rnd(i) - .5) * 4), yb = Math.round(ylo + (yhi - ylo) * k0), yt = Math.round(ylo + (yhi - ylo) * k1), h = Math.max(3, yb - yt);
    const w = Math.round((i === 0 || i === n - 1 ? 13 : 9) + rnd(i + 7) * 3), x = Math.round(cx - w / 2), ym = yt + h / 2;
    VG.fillStyle = sh('#c9a571', ym); VG.fillRect(x, yt, w, h);   // 踏面（跟著山坡明暗）
    VG.fillStyle = sh('#8f6a40', yt); VG.fillRect(x, yt, w, 2);   // 上緣：上一階的邊擋住光，影子落在這裡
    VG.fillStyle = sh('#a8804f', yt + 2); VG.fillRect(x, yt + 2, w, 1);
    VG.fillStyle = sh('#d8bb8a', yb - 1); VG.fillRect(x + 1, yb - 1, w - 2, 1);   // 下緣是階的邊，受光亮一點
    VG.fillStyle = sh('#7a5634', ym); VG.fillRect(x - 1, yt, 2, h);   // 左右兩側是踩出來的土壁，暗
    VG.fillStyle = sh('#94703f', ym); VG.fillRect(x + w - 1, yt, 1, h);
    if (rnd(i + 3) > .6) { VG.fillStyle = sh('#9c968e', ym); VG.fillRect(x + 2 + Math.round(rnd(i + 5) * (w - 6)), yt + 3, 3, 2); }   // 偶爾一顆石頭
    const G = TIER_G[a + 1] || TIER_G[a]; VG.fillStyle = sh(G, yt, .3); VG.fillRect(x - 2, yt + 1, 1, 2); VG.fillRect(x + w, yt + (i % 2) + 1, 1, 2); if (i % 3 === 0) VG.fillRect(x + 3, yb - 2, 1, 1); } }   // 邊上的草
// v22.35（開發者 12/16「為什麼玩遊戲手機這麼燙」→ 依建議：鎖每秒 30 次、靜止不畫、背景先畫好存起來；不拿掉任何動畫）：
//   不會動的背景（村子三層的草坡、小花小草、路、階梯、後面的樹；王都的城牆、石板路、石階；草原、森林、荒地的地面和每層的土牆）
//   原本每畫一次就要重畫上萬個小點，改成第一次畫好存成一張圖，之後每次只貼看得到的那一段。會動的（雲、人、怪、煙、晚上的燈）照舊每次畫。
//   BGC[k]＝{ c:存起來的圖, x, y, w, h（世界座標）, k:放大幾倍（村子 2 倍，才放得下半格的線）, key:位置變了就重畫 }
const BGC = {};
function bgCache(id, key, x, y, w, h, k, paint){ let o = BGC[id]; if (o && o.key === key) return o;
  const c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.setTransform(k, 0, 0, k, -x * k, -y * k);
  const old = VG; VG = g; try { paint(); } catch (e) { console.error(e); VG = old; return null; } finally { VG = old; }
  return BGC[id] = { c, x, y, w, h, k, key }; }
function bgBlit(o){ if (!o) return false; const hw = 180 / cam.z, a = Math.max(o.x, Math.floor(cam.x - hw - 24)), b = Math.min(o.x + o.w, Math.ceil(cam.x + hw + 24)); if (b <= a) return true;
  ctx.drawImage(o.c, (a - o.x) * o.k, 0, (b - a) * o.k, o.c.height, a, o.y, b - a, o.c.height / o.k); return true; }   // 只貼畫面裡看得到的那一段
function vilTierDraw(t, now){ const x0 = Math.min(TIERX[t][0], -220), x1 = TIERX[t][1], back = V_BASE + VOFF[t] - 10, bot = t ? V_BASE + VOFF[t - 1] - 8 : VH;
  const L = Math.floor(t ? x0 - 20 : -250), R = Math.ceil(t ? x1 + 80 : VW + 30), T = Math.floor(t === 2 ? back - 130 : VROAD_B + VOFF[t + 1] - 4), B = Math.ceil(t ? bot + 4 : VH + 46);
  const o = bgCache('vt' + t, [L, R, T, B].join(), L, T, R - L, B - T, 2, () => { vilTier(t, now); if (t < 2) vilStair(t); });
  if (!bgBlit(o)) { vilTier(t, now); if (t < 2) vilStair(t); } }   // 存不起來（記憶體不夠）就照原本每次畫
function vilProp(b, gy, now){ const cx = b.x + b.w / 2;
  if (b.k === 'garden') akPut(ctx, akGarden(), cx, gy);   // §美-1 v23.09（畫風檢查第 1 條，方絢 12/22「改」）：菜園、水井、曬衣繩照房子的畫法重畫，外框 2 格
  if (b.k === 'well') { akPut(ctx, akWell(), cx, gy); nameTag(ctx, b.n, cx, gy + 9, 'npc'); }
  if (b.k === 'laundry') akLaundry(b.x, b.w, gy, now);   // 衣服照樣輪流飄
  if (b.k === 'pond') pondBack(ctx, pondCx(b), gy, now);
  if (b.k === 'garden') nameTag(ctx, b.n, cx, gy + 9, 'npc'); }
function drawVillage(now){
  const hr = hourOf(), night = hr >= 20 || hr < 6, bm = night ? (hr >= 23 || hr < 6 ? 'late' : 'night') : 'day', h = H();
  const hw = 180 / cam.z;
  vilHits = [];
  if (WILD_ONLY) gvAway();
  if ((WILD_ONLY || cam.x - hw - 80 > VW) && !(typeof MAPZ !== 'undefined' && vlkOpen())) return;   /* v21.60：小地圖開著時照樣更新誰在哪，黃點才會對 */   // v20.50（試跑量到：人在野外時畫村子每格還要 4 毫秒）：整個村子都在畫面外就不畫
  const shops = S.npcs.filter(n => n.alive && n.shop).slice(0, 4), st = ofStage(), hmS = h.child ? 3 : famRing(h) ? 2 : h.house ? 1 : 0;
  const inV = (x, w) => x + w > cam.x - hw - 30 && x < cam.x + hw + 30;
  if (typeof ydSync === 'function') ydSync(); vilSky(now);
  [2, 1, 0].forEach(t => { vilTierDraw(t, now); if (t === 0) { ctx.fillStyle = TIER_G[0]; ctx.fillRect(-250, VH + 28, VW + 270, 400); }   /* §K-順：大街前面的草地直接鋪到底，不再把畫面最後兩排拉長 */ if (t === 1 && typeof ydBack === 'function') { vbBack(ctx, now); ydBack(ctx, now); } if (t === 0) vilExtras(now);   // v19.46：階梯畫在下面那層的樹後面之後，不被樹擋住
    VSLOTS.forEach(b => { if (b.t !== t) return; const sh = b.k === 'house' ? shops[b.i] : null, gy = V_BASE + VOFF[t] + 2;
      if (!inV(b.x, b.w)) { if (b.k !== 'house' && BFRONT[fName(b.k, b.i, st, hmS)]) vilHits.push({ r:b.r, k:b.k }); return; }
      if (b.k === 'garden' || b.k === 'well' || b.k === 'laundry' || b.k === 'pond') { vilProp(b, gy, now); return; }
      const nm = fName(b.k, b.i, st, hmS), F = BFRONT[nm], im = BFIMG[nm]; if (!F) return;
      const ix = Math.round(b.x + (b.w - F[0]) / 2), iy = gy - F[1]; b.r = [ix, iy, F[0], F[1]];
      if (im && im.complete) ctx.drawImage(im, ix, iy);
      if (b.k === 'office' && typeof officeProps === 'function') officeProps(ix, iy, F[0], F[1], now);
      if (b.k === 'office' && typeof boxCabFixed === 'function') boxCabFixed(Math.round(b.x + b.w / 2) - 26, gy, now);   // §錢-2 87-17：事務所門左邊的藥水櫃（平常關著）   // v19.10（設-5）：蓋了哪些設施，外面就多小東西
      if (b.k === 'clinic' && typeof clinicProps === 'function') clinicProps(ix, iy, F[0], F[1], now);   // v22.16：事務所捐錢，診所外面跟著變（js/office5.js）
      if (b.k === 'smith') { for (let i = 0; i < 3; i++) { const q = (now / 900 + i / 3) % 1; ctx.fillStyle = `rgba(210,210,210,${.55 - q * .55})`; ctx.fillRect(ix + 13 + Math.sin(q * 6) * 2, iy - 1 - q * 20, 3 + q * 3, 3 + q * 3); } smithFire(ix, iy, now); if (typeof smithProps === 'function') smithProps(ix, iy, F[0], F[1], now); }   // v22.35：鐵匠鋪換成跟村子同畫風的圖（開發者 12/16 選甲），煙從新煙囪冒、爐火一閃一閃
      hsBld(b, ix, F, gy, now);   // §I5：住處門口拴他的馬、事務所旁邊拴你的馬、馬廄養退休的馬（horse.js）
      const label = b.k === 'home' ? (HOME_B !== 'home' ? '出租小屋' : `${h.name}${famRing(h) ? '家' : '的家'}`) : b.k === 'office' ? `${agName()}事務所` : sh ? sh.shop.slice(0, 4) : b.k === 'house' ? '' : b.n;
      const hNear = heroMap(h) === 'vil' && V.x != null && !V.inside && (V.t || 0) === t && Math.abs(V.x - (ix + F[0] / 2)) < 30;   /* v21.26：走過去的時候也收（試玩報告「小小楓家」） */   // v20.84（12/8 試跑「鐵 鐵牛 家」）：他站在門牌前面，門牌先收起來，不跟他的名字疊在一起
      if (label && !hNear && !(b.k === 'office' && typeof elvNoTag === 'function' && elvNoTag())) nameTag(ctx, label, ix + F[0] / 2, gy + 9, b.k === 'office' || b.k === 'home' ? 'hero' : 'npc');
      if (sh) vilHits.push({ r:b.r, k:'npc', id:sh.id }); else vilHits.push({ r:b.r, k:b.k, i:b.i }); if ((b.k === 'smith' || b.k === 'office') && typeof stvMark === 'function') { stvMark(ix, iy, F[0], now, b.k); if (b.k === 'smith') stvHiFrame(ix, iy, F[0], F[1], now); } }); if (t === 1 && typeof ydDraw === 'function') ydDraw(ctx, now);   /* §錢-5 他家的院子 */   // v21.55：民宅也點得到
    });
  if (bm !== 'day') { ctx.fillStyle = bm === 'late' ? 'rgba(16,18,48,.45)' : 'rgba(30,30,70,.28)'; ctx.fillRect(cam.x - hw - 40, VTOP - 200, hw * 2 + 80, VH - VTOP + 660); }   // v19.3：晚上整個村子暗一點（正面建築圖沒有夜間版）
  drawVilShow(now); ctx.save(); ctx.translate(0, VOFF[VT.arena]); drawTourShow(now); if (H().act === 'train' || lzAt(H(), 'train')) arenaShow(now, 'train'); if (typeof trkShow === 'function') trkShow(now); /* §I2-3k 試新招的稻草人 */ ctx.restore(); if (H().act === 'strike' || H().act === 'side') plazaShow(now, H().act); drawVilGuests(now); drawEpisode(now);
  // v19.3：左端的河、橋、小山拿掉（三層村子的左邊是菜園和墓園）
  // 村民：各自在工作的地方附近，偶爾去別棟；晚上去酒館
  const WORK = { pupil:'arena', tavern:'tavern', smith:'smith', guild:'guild', gmaster:'guild', merboss:'station', priest:'temple', mayor:'mayor', reporter:'stage', fan:'office', merc:'guild', elder:'temple' };
  const ppl = S.npcs.filter(n => n.role === 'pupil' && n.alive).concat(S.npcs.filter(n => n.role !== 'pupil')).filter(n => n.alive && !n.dark && !['rival', 'rival2'].includes(n.role) && !((n.sick || 0) > dk()));
  // v18.22（11/30 21:07 開發者選 A）：村民走路回家、早上從家裡走出來（原本 20:00、24:00 瞬間消失，6:00 同時冒出來）
  //   早上 6:00～7:00 一個一個出門；19:00～20:00 陸續走回家門口、進門才不見；晚上去酒館的人（酒館老闆、交情 60 以上，最多 4 個）23:24 起散場回家
  const hrV = hourOf(), all16 = ppl.slice(0, 16 + gmCnt() /* §F3-發-長、金：團體補進來的人另外算，不把別人擠掉 */).concat(vcRet(), kidVis()), tavSet = all16.filter(n => !mtSch(n) /* §K2-6-5 伴侶晚上在家 */ && !(H().mtIn === dk() && ghMate(n)) && (n.role === 'tavern' || n.aff >= 60 && !GMP[n.role] /* 公會長、金老闆晚上回自己那裡 */) && !(n.role === 'pupil' && (n.age || 20) < 20)).slice(0, 4).map(n => n.id), HOUSES = VSLOTS.filter(b => b.k === 'house');
  const BW = byeWait(), vSch = (n, i) => n.kidh === 2 ? { door:GX, t:0, o:0, l:n.khr } : n.kidh ? { door:VD.home + 8, t:VT.home || 0, o:9, l:17.5 } : n.ret ? { ...vcDoor(n, HOUSES, i), ...(BYE_HOME && BYE_HOME.id === n.id && BYE_HOME.day === dk() ? { o:6, l:21.5 } : { o:10, l:15.5 }) } : ({ ...vcDoor(n, HOUSES, i), o:mtSch(n) ? MT_O : 6 + (i % 10) * .1, l:n === BW ? 20.5 : mtSch(n) ? MT_L : vcHost(n) ? 17.4 : GMP[n.role] ? GM_END : tavSet.includes(n.id) ? 23.4 + (tavSet.indexOf(n.id) % 4) * .12 : 19 + (i % 10) * .09 });   // v21.55：門口照他真的住哪裡（vcDoor）
  const vis = all16.filter((n, i) => { const sc = vSch(n, i), p = vilPos.get(n.id); if (n.kidh === 2) return !!p && !p.in; if (gmAway(n.id)) { if (p) p.in = 1; return false; }   /* §F3-發-長、金：他在你的事務所等著講故事 */ if (hrV < sc.o) { if (p) p.in = 1; return false; } if (hrV >= sc.l && (!p || p.in || hrV >= sc.l + 1)) { if (p) p.in = 1; return false; } return true; });
  const gIds = guestIds(), dt = Math.min(.1, (now - (V.vt || now)) / 1000); V.vt = now;
  // v17.38：每人固定在自己工作的那棟門口附近，同一棟的人左右錯開；大多待在原地，偶爾去別棟晃一下；走路時互相讓開
  const LANES = [124, 130, 124, 130], homeOf = {}, cnt = {};   // v19.45：只有兩條走道
  vis.forEach((n, i) => { if (n.kidh) { cnt[VD.home + 8] = 1; homeOf[n.id] = [VD.home + 8, 1, VT.home || 0]; return; } const k = WORK[n.role] ? VD[WORK[n.role]] : (H0 => H0[i % H0.length].door)(VSLOTS.filter(b => b.k === 'house')); homeOf[n.id] = [k, cnt[k] = (cnt[k] || 0) + 1, WORK[n.role] ? VT[WORK[n.role]] || 0 : 1]; });   // v19.3：第三個＝在哪一層
  const list = [];
  vis.forEach((n, i) => {
    if (gIds.includes(n.id)) return;   // 在村口迎接、來道謝的村民另外畫
    const [hk, ki] = homeOf[n.id], home = hk + ((ki - 1) - (cnt[hk] - 1) / 2) * 18;
    let p = vilPos.get(n.id);
    const ai = all16.indexOf(n), sc = vSch(n, ai);
    if (!p || p.v !== 177) { p = { v:177, x:home + rand(-4, 4), tx:home, y:LANES[i % 4], ty:LANES[i % 4], w:rand(2, 8) }; vilPos.set(n.id, p); }
    const myT = homeOf[n.id][2]; if (p.t == null) p.t = myT;
    if (p.in) { p.in = 0; p.cl = null; p.t = myT; p.x = sc.door; p.tx = home; p.y = LANES[i % 4]; p.ty = p.y; p.outT = hrV; }   // 從家門口走出來
    p.a = p.outT != null && hrV - p.outT < .1 ? clamp((hrV - p.outT) / .1, 0, 1) : 1;
    // 12/16（開發者「爬樓梯」）：村民換層不再一下跳上去，走到階梯口後沿著階梯一階一階走上（下）去，跟勇者一樣
    if (p.cl && BW === n && hrV > 9.5 && performance.now() - (p.sT || 0) > 1500) p.cl = null;   // §A4：來道別的那位爬到一半，你去看了別處再回來：他早就走到門口了（下面 byeWalk 放過去）
    if (p.cl) { p.sT = performance.now();   /* §A4：還在爬樓梯，不算走到事務所門口（bye.js byeAtDoor） */ const c = p.cl, k = clamp((p.x - c.x0) / ((c.x1 - c.x0) || 1), 0, 1);
      if (k >= .995 || Math.abs(p.x - c.x1) <= 2 /* 下面離目標 2 格內就不再走，不算到的話會卡在最後一階 */) { p.t += c.d; p.x = c.x1; p.y = p.ty = V_WALK; p.cl = null; }
      else { p.tx = c.x1; p.y = p.ty = c.y0 + (c.y1 - c.y0) * k - VOFF[p.t]; list.push([n, p, i]); return; } }
    const climb = (tt, tx2) => { const d = tt > p.t ? 1 : -1, sx = stairOf(d > 0 ? p.t : p.t - 1, d > 0, p.x, tx2), f = d > 0 ? sx.lo : sx.hi, e = d > 0 ? sx.hi : sx.lo; p.tx = f;
      if (Math.abs(p.x - f) < 3) { p.x = f; p.cl = { d, x0:f, x1:e, y0:p.y + VOFF[p.t], y1:V_WALK + VOFF[p.t + d] }; p.tx = e; } };
    const bw = hrV < sc.l ? byeWalk(n, p, home, myT) : null, dst = bw || sc;   // v21.56：走去事務所跟你道別
    if ((hrV >= sc.l || bw) && p.t !== dst.t) climb(dst.t, dst.door);   // v21.55：住在別層的先走到階梯
    else if (bw) p.tx = bw.door;
    else if (hrV >= sc.l) { p.tx = sc.door; p.a = clamp(Math.abs(p.x - sc.door) / 8, 0, 1); if (Math.abs(p.x - sc.door) < 2) { p.in = 1; return; } }   // 走回家，到門口淡出進屋
    else if (night && tavSet.includes(n.id)) { const j = tavSet.indexOf(n.id); if (p.t !== 0) climb(0, VD.tavern); else { p.tx = VD.tavern - 21 + j * 14; p.ty = LANES[j % 2]; } }
    else if (hrV >= 19 && !tavSet.includes(n.id)) { if (GMP[n.role] && p.t === myT && Math.abs(p.tx - home) > 20) p.tx = home; /* 準備回家，不再亂晃；公會長、金老闆（§F3-發-長、金）待得比較晚：在村口道謝完、見面完，先走回自己門口，不能一直站在那裡 */ }
    else if (Math.abs(p.tx - p.x) < 2 && (p.w -= dt) <= 0) { p.w = rand(4, 10); p.tx = Math.random() < .8 || p.t !== myT ? home + rand(-6, 6) : pick(VSLOTS.filter(b => b.t === p.t)).door + rand(-6, 6); }
    list.push([n, p, i]); });
  VC_OUT = new Set(list.map(([n]) => n.id).concat(gIds)); VC_GID = gIds; VC_TAV = tavSet; vcMap(now);   // v21.55
  // 互相讓開：靠太近（左右 14、上下 5 以內）就各自往旁邊推，走路的人換一條線
  list.forEach(([n, p]) => list.forEach(([n2, q]) => { if (n === n2 || p.cl || q.cl || (p.t || 0) !== (q.t || 0)) return; const dx = p.x - q.x, dy = p.y - q.y;
    if (Math.abs(dx) < 14 && Math.abs(dy) < 5) { const push = (dx >= 0 ? 1 : -1) * 6 * dt; p.x += push; if (Math.abs(p.tx - p.x) < 4) p.tx += push; const mv = Math.abs(p.tx - p.x) > 2; if (mv && n.id > n2.id && Math.abs(p.ty - q.ty) < 5) p.ty = LANES[(LANES.indexOf(p.ty) + 1 + LANES.length) % LANES.length] ?? LANES[0]; } }));
  // 誰的名牌要顯示：最近點到的那位，或勇者身邊最近的那位（只有一個，不會疊在一起）
  const hv = heroMap(h) === 'vil' && !V.inside ? villagePos(h)[0] : null, hvy = hv != null ? villagePos(h)[1] : 0;
  // v17.107：村民也讓勇者（原本只互相讓開，常和勇者站在同一格）：靠太近就往旁邊退，要往那邊走的就換一條線
  // v18.1：要從勇者旁邊走過去的人，改走離勇者最遠的那條線繞過去（原本一直被往回推，卡在勇者旁邊走不過去）
  // v21.68（開發者 12/13「勇者會推著村民」）：他在走路時不推人（他走路 50〔12/21〕、推人 30，會一路推著走；讓路的距離照他的速度放大），快走到的人先換到另一條走道讓他過；他站著時才往旁邊退
  if (hv != null && typeof DKB !== 'undefined') list.forEach(([n, p]) => { if (p.cl || !DKB.shy(n) || Math.abs(p.y + VOFF[p.t || 0] - hvy) > 14) return; const dx = p.x - hv; if (Math.abs(dx) < 46) { p.tx = hv + (dx >= 0 ? 1 : -1) * 64; p.w = 4; } });   // §惡-8 阿婆看到他會繞開
  const farLane = () => LANES.reduce((a, b) => Math.abs(b - V.y) > Math.abs(a - V.y) ? b : a);
  const meD = hv != null && ME_F && !ME_F.out && ME_F.at ? ME_F.x + (ME_F.pose ? ME_F.pose.ox || 0 : 0) - hv : 0, lim = dx => meD && Math.sign(dx || 1) === Math.sign(meD) ? Math.abs(meD) + 14 : 15;   // §I2-3j 你站在他旁邊的時候，村民也讓開你那一格
  if (hv != null && V.fa > .5) list.forEach(([n, p]) => { if (p.cl) return; const dx = p.x - hv, Lm = lim(dx);
    if (V.mv || (LZ_W && LZ_W.mv)) { if (Math.abs(p.y + VOFF[p.t || 0] - hvy) < 9 && Math.abs(dx) < 34 * VIL_K && (Math.abs(dx) < 15 || (dx < 0) === !!(V.mv ? V.left : LZ_W.left))) p.ty = farLane(); return; }
    if (Math.abs(dx) < Lm && Math.abs(p.y + VOFF[p.t || 0] - hvy) < 7) {
    const passing = Math.abs(p.tx - p.x) > 2 && Math.abs(p.tx - hv) >= Lm && Math.sign(p.tx - p.x) === Math.sign(hv - p.x);
    if (passing) { p.ty = farLane(); return; }
    const push = (dx >= 0 ? 1 : -1) * 30 * dt; p.x += push; if (Math.abs(p.tx - hv) < Lm) p.tx = hv + (dx >= 0 ? 1 : -1) * (Lm + 1); } });
  arAside(list);   // §A3-10-約
  let near = null, nd = 30; if (hv != null && !arTwo(h, 1)) list.forEach(([n, p]) => { const d = Math.abs(p.x - hv); if (d < nd) { nd = d; near = n.id; } });
  const tagId = V.tagId && now - V.tagT < 4000 ? V.tagId : near;
  let NB = null; try { NB = typeof ntTick === 'function' && !gmStay() && !gdStay() /* §F3-發-金 等金老闆說完 */ && turnNpc() /* §F4-序：他說完話，門衛、村民才開口 */ ? ntTick(performance.now(), list.filter(([n, p]) => Math.abs(p.x - cam.x) < hw - 20 && Math.abs(p.y + VOFF[p.t || 0] - cam.y) < SH / 2 / cam.z - 40), hv, near) : null; rxTick(list, hv, hvy);   /* §K總-10-12 旁邊的人照個性反應 */ } catch (e) { console.error(e); }   // v20.55：NPC 會說話
  gdCrates(now);   // §F3-發-金 驛馬車站門口的貨箱
  if (typeof DKB !== 'undefined') DKB.chair(now);   // §惡-8 阿婆搬走以後留在門口的椅子
  list.sort((a, b) => a[1].y - b[1].y).forEach(([n, p, i]) => {
    const stp = typeof DKB !== 'undefined' && !p.cl && DKB.stare(n, p, hv, now);   // §惡-8 看到他先停一下
    const mv = !stp && Math.abs(p.tx - p.x) > 2; if (mv) p.x += Math.sign(p.tx - p.x) * Math.min(Math.abs(p.tx - p.x), 21 * dt * clamp(G_MUL || 1, 1, 3) * (p.byeB && (Math.abs(p.x - cam.x) > hw + 20 || Math.abs(p.y + VOFF[p.t || 0] - cam.y) > SH / 2 / cam.z + 30) ? 4 : 1));   /* v21.56：去找你道別的那位，看不到的那段走快一點，才趕得到 */   // v18.22：快轉時走快一點，才趕得及回家
    p.y += clamp(p.ty - p.y, -12 * dt, 12 * dt);
    const x = Math.round(p.x), y = Math.round(p.y + VOFF[p.t || 0]); if (x < cam.x - hw - 20 || x > cam.x + hw + 20) return;
    ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(x - 6, y, 12, 2);
    if ((p.a ?? 1) < 1) ctx.globalAlpha = p.a; drawSprite(ctx, n, x, y - rxHop(n), false, now + i * 137, { moving:mv || Math.abs(p.ty - p.y) > .5, left:mv ? p.tx < p.x : hv != null ? hv < x : false, expr:(n.sick || 0) > dk() || f4Ill(n) ? 'sick' : 'normal', noEmo:f4Ill(n) || undefined }); if (f4Ill(n)) f4Vil(n, x, y, now, mv, mv ? p.tx < p.x : hv != null ? hv < x : false);   // §I4-4-演：流行病那幾週戴口罩、偶爾咳
    const umb = typeof f9VilUmb === 'function' && f9VilUmb(n, x, y, now + i * 137, mv || Math.abs(p.ty - p.y) > .5, mv ? p.tx < p.x : hv != null ? hv < x : false) > .5 ? 10 : 0;   // §I4-10-雨：下雨撐傘，名牌和泡泡抬到傘上面
    ctx.globalAlpha = 1; let tagTop = null; if (n.id === tagId) { const ty = y - KEN_TAG - umb - (hv != null && Math.abs(x - hv) < 30 && Math.abs(y - hvy) < 12 ? 10 : 0); tagTop = ty - 7; nameTag(ctx, n.name.slice(0, 4), x, ty, n.aff >= 50 ? 'friend' : 'npc'); }   // v17.107：靠近勇者時名牌往上抬，不和勇者的疊在一起
    // v21.00（12/8 試跑：噴水池旁村民名牌跟「…」泡泡疊在一起）：有名牌時，小泡泡和說話泡泡都放在名牌上面
    const bubBot = tagTop != null ? Math.min(y - 27 - umb, tagTop - 1) : y - 27 - umb;
    if (!gmStay()) rxDraw(n, x, bubBot, now); if (NB && NB.id === n.id) NPC_BUB = [NB.t, x, tagTop != null ? Math.min(y - 18 - umb, tagTop - 1) : y - 18 - umb]; else if (hv != null && n.id === near && !gmStay() && !gdStay() && !rxHold() /* §K總-10-12 正在回他：不冒閒聊的小泡泡 */ && !sleeping() && !(typeof llOn === 'function' && llOn())) { const ph = Math.floor(now / 1800 + i * 3) % 6; if (ph < 2) { const em = ['…', '♪', '哈', '嗯', '!', '?'][(i + Math.floor(now / 10800)) % 6]; ctx.fillStyle = '#3f2631'; ctx.fillRect(x + 1, bubBot - 11, 15, 13); ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 3, bubBot - 9, 11, 9); ctx.fillStyle = '#3f2631';   /* §美-1 v23.09：路人的小泡泡也加 2 格粗框 */ ctx.font = fz(8) + 'px sans-serif'; ctx.fillText(em, x + 5, bubBot - 2); } }
    vilHits.push({ r:[x - 9, y - 24, 18, 26], k:'npc', id:n.id }); });
  try { gmDraw(now); } catch (e) { GMT = null; if (!scnErr++) console.error(e); }   // §F3-發-長 公會長第一次從公會走出來：畫在村民前面（gmaster.js）
  if (hv != null && RXM.me && RXM.st && RXM.kind === 'laugh' && !BUB.cur && performance.now() >= RXM.at && performance.now() - RXM.at < 1800 && RX_EMO[rxV(h)]) emoAt(RX_EMO[rxV(h)], hv, hvy - 25, now);   // §K總-10-12 旁邊的村民大笑，他當場的表情
  byeMap(now);
}
// 前景（畫在人物前面）：路燈、木箱、花圃
const VPROPS = []; for (let x = 124, i = 0; x < VW - 40; x += 46 + (i * 29) % 30, i++) VPROPS.push([x, i % 3 === 0 ? 'lamp' : ['crate', 'flowers', 'barrel', 'bench', 'flowers'][i % 5]]);
// v21.89：房子換窄以後，路燈會剛好擋在鐵匠鋪、驛站門口和樓梯前面 → 路燈固定立在這幾棟右邊的空隙裡（間隔和以前差不多）
for (let i = VPROPS.length - 1; i >= 0; i--) if (VPROPS[i][1] === 'lamp') VPROPS.splice(i, 1);
{ const bs = VSLOTS.filter(b => b.t === 0); ['tavern', 'guild', 'tailor', 'stable', 'pond'].forEach(k => { const i = bs.findIndex(b => b.k === k); VPROPS.push([Math.round((bs[i].x + bs[i].w + bs[i + 1].x) / 2), 'lamp']); }); }   // 12/16：池塘右邊那根改到公會右邊（池塘和公會中間多了階梯）；大街重排後池塘和事務所中間再補一根（廣場、事務所門口晚上有燈）
for (let i = VPROPS.length - 1; i >= 0; i--) if (VSTAIRS[0].some(s => Math.abs(VPROPS[i][0] - s.lo) < 16)) VPROPS.splice(i, 1);   // 12/16：階梯口前面不放木箱、花圃（不擋路口）
const lampHr = x => 18.3 + VPROPS.filter(p => p[1] === 'lamp' && p[0] < x).length * .2, lampLit = x => typeof f9Lit === 'function' ? f9Lit(x) : hourOf() >= lampHr(x);   // §I4-10：路燈由左到右一盞一盞亮（18.3 點起，每盞晚 0.2 點）；有人在點的那盞，等他點著才亮
function drawVilFront(now){
  const hr = hourOf(), bm = hr >= 23 || hr < 6 ? 'late' : hr >= 18.5 ? 'night' : 'day', hw = 180 / cam.z;
  const h = H(), hv = heroMap(h) === 'vil' && !V.inside && V.x != null ? V.x : null;
  VPROPS.forEach(([x, k]) => { if (k !== 'lamp' || x < cam.x - hw - 30 || x > cam.x + hw + 30) return;   // v19.43：路燈留著（開發者 12/6 02:18「晚上的路燈要」）；木箱、花圃、木桶、長椅照草圖 02-01 不放
    const beh = k === 'lamp' && hv != null && Math.abs(x - hv) < 13;   // v17.107：勇者走到路燈後面時，路燈變半透明（不擋住勇者）
    if (beh) ctx.globalAlpha = .4; drawIso(ctx, 'p_' + k, x, VROAD_B + 10, k !== 'lamp' || !lampLit(x) ? 'day' : bm === 'late' ? 'late' : 'night'); if (beh) ctx.globalAlpha = 1; });
  vilHedge(now); pondDraw(now); if (typeof CKB !== 'undefined' && CKB.brFront) CKB.brFront(now); if (typeof llOn === 'function') llFront(now);   // v17.90
}
// 小地圖：畫面最上方一條細長條，標出每棟建築、勇者位置和目前看到的範圍；點一下跳過去
const MINI = { x0:120, x1:352, y:3, h:6 };
function drawVilMini(now){
  const { x0, x1, y, h: mh } = MINI, k = (x1 - x0) / VW, hw = 180 / cam.z, hm = heroMap(H());
  ctx.fillStyle = 'rgba(16,20,30,.6)'; ctx.fillRect(x0 - 2, y - 2, x1 - x0 + 4, mh + 4);
  VSLOTS.forEach(b => { ctx.fillStyle = b.k === 'office' ? '#f2c14e' : b.k === 'home' ? '#6fcf97' : b.k === 'gate' ? '#9fd0ff' : 'rgba(241,236,224,.45)'; ctx.fillRect(x0 + b.x * k, y + 1, Math.max(1, b.w * k - .6), mh - 2); });
  ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = .7; ctx.strokeRect(x0 + (cam.x - hw) * k, y - 1, hw * 2 * k, mh + 2);
  if (hm === 'vil' && V.x != null) { ctx.fillStyle = '#ff7b7b'; ctx.beginPath(); ctx.arc(x0 + V.x * k, y + mh / 2, 2, 0, 7); ctx.fill(); }
  // 勇者在屋裡：門口上方冒一個小泡泡（畫在夜色之後，晚上也看得清楚）
  if (V.inside && hm === 'vil') doorEmo(now);   // v17.56：門口上方冒 Kenney 表情泡泡
}
function vilMiniHit(sx, sy){ if (!S.miniOn) return false; const { x0, x1, y, h: mh } = MINI; if (sy < y - 8) return false; if (sy > y + mh + 8 || sx < x0 - 6 || sx > x1 + 6) return false; V.pan = clamp((sx - x0) / (x1 - x0) * WW, 0, WW); V.panT = performance.now(); return true; }
function drawFar(now){
  const W = 360, Hh = 270;
  ctx.fillStyle = '#4a5a3a'; ctx.fillRect(0, 0, W, Hh);
  // 王都（中間）
  ctx.fillStyle = '#b9a27a'; ctx.fillRect(166, 0, 28, Hh);
  drawBld(ctx, 'castle', 138, 0, 84, 88, 'day');
  [[146, 110], [196, 120], [146, 170], [198, 186], [150, 226], [196, 238]].forEach(([x, y], i) => drawBld(ctx, 'cottage', x - 2, y, 22, 20, 'day', { roof:['#7a4a3a', '#4f7fb0', '#c0563f'][i % 3], wall:'#c8a070' }));
  ctx.font = fz(10) + 'px Cubic11, sans-serif'; ctx.fillStyle = '#fff'; ctx.fillText('王都', 168, 96);
  ZONES.forEach((Z, z) => { if (Z.map !== 'far') return; const [x0, y0, x1, y1] = Z.rect, w = x1 - x0, hh = y1 - y0;
    ctx.fillStyle = Z.c; ctx.fillRect(x0, y0, w, hh);
    if (z === 3) { ctx.fillStyle = '#8a7a6a'; ctx.fillRect(x0 + 10, y0 + 60, 120, 2); for (let k = 14; k < 130; k += 6) ctx.fillRect(x0 + k, y0 + 59, 2, 4); [[20, 30], [80, 70], [40, 95]].forEach(([x, y]) => drawBld(ctx, 'mine', x0 + x, y0 + y, 22, 16, 'day')); }
    if (z === 4) { ctx.fillStyle = '#3d6f9e'; ctx.fillRect(x0, y0, 34, hh); ctx.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < 6; i++) ctx.fillRect(x0 + 30 + Math.sin(now / 600 + i) * 3, y0 + 12 + i * 20, 6, 2); }
    if (z === 5) [[60, 40], [10, 60], [100, 70]].forEach(([x, y]) => drawBld(ctx, 'mountain', x0 + x, y0 + y, 48, 50, 'day'));
    if (z === 6) drawBld(ctx, 'darkcastle', x0 + 32, y0 + 2, 76, 90, 'day');
    ctx.font = fz(10) + 'px Cubic11, sans-serif'; ctx.fillStyle = z === 5 ? 'rgba(40,50,70,.8)' : 'rgba(255,255,255,.7)'; ctx.fillText(Z.n, x0 + 6, y1 - 6);
  });
  if (zoneOpen(6) && !S.boss2Done) { const [x0, y0] = ZONES[6].rect; drawMonster(ctx, 'abyss', x0 + 116, y0 + 118, 'idle', Math.floor(now / 260) % 4, false, true); }
}
function drawOut(now){
  const h = H(), W = 360, Hh = 270;
  ctx.drawImage(outGround(), 0, 0, W, Hh);
  ZONES.forEach(Z => { if (Z.map !== 'out') return; ctx.fillStyle = Z.c; const R = Z.rect; ctx.fillRect(R[0], R[1], R[2] - R[0], R[3] - R[1]); });
  ctx.fillStyle = '#3d6f9e'; ctx.fillRect(0, 212, W, 22);
  ctx.fillStyle = '#7a5a3a'; ctx.fillRect(282, 212, 20, 22);
  ctx.fillStyle = '#6b8a4a'; ctx.fillRect(0, 234, 170, 36);
  ctx.fillStyle = '#8a6a46'; ctx.fillRect(170, 234, 190, 36); ctx.fillStyle = '#a3845a'; ctx.fillRect(170, 262, 190, 4);
  const hr0 = hourOf(), bm = hr0 >= 23 || hr0 < 6 ? 'late' : hr0 >= 18.5 ? 'night' : 'day';
  for (let i = 0; i < 6; i++) drawBld(ctx, 'tree', 6 + i * 27, 236, 20, 28, 'day');
  [[184,'#c0563f'],[222,'#4f7fb0'],[260,'#c0563f'],[330,'#8a5aa0'],[296,'#e0a83a']].forEach(([x, c]) => drawBld(ctx, 'cottage', x - 1, 238, 26, 24, bm, { roof:c }));
  ROCKS.forEach(([x, y]) => drawBld(ctx, 'rock', x, y, 14, 10, 'day'));
  TREES.forEach(([x, y]) => drawBld(ctx, 'tree', x - 11, y - 16, 22, 28, 'day'));
  ctx.font = fz(10) + 'px Cubic11, sans-serif'; ctx.fillStyle = 'rgba(255,255,255,.55)';
  ctx.fillText('森林', 8, 206); ctx.fillText('草原', 330, 206); ctx.fillText('荒地', 330, 86); ctx.fillText('村子', 178, 266);
  if (!h.bossKill) drawMonster(ctx, 'boneking', 173, 44, 'idle', Math.floor(now / 260) % 4, false, false);
  const hr = hourOf();
}
// v17.35：打怪演出。每回合照 HFX 的結果演約 1 秒：0.3 秒命中（怪物閃白、被擊退）→ 打倒的話倒下淡出；勇者有被打到的話 0.65 秒怪物衝過來
// 沒在打的怪會慢慢走動；被鎖定的那隻會往勇者走過來
let MON_T = 0;
const hfxOn = (h, now, dur = 1.2) => HFX && h && (h.act === 'hunt' || (h.act === 'mission' && HFX.mis) || HFX.rd /* §C1-群：路上打的、逃的時候被咬 */) && now - HFX.t < dur * 1000 + fxDly(HFX) * 1000 ? HFX : null;   // v18.12：兩下拉開，演出時間跟著加長   // v18.11：任務的交手也用同一套
let ENC_BUB = null, NPC_BUB = null;
const heroFx = (h, now) => hfxOn(h, now) || scnFxOn(h, now);
// v20.74（開發者 12/7「第二層打開後第一層就沒怪了；每一層都要有怪，不管有沒有開放」）：真的會打的怪只在他現在那層；其他層（有沒有開都一樣）站幾隻這層的怪，原地晃，不會打
const ambKey = (z, t) => { const i = MON2[z].findIndex(r => r[1] === ['弱', '普通', '偏強', '強敵'][t]), j = i >= 0 ? MON_NAMES[z].indexOf(MON2[z][i][0]) : t; return 'acbd'[j >= 0 ? j : t]; };
// v21.99（開發者 12/15「打任務時，其他層的怪物不見，應該是怪物一直存在著」→ 甲）：出任務時只有任務那一層換成任務的怪，同一區其他層照樣站著（原本整區跳過）
const scnRow = z => SCN && !SCN.off && SCN.z === z ? (SCN.c || 0) : null;   // 任務演出在這區的第幾層（沒有＝null）
let AMB_IN = null, MFADE = [];   // v21.99：任務收工，那層的擺設怪慢慢出現；MFADE＝正在淡出的怪（任務剩下的、被接手換掉的），不閃一下換掉
const mobFade = (a, now) => a.forEach(m => MFADE.push({ hd:m.hd, type:m.type, x:m.x, y:m.y, ph:m.ph, left:!!m.left, sd:m.sd ?? m.ph, t:now }));
function ambMons(now){ if (!S || offline) return; const hw = 180 / cam.z, L = cam.x - hw - 40, R = cam.x + hw + 40, gdt = Math.min(.1, (now - (GR_T || now)) / 1000), gfz = S.paused || hmOn(); GR_T = now;
  for (let z = 0; z < ZONES.length; z++) { const r = ZONES[z].rect0; if (!r || r[2] < L || r[0] > R) continue; const sr = scnRow(z);
    [0, 1, 2, 3].forEach(c => { if (c === sr) return; if (z > 0) { const f1 = AMB_IN && AMB_IN.z === z && AMB_IN.c === c ? clamp((now - AMB_IN.t - 300) / 600, 0, 1) : 1; if (f1 > 0) pkDraw(z, c, now, f1); return; }   /* §C1-群：森林以後都照成群的怪畫 */
      if (sr != null || c !== GR_C) grsDraw(c, now, gdt, gfz); }); }   /* §C1-4-住：他在的那層由 drawMons 畫 */
  if (AMB_IN && now - AMB_IN.t > 1000) AMB_IN = null;
  if (MFADE.length) { MFADE = MFADE.filter(m => now - m.t < 600); MFADE.forEach(m => { if (m.hd) return hdDraw(m, m.x, 1 - (now - m.t) / 600, 'idle', Math.floor(now / 240 + m.ph) % 4, m.left); ctx.globalAlpha = 1 - (now - m.t) / 600; drawMonster(ctx, m.type, m.x, Math.round(m.y + 4), 'idle', Math.floor(now / 240 + m.ph) % 4, false, m.left, m.sd); }); ctx.globalAlpha = 1; } }
// §任-1a-2 打森林以後的守門：旁邊的怪各退到哪（離他和守門 66 以上、彼此隔 14、不出這一區；那一邊站不下的走去另一邊）
function gateAway(h){ const z = h.zone, R = ZONES[z].rect0, g = h.target ? h.target.x : h.x /* §I7-13：隱藏事件開場時手上沒有怪 */, a = Math.min(h.x, g) - 66, b = Math.max(h.x, g) + 66, mid = (h.x + g) / 2, lo = Math.max(monLo(z), R[0] + 14), hi = wBoss(z, cellOf(z)) ? wldEnd(z) : R[2] - 14 - (z === 2 || z === 6 ? 56 : 0);
  const L = mons.filter(m => m.z === z && !m.born && !(m.amb && m.amb.ph === 'run')).sort((p, q) => p.x - q.x), nL = Math.max(0, Math.floor((a - lo) / 14) + 1), nR = Math.max(0, Math.floor((hi - b) / 14) + 1);
  let k = L.filter(m => m.x < mid).length; if (L.length - k > nR) k = L.length - nR; if (k > nL) k = Math.max(nL, L.length - nR);
  const M = new Map(); let x = a; for (let i = k - 1; i >= 0; i--) { x = Math.min(x, L[i].x); M.set(L[i], Math.max(lo, x)); x -= 14; }
  x = b; for (let i = k; i < L.length; i++) { x = Math.max(x, L[i].x); M.set(L[i], Math.min(hi, x)); x += 14; }
  return M; }
function drawMons(now, view){ const frz = S.paused || (typeof hmOn === 'function' && hmOn());   // §D4-5：受重傷後的回憶演的時候，怪站在原地
  const h = H(), tg = h && h.act === 'hunt' ? h.target : null, dt = Math.min(.1, (now - (MON_T || now)) / 1000);
  if (view === 'wild') MON_T = now; if (view === 'wild') grsSwap();
  const away = tg && h.fighting && gateSolo(h) || (h && h.act === 'hunt' && h.zone >= 0 && typeof hidClear === 'function' && hidClear()) /* §I7-13：野外的隱藏事件要開場，旁邊的怪先讓開 */ ? gateAway(h) : null;
  mons.forEach(m => { if (m.gp != null || (m.z > 0 && !m.amb)) return; if (m.amb && m.amb.ph === 'run') return; if (ZONES[m.z].map !== view || !zoneOpen(m.z) || (SCN && !SCN.off && SCN.z === m.z)) return; const type = zoneMon(m.z), R = ZONES[m.z].rect; if (m.y < R[1] - 20 || m.y > R[3] + 20) { respawn(m); return; } m.y = monGY(m.z); if (!(m === tg && h.fighting)) { if (m.x < monLo(m.z)) m.x = m.wx = monLo(m.z) + 4; const hi = monHi(m.z); if (hi != null && m.x > hi) m.x = m.wx = hi - 4; }   // v19.4：換格子了，怪換到這一格
    let a = 1; if (m.born) { const q = (now - m.born) / 1000; if (q < .9) return; a = Math.min(1, (q - .9) / .6); if (a >= 1) m.born = 0; }
    if (RAID) { a *= crFade(m); if (a <= 0) return; }   // 紮營夜襲：旁邊的怪先淡掉
    let kind = 'idle', f = Math.floor(now / 240 + m.ph) % 4, left = m.wl ?? m.ph > 3 /* §C1 v23.43：晃完、打完停下來，臉還是朝剛剛那邊，不轉回去 */, dx = 0;
    if (m === tg && h.fighting) {
      left = m.wl = h.x < m.x; const gap = monHalf(type) * (m.amb ? 2 : 1) + 13;
      if (Math.abs(h.x - m.x) > gap + 4 && !frz && !(RANGED(h) && m.fresh)) { const rs = RANGED(h) && !m.fresh; m.x += Math.sign(h.x - m.x) * (rs ? RG_RUN * Math.max(1, Math.min(G_MUL || 1, 10)) /* v22.39：衝過來約 MON_WALK 秒（36 格），跟著遊戲速度 */ : 8) * dt; kind = 'idle'; if (rs) f = Math.floor(now / 90) % 4; }   // 迎上來（遠程：被打了一下之後衝過來）
    }   // §D1-5：挨打、還手的樣子在下面 ffMon
    else if (away && away.has(m)) {   // §任-1a-2：打守門一對一，旁邊的怪往兩邊退開，站好了轉過來看
      const to = away.get(m), d = to - m.x; m.mob = 0; left = m.wl = h.x < m.x; if (!frz && Math.abs(d) > .5) { m.x += Math.sign(d) * Math.min(Math.abs(d), 34 * dt); left = d < 0; f = Math.floor(now / 120 + m.ph) % 4; } m.wx = m.x; }
    else if (h && h.act === 'hunt' && h.fighting && h.zone === m.z && MOB_ON(m.z) && Math.hypot(m.x - h.x, m.y + 4 - h.y) < AGGRO_R * 1.4) {   // v18.3：附近的怪主動圍上來打勇者（不再繞開）
      const sd = m.x >= h.x ? 1 : -1, gap = monHalf(type) + 13 + (tg && Math.sign(tg.x - h.x) === sd && !(RANGED(h) && Math.abs(tg.x - h.x) > monHalf(type) + 20) ? 12 : 0);   // v20.43：遠程對著遠處的目標射時，已經走到面前的其他怪不再被往後推
      left = m.wl = h.x < m.x; m.mob = 1;
      if (Math.abs(h.x - m.x) > gap + 3 && !frz) { m.x += Math.sign(h.x - m.x) * 10 * dt; }
      else if (Math.abs(h.x - m.x) < gap - 3 && !frz) { m.x += sd * 10 * dt; }
      m.wx = m.x; }
    else if (!frz) {   // 閒晃
      m.mob = 0;
      if (m.wx == null) m.wx = m.x;
      const lim = monHalf(type) + 12;   // v17.107：讓開的距離照怪的大小，而且要快（原本 22 格內、每秒 5 格，勇者走過去常穿過怪）
      if (false && h && h.act === 'hunt' && m !== h.target && h.zone === m.z && Math.abs(m.x - h.x) < lim && !m.dodge) { const [a, b] = monSlot(m); let w = m.x + (m.x >= h.x ? 1 : -1) * (lim + 10); if (w < a || w > b) w = m.x + (m.x >= h.x ? -1 : 1) * (lim + 10) * 2; m.wx = clamp(w, a, b); m.dodge = 1; }   // 別擋在勇者身上
      if (Math.abs(m.wx - m.x) < .5) { if (Math.random() < dt * .25) { const [sa, sb] = monSlot(m), w = clamp(m.x + rand(-18, 18), sa, sb); if (!(h && h.act === 'hunt' && h.zone === m.z && Math.abs(w - h.x) < 22)) m.wx = w; } }
      else { m.x += Math.sign(m.wx - m.x) * Math.min(Math.abs(m.wx - m.x), (m.dodge ? 26 : 5) * dt); left = m.wl = m.wx < m.x; if (Math.abs(m.wx - m.x) < .5) m.dodge = 0; } }
    // v17.107：勇者走過去時，旁邊的怪往後退一步（站到路的後面，勇者從前面經過），走遠了再回來
    const pass = h && m !== tg && !m.mob && h.act === 'hunt' && h.zone === m.z && Math.abs(m.x - h.x) < monHalf(type) + 22 && Math.abs(m.y + 4 - h.y) < 9;
    m.oy = 0; m.pa = (m.pa ?? 1) + ((pass ? .4 : 1) - (m.pa ?? 1)) * Math.min(1, dt * 10);   // v21.02（開發者 12/8「勇者經過怪會往上移」）：原本把怪往上推到勇者後面，看起來浮在半空 → 怪留在地上，勇者經過時變半透明
    if (!frz) { const mo = m.mob && m !== tg && h && h.zone === m.z ? FGT.off : 0; m.mo = (m.mo || 0) + clamp(mo - (m.mo || 0), -200 * dt, 200 * dt); } dx = m.mo || 0;   // §D1-5：圍上來的怪跟著畫出來的他站（真正的位置不動）
    { const q = m.born ? null : ffMon(m, now, left); if (q) { kind = q.kind; f = q.f; dx += q.dx; } }   // §D1-5：打中、還手跟數字同一刻
    if (m.x < monLo(m.z)) m.x = monLo(m.z);   // v19.84：打起來圍上來的怪也不進農田
    ctx.globalAlpha = a * (m.pa ?? 1); if (m.amb) { const ax = m.x + dx, ay = Math.round(m.y + 4 + m.oy); ctx.save(); ctx.translate(ax, ay); ctx.scale(2, 2); ctx.translate(-ax, -ay); drawMonster(ctx, type, ax, ay, kind, f, false, left, m.ph); ctx.restore(); nameTag(ctx, monOf(m.z, m).nm, m.x, ay + 9, 'mon'); } else drawMonster(ctx, type, m.x + dx, Math.round(m.y + 4 + m.oy), kind, f, false, left, m.ph); ctx.globalAlpha = 1; });   // v21.23：偷襲的怪畫大兩倍、腳下寫名字
  // v20.50（試跑截圖：圍上來的怪疊成一團）：圍著勇者的怪（含正在打的那隻），同一邊的照離勇者遠近排開，至少隔 13
  if (h && h.act === 'hunt' && h.fighting && !frz) for (const sd of [-1, 1]) { const L = mons.filter(m => m.gp == null && m.z === h.zone && (m.mob || m === tg) && Math.sign(m.x - h.x || 1) === sd).sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x));
    for (let i = 1; i < L.length; i++) { const p = L[i - 1], m = L[i]; if (Math.abs(m.x - p.x) < 13) { m.x = p.x + sd * 13; m.wx = m.x; } } }
  // 剛被打倒的那隻：原地被擊退、壓扁、淡出
  ffGhosts(now, view);   // §D1-5
}
// 地圖上的東西：寶箱、精英怪、迷路的旅人、商隊
const GATH_IMG = {}, gathImg = k => { let im = GATH_IMG[k]; if (!im) { im = GATH_IMG[k] = new Image(); im.src = typeof matSrcURL === 'function' ? matSrcURL(k) : ''; } return im.complete && im.naturalWidth ? im : null; };   // v20.72：採集點用倉庫的圖示
function drawThings(now, view){
  const mt = S.mt; if (!mt) return; mtFix(mt);
  mt.chests.forEach(c => { if (ZONES[c.z].map !== view || (c.cell || 0) !== cellOf(c.z) || c.open) return; c.y = monGY(c.z); if (c.qi != null) { qDrawDrop(c, now); return; }   /* §F1-3-掉 委託專屬的東西 */ if (EL_SHUT && EL_SHUT.c === c) return;   /* 正在闔上：eliteDraw 畫 */
    const im = chestImg(c.t || 0, c.z), p0 = CHEST_POP.get(c), pa = p0 ? (performance.now() - p0) / 600 : 1; if (pa >= 1 && p0) CHEST_POP.delete(c); if (pa < 0) return; /* 怪還沒倒下 */ const hop = pa < 1 ? Math.round(Math.sin(pa * Math.PI) * 14) : 0, sx = pa < 1 ? Math.round((1 - pa) * -10) : 0; if (im) ctx.drawImage(im, c.x - 8 + sx, c.y - 12 - hop, 16, 16); else { ctx.fillStyle = '#7a4a1a'; ctx.fillRect(c.x - 6, c.y - 5, 12, 9); }   // v20.41：那一區專屬顏色的寶箱、只畫在勇者所在那層的路面上
    if (Math.floor(now / 500) % 2) { ctx.fillStyle = 'rgba(255,240,180,.8)'; ctx.fillRect(c.x + 5, c.y - 8, 2, 2); } });
  { const h = H(), g = h && h.act === 'hunt' && h.gSpot; if (g && ZONES[g.z].map === view && g.cell === cellOf(g.z)) { const x = Math.round(g.x), y = monGY(g.z) + 4;   // v20.67：他要去採的那叢草藥／礦石
    // v20.72（開發者 12/7「草藥要用做好的道具圖示，從草上長出來，現在像突然出現」）：用倉庫裡那張圖示；0.9 秒從地面往上冒、旁邊噴一點草屑
    const im = gathImg('g' + g.z + '_' + (g.herb ? 1 : 0)); if (!g.born || g.born > now) g.born = now; const p = Math.min(1, Math.max(0, (now - g.born) / 900)), e = 1 - Math.pow(1 - p, 3);
    if (im) { ctx.save(); ctx.beginPath(); ctx.rect(x - 10, y - 20, 20, 20); ctx.clip(); ctx.drawImage(im, x - 8, Math.round(y - 16 + (1 - e) * 16), 16, 16); ctx.restore(); }
    if (p < 1) { ctx.fillStyle = '#5a8a3a'; for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI + .4, r = 3 + p * 9; ctx.fillRect(Math.round(x + Math.cos(a) * r * (k % 2 ? 1 : -1)), Math.round(y - 1 - Math.sin(a) * r * .8 + p * p * 6), 2, 2); } }
    else if (!g.t && Math.floor(now / 400) % 2) { ctx.fillStyle = 'rgba(255,250,200,.95)'; ctx.fillRect(x + 7, y - 17, 2, 2); } } }
  const h = H();
  eliteDraw(now, view);   // §C2-5 正在打的、倒下的、走開的
  if (mt.elite && !mt.elite.on && ZONES[mt.elite.z].map === view && cellOf(mt.elite.z) === 3) { { mt.elite.y = monGY(mt.elite.z); } const e = mt.elite, a = .35 + Math.sin(now / 260) * .15, hz = h.act === 'hunt' && h.zone === e.z;
    // v17.45：勇者在同一區打怪、走到 60 以內：頭上冒「驚訝」、轉過來、往勇者踏兩步；走遠（90 以外）才重來
    if (hz && Math.abs(h.x - e.x) < 60 && ELS.e !== e) { ELS.e = e; ELS.t = now; } else if (ELS.e === e && !(hz && Math.abs(h.x - e.x) < 90)) ELS.e = null;
    const seen = ELS.e === e, p = seen ? (now - ELS.t) / 1000 : 0, left = seen ? h.x < e.x : true, ox = seen ? (left ? -1 : 1) * Math.round(Math.min(1, p / .5) * 4) : 0, hop = seen && ((p > .08 && p < .2) || (p > .3 && p < .42)) ? -1 : 0;
    ctx.fillStyle = `rgba(242,193,78,${a})`; ctx.beginPath(); ctx.ellipse(e.x + ox, e.y + 4, monHalf(zoneMon(e.z)) + 4, 5, 0, 0, 7); ctx.fill(); drawMonster(ctx, zoneMon(e.z) /* 戴王冠的精英圖，跟圖鑑同一張 */, e.x + ox, e.y + 4 + hop, 'idle', Math.floor(now / 200) % 4, true, left);
    if (seen && p < 1.8) emoAt('驚訝', e.x + ox, e.y + 4 - elTop(e.z), now - ELS.t); }
  for (let gz = 0; gz < 6; gz++) { if (!gateOn(gz) || ZONES[gz].map !== view) continue;   // v21.04 守門（草圖 12/9）
    const T = h && h.act === 'hunt' && h.target && h.target.gate && h.target.z === gz ? h.target : null;   // v22.46：正在跟他打（照一般打怪那套），站住、照一般怪一樣被打閃一下、出手往前衝
    const G = T ? gatePos(gz)[0] : gateMove(gz, (now - (G_LAST[gz] || now)) / 1000, now); G_LAST[gz] = now; if (T) { G.x = T.x; G.tx = null; G.left = h.x < T.x; } const gx = G.x, gy = gateY(gz), t = gateType(gz), a = .35 + Math.sin(now / 260) * .15, hm = monH(t), wk = !T && G.tx != null && Math.abs(G.tx - G.x) >= 1;
    let gk = 'idle', gf = Math.floor(now / (wk ? 160 : 200)) % 4, gdx = 0; { const q = T && ffMon(T, now, G.left); if (q) { gk = q.kind; gf = q.f; gdx = q.dx * 1.5; } }   // §D1-5：跟一般怪一樣，打中、撲過來跟數字同一刻
    ctx.fillStyle = `rgba(242,193,78,${a})`; ctx.beginPath(); ctx.ellipse(gx, gy + 4, monHalf(t) * GATE_K + 4, 6, 0, 0, 7); ctx.fill(); ctx.save(); ctx.translate(gx + gdx, gy + 4); ctx.scale(GATE_K, GATE_K); ctx.translate(-(gx + gdx), -(gy + 4)); drawMonster(ctx, t, gx + gdx, gy + 4, gk, gf, true, G.left); ctx.restore();   /* v21.08（開發者 12/9「守門要比較大隻」）：放大 1.5 倍 */
    const ty = Math.round(gy + 4 - hm * GATE_K - 15 - (MFLY.has(t) ? FLY_UP * GATE_K : 0));   /* 會飛的守門：牌子讓到牠頭上，不蓋住臉 */ ctx.fillStyle = '#3f2631'; ctx.fillRect(gx - 12, ty, 24, 12); ctx.fillStyle = '#f3cf5a'; ctx.fillRect(gx - 11, ty + 1, 22, 10);
    ctx.fillStyle = '#3f2631'; ctx.font = '10px Cubic11, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('守門', gx, ty + 6.5); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    if (typeof gateTipDraw === 'function') gateTipDraw(ctx, gz, gx, ty, now); }   // v22.51：草原第一隻守門頭上的「!」和手指（tip51.js）
  if (typeof GDIE !== 'undefined' && GDIE && ZONES[GDIE.z].map === view) { const D = GDIE, p = Math.max(0, now - D.t) / 1000 - D.dly, d = D.left ? 1 : -1;   // v22.46：守門被打倒——比雜魚多閃一下、倒得慢一點、淡出（跟原本精英怪對戰的倒法一樣）
    if (p > 2) GDIE = null; else { let kind = 'idle', f = 0, dx = 0, al = 1; if (p > (D.hit || .12) && p < .75) { kind = 'hurt'; f = Math.floor(p * 12) % 2; dx = d * 2; } else if (p >= .75) { kind = 'down'; dx = d * 3; al = Math.max(0, 1 - (p - .75) / .9); }
      if (al > 0) { ctx.globalAlpha = al; ctx.save(); ctx.translate(D.x + dx, D.y + 4); ctx.scale(GATE_K, GATE_K); ctx.translate(-(D.x + dx), -(D.y + 4)); drawMonster(ctx, gateType(D.z), D.x + dx, D.y + 4, kind, f, true, D.left); ctx.restore(); ctx.globalAlpha = 1; } } }
  if (typeof gwDraw === 'function') gwDraw(now, view);   // v22.48：打倒守門的勝利畫面（gwin.js）
  if (mt.lost && ZONES[mt.lost.z].map === view) { const l = mt.lost, P = PXP['#b07a4a|lost'] || (PXP['#b07a4a|lost'] = { seed:'px#b07a4a|lost', name:'', sex:'m', age:30, _cloth:'#b07a4a' });   // v18.57：迷路的旅人改成褐色斗篷的 Kenney 小人＋疑惑泡泡（原本藍色方塊）
    const ph = (now / 1000) % 8, k = ph < 3 ? ph / 3 : ph < 4 ? 1 : ph < 7 ? 1 - (ph - 4) / 3 : 0, mv = ph < 3 || (ph >= 4 && ph < 7);   // 左右慢慢走來走去（各 3 秒、停 1 秒）
    drawSprite(ctx, P, Math.round(l.x - 6 + 12 * k), l.y, false, now, { moving:mv, left:ph >= 4 && ph < 8, scale:1, noEmo:true }); emoAt('疑惑', Math.round(l.x - 6 + 12 * k), l.y - 20, now); }
}
// 野外的雨、雪、季節的顏色只到地面，地底下沒有。回傳地面在畫面上的高度，村子裡、王都＝整個畫面
const wxH = () => cam.x > VW + 60 && !(cam.x >= CAP.x0 - 8 && cam.x <= CAP.x1 + 14) ? clamp(SH / 2 + (RY1 - 2 - cam.y) * cam.z, 0, SH) : SH;
function drawWeather(now){ const cut = wxH(); if (cut >= SH) return drawWeather0(now); if (cut <= 0) return; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 360, cut); ctx.clip(); try { drawWeather0(now); } finally { ctx.restore(); } }
function drawWeather0(now){
  const W = 360, Hh = SH, w = S.weather, mo = S.day % 12;
  if ([11, 0, 1].includes(mo)) { ctx.fillStyle = 'rgba(240,246,255,.12)'; ctx.fillRect(0, 0, W, Hh); }
  else if ([8, 9, 10].includes(mo)) { ctx.fillStyle = 'rgba(210,130,40,.08)'; ctx.fillRect(0, 0, W, Hh); }
  if (w === 'rain' || w === 'storm') { ctx.fillStyle = w === 'storm' ? 'rgba(20,30,50,.3)' : 'rgba(40,60,90,.15)'; ctx.fillRect(0, 0, W, Hh); ctx.strokeStyle = 'rgba(200,220,255,.45)'; ctx.lineWidth = 1; ctx.beginPath();
    const n = w === 'storm' ? 70 : 40, sl = w === 'storm' ? 6 : 2; for (let i = 0; i < n; i++) { const x = (i * 47 + now / (w === 'storm' ? 3 : 5)) % (W + 20) - 10, y = (i * 83 + now / 2) % Hh; ctx.moveTo(x, y); ctx.lineTo(x - sl, y + 8); } ctx.stroke(); }
  if (w === 'snow') { ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); for (let i = 0; i < 45; i++) { const x = (i * 61 + Math.sin(now / 900 + i) * 8 + now / 60) % W, y = (i * 37 + now / 25) % Hh; ctx.rect(x, y, 2, 2); } ctx.fill(); /* 45 片一次畫完 */ }
}
// v10.1：跟拍鏡頭
const cam = { x:180, y:135, z:1, t:0 }, ZOOM = 2.5;   // v17.1：鏡頭拉近一點
let SH = 270;
function fitCanvas(){ const cw = cv.clientWidth, ch = cv.clientHeight; if (!cw || !ch) return; const d = Math.min(2, window.devicePixelRatio || 1), PX = PXS * (typeof LSW !== 'undefined' && LSW.half ? .5 : 1) /* 卡頓測試「地圖畫小一半」，lagsw.js */, W = PX ? Math.round(360 * PX) : Math.round(cw * d), Hc = PX ? Math.round(360 * PX * ch / cw) : Math.round(ch * d); if (cv.width !== W || cv.height !== Hc) { cv.width = W; cv.height = Hc; pxRs(cv); } if (PX) pxSize(cv, Math.round(cw * d), Math.round(ch * d)); SH = 360 * ch / cw; }
function scnFade(){ if (offline) return; let d = $('scnFade'); if (!d) { d = document.createElement('div'); d.id = 'scnFade'; d.style.cssText = 'position:absolute;inset:0;background:#12161f;pointer-events:none;z-index:4;opacity:0'; cv.parentElement.appendChild(d); }
  d.style.transition = 'none'; d.style.opacity = '1'; void d.offsetWidth; d.style.transition = 'opacity .45s ease-out'; d.style.opacity = '0'; }   // v19.29：換場景暗一下
function camTarget(h, view, hm){
  return worldCam(h, hm, performance.now());   // v17.11：整條路
  const zf = Math.max(1, SH / 270);   // 至少要把畫面塞滿
  if (S.zoomOff || hm !== view || heroHidden(h) || ['dead', 'retired', 'left'].includes(h.act)) { if (hm === view && !heroHidden(h)) { const [x, y] = view === 'vil' ? villagePos(h) : [h.x, h.y]; return [x, y, zf]; } return [180, 135, zf]; }
  const [x, y] = view === 'vil' ? villagePos(h) : [h.x, h.y];
  return [x, y - 4, Math.max(ZOOM, zf * 1.25)];
}
// v19.63（開發者 15:37「參考楓之谷的場景跳換法」、15:39 照建議、15:41「村口的牌子＝傳送門」、15:43 可以）：
//   村子、草原、每條路線、王都各自一個場景；鏡頭停在場景邊上（勇者走到兩端會偏離中間），場景外面不露出別的地方；
//   換場景＝走進村口大門／草原的岔路／路線入口的路牌，畫面暗一下，從另一頭出來
const SCENE0 = () => ZONES[0].rect0[0] - 10;
function sceneOf(x, inV){ if (inV || x <= GX + 1.5) return [vbLeft() /* §村-3：墓園、故事館在更左邊，鏡頭到得了 */, VW, 'v']; const z0 = ZONES[0].rect0;
  if (x < z0[2] + 14) return [SCENE0(), z0[2] + 14, 'z0'];
  if (x >= CAP.x0 - 8 && x <= CAP.x1 + 14) return [CAP.x0, CAP.x1 + 14, 'cap'];
  for (let z = 1; z < ZONES.length; z++) { const r = ZONES[z].rect0; if (x < r[2] + 14) return [r[0], r[2] + 14, 'z' + z]; }
  return [0, WW, 'w']; }
let WILD_ONLY = 0;
// §D2-本（方絢 12/31 22:10 草圖「可以」）：血條下面那條，藍＝魔力；劍士是怒氣（橘，滿了一閃一閃）。招式的冷卻在下面狀態列（potrun.js skChip）
function mpBar(h, x, y){ const rg = isRage(h), v = rg ? (h.sb && h.sb.rage || 0) / 100 : h.mpMax ? (h.mpv ?? h.mpMax) / h.mpMax : null; if (v == null) return;
  ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(x - 12, y + 7.5, 24, 2); ctx.fillStyle = rg ? v >= .98 && Math.floor(performance.now() / 200) % 2 ? '#fff0a0' : '#ff9a2a' : '#59a8ff'; ctx.fillRect(x - 12, y + 7.5, 24 * clamp(v, 0, 1), 2); if (rg && v >= .5) { ctx.fillStyle = '#fff0a0'; ctx.fillRect(x - 12 + 24 * clamp(v, 0, 1) - 1, y + 7, 1.5, 3); } }   // 過一半：前端一個亮點
function drawMap(now){ pxClr(cv);
  fitCanvas(); BLD_LIT.length = 0; ffTick(now);
  const h = H(), W = 360, Hh = SH, view = curView(), hm = heroMap(h), sc = cv.width / 360;
  const dt = Math.min(.1, (now - (cam.t || now)) / 1000); cam.t = now; vilTick(dt, now); scnTick(dt, now); eliteTick2(now, dt); bubbleTick(now);
  const CT = camTarget(h, view, hm), [txH, ty0, tzB] = CT, tx = txH + (hm === 'vil' || V.look || V.pan != null || GWIN ? 0 : FGT.off) /* §D1-5：鏡頭跟著畫出來的他 */, tz = tzB * (CAMLOCK && !V.look ? UZ : 1), dW = CAMLOCK ? 0 : (typeof DOCKPX === 'number' && cv.clientWidth ? DOCKPX * 360 / cv.clientWidth : 0) / (tz || 1), lo = CT.lo ? SH * (CAMY - .5) / (tz || 1) : 0 /* §K2-5：鏡頭往上移這麼多，他的腳就在 CAMY 高 */, ty = ty0 - lo + dW / 2;   /* v19.54：跟著勇者時不讓開下面那塊，選項、最近一句浮出來鏡頭都不動 */   // v19.35：下面浮著最近一句和書籤，鏡頭往下挪半個，人留在看得到的地方
  { const side = sceneOf(tx, V.look && (V.look.me || V.look.cap) ? V.look.b.x <= GX + 1.5 : hm === 'vil' || !!V.look)[2], big = (cam.tz && Math.abs(tzB - cam.tz) / cam.tz > .2) || (cam.ty != null && Math.abs(ty - cam.ty) > 40 && Math.abs(cam.y - ty) > 40); if (((cam.side && cam.side !== side) || big) && !(V.drag && V.drag.moved) && !gwFree()) { cam.snap = 1; scnFade(); } cam.side = side; cam.tz = tzB; cam.ty = ty; }   // 鏡頭遠近一下子要變很多也算換場景   // v19.29：村子⇄野外換場景——畫面暗一下、鏡頭直接跳到新場景（原本慢慢拉，中間會拍到地圖外沒畫的地方）
  const k = cam.snap ? 1 : 1 - Math.exp(-dt * 3.5); cam.snap = 0;
  cam.z += (tz - cam.z) * k; cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k; cam.lo = (cam.lo || 0) + (lo - (cam.lo || 0)) * k;   /* lo：村子的遠山、月亮照扣掉這段的高度擺，不跟著鏡頭往上跑（scene.js） */
  if (FGT.cd) { if (hm !== 'vil' && !V.look && V.pan == null && !GWIN) cam.x += FGT.cd; FGT.cd = 0; }
  if (V.drag && V.drag.moved) cam.x = V.pan;
  const SCN_ = sceneOf(tx, V.look && (V.look.me || V.look.cap) ? V.look.b.x <= GX + 1.5 : hm === 'vil' || !!V.look), sVil = SCN_[2] === 'v';   /* 看場景，不看鏡頭多靠左：草原最左邊的地底會被當成村子，下面鋪成一整塊草地 */ const MW = WW, MY0 = sVil ? VTOP : CT.lo ? Math.min(0, RY1 - 8 - lo - SH / 2 / cam.z) /* §K2-5：手指拖著看野外，地面一樣停在 CAMY 高 */ : 0, MH = sVil ? VH : RY1 + 3 * DH + 30, hw = 180 / cam.z, hh0 = SH / 2 / cam.z; if (gwFree()) { /* §D1-5-開路：畫面從這一區一路移到下一區 */ } else if (!CAMLOCK) cam.x = clamp(cam.x, hw, MW - hw); else cam.x = SCN_[1] - SCN_[0] >= hw * 2 ? clamp(cam.x, SCN_[0] + hw, SCN_[1] - hw) : (SCN_[0] + SCN_[1]) / 2;   /* v19.63：鏡頭停在場景邊上 */ const dWz = (typeof DOCKPX === 'number' && cv.clientWidth ? DOCKPX * 360 / cv.clientWidth : 0) / cam.z; if (!CAMLOCK) cam.y = hh0 * 2 >= MH - MY0 + dWz ? (MH + MY0 + dWz) / 2 : clamp(cam.y, MY0 + hh0, MH - hh0 + dWz);
  if (typeof DEV !== 'undefined' && DEV) { cam.x = DEV.x; cam.y = DEV.y; cam.z = DEV.z; }   // v19.77 開發者試用：鏡頭聽開發者的（拖曳、放大縮小），不跟著勇者
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#12161f'; ctx.fillRect(0, 0, cv.width, cv.height);
  const shk = !V.look && SCN && !SCN.off && SCN.fx && SCN.fx.charge && now - SCN.fx.t > 1450 && now - SCN.fx.t < 1750 ? (Math.floor(now / 40) % 2 ? 1.5 : -1.5) : 0;   // v17.45：魔王反擊，畫面晃一下
  ctx.setTransform(sc * cam.z, 0, 0, sc * cam.z, sc * (180 - cam.x * cam.z + shk + ffShakeX(now) * cam.z), sc * (SH / 2 - cam.y * cam.z));
  ctx.imageSmoothingEnabled = false;
  let bub = null;
  WILD_ONLY = CAMLOCK && !gwFree() && !(typeof DEV !== 'undefined' && DEV) && /^z/.test(SCN_[2]) ? (SCN_[2] === 'z4' && cam.x + hw > SCN_[1] - 10 ? 1 : 2) : 0;   // §K-順：整個畫面都是野外時，後面那層舊的天空、地面和場景外的村子都被蓋住，不用畫（海岸最右邊會露出一條，天空、地面照畫）
  try { if (WILD_ONLY < 2) drawSky(now); drawVillage(now); drawWild(now); } finally { WILD_ONLY = 0; }   // v17.11：村子和野外畫在同一條路上
  if (CAMLOCK && !gwFree() && !(typeof DEV !== 'undefined' && DEV)) { const [a, b] = SCN_; ctx.fillStyle = '#12161f'; ctx.fillRect(a - 2000, -3000, 2000, 6000); ctx.fillRect(b, -3000, 2000, 6000); }   // v19.63：場景外面（比畫面窄的場景兩邊）塗暗，像楓之谷
  { const sy = Math.floor(sc * (SH / 2 - cam.y * cam.z) + sc * cam.z * MH) - 2; if (sy > 0 && sy < cv.height && !/^z/.test(SCN_[2]) /* 野外最下面由 wild.js underDeep 畫土層 */ && !(typeof DEV !== 'undefined' && DEV)) { if (!sVil) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(cv, 0, sy - 2, cv.width, 2, 0, sy, cv.width, cv.height - sy); ctx.restore(); } if (sVil && typeof akLawnLow === 'function') akLawnLow(); } }   // v19.35：地圖最下面被書籤蓋住的那段，用最下面那排地面接下去
  if (typeof drawCamp === 'function') drawCamp(now); if (typeof mcDraw === 'function') mcDraw(now); if (view === 'wild' && hm === view) SKW.back(now); /* §D2-畫：冰霜地面、淨化光圈鋪在腳底下 */ drawMons(now, 'wild'); if (typeof ambUI === 'function') ambUI(); if (!DEV) ambMons(now); if (typeof devMons === 'function') devMons(now);   // v19.82 開發者試用：每層站一排這區的怪
  drawThings(now, 'wild');
  try { qDrawScn(now, 'wild'); } catch (e) { if (!scnErr++) console.error(e); }   /* §演-9-1 繩子、燭台、水缸、漁網架 */ skScene(now, 'wild'); dfDraw(now, 'wild'); /* §D6-4 */ drawScene(now, 'wild'); if (typeof drawDlv === 'function') drawDlv(now, 'wild'); drawCamp(now, 'wild');   // v22.05：跟在他後面的人（v22.06 檢查員：註解原本吃掉 drawCamp）
  if (typeof hmDraw === 'function') hmDraw(); pkMarks(now);   /* §C1-群 */   // §D4-5：受重傷後的回憶，地上的影子
  if (view === 'wild' || hm !== 'vil') { ffPlace(h, now); ffDrawCoins(h, now); }   // §D1-5
  // 勇者
  if (hm === view) {
    let [hx0, hy0] = view === 'vil' ? arPos(h) : [h.x, h.y], subX = 0, subY = 0;   // arPos：鬥技場打鬥時往前衝（arenafx.js）
    if (h.alpha > 0 && !heroHidden(h) && !(typeof rfHide === 'function' && rfHide()) && !(view === 'vil' && V.inside) && !(view !== 'vil' && typeof mcIn === 'function' && mcIn(h))) {   // v22.48：睡在帳篷裡
      const vfa = view === 'vil' ? V.fa : 1; ctx.globalAlpha = h.alpha * vfa;
      const lying = view === 'vil' ? h.act === 'dying' || (vCarry() && (!vMeet() || S.carry.w != null)) : (h.act === 'bed' && !hwOn(h)) || h.act === 'slack' || h.act === 'dying' || sleeping() || !!(SCN && !SCN.off && SCN.down) || !!(EL_DOWN && performance.now() > EL_DOWN.t) || (mPhase(h) === 'camp' && !postZ(h) && !(typeof mcTent === 'function' && mcTent(h)) && (hourOf() >= 22.5 || hourOf() < 6.5));
      if (!lying || view === 'vil' && vCarry()) { subX = hx0 - Math.round(hx0); subY = hy0 - Math.round(hy0); hx0 -= subX; hy0 -= subY; ctx.translate(subX, subY); }   // §K-順-2（方絢 12/27「野外還是會頓頓的」）：鏡頭是滑的、他是一格一格的，走路時他會前後抖 → 他和腳下的光圈、血條、名字照整格畫好，再一起補上差的那一點，跟鏡頭一樣滑
      const skx = !lying && view === 'wild' ? SKW.mvDx(h, hx0, now) : 0 /* §D2-畫-衝 */, tdx = lying ? 0 : tfDx(now) + skx;   // §I4-9-跟（方絢 1/1「跟著他一起跑」）：演出裡他跑開、晃動時，腳下光圈、血條、名字、說話泡泡、點他的位置都跟著
      if (!lying && !(view === 'vil' && typeof ydUp === 'function' && ydUp())) { ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(hx0 + tdx, hy0 + 1, 8, 2.6, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(242,193,78,' + (.55 + .25 * Math.sin(now / 400)) + ')'; ctx.lineWidth = .8; ctx.beginPath(); ctx.ellipse(hx0 + tdx, hy0 + 1, 9.5, 3.2, 0, 0, 7); ctx.stroke(); }   // v17.1：主力腳下光圈
      if (view === 'vil' && vMeet()) drawCarryEmpty(now, Math.round(hy0)); else if (view === 'vil' && vCarry()) drawCarry(now, Math.round(hx0), Math.round(hy0));
      RIDE_FRONT = null; RIDE_HA = 1; SUBP = [subX, subY]; const ride = view === 'vil' ? (lying ? 0 : hsVilRide(now, h, Math.round(hx0), Math.round(hy0))) : drawRide(now, h, Math.round(hx0), Math.round(hy0));   // v17.12：馬、驛馬車、傳送陣
      SUBP = [0, 0];
      ctx.globalAlpha = h.alpha * vfa * RIDE_HA;
      const ydL = view === 'vil' && !lying && typeof ydLift === 'function' ? ydLift() : 0;   // §錢-5
      { const t = ctx.getTransform(), Y = Math.round(hy0) - 8 - ydL; HERO_SCR = { x:t.a * Math.round(hx0 + tdx - (ydL ? 6 : 0)) + t.e, y:t.d * Y + t.f, r:18 * t.a, at:now }; if (ride === 'hide') HERO_TOP = { up:22 * t.d, at:performance.now() }; }   // v21.53：坐驛馬車時不畫他，「？」貼著車頂
        // v19.29：記住他畫在畫面哪裡（村子、野外都記），點他用這個判斷
      const am = view === 'vil' && !lying ? arenaMode(h) : null, pm = view === 'vil' && !lying && !am ? plazaPose(h, now) : null;
      if (view === 'vil' && !lying && f6Hero(h, Math.round(hx0), Math.round(hy0), now, am)) {}   // §H0-細：試刀、抓小偷的動作（feel6.js）
      else if (pm) { drawSprite(ctx, h, Math.round(hx0), Math.round(hy0) - pm.hop, false, now, { moving:false, left:pm.left, expr:pm.expr || 'happy', noEmo:!!pm.expr, armF:pm.arm, crouch:!!pm.crouch }); if (pm.hand) pm.hand(Math.round(hx0), Math.round(hy0)); }   // v17.51：代言、綜藝、見粉絲
      else if (view !== 'vil' && RAID && h.act === 'camp') crHero(h, Math.round(hx0), Math.round(hy0), now);   // 紮營夜襲（arenafx.js）
      else if (am && am.fight && am.kind !== 'smith') arDrawHero(h, Math.round(hx0), Math.round(hy0), now, am);   // §D1-5-2 鬥技場、特訓（arenafx.js）
      else if (am && am.fight) { const R = arenaRound(now, am.kind); let ox = 0; if (R.p > .1 && R.p < .38) ox = 3;   // 鐵匠鋪試刀：踏步揮擊
        drawSprite(ctx, h, Math.round(hx0 + ox), Math.round(hy0), false, now, { moving:false, left:false, atkT:R.t0 }); }
      else if (view === 'vil' && ride) { drawSprite(ctx, h, Math.round(hx0), Math.round(hy0) - ride, false, now, { moving:false, left:V.left, noEmo:true }); if (RIDE_FRONT) drawRideSpr(ctx, RIDE_FRONT[0], RIDE_FRONT[1], RIDE_FRONT[2], RIDE_FRONT[3], RIDE_AX); }   // §I5：在村子裡騎著馬走
      else if (view === 'vil') { const ps = lzHeroPose(h, now), wt = ps.wat != null; if (ps.al != null) ctx.globalAlpha *= ps.al; if (wt) { ctx.save(); ctx.beginPath(); ctx.rect(hx0 - 30, ps.wat - 80, 60, 80); ctx.clip(); } /* §錢-5：泡溫泉，水面下的不畫 */ drawSprite(ctx, h, Math.round(hx0 + (ps.ox || 0)), Math.round(hy0 - (ps.up || 0)), lying || ps.lie, now, { moving:ps.moving, left:ps.left, crouch:ps.crouch, expr:ps.expr, shut:ps.shut, sq:ps.sq, noEmo:lzAt(h, 'stars') || typeof ydUp === 'function' && ydUp() || typeof llOn === 'function' && llOn() }); if (wt) ctx.restore(); if (ps.al != null) ctx.globalAlpha = h.alpha * vfa * RIDE_HA; } else if (ride !== 'hide') { const fx = heroFx(h, now), foe = h.target || (fx && (fx.ghost || fx.tg)) || scnFoe(h, now), d = foe && foe.x < hx0 ? -1 : 1; let ox = 0, oy = 0;
        if (fx && fx.charge) { const p = Math.max(0, now - fx.t) / 1000; if (p > 1.42 && p < 2.2) { ox = -d * Math.round(6 * Math.min(1, (p - 1.42) * 4) * (p < 1.9 ? 1 : (2.2 - p) / .3)); if (p < 1.75 && Math.floor(now / 60) % 2) ctx.globalAlpha = h.alpha * .35; } }   // v17.45：魔王反擊，被擊退
        else if (view === 'wild' && (!fx || fx === HFX || fx.hx)) { const q = ffHero(h, now, FGT.L.length ? (FGT.L[FGT.L.length - 1].left ? 1 : -1) : d); ox = q.ox; oy = q.oy; FGT.tint = q.tint; }   // §D1-5
        else if (fx) { const p = Math.max(0, now - fx.t) / 1000, ha = fxHitAge(fx, now) / 1000, pd = p - fxDly(fx); if (ha > -.02 && ha < .28) ox = d * 2; if (fx.hurt && !fx.kill && pd > .72 && pd < .95) { ox = -d * 2; if (Math.floor(now / 60) % 2) ctx.globalAlpha = h.alpha * .35; } }   // 出手往前踏、被打到往後退＋閃
        if (typeof forkFx === 'function' && FORKFX) ctx.globalAlpha *= forkFx(h, now);   // v19.16：岔路口淡出淡入
        { const mp = typeof mcPose === 'function' && mcPose(h); if (!mp && view === 'wild' && !lying && !ride) SKW.feet(h, Math.round(hx0 + tdx), Math.round(hy0), now, skx); /* §D2-畫-怒 */ if (mp) drawSprite(ctx, h, Math.round(hx0 + ox), Math.round(hy0) - (ride || 0), false, now, mp); else if (view === 'wild' && !lying && !ride && SKW.hero(h, Math.round(hx0 + ox), Math.round(hy0 + oy), d, now)) {} /* §D2-畫：影殺先不見、四招自己會動 */ else drawHero(ctx, Math.round(hx0 + ox), Math.round(hy0 + oy) - (ride || 0), lying, now); FGT.tint = 0; }   /* v22.48：坐在營火邊 */ if (RIDE_FRONT) drawRideSpr(ctx, RIDE_FRONT[0], RIDE_FRONT[1], RIDE_FRONT[2], RIDE_FRONT[3], RIDE_AX); ctx.globalAlpha = h.alpha * vfa;
        if (fx && foe && !fx.charge) { let p = Math.max(0, now - fx.t) / 1000; if (fx.hits) { p = -1; fx.hits.forEach((x, i) => { if (SKW.own(fx, i)) return; /* 這一下招式自己畫了 */ const q = (now - (fx.t + fxTm(fx)[i] - 60)) / 1000; if (q >= 0 && q < .2) p = .22 + q; }); if (RANGED(h)) { p = -1; fx.hits.forEach((x, i) => { if (SKW.own(fx, i)) return; const q = (now - (fx.t + fxTm(fx)[i] - 110)) / 1000; if (q >= 0 && q < .11) p = .221 + q / .11 * .198; }); } }   /* §D1-5：箭、法術飛到的那一刻才跳數字 */   // v18.6：每打一下一道刀光
          if (p > .22 && p < .42 && RANGED(h)) { const k = (p - .22) / .2, x0 = hx0 + d * 10, y0 = hy0 - 9, x1 = foe.x, y1 = foe.y - 6, X = Math.round(x0 + (x1 - x0) * k), Y = Math.round(y0 + (y1 - y0) * k);   // v18.17 遠程：箭、法術飛過去
            if (h.cls === 'archer') { ctx.fillStyle = '#bd6c4a'; ctx.fillRect(X - d * 5, Y, 5, 1); ctx.fillStyle = '#e6ecf5'; ctx.fillRect(d > 0 ? X : X - 1, Y - 1, 1, 3); }
            else { const c = h.br === 'priest' ? '#fff3a0' : h.br === 'fire' ? '#ffb060' : '#d8b0ff'; ctx.fillStyle = c; ctx.globalAlpha = .45; ctx.fillRect(X - 2, Y - 2, 5, 5); ctx.globalAlpha = 1; ctx.fillRect(X - 1, Y - 1, 3, 3); ctx.fillStyle = '#ffffff'; ctx.fillRect(X, Y, 1, 1); } }
          else if (p > .22 && p < .42) { const k = (p - .22) / .2, cx = hx0 + d * 10, cy = hy0 - 8; ctx.strokeStyle = `rgba(255,255,255,${1 - k * .7})`; ctx.lineWidth = 1.6; ctx.beginPath();   // 揮砍弧線
          if (d > 0) ctx.arc(cx, cy, 9, -1.3, -1.3 + 2.4 * Math.min(1, k * 1.6)); else ctx.arc(cx, cy, 9, Math.PI + 1.3 - 2.4 * Math.min(1, k * 1.6), Math.PI + 1.3); ctx.stroke(); } } }
      hx0 += tdx;   // 他本人已經畫好（位移在 tufa2.js 的 drawSprite 裡加過），下面的血條、名字、泡泡跟上
      if (h.act === 'hunt' && !(typeof hmPose === 'function' && hmPose())) { const fx = hfxOn(h, now), hp = fx && fx.hurt && Math.max(0, now - fx.t) < fxTook(fx) ? fx.hp0 : h.hp;   // 血條等怪物打到才掉
        ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(hx0 - 12, hy0 + 4, 24, 3); ctx.fillStyle = hp <= .25 && Math.floor(performance.now() / 300) % 2 ? '#ffffff' : '#ff5a4a' /* v22.84（開發者 12/20「勇者下面的綠條也改為紅色」「血很少閃」）：血條紅、魔力條藍；剩不到四分之一紅白閃 */; ctx.fillRect(hx0 - 12, hy0 + 4, 24 * clamp(hp, 0, 1), 3);
          mpBar(h, hx0, hy0); }   // v18.6：魔力條
      if (SCN && view !== 'vil') drawScnHero(now, hx0, hy0); if (view === 'wild') { ctx.translate(-subX, -subY); dfSay(now); ctx.translate(subX, subY); } /* §D6-4 */
      if (h.mission && h.mission.comp && npc(h.mission.comp) && h.act === 'mission' && !MSPOT[h.mission.ag] && view !== 'vil' && ride !== 'hide' && !lying) drawComp(h, npc(h.mission.comp), hx0 - skx /* 放招衝出去：同伴留在原地 */ - (CP_LAG = tdx - skx ? clamp(tdx - skx, -12, 12) : Math.abs(CP_LAG) < .5 ? 0 : CP_LAG * .9), hy0, now);   /* §I4-9-跟：他跑開時同伴跟在後面；他只是晃一下，同伴不跟著晃；他停下來，同伴慢慢跟上 */   // v18.57：夥伴改成他自己的 Kenney 小人（原本紫色方塊）
      ctx.globalAlpha = 1;
      if (view !== 'vil' && routineNow(h) === 'lunch' && !(typeof hmShown === 'function' && hmShown())) drawBento(hx0 + 5, hy0, now);   // v18.22：午餐的便當
      if (view !== 'vil' && typeof otMealPh === 'function') { const ph = otMealPh(h); if (ph) drawOtMeal(hx0 + 5, hy0, now, ph); else if (POT_FX) drawPotSip(h, hx0, hy0, now); }   // v22.42：加班生火吃晚餐、喝體力藥水
      if (!(typeof ydMidUp === 'function' && view === 'vil' && ydMidUp()) && BUB.cur && BUB.h === h && BUB.cur.until > now) bub = [BUB.cur.t, hx0 + subX - (ydL ? 6 : 0), hy0 + subY - ydL, lying ? 12 : 18 + (typeof hmUp === 'function' ? hmUp() : 0) + rnUp()];   // v18：名字移到腳下，泡泡貼頭頂   // v17.110：腳底＋頭頂高度（有名牌時在名牌上面）
      if (cam.z > 1.4 && vfa > .5 && !(typeof ydMidUp === 'function' && view === 'vil' && ydMidUp()) && !(typeof hmPose === 'function' && hmPose()) && !document.getElementById('hmenu')) heroTag(ctx, h.name, hx0 - (ydL ? 6 : 0), hy0 - ydL + (lying ? 3 : h.act === 'hunt' || (h.act === 'mission' && SCN && !SCN.off) ? 10 : 2));   // v18：勇者的名字放腳下（打怪時緊貼血條下面）
      if (subX || subY) ctx.translate(-subX, -subY);
    }
  }
  if (view !== 'vil') { skFront(now, 'wild'); try { qWkFront(now, 'wild'); qDrawFx(now); } catch (e) { if (!scnErr++) console.error(e); } }   /* §演-9 */ if (view === 'wild' && hm === view) SKW.wild(h, now); /* §D2-畫 */ ffDrawBits(now); drawVilFront(now); if (typeof hmSnap === 'function') hmSnap();   // §D4-5：打贏那張照片（泡泡、數字還沒畫）
  ctx.setTransform(sc, 0, 0, sc, 0, 0);
  try { drawHuntFx(performance.now()); } catch (e) { console.error(e); }
  try { drawPotNum(performance.now()); } catch (e) { console.error(e); }   // v22.83：喝藥水的 +數字
  try { drawMatFx(performance.now()); } catch (e) { console.error(e); }   // v18.47：掉素材   // v18：傷害數字、怪物血條
  if (talkFx && (typeof pref === 'undefined' || pref.fx) && hm === view && now - talkFx.t < 2400 && h.alpha > 0 && !heroHidden(h)) { const [hx1, hy1] = view === 'vil' ? villagePos(h) : [h.x, h.y], sx = 180 + (hx1 - cam.x) * cam.z, sy = SH / 2 + (hy1 - cam.y) * cam.z, a = (now - talkFx.t) / 2400; ENC_AT = performance.now();   // v21.53：頭上飄愛心、數字時「？」先收起來
    ctx.globalAlpha = Math.min(1, (1 - a) * 1.6); ctx.font = 'bold 18px sans-serif'; ctx.fillStyle = talkFx.em.c; ctx.fillText(talkFx.em.t, sx - 6, sy - 26 * cam.z - a * 10);
    ctx.font = 'bold 11.5px sans-serif'; talkFx.items.forEach((it, i) => { ctx.fillStyle = 'rgba(16,20,30,.75)'; const w = ctx.measureText(it.t).width; ctx.fillRect(sx + 12, sy - 24 - i * 16 - a * 22 - 11, w + 8, 15); ctx.fillStyle = it.c; ctx.fillText(it.t, sx + 16, sy - 24 - i * 16 - a * 22); }); ctx.globalAlpha = 1; }
  drawFx(now, h, hm, view);   // v17.29
  if (ENC_BUB && view !== 'vil') ENC_AT = performance.now();   // v21.53：路人先開口的這幾秒，「？」先收起來（bubq.js bqHide）
  if (ENC_BUB && view !== 'vil') drawBubble(ENC_BUB[0], 180 + (ENC_BUB[1] - cam.x) * cam.z, SH / 2 + (ENC_BUB[2] - cam.y) * cam.z - ENC_BUB[3] * cam.z - 2); ENC_BUB = null;   // v18.22：路上遇到的人先開口
  { const L = h.leg; if (L && L.gain && L.done2 && view !== 'vil' && !offline) { const t0 = L.gT ??= now, a = (now - t0) / 1400; if (a < 1) { ENC_AT = performance.now(); const sx = 180 + (h.x - cam.x) * cam.z, sy = SH / 2 + (h.y - cam.y) * cam.z - 24 * cam.z - a * 14; ctx.globalAlpha = Math.min(1, (1 - a) * 2); dmgText(L.gain, sx + 14, sy, L.gain.includes('金') ? '#ffd75a' : '#8ee08a', 14, 1); ctx.globalAlpha = 1; } } }
  ffRest();   // §D1-5：他頭上的字、升級光圈都畫完了，位置放回去
  if (V.look && bub && vOff(180 + (bub[1] - cam.x) * cam.z, SH / 2 + (bub[2] - cam.y) * cam.z)) bub = null;   // v21.60：他不在畫面裡，話不要貼在畫面邊上
  if (bub) { let by = SH / 2 + (bub[2] - cam.y) * cam.z - bub[3] * cam.z - 2; if (GBAR && view === 'wild' && gateOn(GBAR.z) && performance.now() - GBAR.at < 4000 && Math.abs(h.x - GBAR.x) < 90 && GBAR.y < by) by = Math.max(110, GBAR.y - 6);   // 打守門：話移到「守門」牌子上面，不擋血條、不蓋住牠的臉；剛撤退、還在旁邊時說的那句也一樣
    drawBubble(bub[0], 180 + (bub[1] - cam.x) * cam.z, by, h);
    const t = ctx.getTransform(), q = BUB_R[BUB_R.length - 1]; if (q) BUY_BT = q.y; HERO_BT = { t:bub[0], x0:t.a * q.x + t.e, x1:t.a * (q.x + q.w) + t.e, y0:t.d * q.y + t.f, y1:t.d * (q.y + q.h) + t.f, at:performance.now() }; }   // v21.51：記下他說話的泡泡在畫面哪裡，「？」泡泡（bubq.js）疊到它上面
  if (NPC_BUB && TURN && TURN.ph === 'npc') TURN.q = 0;
  if (NPC_BUB && view === 'vil' && !bub) { const bx = 180 + (NPC_BUB[1] - cam.x) * cam.z, by = SH / 2 + (NPC_BUB[2] - cam.y) * cam.z - 2, t = ctx.getTransform(), q = BQ_R && performance.now() - BQ_R.at < 250 ? BQ_R : null;
    const TL = toneLay(ctx, bubPlan(NPC_BUB[0]), 150), w = TL.w + 22, x0 = clamp(bx - w / 2, 3, 357 - w);   // 跟 drawBubble 同一套大小
    const hit = q && t.a * (x0 + w) + t.e > q.x0 && t.a * x0 + t.e < q.x1 && t.d * by + t.f > q.y0 && t.d * (by - 19 - TL.h) + t.f < q.y1;
    if (NPC_OFF && (NPC_OFF.t !== NPC_BUB[0] || now - NPC_OFF.at > 600)) NPC_OFF = null;   // 同一句只要被擋到過，整句就不再畫，免得一閃一閃
    if (hit || NPC_OFF) NPC_OFF = { t:NPC_BUB[0], at:now }; else drawBubble(NPC_BUB[0], bx, by); } NPC_BUB = null;   // v21.00：NPC_BUB[2] 已經是泡泡尖角的位置（避開名牌）   // v20.55：村民說話
  drawWeather(now);
  // 晨昏與夜晚
  const hr = hourOf();
  if (hr < 7.5) { ctx.fillStyle = `rgba(30,40,80,${(7.5 - hr) / 1.5 * .35})`; ctx.fillRect(0, 0, W, Hh); ctx.fillStyle = `rgba(255,170,100,${(7.5 - hr) / 1.5 * .15})`; ctx.fillRect(0, 0, W, Hh);
    if (BLD_LIT.length) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; if (typeof sceKeep === 'function') sceKeep(); /* 燈不蓋在說的話、名字上 */ ctx.globalAlpha = Math.min(1, (7.5 - hr) / 1.5) * .52 /* 接著 6 點前的亮度往下退，不會突然變亮 */; BLD_LIT.forEach(([cv0, x, y, w, hh]) => ctx.drawImage(cv0, x, y, w, hh)); ctx.restore(); } }
  else if (hr > 16.5 && hr < 19) { ctx.fillStyle = `rgba(255,140,60,${Math.min(1, (hr - 16.5) / 1.5, (19 - hr) / .6) * .18})`; ctx.fillRect(0, 0, W, Hh); }   /* v23.12：夕陽色 18:24 起慢慢退掉，19 點不會一下子變色 */
  if (hr >= 18) {
    const k = Math.min(1, (hr - 18) / 2.5) * (hr > 28.5 ? Math.max(.4, (30 - hr) / 1.5) : 1);   // v17.16：天快亮了
    ctx.fillStyle = `rgba(10,16,40,${k * .5})`; ctx.fillRect(0, 0, W, Hh);
    if (BLD_LIT.length) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; if (typeof sceKeep === 'function') sceKeep(); /* 燈不蓋在說的話、名字上 */ ctx.globalAlpha = Math.min(1, k * 1.3); BLD_LIT.forEach(([cv0, x, y, w, hh]) => ctx.drawImage(cv0, x, y, w, hh)); ctx.restore(); }
    if (hr >= 20 && clearSky()) { ctx.fillStyle = `rgba(255,255,255,${Math.min(.8, (hr - 20) * .4)})`; [[30,12],[80,30],[140,8],[210,20],[260,10],[330,28],[300,6],[110,50],[60,70],[350,60]].forEach(([x, y], i) => { if ((Math.floor(now / 700) + i) % 5) ctx.fillRect(x, y, 1.5, 1.5); }); }
  }
  try { lzTopFx(now); } catch (e) {}   // 12/1 草圖：祈禱金光、看星星
  try { patrolLight(now); } catch (e) {}   // v17.90
  try { if (typeof otMealLight === 'function') otMealLight(now); } catch (e) {}   // v22.42：加班吃晚餐的火光
  const m = h.mood, st = h.stress;
  if (m < 50) { ctx.fillStyle = `rgba(50,62,90,${(50 - m) / 50 * .38})`; ctx.fillRect(0, 0, W, Hh); }
  else if (m > 75) { ctx.fillStyle = `rgba(255,190,90,${(m - 75) / 25 * .1})`; ctx.fillRect(0, 0, W, Hh); }
  if (st > 80) { const g = ctx.createRadialGradient(W / 2, Hh / 2, 80, W / 2, Hh / 2, 220); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(60,0,0,${(st - 80) / 20 * .35})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, Hh); }
  try { drawBuyLayer(now); } catch (e) { console.error(e); }   // v22.21：買東西的牌子畫在夜色、他的說話泡泡上面，才看得清楚
  drawWorldMini(now);
  drawResBanner(now);
  if (typeof gwOverlay === 'function') gwOverlay(now);   // v22.48
  if (typeof hmOverlay === 'function') hmOverlay();   // §D4-5：相框、照片飛進相簿
  drawPip(now);
  meetTop(now);   // v20.85：經紀人列的圖、說話框和狀態列的位置、記者開口的泡泡
  // v17.11：地圖只有一條路，右側只留「跟拍」：按了鏡頭回到勇者身上
  if (drawMap.k !== 'road') { drawMap.k = 'road';
    $('mtabs').innerHTML = `<button class="pb mbig" data-follow="1" aria-label="鏡頭回到勇者身上">${IC('跟拍', 2)}</button>`;   // v17.58：大圖示
    $('mtabs').querySelector('[data-follow]').onclick = e => { e.stopPropagation(); V.pan = null; V.drag = null; toast(`鏡頭跟著${H().name}`); }; }
}
// 點地圖
function mapClick(x, y){
  const h = H(), view = 'wild', hit = r => x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3];
  if (typeof heroTapHit === 'function' && heroTapHit(x, y)) return openCmd();   // v17.102：點勇者給指示
  if (x < VW) {   // v17.11：點在村子那一段
    const o = [...vilHits].reverse().find(t => hit(t.r)); if (!o) return;
    if (o.k === 'npc') { V.tagId = o.id; V.tagT = performance.now(); return openNpcPop(o.id); }   // v17.38：點到的村民顯示名牌
    ({ rift:() => rfPop(), bye:() => byeTalk(), byeT:() => byeAsk(o.i), guild:() => openSheet('quest', 'offer'), temple:() => openSheet('hero', 'care'), clinic:() => openSheet('hero', 'care'), smith:() => { if (!(typeof stvTap === 'function' && stvTap('smith'))) openSheet('gear', 'smith'); }, /* §故-2-3-演：鐵匠找你時先演 */ office:() => { if (!(typeof stvTap === 'function' && stvTap('office'))) openSheet('office', 'fac9'); } /* v22.12（開發者 12/15「可以」）：點事務所打開設施（原本打開錢） */,
       mayor:() => npc('mayor') && npc('mayor').alive ? openNpcPop('mayor') : toast('村長家'), tavern:() => npc('tao') && npc('tao').alive ? openNpcPop('tao') : toast('酒館'),
       arena:() => openSheet('office', 'fame'), stage:() => vcOpen('stage'), inn:() => vcOpen('inn'), house:() => vcOpen('house', o.i),   /* v21.55：看現在有誰（js/vcard.js） */
       gate:() => { if (V.look) return toast('村口'); V.pan = VW + 80; V.panT = performance.now(); },
       stable:() => toast(S.oldH ? `「${S.oldH.name}」在這裡養老` : `馬一匹 ${HORSE_PRICE} 金。${h.horse ? `${h.name}的「${h.horse.name}」拴在住的地方門口` : `${h.name}存夠錢會自己來買`}`),
       station:() => toast(`驛馬車：村口 ↔ 王都，一趟 ${COACH_FARE} 金（由${h.name}自己付）`),
       tailor:() => openSheet('gear', 'proc'),   /* v21.13：裁縫店做皮布已經有了（打造 › 加工），點了直接去 */ shop:() => openSheet('gear', 'shop'), grave:() => toast('墓園'), monument:() => { if (S.wall && S.wall.length) openSheet('office', 'gens'); else toast('歷代勇者紀念碑：還沒有刻上名字'); } /* §K4-1-紀（方絢 1/1）：點了直接看前幾位勇者 */, rent:() => toast('空房：出租給外地人'), well:() => toast('水井'), garden:() => toast('菜園'), laundry:() => toast('晒衣繩'), pond:() => toast('池塘：可以釣魚'), vb:() => vbTap(o.i), /* §村 村子建設 */
       telepad:() => toast(teleOpen() ? `傳送陣：一次 ${TELE_FEE} 金（事務所付），去王都以後很遠的地方時會用` : '傳送陣預定地：事務所升到「王國」階段才會蓋好'), home:() => toast(HOME_B !== 'home' ? `出租的小屋：一個月 260 金，${h.name}現在住${homeOf(h).n}` : `${h.name}${h.house ? '自己買的房子' : '租的小房子'}${kidHere(h) ? (famNoLove(h) ? '，和孩子一起住' : '，一家人住在這裡') : h.married ? '，和另一半一起住' : ''}${V.inside === 'home' ? '（現在在家）' : ''}`) })[o.k]();
    return;
  }
  const mt = S.mt || {};
  if (dshOn() && f3CarUp() && x > CARX - 58 && x < CARX + 34 && y > CARY - 30 && y < CARY + 9) return openCaravan();   // 商隊：馬車和攤子都點得到（feel3.js 畫、dayshop.js 開頁面）
  if (typeof GT_HAND !== 'undefined' && GT_HAND && gateOn(GT_HAND.z) && ZONES[GT_HAND.z].map === view && x >= GT_HAND.x0 && x <= GT_HAND.x1 && y >= GT_HAND.y0 && y <= GT_HAND.y1) return gatePop(GT_HAND.z);   // v22.51：點守門頭上的手指、「點牠」也打開守門小卡
  if (typeof dunHit === 'function' && dunHit(x, y, view)) return dunPop(0);   // §F3-洞
  if (typeof wdHit === 'function' && wdHit(x, y, view)) return dunPop(3);   // §F3-洞-林
  for (let gz = 0; gz < 6; gz++) if (gateOn(gz) && ZONES[gz].map === view && Math.abs(x - gateX(gz)) < 16 * GATE_K && y < gateY(gz) + 8 && y > gateY(gz) - 22 * GATE_K) return gatePop(gz);   /* 守門畫大了，點得到的範圍跟著大 */   // v21.04：點守門
  if (mt.elite && ZONES[mt.elite.z].map === view && Math.hypot(x - mt.elite.x, y - mt.elite.y) < 16) return toast(`${ELITE_N[mt.elite.z]}：在${ZONES[mt.elite.z].n}打怪時可能遇上，打贏有大獎，打輸可能重傷`);
  if (mt.lost && ZONES[mt.lost.z].map === view && Math.hypot(x - mt.lost.x, y - mt.lost.y) < 14) return toast(`迷路的旅人：讓${h.name}去${ZONES[mt.lost.z].n}打怪就有機會找到他`);
  if ((mt.chests || []).some(c => ZONES[c.z].map === view && Math.hypot(x - c.x, y - c.y) < 12)) return toast(`寶箱：去那一區打怪時有機會打開`);
  { const z = opHit(x, y); if (z) return openNpcPop('op' + z); }   // §F3-發-據
  if (typeof rfHitC === 'function' && rfHitC(x, y)) return rfPop();   // §F3-洞-裂 王都那道裂縫
  if (x >= CAP.x0 && x <= CAP.x1) return capTap(x, y) || toast('王都：事務所任務的大客戶和武鬥大會都在這裡');
  const z = ZONES.findIndex(Z => x >= Z.rect[0] && x <= Z.rect[2] + 14);
  if (z < 0) return;
  if (!zoneOpen(z)) return toast(`${ZONES[z].n}還沒開放：要先打倒${ZONES[z - 1].n}的守門`);
  const d = danger(ratio(h, zD(z))); toast(`${ZONES[z].n}：${ZONES[z].mon}，對${h.name}來說「${d.n}」`);
}
function openNpcPop(id){
  if (id === 'kid') { const k = kidVis()[0]; if (k) openPop(`<div class="vcr vcx"><span class="vcf">${pimg(k)}</span><div class="vcm"><b>${esc(k.name)}</b><small>回家住幾天</small><div>「${esc(pickS(KID_POP))}」</div></div></div>`, '路上遇到', '人際', 1, 1); return; }   // v21.57：回家住的孩子
  const n = vcRet().find(x => x.id === id) || npc(id); if (n && n.ret && !n.alive) { openPop(`<div class="vcr vcx"><span class="vcf">${pimg(n)}</span><div class="vcm"><b>${esc(n.name)}</b><small>${esc(n.title)}</small><div>「${esc(pickS(VC_RET))}」</div></div></div>`, '路上遇到', '人際', 1, 1); return; }   // v21.56：退休的熟面孔
  if (!n || !n.alive) return; if (byeWait() === n && byeAtDoor(n)) return byeTalk(); if ((S.byeT || []).some(T => T.id === id && byeCan(T))) return byeAsk(id);
  const h = H(), line = typeof ntTap === 'function' ? ntTap(n) : n.aff >= 50 ? pickS([`「${h.name}最近好嗎？」`, '「有空來坐坐啊」', '「別太勉強自己喔」']) : n.aff >= 25 ? pickS(['「喔，是你啊」', '「今天天氣不錯」']) : pickS(['「……你哪位？」', '「有事嗎？」']);   // v20.55：點一下說一句（照交情、最近的事），連點不重複
  openPop(`${npcBody(n)}${pSay(null, line.replace(/[「」]/g, ''))}`, '路上遇到', '人際', 1);
  gvBind($('mBox'), closeMission);
}
// 迷路的旅人（路上問路的、地圖上等人救的算同一種）：碰過一次，至少隔半年（24 週）才再出現（方絢 12/23「迷路的旅人太常出現了」）　§F4-人
const LOST_GAP = 24, lostOk = () => S.lostW == null || dk() - S.lostW >= LOST_GAP;
// 每天：地圖上的事
function mapTick(){
  S.mt = S.mt || { chests:[], elite:null, lost:null };
  const mt = S.mt, tz = topZ(), bz = bestSafeZone(), near = () => ri(Math.max(0, bz - 1), Math.min(tz, bz + 1)), rp = z => { const R = ZONES[z].rect; return { x:rand(R[0] + 18, R[2] - 18), y:rand(R[1] + 18, R[3] - 18) }; };
  if (mt.lost && S.day > mt.lost.until) { if (!offline) news('warn', `在${ZONES[mt.lost.z].n}迷路的旅人一直沒被找到`); mt.lost = null; }
  mt.chests = mt.chests.filter(c => c.z <= tz);
  if (mt.chests.length < 3 && chance(.1)) { const z = near(), R = ZONES[z].rect; mt.chests.push({ z, cell:ri(0, cellOpen(z)), t:rollChestT(z), mimic:chance(.15) ? 1 : 0, x:rand(R[0] + 30, R[2] - 30), y:monGY(z) }); }   // v20.41：寶箱放在路面上、記住在哪一層和哪種箱；一成五是寶箱怪
  if (!mt.lost && lostOk() && chance(.035)) { S.lostW = dk(); const z = near(); mt.lost = { z, until:S.day + ri(3, 6), ...rp(z) }; if (!offline) ev('warn', '迷路', `聽說有旅人在${ZONES[z].n}迷路了`); }
  // 天氣（隔天）
  const mo = (S.day + 1) % 12;
  S.weather = [11, 0, 1].includes(mo) ? (chance(.45) ? 'snow' : 'clear') : [4, 5].includes(mo) ? (chance(.55) ? 'rain' : 'clear') : [6, 7].includes(mo) ? (chance(.12) ? 'storm' : chance(.2) ? 'rain' : 'clear') : chance(.15) ? 'rain' : 'clear';
  if (S.weather === 'storm' && !offline) ev('warn', '颱風', '颱風要來了，下個月出門很危險');
  // 新區域開放
  if (tz > (S.zOpen ?? 0)) { S.zOpen = tz; if (!offline) { ev('good', '新區域', `「${ZONES[tz].n}」開放了！遠方地圖可以去冒險了`); say(pickS([`聽說${ZONES[tz].n}那邊很危險……但報酬也很高`, `老闆！公會說我們可以去${ZONES[tz].n}了！`])); } }
}
// v22.46（開發者 12/16「每週抽 每週20%出現」）：遊蕩精英改成每週抽一次、兩成出現（原本每月底 4%）；待 4～8 週（原本 4～8 個月，一次只有一隻，待太久每週抽也抽不到）
const eUntil = e => e.untilW ?? ((e.until ?? S.day) * WK + WK - 1);   // 舊存檔的精英記的是月，換成週
// §C2 §C2-1
function eliteTick(){ const mt = S.mt = S.mt || { chests:[], elite:null, lost:null }, tz = topZ(), bz = bestSafeZone(), rp = z => { const R = ZONES[z].rect; return { x:rand(R[0] + 18, R[2] - 18), y:rand(R[1] + 18, R[3] - 18) }; };
  eliteTidy(); if (mt.elite && mt.elite.on) return;   /* 正在打：這週先不走 */
  if (mt.elite) { mt.elite.untilW = eUntil(mt.elite); if (offline) mt.elite.untilW = Math.max(mt.elite.untilW, dk() + 1);   /* v21.32（清單 121）：你不在的時候精英不走 */ if (dk() > mt.elite.untilW) mt.elite = null; }
  if (!mt.elite && chance(.2) && !(typeof t1Safe === 'function' && t1Safe()) /* v22.71（AI 試跑 v22.70 第 4 條）：新手期不冒遊蕩精英（突發的事，會跟新功能卡擠在同一個早上） */ && !(typeof gateOn === 'function' && gateOn(Math.min(tz, bz + 1)) && gateOn(Math.min(tz, bz)))) { let z = Math.min(tz, bz + (chance(.5) ? 1 : 0)); if (typeof gateOn === 'function' && gateOn(z)) z = [bz, Math.min(tz, bz + 1)].find(x => !gateOn(x));   /* v21.26：守門還在的那一區不出遊蕩精英，兩種不混在一起 */ if (cellOpen(z) >= 3) {   /* 12/26：牠只在第 4 層，還沒開到的區不出（不然叫他去打也去不了） */ mt.elite = { z, untilW:dk() + ri(4, 8), ...rp(z) }; if (!offline) ev('warn', '精英怪', `${ZONES[z].n}出現了${ELITE_N[z]}，打贏有大獎，但很危險`); } }
}
// 打怪時碰到地圖上的東西
function huntThings(h){ if (pkBusy()) return false;   /* §C1-群：整群倒光再說 */
  const mt = S.mt; if (!mt) return false; const z = h.zone, Z = ZONES[z];
  const ci = offline ? mt.chests.findIndex(c => c.z === z && !c.seen /* §E2 露過真面目的寶箱怪留著等你 */) : -1;   // v20.41：有畫面時改成走過去撿（chestNear／chestOpen），離線照舊隨機撿
  if (ci >= 0 && chance(.25 * chestMul(h))) { mt.chests.splice(ci, 1);   // v18.15：盜賊眼尖 ×1.5
    const r = Math.random();
    if (r < .9) { giveChest(h, Math.min(2, rollChestT(z) + (chance(.3) ? 1 : 0)), z, `在${Z.n}的草叢裡`); if (chance(.5)) gainKey(1); }   // v18.6：地圖上的寶箱帶回去開
    else { ev('warn', '寶箱', `${Z.n}的寶箱是陷阱！`); injure('light', '打開寶箱時被機關彈到'); return true; }
    if (!offline && chance(.5)) gladSay(pickS(['有寶箱！', '今天運氣不錯', '寶箱！我最喜歡開寶箱了'])); }
  if (offline && mt.lost && mt.lost.z === z && chance(.3)) { mt.lost = null; S.lostW = dk();   /* v22.05：有畫面時改成看到就走過去、帶他走到大門（follow.js lostStep），離線照舊 */ const g = ri(100, 300) + z * 60; h.wallet += g; addFame(5); adj('mood', 6);
    ev('good', '救人', `${h.name}在${Z.n}找到迷路的旅人，對方塞了 ${g} 金當謝禮`); if (!offline) say(pickS(['找到迷路的人了，還好沒事', '他說他已經在裡面繞三天了'])); }
  if (!offline && !gateHm(h) /* 剛打贏守門：當天不再打（§D4-3） */ && mt.elite && !mt.elite.on && mt.elite.z === z && (h.cell || 0) === 3 && chance(.25)) return eliteMeet(h, z);   /* v21.32（清單 121）：離線不碰精英，留給你；v19.4：精英怪只在最深處 */
  return false;
}
// §C2-5 遊蕩菁英怪當場打（方絢 12/26「打菁英怪 卻不像打一般怪一樣」）：碰上以後牠就是他手上這隻怪，照一般打怪那套一下一下打
//   自己打怪走 combat.js step2，委託中走 mStep；牠一直是同一隻（精英 S.mt.elite、寶箱怪 S.mt.mim），on：'hunt' 打獵中、'mis' 委託中，沒有 on＝在遊蕩。
//   打倒（eliteWin）、打不過（eliteLost）才離開地圖；其他任何打斷（叫走、收工、離線、換週）＝沒分勝負，牠留著、血回滿（eliteTidy 一個地方管）
//   血、攻擊＝那區第 4 隻怪的 1.5 倍；野外一般怪打人的 5 倍（HUNT_HURT）不算，這裡先除掉
const EL_BIG = { mine:1, big:1 };   // 撤退線、喝藥線：精英怪那一套（data.js rtLine）
function eliteFoe(z, mim){ const e = zMonS(z, 3), k = mim ? 2 : 1.5; e.hp *= k; e.atk *= k; e.nm = mim ? '寶箱怪' : ELITE_N[z]; e.i = 3; e.el = 1; e.cell = mim ? mim.cell || 0 : 3; return e; }   // 寶箱怪＝那區強敵的兩倍
const eliteM = (z, mim) => { const e = eliteFoe(z, mim); e.atk /= HUNT_HURT; e.gold = e.exp = 0; return e; };
// S.mt.mim＝正在打的寶箱怪（§E2），跟遊蕩精英同一套打法；沒分勝負就裝回箱子（c0）
const elCur = () => S && S.mt ? S.mt.mim || S.mt.elite : null, elNm = E => E.mimic ? '寶箱怪' : ELITE_N[E.z], elCell = E => E.mimic ? E.cell || 0 : 3;
let EL_SHUT = null;   // 沒分勝負：蓋子闔上、跳回原位變回箱子（0.7 秒）
let EL_MIM = null;   // 箱子抖一抖、露出牙齒的那 1.4 秒（只在記憶裡；重開就當演過了）
const mimOpen = () => !!EL_MIM && EL_MIM.e === elOn() && performance.now() - EL_MIM.t0 < 1400;
const elOn = k => { const E = !offline && elCur(); return E && E.on && (!k || E.on === k) ? E : null; };
let EL_DOWN = null, EL_RUSH = null, EL_DIE = null, EL_GO = null;   // 只在記憶裡：他倒地、牠衝過來、牠倒下、牠走開
const elHold = () => !!elOn('mis') || !!EL_DOWN;   // 委託先停著（怪站著看、不撿寶箱、不帶旅人）
function elFight(){ const h = S && H(), E = elOn(); return !!EL_DOWN || !!EL_DIE && performance.now() < EL_DIE.t + 1500 /* 牠倒下淡掉以後才跳裝備卡、問題 */ || !!(E && h && (E.on === 'mis' || (h.target === E && h.fighting))); }   // 正在打：照 ×1 跑、卡片先等
function eliteFree(){ const E = elCur(); if (!E) return; const h = H(), L = h && h.mission && h.mission.lv; if (h && h.target && h.target.roam) { h.target = null; h.fighting = false; } /* 要在下面清掉牠的記號之前 */ if (L) delete L.ro; if (E.mimic) { const o = EL_MIM && EL_MIM.e === E && performance.now() - EL_MIM.t0 < 700 ? 0 : .85;   /* 還沒張開就被打斷：不用闔 */ S.mt.mim = EL_MIM = null; E.c0.seen = 1; S.mt.chests = [...(S.mt.chests || []), E.c0]; EL_SHUT = { c:E.c0, x:E.x, x1:E.c0.x, y:E.y + 4, o, t:performance.now() }; return; }   /* §E2：裝回箱子留在原地 */ if (E.on) { const R = ZONES[E.z].rect; E.y = monGY(E.z); E.x = clamp(E.x, R[0] + 18, R[2] - 18); } for (const k in E) if (!['z', 'x', 'y', 'untilW', 'until'].includes(k)) delete E[k]; }
function eliteTidy(){ const h = S && H(); if (!h || !S.mt) return; const E = elCur(), T = h.target, o = h.mission, L = o && o.lv;
  if (T && T.roam && !(E && E.on === 'hunt')) { h.target = null; h.fighting = false; } if (L && L.ro && !(E && E.on === 'mis')) delete L.ro;
  if (!E || !E.on) return;
  if (E.on === 'hunt') { if (T && T.roam && T !== E) h.target = E;   /* 重開遊戲：存檔裡是兩份，接回同一隻 */ if (!offline && h.act === 'hunt' && h.zone === E.z && (h.cell || 0) === elCell(E) && h.target === E) return; }
  else if (!offline && h.act === 'mission' && L && L.ro && !L.done && !L.endWait && o.z === E.z && (!mKind(o) || mPhase(h) === 'work')) return;
  if (!offline && E.mhp < E.mmax /* 看牠掉過血沒有：叫他回村、放下委託時「正在打」和委託進度都先清掉了 */) ev('warn', E.mimic ? '寶箱怪' : '精英怪', `還沒跟${ZONES[E.z].n}的${elNm(E)}分出勝負就先走了，牠${E.mimic ? '又裝回箱子' : '還在那裡'}`);
  eliteFree(); }
// v22.46（開發者 12/16「委託中也可以碰到，怪物一直都在野外遊蕩」）：打獵和任務共用；msn＝任務中（精英怪看到他、自己衝過來，打輸不受傷）
function eliteMeet(h, z, msn){ const E = S.mt.elite, M = msn ? eliteFoe(z) : eliteM(z); if (offline || !E || elOn() || EL_DOWN) return false;
  Object.assign(E, { on:msn ? 'mis' : 'hunt', roam:1, elite:1, s:3, y:monGY(z), mhp:M.hp, mmax:M.hp }); ELS.e = null;
  if (msn) { h.mission.lv.ro = { q:[M], fi:0, mhp:M.hp, first:1, n:0, an:0, macc:0, poi:0 }; EL_RUSH = { e:E, t:performance.now() }; }
  else { E.fresh = 1; E.mMet = 0; h.target = E; h.fighting = false; h.rgT = 0; h.tx = E.x; h.ty = E.y + 4; }   // 站哪裡、遠程站多遠：main.js 照一般怪算
  return true; }
const elLate = fn => { const w = EL_DIE ? EL_DIE.t + 700 - performance.now() : 0, g = S; if (w > 0 && !offline) setTimeout(() => { if (S === g) fn(); }, w); else fn(); };   // 牠倒下了，訊息列才寫（東西和錢當場就收好了）
function eliteWin(h, E, fx, msn){ const z = E.z, Z = ZONES[z], sg = sgX(), g = Math.round(Z.gold * (E.mimic ? 10 : 30) * sg);
  fx.kill = (fx.kill || 0) + 1; if (fx.seg && fx.seg[0]) fx.seg[0].dead = 1; E.g = fx.mg = earnG(g); elGone(E); h.poison = null; h.hp = Math.max(.05, h.hp); if (h.target === E) { h.target = null; h.fighting = false; } if (msn && h.mission && h.mission.lv) delete h.mission.lv.ro;
  const at = fx.hits.map((x, i) => x.aoe ? 0 : fxTm(fx)[i]).reduce((a, b) => Math.max(a, b), 120); EL_DIE = { e:E, t:fx.t + at, left:h.x < E.x };
  { const s = hStats(h), heal = s.reg / 100; if (heal > 0 && h.hp < 1) { fx.heal = Math.round(Math.min(1 - h.hp, heal) * s.hp); h.hp = Math.min(1, h.hp + heal); } }
  if (E.mimic) { if (typeof dropGear === 'function') dropGear(h, z, 0, '寶箱怪'); earn(g, 'hunt'); gainExp(Z.exp * 6 * EXP_X * sg * lgX()); adj('mood', 6); setTimeout(() => { if (H() === h && !offline) say(voLine('mimicWin')); }, 1500); hmKill('寶箱怪', h, fx); return; }
  if (!S.big6 && typeof bigQueue === 'function') { S.big6 = 1; bigQueue(6, { force:1, v:{ 精英怪:ELITE_N[z], 地方:Z.n } }); } if (typeof dropGear === 'function' && chance(.25)) dropGear(h, z, 0);
  const mine = earn(g, 'hunt'); h.kills = (h.kills || 0) + 1; if (!msn && typeof huntMark === 'function') huntMark(h);   /* v21.28（清單 78）：流浪精英也算進當天卡片的隻數 */ gainExp(Z.exp * 12 * EXP_X * sg * lgX()); addFame(8); remember('elite', { n:ELITE_N[z] }); if (typeof dexAdd === 'function') dexAdd(z, 'e');
  elLate(() => ev('good', '精英怪', `${h.name}在${Z.n}打倒了${ELITE_N[z]}！拿到 ${fmt(earnG(g))} 金（事務所分到 ${fmt(mine)}）`)); logLife(`打倒${Z.n}的${ELITE_N[z]}`); setTimeout(() => { if (H() === h && !offline) gladSay(pickS(['精英怪被我打倒了！', '剛剛那隻好大……但我贏了'])); }, 1500);   /* 牠倒下以後才說 */
  giveChest(h, Math.min(2, rollChestT(z) + 1), z, `從${ELITE_N[z]}身上`); gainKey(1); matElite(h, z); if (typeof hmKill === 'function') hmKill(ELITE_N[z], h, fx); /* §D4-5 */ }
// 打不過：牠轉身走開。委託中只掉血不受傷、他倒地 1.5 秒再站起來；自己打怪時受傷、撤退在 combat.js step2
const elGone = E => { if (E.mimic) S.mt.mim = EL_MIM = null; else S.mt.elite = null; };
function eliteLost(h, E, how, msn){ elGone(E); h.poison = null;   /* 牠下的毒不帶走（原本打完就沒了） */ if (h.target === E) { h.target = null; h.fighting = false; } if (msn && h.mission && h.mission.lv) delete h.mission.lv.ro;
  EL_GO = { e:E, x:E.x, z:E.z, left:h.x < E.x, t:performance.now() + 900, w:0 };
  if (msn) { h.hp = Math.max(.05, h.hp); eliteDown(h, null); }
  if (msn || how === 'run') ev('warn', E.mimic ? '寶箱怪' : '精英怪', `${h.name}打不過${E.mimic ? '' : ZONES[E.z].n + '的'}${elNm(E)}，${msn ? '只好先閃開，回去做任務' : '先撤了'}`); }
function eliteDusk(h, E){ if (!E.mimic || E.mhp < E.mmax) ev('warn', E.mimic ? '寶箱怪' : '精英怪', `打到${h.nightHunt === dk() ? '該收工了' : '天黑'}還沒打倒${ZONES[E.z].n}的${elNm(E)}，${h.name}先收工，牠${E.mimic ? '又裝回箱子' : '還在那裡'}`); eliteFree(); }
// 倒地 1.5 秒（原本打輸精英怪就有的），站起來才做 fn（受重傷）；中途被叫走、切走畫面＝馬上算，躲不掉
function eliteDown(h, fn){ EL_DOWN = { h, act:h.act, fn, t:performance.now() + (HFX ? Math.max(0, HFX.t + fxTook(HFX) + 200 - performance.now()) : 0), at:performance.now() }; h.tx = h.x; h.ty = h.y; }
function eliteUp(){ const D = EL_DOWN; EL_DOWN = null; if (D && D.fn && S && H() === D.h && !['dead', 'retired', 'left', 'dying'].includes(D.h.act)) D.fn(); }
document.addEventListener('visibilitychange', () => { if (document.hidden && EL_DOWN) eliteUp(); });   // 要在 main.js 存檔之前
// 每畫一格叫一次：委託中衝到他面前、弓手法師射了第一下後衝過來、倒地站起來
function elDownOn(now){ const D = EL_DOWN; if (!D) return false; if (S.paused) D.t += now - D.at; D.at = now; if (H() !== D.h || D.h.act !== D.act || (D.act === 'mission' && D.h.mission && mKind(D.h.mission) && mPhase(D.h) !== 'work') /* 收工了：先站起來再走 */ || offline || now - D.t > 1500) eliteUp(); return !!EL_DOWN; }   // 還躺著嗎（畫面沒在畫時，combat.js 也會問，不會卡住）
function eliteTick2(now, dt){ elDownOn(now); eliteTidy(); const E = elOn(); if (E && E.on === 'mis') E.mhp = H().mission.lv.ro.mhp; if (EL_MIM && S.paused) EL_MIM.t0 += dt * 1000; if (!E || S.paused || !G_MUL) return; const h = H(), gap = monHalf(zoneMon(E.z)) + 13, k = Math.max(1, Math.min(G_MUL, 10));
  if (E.on === 'mis') { const sd = h.x <= E.x ? 1 : -1, tx = h.x + sd * gap, d = tx - E.x; E.y = h.y - 4; E.x += Math.sign(d) * Math.min(Math.abs(d), 110 * dt * k); return; }
  if (h.fighting && !(RANGED(h) && E.fresh) && Math.abs(h.x - E.x) > gap + 4) E.x += Math.sign(h.x - E.x) * (RANGED(h) ? 36 * k : 8) * dt; }
const eliteNear = h => { const E = elOn('mis'); return !!E && !mimOpen() && Math.abs(Math.abs(h.x - E.x) - monHalf(zoneMon(E.z)) - 13) < 3; };   // 委託中：衝到面前了，可以開打
function eliteDraw(now, view){ const h = H(), one = (E, x, kind, f, left, sq, lift, tag) => { ctx.fillStyle = `rgba(242,193,78,${.35 + Math.sin(now / 260) * .15})`; ctx.beginPath(); ctx.ellipse(x, E.y + 4, monHalf(zoneMon(E.z)) + 4, 5, 0, 0, 7); ctx.fill(); if (E.mimic) mimicDraw(E, x - E.x, kind === 'death' || sq != null && sq < .9 ? 'down' : kind, now); else drawMonster(ctx, zoneMon(E.z), x, E.y + 4, kind, f, true, left, undefined, sq, lift); if (tag) nameTag(ctx, elNm(E), x, E.y + 17, 'mon'); };
  const E = elOn(); if (E && ZONES[E.z].map === view) { const left = h.x < E.x, run = E.on === 'mis' ? !eliteNear(h) : h.fighting && RANGED(h) && !E.fresh && Math.abs(h.x - E.x) > monHalf(zoneMon(E.z)) + 17, q = ffMon(E, now, left);
    one(E, E.x + (q ? q.dx : 0), q ? q.kind : 'idle', q ? q.f : Math.floor(now / (run ? 110 : 200)) % 4, left, undefined, undefined, (h.fighting || E.on === 'mis') && !mimOpen());
    if (E.on === 'hunt' && !h.fighting && Math.abs(h.x - E.x) < 90 && !(EL_RUSH && EL_RUSH.e === E)) EL_RUSH = { e:E, t:now };   // 他走近了：頭上冒驚訝
    if (EL_RUSH && EL_RUSH.e === E && now - EL_RUSH.t < 1600) emoAt('驚訝', E.x, E.y + 4 - elTop(E.z), now - EL_RUSH.t); }
  if (EL_DIE && ZONES[EL_DIE.e.z].map === view) { const D = EL_DIE, q = now - D.t, d = D.left ? 1 : -1; if (q < 120) { const p = ffMon(D.e, now, D.left); one(D.e, D.e.x + (p ? p.dx : 0), p ? p.kind : 'idle', p ? p.f : 0, D.left); }
    else { const r = q < 420 ? { kind:'hurt', f:Math.floor(q / 83) % 2, dx:d * 2, a:1 } : ffDeath((q - 420) * .7, d); if (!r) EL_DIE = null; else { ctx.globalAlpha = r.a; one(D.e, D.e.x + r.dx, r.kind, r.f, D.left, r.sq, r.lift); ctx.globalAlpha = 1; } } }   // 比雜魚多閃一下、倒得慢一點（照原本）
  if (EL_SHUT) { const X = EL_SHUT, c = X.c, q = (now - X.t) / 700, k = flK(q, .3, .9), here = (c.cell || 0) === cellOf(c.z);   // §E2 蓋子闔上、跳回原位；他要走了、那一層的箱子不再畫的時候，多留一下再淡掉
    if (ZONES[c.z].map !== view || q >= (here ? 1 : 3)) EL_SHUT = null; else { ctx.globalAlpha = clamp(3 - q, 0, 1); mmDraw(X.x + (X.x1 - X.x) * k, X.y - Math.sin(Math.PI * k) * 8, c.t || 0, c.z, X.o * (1 - flK(q, 0, .35)), X.x < X.x1 ? 1 : -1, now); ctx.globalAlpha = 1; } }
  if (EL_GO && ZONES[EL_GO.z].map !== view) EL_GO = null;   /* 看別張地圖去了：回來不再演一次 */
  if (EL_GO) { const G = EL_GO, dt = Math.min(.1, (now - (G.at || now)) / 1000); G.at = now; if (now > G.t && !TA && !EL_DOWN && !S.paused) G.w += dt;   // 他演完撤退、站起來，牠才走
    if (G.w > 2.4) EL_GO = null; else { const R = ZONES[G.z].rect, x = clamp(G.x + (G.left ? 1 : -1) * G.w * 30, R[0] + 8, R[2] - 8); ctx.globalAlpha = clamp((2.4 - G.w) / .9, 0, 1); one(G.e.mimic ? { ...G.e, x, away:G.w ? 1 : 0 } : { z:G.z, y:monGY(G.z) }, x, 'idle', Math.floor(now / (G.w ? 160 : 200)) % 4, G.w ? !G.left : G.left); ctx.globalAlpha = 1; } } }
// v20.41（開發者「野外有寶箱，經過不能撿就不要出現；勇者會跑過去開心地撿起來，也可能開到寶箱怪（當前區域怪物強度 ×2），打死寶箱怪開到那區的裝備；地圖上的寶箱要那區專屬顏色」）
const CHEST_IM = {}; function chestImg(t, z){ const k = t + '_' + z; let im = CHEST_IM[k]; if (!im) { im = CHEST_IM[k] = new Image(); try { im.src = chestURL(t, z); } catch (e) {} } return im.complete && im.naturalWidth ? im : null; }
const CHEST_POP = new Map();   // v21.05：剛掉出來的寶箱彈一下（不存檔）
// §E2
function chestNear(h){ const mt = S.mt; if (!mt || !mt.chests || h.act !== 'hunt' || elOn('hunt') || EL_DOWN) return null; if (qStand(h)) return null;   /* §F1-3 */ const L = mt.chests.filter(c => !c.open && c.z === h.zone && (c.cell || 0) === (h.cell || 0) && Math.abs(c.x - h.x) < 110 && !(CHEST_POP.get(c) > performance.now() - 500)); return L.find(c => c.qi != null) || L[0] || null; }
function chestOpen(h, c){ const mt = S.mt, z = c.z, Z = ZONES[z], t = c.t || 0; if (c.qi != null) { qTake(c); return; }   /* §F1-3-掉 */ mt.chests = mt.chests.filter(x => x !== c);
  if (!c.mimic) { adj('mood', 3); giveChest(h, t, z, `在${CELL_N[z][c.cell || 0]}`); if (!c.drop && chance(.5)) gainKey(1); if (!offline) { say(voLine('chest', { c:chestName(t, z) })); h.joyT = performance.now(); } return; }
  mimicMeet(h, c); }   // 只有有畫面時會走到箱子旁打開；離線在 huntThings 隨機撿
// §E2 寶箱怪跳到他前面，露出真面目（1.4 秒）以後照一般打怪那樣打（§C2-5，跟遊蕩精英同一套）；委託中也一樣
function mimicMeet(h, c){ const z = c.z, msn = h.act === 'mission', M = msn ? eliteFoe(z, c) : eliteM(z, c), E = S.mt.mim = { z, x:c.x + (monHalf(zoneMon(z)) + 13) * (h.x <= c.x ? 1 : -1), y:msn ? h.y - 4 : monGY(z), cell:c.cell || 0, t:c.t || 0, c0:c, mimic:1, on:msn ? 'mis' : 'hunt', roam:1, elite:1, s:3, mhp:M.hp, mmax:M.hp };
  EL_MIM = { e:E, t0:performance.now() }; ELS.e = null; say(c.seen ? pickS(['又是你！這次別想嚇到我', '這箱子會咬人，我記得！']) : voLine('mimic'));
  if (msn) h.mission.lv.ro = { q:[M], fi:0, mhp:M.hp, first:1, n:0, an:0, macc:0, poi:0 }; else { E.fresh = 1; E.mMet = 0; h.target = E; h.fighting = true; h.rgT = 0; } }
function mimicDraw(e, dx, kind, now){ const im = chestImg(e.t || 0, e.z), hop = kind === 'down' ? 0 : Math.abs(Math.sin(now / 160)) * 3, x = e.x + dx, y = e.y + 4 - hop;
  if (im) ctx.drawImage(im, x - 10, y - 18, 20, 20); const open = Math.floor(now / 260) % 2 && kind !== 'down';
  if (open) { ctx.fillStyle = '#3f2631'; ctx.fillRect(x - 7, y - 11, 14, 3); ctx.fillStyle = '#fff'; for (let i = 0; i < 4; i++) ctx.fillRect(x - 6 + i * 4, y - 11, 2, 2); ctx.fillStyle = '#d8402e'; ctx.fillRect(x - 2, y - 9, 4, 2); } }
const ELS = { e:null, t:0 };
// 世界座標畫一個表情泡泡（泡泡底部在 yb）
function emoAt(nm, x, yb, now){ const t = ctx.getTransform(); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; drawEmo(ctx, nm, Math.round(t.a * x + t.e), Math.round(t.d * yb + t.f), now, emoPe(.8 * t.a)); ctx.restore(); }

// ================= v17：角色造型（粗描邊平塗 Q 版，24×32；大頭貼＝上半身特寫） =================
const SPR_OUT = '#262230', SPR_INK = '#262230', SPR_SCALE = .75;   // 地圖上每個造型像素＝0.75 個世界單位（C 中、像素對齊）
const SPR_SKIN = ['#f8d6b6', '#f0c098', '#d9a072', '#a8714a', '#6e4630'];
const SPR_HAIR = ['#2a2a2e', '#3a2a22', '#6a4428', '#c8a070', '#e8c860', '#e8e4d8', '#e07a32', '#b04a32', '#7a2a3a', '#e8a0b8', '#4a3a5a', '#2e4a6a', '#3a5a3a'];
const SPR_GRAY = '#a8a8ae', SPR_WHITE = '#dcdce0';
const SPR_STYLES = ['short', 'side', 'spiky', 'curly', 'bob', 'middle', 'undercut', 'bowl', 'pixie', 'long', 'ponytail', 'hime', 'wave', 'lowtail', 'twin', 'bun'];   // 男女共用
const SPR_CLS = {
  warrior:{ c:'#b84a3a', c2:'#8e9aaa', wp:'sword' }, archer:{ c:'#4f8a4a', c2:'#8a6440', wp:'bow' },
  mage:{ c:'#5e4fa8', c2:'#3e3278', wp:'staff' }, thief:{ c:'#4a566e', c2:'#2e3448', wp:'dagger' },
};
const SPR_ROLE = { pupil:'#8fae6a', guild:'#3f6ea0', gmaster:'#3f6ea0', merboss:'#6a3a78', nbearl:'#2f5a48', ugrat:'#6d7080', priest:'#e8e2d0', mayor:'#7a4a2a', reporter:'#4a8a8a', fan:'#c08a30', merc:'#6a3a3a', elder:'#6a5ab0', rival:'#8a3a3a', rival2:'#5a5aa0', merchant:'#6a6a3a', tavern:'#d0607a', smith:'#5a5a5a', victim:'#4a4a5a' };
const sprMix = (a, b, t) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const [r1, g1, b1] = p(a), [r2, g2, b2] = p(b); return '#' + [r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t].map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join(''); };
const sprHash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const sprRng = seed => { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const sprSeed = h => h.seed || (h.seed = (h.name || '') + '#' + Math.floor(Math.random() * 1e9).toString(36));
// v21.61（開發者 12/13 選丙、甲）：勇者（含退休的前代）的頭髮對上人生階段——少年、青年原色，壯年帶一點灰，老年全白；村民照舊 52 歲灰、60 歲白
const hairSt = h => { const a = h.age || 20; if (h.hex && (!h.role || h.role === 'elder')) { const s = lifeStage(a); return s === '老年' ? 3 : s === '壯年' ? 1 : 0; } return a >= 60 ? 3 : a >= 52 ? 2 : 0; };
const sprHairC = (h, c) => [c, sprMix(c, SPR_GRAY, .5), SPR_GRAY, SPR_WHITE][hairSt(h)];
function sprLooks(h){
  const r = sprRng(sprHash(sprSeed(h))), p = a => a[Math.floor(r() * a.length)];
  return Object.assign({ skin:p(SPR_SKIN), hair:p(SPR_HAIR), pants:p(['#5a4a3a', '#3a4a6a', '#6a6a5a', '#4a3a3a']), style:p(SPR_STYLES) }, h.look || {});   // v19.14：經紀人自己搭配的外觀
}
// 動作關鍵格
const SA = o => ({ by:0, dx:0, lean:0, ra:null, wa:null, lf:0, rf:0, ly:0, ry:0, ...o });
const SPR_POSE = {
  idle:[SA({}), SA({}), SA({ by:1 }), SA({ by:1 })],
  walk:[SA({ lf:-1, rf:1 }), SA({ ry:1, by:1 }), SA({ lf:1, rf:-1 }), SA({ lf:1, rf:-1 }), SA({ ly:1, by:1 }), SA({ lf:-1, rf:1 })],
  hurt:[SA({ dx:-2, flash:1, face:'ouch' }), SA({ dx:-1, flash:.4, face:'ouch' }), SA({})],
};
const SPR_ATK = {
  sword:[SA({ ra:-130, wa:-150, by:1, lean:-1 }), SA({ ra:-100, wa:-115 }), SA({ ra:-40, wa:-30, fx:'arc1', lean:1 }), SA({ ra:15, wa:30, fx:'arc2', lean:1, by:1 }), SA({ ra:50, wa:75, by:1 }), SA({ ra:70, wa:-40 })],
  dagger:[SA({ ra:160, wa:180, lean:-1 }), SA({ ra:5, wa:0, lean:1, fx:'stab' }), SA({ ra:160, wa:175 }), SA({ ra:-5, wa:-5, lean:1, fx:'stab' }), SA({ ra:60, wa:40 }), SA({})],
  bow:[SA({ bow:1 }), SA({ bow:2, lean:-1 }), SA({ bow:3, lean:-1 }), SA({ bow:1, fx:'shot' }), SA({ bow:1 }), SA({})],
  staff:[SA({ ra:-60, wa:-80 }), SA({ ra:-95, wa:-95, fx:'glow1', by:1 }), SA({ ra:-100, wa:-100, fx:'glow2', by:1 }), SA({ ra:-20, wa:-30, fx:'cast', lean:1 }), SA({ ra:30, wa:-40 }), SA({})],
};
// 依狀態決定表情
function exprOf(h){
  if (!h) return 'normal';
  if (h.act !== 'dying' && bedIll(h)) return 'sick';   // §D4-2e
  if (h.bedDays > 0 || h.act === 'bed' || h.act === 'dying') return 'hurt';
  if ((h.health ?? 100) < 40) return 'sick';
  if ((h.sta ?? 80) < 20 || (h.burn || 0) > 70) return 'tired';
  if ((h.mood ?? 60) < 15) return 'sad';
  if ((h.trust ?? 60) < 15 || h.angryDay === dk()) return 'angry';   // v21.17（開發者 12/9「為什麼勇者頭上一直出現生氣的符號」）：原本看「被罵過還沒消」，那個要等他自己決定去哪打怪的日子才會減，出任務、紮營時一直不減，一罵就氣好幾個月；對手下戰帖（他其實很有幹勁）也會變生氣。改成：時機不對被罵的那一天才生氣
  if ((h.stress ?? 0) > 60) return 'nervous';
  if ((h.mood ?? 60) > 75) return 'happy';
  return 'normal';
}
const EV_EXPR = { love:'blush', propose:'blush', draft:'serious', draft2:'serious', vAudit:'serious', scandal:'down', aScandal:'down', family:'sad', plague:'sick', kidnap:'nervous', raid:'nervous', aLeave:'sad', aBreak:'sad' };

function sprGrid(h, kind = 'idle', f = 0, expr = 'normal'){
  const W = 24, H0 = 32, G = Array.from({ length:H0 }, () => Array(W).fill(null));
  const set = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && x < W && y >= 0 && y < H0 && c) G[y][x] = c; };
  const rect = (x0, y0, x1, y1, c) => { for (let y = Math.round(y0); y <= Math.round(y1); y++) for (let x = Math.round(x0); x <= Math.round(x1); x++) set(x, y, c); };
  const line = (x0, y0, x1, y1, c, th = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; rect(x - (th - 1) / 2, y - (th - 1) / 2, x + (th - 1) / 2, y + (th - 1) / 2, c); } };
  const C = SPR_CLS[h.cls] || null, wp = C ? C.wp : null;
  const list = kind === 'attack' && wp ? SPR_ATK[wp] : SPR_POSE[kind] || SPR_POSE.idle;
  const P = kind === 'down' ? SA({}) : list[f % list.length], L = sprLooks(h), age = h.age || 20, adv = (h.job || 0) > 0 || h.adv;
  const hx0 = k => ((h.hex && h.hex[k] != null) ? h.hex[k] : 50) / 100;
  if (P.face) expr = P.face;
  let sk = L.skin; if (expr === 'sick') sk = sprMix(sk, '#b0d0a0', expr === 'sick' ? .45 : .32);
  if (expr === 'angry') sk = sprMix(sk, '#f07a6a', .28);
  const hc = sprHairC(h, L.hair), hk = sprMix(hc, '#000000', .18);
  const style = L.style;
  const ox = P.dx, by = P.by, ux = ox + P.lean;
  const cloth = C ? C.c : (SPR_ROLE[h.role] || (h.sex === 'f' ? '#9a5a80' : '#4a7a5a'));
  // 身後：箭袋、長髮
  if (wp === 'bow') { rect(3 + ux, 8 + by, 4 + ux, 17 + by, C.c2); set(3 + ux, 7 + by, '#f0ece0'); set(4 + ux, 6 + by, '#e05a3a'); set(4 + ux, 7 + by, '#f0ece0'); }
  if (style === 'long') rect(4 + ux, 5 + by, 19 + ux, 17 + by, hc);
  if (style === 'hime') rect(4 + ux, 5 + by, 19 + ux, 19 + by, hk);
  if (style === 'wave') { rect(4 + ux, 5 + by, 19 + ux, 19 + by, hc); for (let y = 8; y <= 19; y++) { const w = (y % 4 < 2) ? 1 : 0; set(3 + ux - w, y + by, hc); set(20 + ux + w, y + by, hc); } }
  if (style === 'lowtail') { rect(17 + ux, 10 + by, 19 + ux, 20 + by, hk); set(18 + ux, 21 + by, hk); rect(17 + ux, 10 + by, 19 + ux, 10 + by, '#e05a78'); }
  if (style === 'twin') { rect(1 + ux, 4 + by, 3 + ux, 16 + by, hc); rect(20 + ux, 4 + by, 22 + ux, 16 + by, hc); set(2 + ux, 17 + by, hc); set(21 + ux, 17 + by, hc); }
  if (style === 'ponytail') rect(18 + ux, 3 + by, 20 + ux, 12 + by, hc);
  // 腿與鞋
  const lx = 8 + ox + P.lf, rx = 12 + ox + P.rf;
  rect(lx, 23, lx + 3, 27 - P.ly, L.pants); rect(rx, 23, rx + 3, 27 - P.ry, L.pants); set(lx + 3, 23, SPR_INK); set(rx, 24, SPR_INK);
  rect(lx - 1, 28 - P.ly, lx + 3, 29 - P.ly, '#3a2e2a'); rect(rx, 28 - P.ry, rx + 4, 29 - P.ry, '#3a2e2a');
  // 身體與服裝
  rect(7 + ux, 13 + by, 16 + ux, 23, cloth);
  rect(7 + ux, 20 + by, 16 + ux, 20 + by, '#4a3626');
  const gold = '#f2c14e', x = ux, y = by;
  if (h.cls === 'warrior') { rect(6 + x, 13 + y, 8 + x, 15 + y, C.c2); rect(15 + x, 13 + y, 17 + x, 15 + y, C.c2); rect(10 + x, 15 + y, 13 + x, 19 + y, C.c2); if (adv) { rect(10 + x, 15 + y, 13 + x, 15 + y, gold); set(11 + x, 17 + y, gold); set(12 + x, 17 + y, gold); } }
  if (h.cls === 'archer') { line(8 + x, 14 + y, 15 + x, 21 + y, C.c2, 1); if (adv) set(11 + x, 17 + y, gold); }
  if (h.cls === 'mage') { rect(11 + x, 14 + y, 12 + x, 22, C.c2); rect(7 + x, 21, 16 + x, 23, C.c); if (adv) rect(7 + x, 23, 16 + x, 23, gold); set(11 + x, 17 + y, gold); }
  if (h.cls === 'thief') { rect(8 + x, 13 + y, 15 + x, 15 + y, C.c2); rect(9 + x, 16 + y, 14 + x, 19 + y, '#3a4458'); set(10 + x, 18 + y, '#c8d0dc'); if (adv) rect(8 + x, 15 + y, 15 + x, 15 + y, '#8a2a3a'); }
  if (!C && h.role === 'priest') { rect(11 + x, 14 + y, 12 + x, 19 + y, gold); rect(10 + x, 15 + y, 13 + x, 15 + y, gold); }
  rect(9 + ux, 13 + by, 14 + ux, 13 + by, SPR_INK);
  // 弓
  if (wp === 'bow') {
    const bx = 20 + ux, cy = P.bow ? 16 + by : 18 + by;
    for (let i = -6; i <= 6; i++) set(bx + Math.round(1.6 - i * i / 22), cy + i, '#9a7048');
    if (adv) { set(bx, cy - 6, gold); set(bx, cy + 6, gold); }
    const pull = P.bow === 2 ? 3 : P.bow === 3 ? 5 : 0, sx = bx - 1;
    line(sx, cy - 5, sx - pull, cy, '#f0ece0'); line(sx - pull, cy, sx, cy + 5, '#f0ece0');
    if (P.bow) { rect(17 + ux, 15 + by, 20 + ux, 16 + by, cloth); set(21 + ux, 15 + by, L.skin); }
    if (P.bow >= 2) { line(sx - pull, cy, bx + 3, cy, '#c8a070'); set(bx + 4, cy, '#d8dee8'); }
  }
  // 手臂
  rect(5 + ux, 14 + by, 6 + ux, 19 + by, cloth); rect(5 + ux, 20 + by, 6 + ux, 21 + by, sk); rect(7 + ux, 15 + by, 7 + ux, 19 + by, SPR_INK);
  let hand = [18 + ux, 21 + by];
  if (P.ra == null || wp === 'bow' || !wp) { if (!P.bow) { rect(17 + ux, 14 + by, 18 + ux, 19 + by, cloth); rect(17 + ux, 20 + by, 18 + ux, 21 + by, sk); rect(16 + ux, 15 + by, 16 + ux, 19 + by, SPR_INK); } }
  else { const a = P.ra * Math.PI / 180, sx = 17 + ux, sy = 15 + by; hand = [sx + Math.cos(a) * 5, sy + Math.sin(a) * 5]; line(sx, sy, hand[0], hand[1], cloth, 2); rect(hand[0] - .5, hand[1] - .5, hand[0] + .5, hand[1] + .5, sk); }
  if (wp && wp !== 'bow') {
    const a = (P.wa != null ? P.wa : -75) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), gc = adv ? gold : '#8a7a5a';
    if (wp === 'sword') { line(hand[0] - s * 2, hand[1] + c * 2, hand[0] + s * 2, hand[1] - c * 2, gc); line(hand[0] + c, hand[1] + s, hand[0] + c * 10, hand[1] + s * 10, '#dde3ec'); line(hand[0] + c * 2 + .6, hand[1] + s * 2, hand[0] + c * 9 + .6, hand[1] + s * 9, '#ffffff'); }
    if (wp === 'dagger') line(hand[0] + c, hand[1] + s, hand[0] + c * 5, hand[1] + s * 5, '#dde3ec');
    if (wp === 'staff') { line(hand[0] - c * 6, hand[1] - s * 6, hand[0] + c * 9, hand[1] + s * 9, '#8a6440'); const tx = hand[0] + c * 10, ty = hand[1] + s * 10; rect(tx - 1, ty - 1, tx + 1, ty + 1, adv ? '#ffe08a' : '#7ad0ff'); }
  }
  if (famRing(h)) { set(10 + ux, 14 + by, '#d8b25a'); set(13 + ux, 14 + by, '#d8b25a'); set(11 + ux, 15 + by, '#f2c14e'); set(12 + ux, 15 + by, '#f2c14e'); }
  // 頭
  const X0 = 5 + ux, Y0 = 1 + by;
  rect(X0 + 1, Y0 + 3, X0 + 12, Y0 + 11, sk); rect(X0 + 2, Y0 + 12, X0 + 11, Y0 + 12, sk); set(X0 + 1, Y0 + 11, null); set(X0 + 12, Y0 + 11, null);
  rect(X0, Y0 + 6, X0, Y0 + 8, sk); rect(X0 + 13, Y0 + 6, X0 + 13, Y0 + 8, sk);
  // 表情
  const mood = expr === 'normal' ? (hx0('X') > .65 ? 'smile' : 'flat') : expr;
  const EL = X0 + 4, ER = X0 + 9, EY = Y0 + 7, my = Y0 + 10, mx = X0 + 6, INK = SPR_INK;
  const both = (pts, c = INK) => { pts.forEach(([a, b]) => set(EL + a, EY + b, c)); pts.forEach(([a, b]) => set(ER - a, EY + b, c)); };
  const shade = sprMix(sk, INK, .3), RED = '#c84a4a', TEAR = '#5ab0f0';
  ({ happy:() => both([[-1, 1], [0, 0], [1, 1]]), blush:() => both([[-1, 1], [0, 0], [1, 1]]),
     tired:() => { both([[-1, 1], [0, 1], [1, 1]]); both([[-1, 2], [0, 2], [1, 2]], shade); },
     sick:() => both([[-1, 0], [0, 1], [1, 0]]), sad:() => { both([[0, 0], [0, 1]]); both([[-1, -1]]); },
     angry:() => both([[-1, 0], [0, 0], [1, 0], [0, 1]]), nervous:() => both([[0, 1]]),
     hurt:() => { [[-1, 0], [0, 1], [1, 0]].forEach(([a, b]) => set(EL + a, EY + b, INK)); set(ER, EY, INK); set(ER, EY + 1, INK); },
     ouch:() => { [[-1, -1], [0, 0], [-1, 1]].forEach(([a, b]) => set(EL + a, EY + b, INK)); [[1, -1], [0, 0], [1, 1]].forEach(([a, b]) => set(ER + a, EY + b, INK)); },
     serious:() => both([[0, 0], [0, 1], [-1, 0], [1, 0]]), down:() => both([[-1, 2], [0, 2]]) }[expr] || (() => both([[0, 0], [0, 1]])))();
  const brow = t => both({ worry:[[-1, -1], [0, -2], [1, -3]], angry:[[-2, -4], [-1, -4], [-1, -3], [0, -3], [1, -3], [1, -2], [2, -2]], flat:[[-1, -2], [0, -2], [1, -2]], up:[[-1, -2], [0, -3], [1, -2]] }[t]);
  if (['sad', 'nervous', 'down'].includes(expr) || (expr === 'normal' && hx0('E') > .7)) brow('worry');
  if (['angry', 'ouch'].includes(expr) || (expr === 'normal' && hx0('A') < .3)) brow('angry');
  if (expr === 'serious') brow('flat');
  if (expr === 'blush') brow('up');
  ({ smile:() => { set(mx - 1, my, INK); rect(mx, my + 1, mx + 1, my + 1, INK); set(mx + 2, my, INK); },
     happy:() => { rect(mx - 1, my, mx + 2, my, INK); set(mx - 1, my + 1, INK); rect(mx, my + 1, mx + 1, my + 1, RED); set(mx + 2, my + 1, INK); rect(mx, my + 2, mx + 1, my + 2, INK); },
     flat:() => rect(mx, my, mx + 1, my, INK), tired:() => { rect(mx, my, mx + 1, my, INK); set(mx + 1, my + 1, '#f4f0e8'); },
     serious:() => rect(mx - 1, my, mx + 2, my, INK),
     sad:() => { rect(mx, my - 1, mx + 1, my - 1, INK); set(mx - 1, my, INK); set(mx + 2, my, INK); set(mx - 2, my + 1, INK); set(mx + 3, my + 1, INK); },
     angry:() => { rect(mx - 2, my, mx + 3, my, INK); set(mx - 2, my + 1, INK); rect(mx - 1, my + 1, mx + 2, my + 1, '#f4f0e8'); set(mx, my + 1, '#c8c0b0'); set(mx + 2, my + 1, '#c8c0b0'); set(mx + 3, my + 1, INK); rect(mx - 2, my + 2, mx + 3, my + 2, INK); },
     nervous:() => { set(mx - 1, my + 1, INK); set(mx, my, INK); set(mx + 1, my + 1, INK); set(mx + 2, my, INK); },
     hurt:() => { set(mx - 1, my + 1, INK); rect(mx, my, mx + 1, my, INK); set(mx + 2, my + 1, INK); },
     ouch:() => { rect(mx, my, mx + 1, my, INK); set(mx - 1, my + 1, INK); rect(mx, my + 1, mx + 1, my + 1, RED); set(mx + 2, my + 1, INK); rect(mx, my + 2, mx + 1, my + 2, INK); },
     sick:() => { set(mx - 1, my + 1, INK); set(mx, my, INK); set(mx + 1, my + 1, INK); set(mx + 2, my, INK); },
     blush:() => { rect(mx, my, mx + 1, my, INK); set(mx - 1, my - 1, INK); set(mx + 2, my - 1, INK); },
     down:() => { set(mx, my + 1, INK); set(mx + 1, my + 1, INK); } }[mood] || (() => {}))();
  if (expr === 'happy') { rect(X0 + 1, Y0 + 10, X0 + 2, Y0 + 10, '#f29a9a'); rect(X0 + 11, Y0 + 10, X0 + 12, Y0 + 10, '#f29a9a'); }
  if (expr === 'blush') { rect(X0 + 1, Y0 + 9, X0 + 3, Y0 + 10, '#ea6478'); rect(X0 + 10, Y0 + 9, X0 + 12, Y0 + 10, '#ea6478'); set(X0 + 2, Y0 + 9, '#ffc0c8'); set(X0 + 11, Y0 + 9, '#ffc0c8'); }
  if (age >= 42) { set(X0 + 2, Y0 + 7, sprMix(sk, INK, .3)); set(X0 + 11, Y0 + 7, sprMix(sk, INK, .3)); }
  if (h.perks && h.perks.includes('scar') || h.scar) { set(X0 + 10, Y0 + 5, '#c0605a'); set(X0 + 11, Y0 + 6, '#c0605a'); set(X0 + 11, Y0 + 9, '#c0605a'); }
  if (expr === 'down') rect(X0 + 1, Y0 + 3, X0 + 12, Y0 + 4, sprMix(sk, INK, .2));
  // 頭髮
  sprHair(style, hc, rect, set, X0, Y0, age);
  // 表情符號
  if (expr === 'sad') { rect(EL, EY + 2, EL, EY + 4, TEAR); rect(ER, EY + 2, ER, EY + 5, TEAR); set(ER, EY + 6, '#a8dcff'); }
  if (expr === 'angry') { const ax = X0 + 11, ay = Y0 - 3; [[1, 0], [3, 0], [0, 1], [1, 1], [3, 1], [4, 1], [0, 3], [1, 3], [3, 3], [4, 3], [1, 4], [3, 4]].forEach(([a, b]) => set(ax + a, ay + b, '#e03030')); [[-2, 2], [-3, 1], [-3, 0], [-2, -1], [15, 2], [16, 1], [16, 0], [15, -1]].forEach(([a, b]) => set(X0 + a, Y0 + b, 'fx#ffffff')); }
  if (expr === 'nervous' || expr === 'ouch') { set(X0 + 14, Y0 + 2, '#bfe6ff'); rect(X0 + 14, Y0 + 3, X0 + 15, Y0 + 4, '#5ab0f0'); set(X0 - 1, Y0 + 5, '#bfe6ff'); set(X0 - 1, Y0 + 6, '#5ab0f0'); }
  if (expr === 'tired') { set(X0 + 14, Y0 + 1, '#a8b8d8'); set(X0 + 15, Y0 + 1, '#a8b8d8'); set(X0 + 15, Y0 + 2, '#a8b8d8'); set(X0 + 14, Y0 + 3, '#a8b8d8'); set(X0 + 15, Y0 + 3, '#a8b8d8'); }
  if (expr === 'hurt') { rect(X0 + 1, Y0 + 4, X0 + 12, Y0 + 4, '#f4eee0'); rect(X0 + 8, Y0 + 3, X0 + 9, Y0 + 4, '#d04a4a'); rect(X0 + 10, Y0 + 10, X0 + 12, Y0 + 11, '#ecd2a6'); set(X0 + 11, Y0 + 10, '#c8a878'); }
  if (expr === 'sick') { set(X0 + 14, Y0 + 5, '#bfe6ff'); set(X0 + 14, Y0 + 6, '#5ab0f0'); }
  if (expr === 'sick' || expr === 'down') { const c = expr === 'sick' ? '#6a9a5a' : '#6a7aa8'; [3, 6, 9].forEach(d => rect(X0 + d, Y0 + 3, X0 + d, Y0 + 5, c)); }
  if (expr === 'blush') { set(X0 + 14, Y0 + 1, '#ea4a6a'); set(X0 + 16, Y0 + 1, '#ea4a6a'); rect(X0 + 14, Y0 + 2, X0 + 16, Y0 + 2, '#ea4a6a'); set(X0 + 15, Y0 + 3, '#ea4a6a'); }
  // 特效
  const F = (a, b, c) => set(a, b, 'fx' + c);
  if (P.fx === 'arc1' || P.fx === 'arc2') { const cx = 17 + ux, cy = 15 + by; for (let d = P.fx === 'arc1' ? -70 : -15; d <= (P.fx === 'arc1' ? -10 : 60); d += 5) { const a = d * Math.PI / 180; F(cx + Math.cos(a) * 11, cy + Math.sin(a) * 11, '#ffffff'); } }
  if (P.fx === 'stab') for (let i = 0; i < 3; i++) F(hand[0] + 6 + i, hand[1] + (i % 2), '#ffffff');
  if (P.fx === 'glow1' || P.fx === 'glow2') { const n = P.fx === 'glow1' ? 3 : 5; for (let i = 0; i < n; i++) { const a = i / n * 6.28; F(hand[0] + Math.cos(a) * 3, hand[1] - 10 + Math.sin(a) * 3, '#bfe8ff'); } }
  if (P.fx === 'cast') { F(hand[0] + 8, hand[1] - 4, '#ffffff'); F(hand[0] + 9, hand[1] - 5, '#bfe8ff'); }
  // 粗描邊
  const O = G.map(r => r.slice());
  for (let yy = 0; yy < H0; yy++) for (let xx = 0; xx < W; xx++) if (!G[yy][xx] && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const c = G[yy + b] && G[yy + b][xx + a]; return c && !String(c).startsWith('fx'); })) O[yy][xx] = SPR_OUT;
  for (let yy = 0; yy < H0; yy++) for (let xx = 0; xx < W; xx++) if (O[yy][xx] && String(O[yy][xx]).startsWith('fx')) O[yy][xx] = O[yy][xx].slice(2);
  if (P.flash) for (let yy = 0; yy < H0; yy++) for (let xx = 0; xx < W; xx++) if (O[yy][xx] && O[yy][xx] !== SPR_OUT) O[yy][xx] = sprMix(O[yy][xx], '#ff4a4a', .45 * P.flash);
  if (kind === 'down') { const R = Array.from({ length:H0 }, () => Array(W).fill(null)); for (let yy = 0; yy < H0; yy++) for (let xx = 0; xx < W; xx++) { const nx = yy - 6, ny = W - 1 - xx + 8; if (O[yy][xx] && nx >= 0 && nx < W && ny >= 0 && ny < H0) R[ny][nx] = O[yy][xx]; } return R; }
  return O;
}
function sprHair(style, hc, rect, set, X0, Y0, age){
  if (style === 'buzz') { const d = sprMix(hc, '#000000', .15); rect(X0 + 1, Y0 + 1, X0 + 12, Y0 + 3, d); rect(X0 + 3, Y0, X0 + 10, Y0, d); return; }
  if (style === 'undercut') { rect(X0 + 2, Y0 - 1, X0 + 11, Y0 + 3, hc); rect(X0 + 1, Y0 - 1, X0 + 12, Y0 + 2, hc); rect(X0 + 4, Y0 - 1, X0 + 9, Y0 - 1, sprMix(hc, '#ffffff', .2)); rect(X0, Y0 + 2, X0, Y0 + 6, sprMix(hc, '#f0c098', .5)); rect(X0 + 13, Y0 + 2, X0 + 13, Y0 + 6, sprMix(hc, '#f0c098', .5)); rect(X0 + 3, Y0 + 4, X0 + 9, Y0 + 4, hc); set(X0 + 3, Y0 + 5, hc); return; }
  if (age >= 62 && !['long', 'hime', 'wave', 'twin', 'bun', 'lowtail'].includes(style)) { rect(X0, Y0 + 3, X0 + 1, Y0 + 7, hc); rect(X0 + 12, Y0 + 3, X0 + 13, Y0 + 7, hc); rect(X0 + 2, Y0 + 1, X0 + 11, Y0 + 2, hc); return; }
  rect(X0 + 1, Y0, X0 + 12, Y0 + 3, hc); rect(X0, Y0 + 1, X0 + 13, Y0 + 4, hc);
  const s = {
    short:() => { rect(X0, Y0 + 5, X0, Y0 + 6, hc); rect(X0 + 13, Y0 + 5, X0 + 13, Y0 + 6, hc); set(X0 + 4, Y0 + 5, hc); set(X0 + 9, Y0 + 5, hc); },
    side:() => { rect(X0 + 1, Y0 + 5, X0 + 6, Y0 + 5, hc); set(X0 + 1, Y0 + 6, hc); rect(X0 + 13, Y0 + 5, X0 + 13, Y0 + 6, hc); },
    spiky:() => { [1, 4, 7, 10].forEach(d => { set(X0 + d, Y0 - 1, hc); set(X0 + d + 1, Y0 - 1, hc); }); rect(X0, Y0 + 5, X0, Y0 + 6, hc); rect(X0 + 13, Y0 + 5, X0 + 13, Y0 + 6, hc); set(X0 + 6, Y0 + 5, hc); },
    curly:() => { [0, 3, 6, 9, 12].forEach(d => set(X0 + d, Y0 - 1, hc)); rect(X0 - 1, Y0 + 2, X0 - 1, Y0 + 6, hc); rect(X0 + 14, Y0 + 2, X0 + 14, Y0 + 6, hc); [2, 5, 8, 11].forEach(d => set(X0 + d, Y0 + 5, hc)); },
    long:() => { rect(X0, Y0 + 5, X0 + 1, Y0 + 13, hc); rect(X0 + 12, Y0 + 5, X0 + 13, Y0 + 13, hc); rect(X0 + 2, Y0 + 5, X0 + 4, Y0 + 5, hc); set(X0 + 2, Y0 + 6, hc); },
    bob:() => { rect(X0, Y0 + 5, X0 + 1, Y0 + 10, hc); rect(X0 + 12, Y0 + 5, X0 + 13, Y0 + 10, hc); rect(X0 + 2, Y0 + 5, X0 + 11, Y0 + 5, hc); set(X0 - 1, Y0 + 9, hc); set(X0 + 14, Y0 + 9, hc); },
    middle:() => { rect(X0 + 1, Y0 + 5, X0 + 5, Y0 + 5, hc); rect(X0 + 8, Y0 + 5, X0 + 12, Y0 + 5, hc); rect(X0, Y0 + 5, X0, Y0 + 8, hc); rect(X0 + 13, Y0 + 5, X0 + 13, Y0 + 8, hc); rect(X0 + 6, Y0 + 2, X0 + 7, Y0 + 4, sprMix(hc, '#000000', .3)); },
    bowl:() => { rect(X0 + 2, Y0 - 1, X0 + 11, Y0 - 1, hc); rect(X0, Y0 + 5, X0 + 13, Y0 + 5, hc); rect(X0 - 1, Y0 + 2, X0, Y0 + 8, hc); rect(X0 + 13, Y0 + 2, X0 + 14, Y0 + 8, hc); },
    pixie:() => { set(X0 + 2, Y0 + 5, hc); set(X0 + 3, Y0 + 6, hc); set(X0 + 5, Y0 + 5, hc); set(X0 + 9, Y0 + 5, hc); set(X0 + 11, Y0 + 5, hc); set(X0 + 12, Y0 + 6, hc); rect(X0, Y0 + 5, X0, Y0 + 7, hc); rect(X0 + 13, Y0 + 5, X0 + 13, Y0 + 7, hc); set(X0 - 1, Y0 + 2, hc); set(X0 + 14, Y0 + 3, hc); },
    hime:() => { rect(X0 + 1, Y0 + 5, X0 + 12, Y0 + 5, hc); rect(X0, Y0 + 5, X0 + 1, Y0 + 12, hc); rect(X0 + 12, Y0 + 5, X0 + 13, Y0 + 12, hc); },
    wave:() => { rect(X0 + 1, Y0 + 5, X0 + 4, Y0 + 5, hc); set(X0 + 1, Y0 + 6, hc); rect(X0 + 10, Y0 + 5, X0 + 12, Y0 + 5, hc); rect(X0 - 1, Y0 + 4, X0, Y0 + 13, hc); rect(X0 + 13, Y0 + 4, X0 + 14, Y0 + 13, hc); set(X0 - 2, Y0 + 9, hc); set(X0 + 15, Y0 + 9, hc); },
    lowtail:() => { rect(X0 + 1, Y0 + 5, X0 + 3, Y0 + 5, hc); rect(X0, Y0 + 5, X0, Y0 + 8, hc); rect(X0 + 13, Y0 + 5, X0 + 13, Y0 + 8, hc); set(X0 + 9, Y0 + 5, hc); },
    twin:() => { rect(X0 + 1, Y0 + 5, X0 + 12, Y0 + 5, hc); set(X0 - 1, Y0 + 3, '#e05a78'); set(X0 + 14, Y0 + 3, '#e05a78'); rect(X0, Y0 + 5, X0, Y0 + 7, hc); rect(X0 + 13, Y0 + 5, X0 + 13, Y0 + 7, hc); },
    bun:() => { rect(X0 + 10, Y0 - 1, X0 + 14, Y0 + 2, hc); rect(X0 + 11, Y0, X0 + 12, Y0, sprMix(hc, '#ffffff', .3)); set(X0 + 10, Y0 + 3, '#e05a78'); set(X0 + 11, Y0 + 3, '#e05a78'); rect(X0 + 1, Y0 + 5, X0 + 5, Y0 + 5, hc); rect(X0, Y0 + 5, X0, Y0 + 9, hc); rect(X0 + 13, Y0 + 5, X0 + 13, Y0 + 9, hc); },
    ponytail:() => { rect(X0, Y0 + 5, X0, Y0 + 7, hc); rect(X0 + 13, Y0 + 5, X0 + 13, Y0 + 6, hc); set(X0 + 3, Y0 + 5, hc); set(X0 + 13, Y0 + 2, '#e05a78'); },
  };
  (s[style] || s.short)();
}
// ================= v17.31：Kenney 換裝小人（CC0）＋walk3 走路＋頭上表情泡泡＋裝備圖示 =================　§B6 §K6
// 圖檔資料在 js/art.js（tools/build_art.py 產生）。舊的 24×32 程序造型（sprGrid）留著備用，不再畫在地圖上。
const KEN_SCALE = 1, KEN_TAG = 19, KEN_W = 48, KEN_H = 48, KEN_OX = 16, KEN_OY = 23, KEN_FOOT = 39;   // 畫布裡腳底在 y=39、人物中心 x=24
const KEN_COL = { '#':'#3f2631', H:'#bd6c4a', h:'#763b36', S:'#f7c282', s:'#e19a65', C:'#c0cbdc', c:'#8b9bb4', k:'#262b44', P:'#9b4ca3', p:'#d176d0', m:'#52607c', G:'#25956a', g:'#43e1b3', o:'#eaa56c', x:'#aab7cc', r:'#e84537' };
// v18.34（12/1 開發者「增加髮型，長髮短髮都要，維持原本風格」→ 12:48「可以」）：17 種頭（臉＋頭髮），每 16 格一列、從 y=-1 到 13；外框照 Kenney 的粗細自己補（kenGrid）
// 草圖 design-wip design/ui/草圖_新髮型.png，產生程式 design/ui/hair/hair_new.py
const KEN_HAIR = {
  short:'.....................................................................hHHHHh.........hHHHHHHh........HHSHHHSH........HSSSSSSS........SSkSSSkS........sSksssks.........ssSSSs.....................................................................',
  side:'.....................................................................hHHhHh.........hHHHHHHh........HHHHHhSH........HHSSSSSS........SSkSSSkS........sSksssks.........ssSSSs.....................................................................',
  spiky:'.......................................H..H..........H.HH.H.........hhHHHHhh........hHHHHHHh........HHSHHSHH........HSSSSSSH........SSkSSSkS........sSksssks.........ssSSSs.....................................................................',
  curly:'.....................................................HhHHhH.........HhHHhHHh.......HhHHhHHhHH......HHHhSHHSHH......hHSSSSSSHh......HSSkSSSkSH.......sSksssks.........ssSSSs.....................................................................',
  bob:'.....................................................................hHHHHh.........hHHHHHHh.......HHHhHHhHHH......HHSSSSSSHH......HHSkSSSkHH......HHSkssskHH......hhssSSSshh...................................................................',
  middle:'.....................................................................hHhhHh.........hHHSSHHh........HHHSSHHH........HSSSSSSH........hSkSSSkh........sSksssks.........ssSSSs.....................................................................',
  undercut:'......................................................HHHHH..........HHHHHHh........hHHHHHHH........hHHHSSHh........hSSSSSSh........SSkSSSkS........sSksssks.........ssSSSs.....................................................................',
  bowl:'.....................................................................hHHHHh.........HHHHHHHH........HHHHHHHH........HSSSSSSH........hSkSSSkh........sSksssks.........ssSSSs.....................................................................',
  pixie:'.....................................................................hHHHHh.........hHHHHHHh........HHHhSSSH........HHSSSSSS........hSkSSSkS........sSksssks.........ssSSSs.....................................................................',
  long:'.....................................................................hHHHHh.........hHHHHHHh.......HHHSHHHSHH......HHSSSSSSHH......HHSkSSSkHH......HHSkssskHH......HHssSSSsHH......HHH....HHH......hh......hh...................................',
  ponytail:'.....................................................................hHHHHh.H.......hHHHHHHhrH......HHSHHHSH.HH.....HSSSSSSH.hH.....SSkSSSkS..HH....sSksssks..hH.....ssSSSs....h................................................................',
  hime:'.....................................................................hHHHHh.........hHHHHHHh.......HHHHhhHHHH......HHSSSSSSHH......HHSkSSSkHH......HHSkssskHH......HhssSSSshH......H........H......h........h...................................',
  wave:'.....................................................................hHHHHh.........hHHHHHHh......HHHHSHHHSHHH....hHHSSSSSSHHh....HHHSkSSSkHHH....hHHSkssskHHh....HHHssSSSsHHH....hHHH....HHHh....HHH......HHH..................................',
  lowtail:'.....................................................................hHHHHh.........hHHHHHHh.......HHHSHHHSH.......HhSSSSSSH.......HHSkSSSkS.......hhSksssks.......HHssSSSs.......Hhh.............HHH..............rr..............hh...........',
  twin:'.....................................................................hHHHHh.......HrhHHHHHHhrH...HH.HHSHHHSH.HH..hH.HSSSSSSH.Hh..HH.SSkSSSkS.HH..Hh.sSksssks.hH..HH..ssSSSs..HH..h............h.................................................',
  bun:'.......HH.............HHHh............hHHH.............rr............hHHHHh.........hHHHHHHh........HHSHHHSH........HSSSSSSH........SSkSSSkS........sSksssks.........ssSSSs.....................................................................',
  buzz:'.....................................................................hhhhhh.........hhHHHHhh........hSSSSSSh........SSSSSSSS........SSkSSSkS........sSksssks.........ssSSSs.....................................................................',
};
const KEN_FLOW = ['long', 'hime', 'wave'];   // 頭髮披到肩上（女生洋裝肩膀那幾格用髮色）
const KEN_SHORT = ['short', 'side', 'middle', 'undercut', 'bowl', 'pixie'];   // 45 歲以上的男生可能剃成平頭
const kenT = n => ART.ken[n];
const kenAt = (n, x, y) => ART.ken[n][y * 16 + x];
// 依每個人的資料拼出 16×16 的樣子（頭＋身體＋職業頭飾＋配件），回傳顏色陣列
function kenGrid(h, expr){   // v18.17（11/30 16:13、16:24）：勇者頭部統一不戴帽子、頭飾；刺客改穿緊身灰黑衣（地圖、裝備頁一樣）
  const L = sprLooks(h), C = SPR_CLS[h.cls], age = h.age || 20, r = sprRng(sprHash(sprSeed(h) + '#k'));
  let style = L.style;
  if (KEN_SHORT.includes(style) && h.sex !== 'f' && age >= 45 && r() < .35) style = 'buzz';
  const flow = KEN_FLOW.includes(style), head = style === 'buzz' ? '07_02' : flow ? '08_03' : '07_01';   // v18.34：頭改用 KEN_HAIR 畫；這個只拿第 10 列（脖子、領口）
  const tight = h.cls === 'thief';   // 刺客：緊身灰黑衣（11/30 16:20）
  const body = h.cls === 'warrior' ? '08_02' : h.cls === 'archer' ? '09_04' : h.cls === 'mage' ? '07_00' : h.cls === 'thief' ? (tight ? '07_01' : '09_03') : (h.sex === 'f' ? '08_03' : '07_01');
  const cut = flow || body === '07_00' || body === '09_03' ? 11 : 10;
  let sk = L.skin; if (expr === 'sick') sk = sprMix(sk, '#b0d0a0', expr === 'sick' ? .45 : .32); if (expr === 'angry') sk = sprMix(sk, '#f07a6a', .28);
  const sk2 = '#' + [1, 3, 5].map((i, j) => Math.round(parseInt(sk.slice(i, i + 2), 16) * [.91, .79, .78][j]).toString(16).padStart(2, '0')).join(''), hc = sprHairC(h, L.hair), hk = sprMix(hc, '#1a1020', .42);
  const cl = tight ? '#4a4e5c' : h._cloth || (C ? C.c : (SPR_ROLE[h.role] || (h.sex === 'f' ? '#9a5a80' : '#4a7a5a'))), cl2 = sprMix(cl, '#000000', .32), clL = sprMix(cl, '#ffffff', .28);
  const TH = { H:'#4a566e', h:'#2e3448', o:'#6a7690', C:'#8a94a8', x:'#8a94a8', c:'#3a4458' };
  const G = [];
  for (let y = 0; y < 16; y++) { const row = []; G.push(row);
    for (let x = 0; x < 16; x++) {
      let ch, col;
      if (y < 10) { row.push(null); continue; }   // v18.34：頭在下面另外畫
      if (y < cut) { ch = kenAt(head, x, y);
        col = ch === '.' ? null : ({ H:hc, h:hk, S:sk, s:sk2, o:'#e8708a' })[ch] || KEN_COL[ch];
      } else { ch = kenAt(body, x, y);
        if (ch === '.') { row.push(null); continue; }
        if (ch === 'S') col = sk; else if (ch === 's') col = sk2;
        else if (body === '07_01') col = ({ C:cl, c:cl2, H:tight ? '#2a2d38' : L.pants, h:tight ? '#1c1e26' : sprMix(L.pants, '#000000', .3) })[ch];
        else if (body === '08_03') col = ({ P:cl, p:clL, H:flow ? hc : cl2, h:flow ? hk : cl2 })[ch];
        else if (body === '07_00') col = ({ C:'#d176d0', c:'#9b4ca3', x:'#d176d0' })[ch];
        else if (body === '09_03') col = TH[ch];
        col = col || KEN_COL[ch];
      }
      row.push(col);
    } }
  { // v18.34：頭（臉＋頭髮）＋粗外框（離頭 2 格內、斜角少一格，和 Kenney 原本的一樣）；超出 16×16 的格子放在 G.ex
    const M = KEN_HAIR[style] || KEN_HAIR.short, HC = { H:hc, h:hk, S:sk, s:sk2, k:KEN_COL.k, o:'#e8708a', r:'#e84537' }, pts = new Set(), ex = new Map();
    for (let i = 0; i < M.length; i++) { const ch = M[i]; if (ch === '.') continue; const x = i % 16, y = Math.floor(i / 16) - 1; pts.add(x + ',' + y);
      if (y < 0) ex.set(x + ',' + y, [x, y, HC[ch]]); else if (y < 10 || 'Hhr'.includes(ch)) G[y][x] = HC[ch]; }
    pts.forEach(k => { const [x, y] = k.split(',').map(Number);
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { if (Math.abs(dx) + Math.abs(dy) > 3) continue; const X = x + dx, Y = y + dy, kk = X + ',' + Y; if (pts.has(kk)) continue;
        if (X >= 0 && X < 16 && Y >= 0 && Y < 16) { if (!G[Y][X]) G[Y][X] = KEN_COL['#']; } else if (!ex.has(kk)) ex.set(kk, [X, Y, KEN_COL['#']]); } });
    G.ex = [...ex.values()]; }
  if (tight) { const d = sprMix(cl, '#000000', .38), l = sprMix(cl, '#ffffff', .22);   // 刺客衣服的陰影：右邊暗、左邊一點亮，腰帶扣（16:24）
    [[11, 10], [11, 11], [11, 12], [12, 9], [12, 10]].forEach(([y, x]) => { if (G[y][x]) G[y][x] = d; }); [[11, 4], [11, 5]].forEach(([y, x]) => { if (G[y][x]) G[y][x] = l; }); if (G[13][8]) G[13][8] = '#8b9bb4'; }
  clwWear(G, h, style, sk);   // §B6-1 職業的衣服（clslook.js）
  if (h.sex !== 'f' && age >= 35 && head !== '07_02' && h.cls !== 'thief' && r() < .3) { for (let x = 5; x <= 10; x++) if (G[9][x] && G[9][x] !== KEN_COL['#']) G[9][x] = hk; G[8][4] = G[8][11] = hk; }
  if (r() < .12 && h.cls !== 'thief' && !(h.look && h.look.me)) { for (let x = 5; x <= 10; x++) G[7][x] = KEN_COL['#']; G[8][5] = G[8][10] = '#78c8e6'; }
  if ((h.perks && h.perks.includes('scar')) || h.scar) { G[5][10] = G[6][10] = G[7][11] = '#aa4646'; }
  { const ry = h.cls === 'mage' ? 13 : 12; if (famRing(h) && G[ry][12]) G[ry][12] = '#f2c14e'; }   // 法師袖子長，手在下面一格
  { const pn = typeof CKB !== 'undefined' && h.ck ? CKB.pin(h) : 0, P = { straight:[[9, 11, '#ffe07a'], [10, 11, '#f2b52e'], [9, 12, '#f2b52e'], [10, 12, '#c8862a']], tilt:[[10, 11, '#ffe07a'], [9, 12, '#f2b52e'], [10, 12, '#c8862a'], [11, 11, '#f2b52e']], dull:[[10, 11, '#a89a6a'], [9, 12, '#8a7c50'], [10, 12, '#6e6240']] }[pn]; if (P) P.forEach(([x, y, c]) => { if (G[y][x] && G[y][x] !== KEN_COL['#']) G[y][x] = c; }); }   // §惡-7-1 胸口的勇者徽章：蒙灰又歪／擦亮別正／故意別歪一點點
  if (typeof alMe === 'function' && alMe(h)) alGrid(G, h, hc, cl);   // §H1-3 經紀人的眼睛、衣服、配件、頭髮亮光
  return G;
}
// walk3：踏地的腳釘住、身體和抬起的腳往上 1 格；回傳 16×17
function kenWalk(G, f){
  const o = Array.from({ length:17 }, () => Array(16).fill(null));
  const put = (x0, y0, x1, y1, dx, dy) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (G[y][x]) o[y - y0 + dy][x - x0 + dx] = G[y][x]; };
  if (f % 2 === 0) { put(0, 0, 16, 16, 0, 1); return o; }
  const lift = f === 1 ? 0 : 1; put(0, 0, 16, 14, 0, 0);
  for (const side of [0, 1]) { const x0 = side ? 8 : 0, x1 = side ? 16 : 8;
    if (side === lift) put(x0, 14, x1, 16, x0, 14); else { put(x0, 14, x1, 16, x0, 15); put(x0, 14, x1, 15, x0, 14); } }
  return o;
}
// 文字圖 → 顏色陣列（表情、裝備共用調色盤）
const ART_IX = {}; for (let i = 0; i < ART.ch.length; i++) ART_IX[ART.ch[i]] = ART.pal[i];
function artGrid(s, w, h, ox = 0, stride = w){ const G = []; for (let y = 0; y < h; y++) { const row = []; for (let x = 0; x < w; x++) { const c = s[y * stride + ox + x]; row.push(c === ' ' ? null : ART_IX[c]); } G.push(row); } return G; }
const EQ_WP = { warrior:'sword', archer:'bow', mage:'staff', thief:'dagger' };
const EQ_G = {};
// v22.43（開發者 12/16「檢查畫風」第 3 項）：別的勇者手上的武器也改用新武器圖（loot.js GEARIC，外框 2 格、胖），材質照武器等級：0 木、1 銅、2 鐵、3 鋼；舊圖（ART.eq）只剩防具在用
const EQ_GEAR = { sword:'onehand', dagger:'dagger', staff:'staff', bow:'bow' };
const eqKey = n => { const m = /^([a-z]+)(\d+)$/.exec(n) || []; return EQ_GEAR[m[1]] && typeof gearGrid === 'function' ? [EQ_GEAR[m[1]], clamp(+m[2] || 0, 0, 6)] : null; };
function eqGrid(n, rot){ const k = n + (rot ? 'r' : ''); if (EQ_G[k]) return EQ_G[k]; const nk = eqKey(n), E = (nk && gearGrid(nk[0], null, nk[1])) || artGrid(ART.eq[n], 16, 16);
  return EQ_G[k] = rot ? E.map((row, y) => row.map((_, x) => E[15 - x][y])) : E; }
const eqImg = (n, z = 20) => { const nk = eqKey(n), u = nk && typeof gearURL === 'function' ? gearURL(nk[0], null, nk[1]) : ART.equrl[n]; return u ? `<img class="eqi" src="${u}" width="${z}" height="${z}" alt="" style="image-rendering:pixelated">` : ''; };
// 攻擊動作：武器圖示拿在右手，劍往下砍、匕首往前刺、杖舉高發光、弓拉弦放箭
const KEN_ATK = {
  sword:[{ dy:-3 }, { dy:-3 }, { rot:1, dx:1, fx:'arc' }, { rot:1, dx:2 }, { rot:1, dx:1 }, {}],
  dagger:[{}, { rot:1, dx:2, fx:'stab' }, {}, { rot:1, dx:2, fx:'stab' }, {}, {}],
  staff:[{}, { dy:-3, fx:'glow' }, { dy:-3, fx:'glow2' }, { dx:1, fx:'cast' }, {}, {}],
  bow:[{}, { pull:1 }, { pull:2 }, { fx:'shot' }, {}, {}],   // pull：往後拉、人往後靠 1 格
};
// v18.17：自己的勇者用新武器圖示（裝備頁同一張）；armed＝走出村子時手上握著武器（11/30 16:27「村莊走路不拿、出村拿新武器」）
const myWpn = h => h === (typeof H === 'function' && H()) && typeof gearGrid === 'function' && gearOf(h).w ? { t:wTypeOf(h), ab:topAb(gearOf(h).w), z:gearOf(h).w.z } : null;
function myWGrid(W, rot){ const G = gearGrid(W.t, W.ab, W.z); return rot ? turnG(G) : G; }
// §D2-雙刀 舞者打怪時兩隻手各拿一把（方絢 1/1 看圖「可以」）：左手那把跟右手同一張圖，左右翻過來握著；拿在手上時背後那把短刀不畫
const twinH = h => !!(h && h.br === 'rogue' && h.job);
function kenCanvas(h, kind, f, expr, armed){   // armed：1 拿著武器、2 對練的人也拿、3 舞者打怪時雙刀、4 雙刀的底圖（兩把刀和背後的短刀都不畫，呼吸眨眼用，feel.js）
  const nb = armed === 4; if (nb) armed = false; const W = myWpn(h), tw = twinH(h) && (kind === 'attack' || armed === 3 && !!W && (kind === 'idle' || kind === 'walk'));
  const key = 'K|' + sprSig(h) + '|' + (h.sex || '') + '|' + (h._cloth || '') + '|' + (h.wpn || 0) + '|' + kind + '|' + f + '|' + (expr === 'sick' || expr === 'angry' ? expr : '') + '|' + (W ? W.t + W.ab + W.z : '') + (armed ? '|A' + (armed === 2 ? 2 : '') : '') + (tw ? '|2' : nb ? '|4' : '') + (CLW_CROP ? '|F' : '');
  let cv = sprGet(key); if (cv) return cv;
  const B = kenGrid(h, expr), O = Array.from({ length:KEN_H }, () => Array(KEN_W).fill(null));
  const blit = (G, dx, dy) => G.forEach((row, y) => row.forEach((c, x) => { const X = x + dx, Y = y + dy; if (c && X >= 0 && X < KEN_W && Y >= 0 && Y < KEN_H) O[Y][X] = c; }));
  const fx = (x, y, c = '#ffffff') => { if (x >= 0 && x < KEN_W && y >= 0 && y < KEN_H) O[y][x] = c; };
  const bex = (dx, dy, rot) => (B.ex || []).forEach(([x, y, c, pad]) => { if (pad && kind === 'crouch') { if (y > 10) return; y--; } const X = rot ? dx + y : dx + x, Y = rot ? dy + 15 - x : dy + y; if (X >= 0 && X < KEN_W && Y >= 0 && Y < KEN_H && !O[Y][X]) O[Y][X] = c; });   // v18.34：超出 16×16 的頭髮、外框（雙馬尾、包包頭、馬尾）
  if (kind === 'down') {   // v17.47：躺著時眼睛瞇著：眼睛上半格塗成膚色、下半格改成往外多一格的橫線
    const eyeC = [KEN_COL.k, ...(h.look && h.look.me && h.race === 'vamp' ? ['#de4646'] : [])], E = []; for (let y = 0; y < 10; y++) for (let x = 0; x < 16; x++) if (B[y][x] && eyeC.includes(B[y][x])) E.push([x, y]);
    if (E.length) { const top = Math.min(...E.map(e => e[1])), xs = [...new Set(E.map(e => e[0]))].sort((a, b) => a - b), mid = (xs[0] + xs[xs.length - 1]) / 2;
      E.forEach(([x, y]) => { B[y][x] = y === top ? (B[y][x - 1] || B[y][x + 1]) : KEN_COL['#']; });
      xs.forEach(x => { const xx = x < mid ? x - 1 : x + 1; if (B[top + 1] && B[top + 1][xx]) B[top + 1][xx] = KEN_COL['#']; }); }
    const R = Array.from({ length:16 }, () => Array(16).fill(null)); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) R[15 - x][y] = B[y][x]; blit(R, KEN_OX, KEN_FOOT - 15); bex(KEN_OX, KEN_FOOT - 15, 1);
    if (h.race && typeof raceLie === 'function') raceLie(O, B, h.race, (h.look && h.look.skin) || KEN_COL.S); }   // §H1-3 特徵跟頭一起轉
  else if (kind === 'attack' && h.cls && EQ_WP[h.cls]) {
    const wp = EQ_WP[h.cls], P = KEN_ATK[wp][f % 6], dx = P.dx || 0, hx = KEN_OX + 13 + dx, hy = KEN_OY + 12 + (P.dy || 0), n = wp + clamp(h.wpn || 0, 0, 3);
    const body = kenWalk(B, 0);
    const WG = rot => W ? myWGrid(W, rot) : eqGrid(n, rot);
    const ty = W ? W.t : wp, low = GRIP_LOW.includes(ty), hd = low ? holdOf(WG(0), ty) : null;   // §K6-5 頭比柄寬的武器：攻擊時跟走路握同一個地方
    bex(KEN_OX + dx - (wp === 'bow' && P.pull ? 1 : 0), KEN_OY + 1);
    if (ty === 'xbow') { const X = KEN_OX + hd.x - (P.pull || 0), Y = KEN_OY + 1 + hd.y; blit(body, KEN_OX + dx - (P.pull ? 1 : 0), KEN_OY); blit(hd.G, X, Y); armUp(B, hd.arm, (x, y, c) => fx(KEN_OX - (P.pull || 0) + x, KEN_OY + 1 + y, c));
      if (P.fx === 'shot') for (let i = 0; i < 5; i++) fx(X + 15 + i, Y + 7, i < 3 ? '#c8a070' : '#e8eef6'); }
    else if (wp === 'bow') { blit(body, KEN_OX + dx - (P.pull ? 1 : 0), KEN_OY); blit(WG(0), hx - 6 - (P.pull || 0), hy - 9);
      if (P.fx === 'shot') for (let i = 0; i < 7; i++) fx(hx + 6 + i, hy - 1, i < 5 ? '#c8a070' : '#e8eef6'); }
    else { blit(body, KEN_OX + dx, KEN_OY); const gx = hd ? KEN_OX + dx + hd.x : hx - 3, gy = hd ? KEN_OY + 1 + hd.y + (P.dy || 0) : hy - 14, gc = ty === 'staff' ? [8, 4, 7] : ty === 'rod' ? [8, 5, 7] : [12, 3, 5];   // gc＝發光圈圍著杖頭：圓心、半徑
      if (P.rot) blit(WG(1), hx - 1, hy - 3); else { blit(WG(0), gx, gy);
        if (hd && P.dy) armUp(B, 12 + P.dy, (x, y, c) => fx(KEN_OX + dx + x, KEN_OY + 1 + y, c)); }   // 舉起來的手
      if (P.fx === 'arc') for (let a = -80; a <= 40; a += 12) { const t = a * Math.PI / 180; fx(Math.round(hx + Math.cos(t) * 13), Math.round(hy - 2 + Math.sin(t) * 13)); }
      if (P.fx === 'stab') for (let i = 0; i < 4; i++) fx(hx + 15 + i, hy + 9 + (i % 2));
      if (P.fx === 'glow' || P.fx === 'glow2') { const cx = gx + gc[0], cy = gy + gc[1], n2 = P.fx === 'glow' ? 4 : 8; for (let i = 0; i < n2; i++) { const t = i / n2 * 6.283; fx(Math.round(cx + Math.cos(t) * gc[2]), Math.round(cy + Math.sin(t) * gc[2]), '#bfe8ff'); } }
      if (P.fx === 'cast') { const cx = gx + gc[0] + gc[2] - 5, cy = gy + gc[1]; fx(cx + 5, cy - 2); fx(cx + 6, cy - 3, '#bfe8ff'); fx(cx + 7, cy - 1, '#bfe8ff'); fx(cx + 8, cy - 2); } }
  } else if (kind === 'crouch') { const G = kenWalk(B, 0); bex(KEN_OX, KEN_OY + 4); blit(G.slice(0, 11), KEN_OX, KEN_OY + 3); blit(G.slice(12).map((r, i) => r), KEN_OX, KEN_OY + 12); }   // v17.90：蹲下（上半身往下壓 3 格）
  else { const fr = kind === 'walk' ? f % 4 : 0; bex(KEN_OX, KEN_OY + (fr % 2 ? 0 : 1)); blit(kenWalk(B, fr), KEN_OX, KEN_OY);
    if (armed && (W || armed === 2 && EQ_WP[h.cls])) { const G = W ? myWGrid(W, 0) : eqGrid(EQ_WP[h.cls] + clamp(h.wpn || 0, 0, 3), 0);   /* 2＝對練的人也把武器拿在手上（§D1-5-2） */ let br = 0; B.forEach(r => r.forEach((c, x) => { if (c) br = Math.max(br, x); }));
      const P = holdOf(G, W ? W.t : EQ_WP[h.cls], br); blit(P.G, KEN_OX + P.x, KEN_OY + P.y + (fr % 2 ? 0 : 1)); if (P.arm) armUp(B, P.arm, (x, y, c) => { O[KEN_OY + (fr % 2 ? 0 : 1) + y][KEN_OX + x] = c; }); } }   // 跟裝備頁一樣的握法，跟著身體上下晃
  if (tw) { const ty = W ? W.t : EQ_WP[h.cls], G = W ? myWGrid(W, 0) : eqGrid(ty + clamp(h.wpn || 0, 0, 3), 0), A = kind === 'attack' ? KEN_ATK[EQ_WP[h.cls]][f % 6] : {}; let br = 0; B.forEach(r => r.forEach((c, x) => { if (c) br = Math.max(br, x); }));   // §D2-雙刀：身體中線左右翻，跟著身體走，刺出去那一下抬高一格
    const P = holdOf(G, ty, br), dy = KEN_OY + P.y + (kind === 'walk' && f % 2 ? 0 : 1) - (A.rot ? 1 : 0); G.forEach((row, y) => row.forEach((c, x) => { if (c) fx(KEN_OX * 2 + 15 - (KEN_OX + P.x + x) + (A.dx || 0), dy + y, c); })); }
  if (kind !== 'down') { const P = kind === 'attack' && KEN_ATK[EQ_WP[h.cls]] ? KEN_ATK[EQ_WP[h.cls]][f % 6] : {}; clwBack(O, h, (P.dx || 0) - (P.pull ? 1 : 0), kind === 'crouch' ? 3 : kind === 'walk' && f % 2 ? -1 : 0, tw || nb); }   // §B6-1 背在身後的東西
  if (h.race && kind !== 'down' && typeof raceFx === 'function') raceFx(O, h.race, (h.look && h.look.skin) || KEN_COL.S, kind === 'crouch' ? 3 : kind === 'walk' && f % 2 ? -1 : 0);   // §H1-3 經紀人的種族特徵
  cv = document.createElement('canvas'); cv.width = KEN_W; cv.height = KEN_H; if (h.look && h.look.me && h.race === 'vamp') cv.eyes = ['#de4646'];   // 眨眼要認得吸血鬼的紅眼（feel.js flVar）
  const g = cv.getContext('2d'); O.forEach((row, y) => row.forEach((c, x) => { if (c) { g.fillStyle = c; g.fillRect(x, y, 1, 1); } }));
  return sprPut(key, cv);
}
// 表情泡泡：狀態 → 泡泡名稱
// 受傷的圖示：泡泡裡兩滴血（方絢 12/22 選「丁」，取代 OK 繃；宿醉、滑倒還是用「好痛」）。外框沿用「好痛」那張的泡泡，只換裡面的圖
{ const e = ART.emo['好痛'], w = e.w, G = [...e.px], c = i => ART.ch[i], P = { k:c(0), D:c(ART.pal.indexOf('#de4646')), d:c(ART.pal.indexOf('#a02830')), p:c(ART.pal.indexOf('#f49696')) };
  for (let y = 2; y <= 12; y++) for (let x = 1; x <= 17; x++) G[y * w + x] = c(1);
  ['....k........', '...kDk.......', '...kDk.......', '..kDDDk......', '.kDDDDDk..k..', '.kDpDDDk.kDk.', 'kDppDDDDkkDk.', 'kDpDDDDDkDDDk', 'kDDDDDDdkDpdk', '.kDDDDdk.kdk.', '..kkkkk...k..'].forEach((r, y) => [...r].forEach((q, x) => { if (q !== '.') G[(y + 2) * w + x + 3] = P[q]; }));
  ART.emo['流血'] = { ...e, px:G.join('') }; }
const bleedOn = h => !!h && (!!h.hw && h.hw.k !== 'sick' || (h.hurtEnd != null && dk() <= h.hurtEnd));   // 躺床是因為受傷才冒兩滴血；累倒、復健維持「好痛」；生病冒「生病」（§D4-2e）
const EMO_OF = { happy:'開心', blush:'害羞', love:'戀愛', angry:'生氣', sad:'難過', nervous:'緊張', tired:'累', sleepy:'想睡', sick:'生病', get hurt(){ return bleedOn(H()) ? '流血' : '好痛'; }, ouch:'好痛', serious:'認真', down:'沮喪', surprise:'驚訝', puzzled:'疑惑', idea:'想到了', money:'想要錢', speechless:'無言', drunk:'喝醉' };
const EMO_CV = {};
function emoStrip(nm){ if (EMO_CV[nm]) return EMO_CV[nm]; const e0 = ART.emo[nm]; if (!e0) return null;
  // 12/17 畫風檢查：情緒泡泡原本外框只有 1 格，每格四周各留 1 格空，外面再描一圈 #3f2631，外框變 2 格粗（跟勇者一樣）
  const W = e0.w + 2, Hh = e0.h + 2, e = Object.assign({}, e0, { w:W, h:Hh }), G = artGrid(e0.px, e0.w * e0.n, e0.h);
  const cv = document.createElement('canvas'); cv.width = W * e0.n; cv.height = Hh; const g = cv.getContext('2d');
  for (let i = 0; i < e0.n; i++) { const on = (x, y) => x >= 0 && y >= 0 && x < e0.w && y < e0.h && !!G[y][i * e0.w + x];
    for (let y = -1; y <= e0.h; y++) for (let x = -1; x <= e0.w; x++) { const c = on(x, y) ? G[y][i * e0.w + x] : (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1)) ? '#3f2631' : null;
      if (c) { g.fillStyle = c; g.fillRect(i * W + x + 1, y + 1, 1, 1); } } }
  const tot = e.d.reduce((a, b) => a + b, 0); return EMO_CV[nm] = { cv, e, tot }; }
function emoFrame(nm, now){ const s = emoStrip(nm); if (!s) return null; let t = ((now % s.tot) + s.tot) % s.tot, i = 0; while (i < s.e.n - 1 && t >= s.e.d[i]) { t -= s.e.d[i]; i++; } return { s, i }; }
// 沒有特別狀態的時候，偶爾冒一個小念頭（每 8 秒有 1/5 機會，冒 2.6 秒）
function idleEmo(h, now){
  const ph = sprHash(sprSeed(h)) % 8000, slot = Math.floor((now + ph) / 8000), r = sprHash(sprSeed(h) + '@' + slot) % 100;
  if (r >= 20 || (now + ph) % 8000 > 2600) return null;
  const pool = ['idea', 'surprise', 'speechless'];   // v22.77（新手試玩：發呆時冒的「?」跟能點的問號泡泡很像，點了沒反應）——拿掉「?」那種
  if ((h.mood ?? 60) > 60) pool.push('happy', 'idea'); if (h.goal === 'rich' || h.goal === 'money' || (h.wallet != null && h.wallet < 50)) pool.push('money', 'money');
  return pool[sprHash(sprSeed(h) + '~' + slot) % pool.length];
}
const EMO_UP = new WeakMap();
function emoKey(h, expr, lying, now){
  if (EL_DOWN && EL_DOWN.h === h && performance.now() > EL_DOWN.t) return 'ouch';   // 被菁英怪、寶箱怪打倒在地（原本心情好會冒音符）
  if (lying) { if (h.act === 'dying') return null; if (bedIll(h)) return 'sick'; if (expr === 'hurt' || h.bedDays > 0) return 'hurt'; if (expr && expr !== 'normal' && expr !== 'tired') return expr; return h.act === 'drink' && !youth(h) ? 'drunk' : 'sleepy'; }
  if (h.act === 'drink' && !youth(h) && typeof hourOf === 'function' && hourOf() >= 20) return 'drunk';
  if (expr === 'happy') { const m = h.mood ?? 60, r = EMO_UP.get(h);   // v17.93：「開心」只在心情剛變好的那幾秒冒出來
    if (!r) EMO_UP.set(h, { m, t:-1e9 }); else { if (m > r.m + .5) r.t = now; r.m = m; if (now - r.t < 2600 && now >= r.t) return 'happy'; }
    return idleEmo(h, now); }
  if (expr && expr !== 'normal') return expr;
  return idleEmo(h, now);
}
function drawEmo(c, nm, x, yBottom, now, pe){
  const F = emoFrame(nm, now); if (!F) return; const { s, i } = F, w = s.e.w * pe, hh = s.e.h * pe;
  const sx = Math.round(x - w / 2), sy = Math.max(1, Math.round(yBottom - hh));
  if (c === ctx && c.pxImg && c.pxImg(s.cv, i * s.e.w, 0, s.e.w, s.e.h, sx, sy, w, hh)) return;   // §K-順-7：畫在字那一層，跟原本一樣大、一樣清楚
  c.drawImage(s.cv, i * s.e.w, 0, s.e.w, s.e.h, sx, sy, w, hh);
}
// §K-順-7：表情符號一格要畫幾點。畫布小一級以後直接四捨五入會變成 2 點（原本 4 點，等於小兩成）；照字那一層的細度取整數，畫出來跟原本一樣大
const emoPe = v => { const o = cv._px, k = o && o.width && cv.width ? o.width / cv.width : 1; return Math.max(1, Math.round(v * k)) / k; };
// 快取：同一個人同一格只畫一次
// §K-順-3（方絢 12/28「遊戲玩越久越卡」）：只留最近用到的 SPR_KEEP 張（畫面上同時用到的約一百多張），舊的一張一張放掉；
//   原本堆到 900 張才一次全丟，丟的那一下全部的人要一起重畫
const SPR_CACHE = new Map(), SPR_KEEP = 320;
function sprGet(key){ const cv = SPR_CACHE.get(key); if (cv) { SPR_CACHE.delete(key); SPR_CACHE.set(key, cv); } return cv; }
function sprPut(key, cv){ SPR_CACHE.set(key, cv); if (SPR_CACHE.size > SPR_KEEP) SPR_CACHE.delete(SPR_CACHE.keys().next().value); return cv; }
function sprSig(h){ return [h.look ? JSON.stringify(h.look) + (h.race || '') + (h._cloth || '') : '', sprSeed(h), h.cls || h.role || '', clwStage(h), hairSt(h), h.age >= 62 ? 1 : 0, h.age >= 42 ? 1 : 0, famRing(h) ? 1 : 0, (h.perks && h.perks.includes('scar')) ? 1 : 0, typeof CKB !== 'undefined' ? CKB.pin(h) : 0, h.hex ? [h.hex.X > 65, h.hex.E > 70, h.hex.A < 30].join('') : ''].join('|'); }
function sprCanvas(h, kind, f, expr){
  const key = sprSig(h) + '|' + kind + '|' + f + '|' + expr;
  let cv = sprGet(key); if (cv) return cv;
  const G = sprGrid(h, kind, f, expr); cv = document.createElement('canvas'); cv.width = 24; cv.height = 32;
  const g = cv.getContext('2d'); G.forEach((row, y) => row.forEach((c, x) => { if (c) { g.fillStyle = c; g.fillRect(x, y, 1, 1); } }));
  return sprPut(key, cv);
}
// 大頭貼＝Kenney 小人整隻（16×16）
function faceCanvas(h, expr){ const src = kenCrop(h, expr || exprOf(h)), cv = document.createElement('canvas'); cv.width = 16; cv.height = 16; cv.getContext('2d').drawImage(src, KEN_OX, KEN_OY + 1, 16, 16, 0, 0, 16, 16); return cv; }
const URL_CACHE = new Map();
function faceURL(h, expr){ if (!h) return ''; const e = expr || exprOf(h), key = sprSig(h) + '|' + e; let u = URL_CACHE.get(key); if (u) return u; if (URL_CACHE.size > 300) URL_CACHE.clear(); u = faceCanvas(h, e).toDataURL(); URL_CACHE.set(key, u); return u; }
const pimg = (h, expr) => h ? `<img class="pimg" src="${faceURL(h, expr)}" alt="">` : '';
// 在地圖上畫一個人（取代舊的 drawHero）
const NAME_C = { hero:'#f2c14e', artist:'#9fd0ff', friend:'#bff0cf', npc:'rgba(255,255,255,.8)' };
function nameTag(c, t, x, y, kind){ c.font = fz(8) + 'px Cubic11, sans-serif'; const w = c.measureText(t).width; c.fillStyle = 'rgba(16,20,30,.55)'; c.fillRect(x - w / 2 - 2, y - 7, w + 4, 9); c.fillStyle = NAME_C[kind] || NAME_C.npc; c.fillText(t, x - w / 2, y); }
// v21.53：量這張小人頭頂在第幾格（只看中間那幾格，武器舉高不算），頭上的「？」泡泡照這個貼
const KEN_TOPS = new WeakMap();
function kenTop(cv){ let v = KEN_TOPS.get(cv); if (v != null) return v; v = KEN_FOOT - 14;
  try { const d = cv.getContext('2d').getImageData(20, 0, 9, KEN_H).data; for (let i = 3; i < d.length; i += 4) if (d[i]) { v = Math.floor((i >> 2) / 9); break; } } catch (e) {}
  KEN_TOPS.set(cv, v); return v; }
function drawSprite(c, h, x, y, lying, now, opt){
  if (c === ctx && !lying && typeof PIP !== 'undefined' && PIP.shown && S && h === S.hero) { const t = ctx.getTransform(); HERO_SCR = { x:t.a * x + t.e, y:t.d * (y - 8) + t.f, r:18 * t.a, at:now }; }   // v21.38（錯 Q）：屋內整頁畫面畫他的時候也記位置，在家、在酒館點他才有反應（躺著睡覺照舊點不到）
  let kind = 'idle', f = 0;
  const moving = opt ? opt.moving : (Math.abs((h.tx ?? h.x) - h.x) > .6 || Math.abs((h.ty ?? h.y) - h.y) > .6) && !(h.leg && h.leg.stop > now);
  const foe = opt ? null : h.pkf && h.target ? h.target : h.act === 'hunt' && h.fighting ? (h.target || (HFX && HFX.ghost)) : scnFoe(h, now) || null;   // v17.37：任務演出也一樣   // 打怪時一律面向怪物（調整站位時也是）
  const gx = !opt && h._wayX != null && Math.abs(h._wayX - h.x) > .6 ? h._wayX : (h.tx ?? h.x);   // v21.95（開發者 12/15「勇者是倒退走路的」）：回村子要先往右走到藤蔓時，原本臉朝村子（左）、腳往右走；改成朝真正走的方向
  const far = moving && Math.abs(gx - h.x) > 20;   // v21.38（錯 S）：一次要走一段距離時臉朝走的方向；站著打、往後小退一步才朝敵人
  const skL = opt ? null : skFace(h);   // §F4-找：翻東西時臉朝那一處
  const left = opt ? opt.left : foe && !far ? foe.x < h.x : skL != null ? skL : moving && gx < h.x - .6;
  if (lying) kind = 'down';
  else if (opt && opt.pose) { kind = opt.pose[0]; f = opt.pose[1]; }   // §D4-4：性格動作指定姿勢（trait_act.js）
  else if (opt && opt.atk) { kind = 'attack'; f = Math.floor(now / 100) % 6; }
  else if (opt && opt.atkT != null && now >= opt.atkT && now - opt.atkT < 600) { kind = 'attack'; f = Math.min(5, Math.floor((now - opt.atkT) / 100)); }   // v17.49：指定這一下揮擊的時間（村子裡的鬥技場）
  else if (!opt && heroFx(h, now) && heroFx(h, now).hits) { const fx = heroFx(h, now), wp = EQ_WP[h.cls] || 'sword';   // v18.6：每打一下揮一次（跟跳出來的數字對上）
    const FR = { sword:[0, 1, 2, 3, 4], bow:[1, 2, 3], staff:[1, 2, 3], dagger:[0, 1] };
    fx.hits.forEach((x, i) => { const t0 = fx.t + fxTm(fx)[i] - 130; if (now >= t0 && now < t0 + HIT_GAP) { const L = wp === 'dagger' && i % 2 ? [2, 3] : FR[wp] || FR.sword; kind = 'attack'; f = L[Math.min(L.length - 1, Math.floor((now - t0) / HIT_GAP * L.length))]; } else if (now >= t0 + HIT_GAP && now < t0 + 300) { const L = wp === 'dagger' && i % 2 ? [2, 3] : FR[wp] || FR.sword; kind = 'attack'; f = L[L.length - 1]; } });
    if (kind === 'idle' && h.act === 'hunt' && moving && Math.abs((h.tx ?? h.x) - h.x) > 4) { kind = 'walk'; f = Math.floor(now / 140) % 4; } }   /* §D1-5：砍完收在那個姿勢一下；§D1-5-6（方絢 1/2）：揮完了、正走向下一隻，腳要動（原本整段站著的姿勢滑過去） */
  else if (!opt && heroFx(h, now) && !heroFx(h, now).charge && Math.max(0, now - heroFx(h, now).t) < 600) { const t0 = heroFx(h, now).t; kind = 'attack'; f = Math.min(5, Math.floor(Math.max(0, now - t0) / 100)); }   // v17.35：每回合揮一次
  else if (!(h.act === 'hunt' && HFX && HFX.hits && now - HFX.t < 3000) && (h.act === 'hunt' || (h.act === 'mission' && h.mission && !MSPOT[h.mission.ag] && !(SCN && !SCN.off))) && h.flash > 0) { kind = 'attack'; f = Math.floor(now / 100) % 6; }
  else if (opt ? opt.crouch : heroCrouch(h, now) || (h === H() && routineNow(h) === 'lunch') || (h === H() && typeof otMealPh === 'function' && ['light', 'roast', 'eat', 'gripe'].includes(otMealPh(h))) /* v22.42：吃晚餐蹲坐；§夜-3c：坐在路邊不想走 */ || (h === H() && h.act === 'hunt' && h.gSpot && h.gSpot.t)) kind = 'crouch';   /* v20.67：採集蹲下 */   // v18.22：午餐坐下
  else if (moving) { kind = 'walk'; f = Math.floor(now / 140) % 4; }
  // §D4-2 12/20：受傷走回來——腳步慢一半、踩到痛的那隻腳身體往下沉一格；走幾步停下來喘氣（站著不動）；重傷手上撐一根樹枝
  const limp = c === ctx && !lying && hwOn(h) && h === H() && !(heroMap(h) === 'vil' && vCarry() && !vMeet()) && (kind === 'walk' || kind === 'idle'); let dip = 0;
  if (limp && kind === 'walk') { if (hwPause(now) && !(heroMap(h) === 'vil' && V.pk)) { kind = 'idle'; f = 0; dip = Math.floor(now / 350) % 2; } else { f = Math.floor(now / 230) % 4; dip = f % 2 ? 1 : 0; } }
  if (typeof FL !== 'undefined') { FL.lf = !!left; if (S && h === S.hero) { FL.hlf = !!left; FL.ha = ['idle', 'walk'].includes(kind) && (opt ? !!opt.armed : true) && !!myWpn(h); } }   // hlf、ha：他朝哪邊、手上有沒有武器； 最後真的朝哪邊（feel.js 舉手看這個決定換哪一隻）
  const tw = twinH(h) && (opt ? opt.tw && opt.armed : foe || h.fighting || HFX && (h.act === 'hunt' || HFX.mis || HFX.rd) && now >= HFX.t && now - HFX.t < 2600);   // §D2-雙刀：打怪時、剛打完那兩秒半
  const expr = opt && opt.expr || exprOf(h), cv = ffTint(c, h, kenCanvas(h, kind, f, typeof rvFace === 'function' ? rvFace(h, expr) : expr /* §夜-3e：快撐不住時臉色發灰 */, ['idle', 'walk'].includes(kind) && (tw ? 3 : opt ? opt.armed || false : true))), sc = opt && opt.scale || KEN_SCALE;
  // 像素對齊：在螢幕座標用整數倍放大，每個像素一樣大
  const t = c.getTransform(), p = Math.max(1, Math.round(sc * t.a)), sx = Math.round(t.a * x + t.e), sy = Math.round(t.d * y + t.f) + dip * p;
  if (c === ctx && S && h === S.hero && HERO_SCR) HERO_TOP = { up:HERO_SCR.y - sy + (KEN_FOOT - kenTop(['down', 'crouch'].includes(kind) ? cv : kenCanvas(h, 'idle', 0, expr, false))) * p, at:performance.now() };   // v21.53：騎馬、跳起來、躺下、包包頭、角都照實際畫的算
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false;
  if (RN.cur) rnDraw(c, h, 0, sx, sy, p, left, kind === 'walk', now, x, y);   // §I4-10-雨-1
  if (left) { c.translate(sx, 0); c.scale(-1, 1); c.drawImage(cv, -24 * p, sy - KEN_FOOT * p, KEN_W * p, KEN_H * p); c.setTransform(1, 0, 0, 1, 0, 0); }
  else c.drawImage(cv, sx - 24 * p, sy - KEN_FOOT * p, KEN_W * p, KEN_H * p);
  if (!lying && typeof rvDraw === 'function') try { rvDraw(c, h, cv, sx, sy, p, left, kind, now); } catch (e) {}   // §夜-3e：疲累的樣子（黑眼圈、汗、Zz、烏雲）
  if (RN.cur) { rnDraw(c, h, 1, sx, sy, p, left, kind === 'walk', now, x, y); if (c === ctx && S && h === S.hero && (RN.cur.u > .5 || RN.cur.leaf) && HERO_TOP) HERO_TOP.up = Math.max(HERO_TOP.up, HERO_SCR.y - sy + 27 * p); }   // 傘、葉子；頭上的「？」抬到傘上面
  if (limp && h.hw.k === 'heavy' && typeof haSpr === 'function') { const CR = hwCrutch(), dr = left ? -1 : 1, st = kind === 'walk' && f % 2 ? 1 : 0;   // 樹枝撐在前面那隻手，走路時跟著往前點一下地
    c.drawImage(CR, sx + dr * (6 + st) * p - 3 * p, sy - dip * p - 14 * p, CR.width * p, CR.height * p); }
  if (!(opt && opt.noEmo) && !(lying && SCN && SCN.down && S && h === S.hero) /* §D6-4：倒在地上不冒開心的泡泡 */ && !(c === ctx && S && h === S.hero && BQ_R && performance.now() - BQ_R.at < 250) && !(typeof BUB !== 'undefined' && BUB.h === h && BUB.cur && BUB.cur.until > now)) { const ph = sprHash(sprSeed(h)) % 997,   // v20.36：他在說話（白色對話泡泡）時，頭上不冒表情泡泡，免得兩個疊在一起
    ek = emoKey(h, expr, lying, now + ph), nm = ek && EMO_OF[ek];
    if (nm) { const dr = () => drawEmo(c, nm, sx + (lying ? -4 * p : 0), sy - (lying ? 16 : KEN_TAG + 8) * t.a, now + ph, c === ctx ? emoPe(sc * .8 * t.a) : Math.max(1, Math.round(sc * .8 * t.a))); if (c === ctx && typeof rmLater === 'function' && rmLater(now, dr)) {} else dr(); } }   // 晚上在屋裡：泡泡等燈光畫完再畫，才不會變灰
  c.restore();
}

// §D4-2 12/20：重傷走回來撐的樹枝（上面分岔給手握、中間一個樹節；外框兩格，haSpr 自動加）
const HW_CRUTCH = ['B.B.', 'BbB.', '.B..', '.B..', '.b..', '.B..', '.K..', '.B..', '.b..', '.B..', '.B..', '.B..'], hwCrutch = () => haSpr('hw_crutch', HW_CRUTCH, { B:'#a0683a', b:'#c98a4a', K:'#6b452d' });
function drawHero(c, x, y, lying, now, hh){ drawSprite(c, hh || H(), x, y, lying, now); }
// v18.57（12/2 開發者確認草圖 design/ui/草圖_夥伴與迷路旅人.png）：任務中的夥伴站在勇者斜後方（背對怪物那邊 14、往下 3）。
// 戰鬥夥伴輪到他打（HFX 裡的 cp 那一下）就揮一下；村民不打，偶爾冒開心泡泡
function drawComp(h, n, hx, hy, now){ if (!n || !n.alive) return;
  const fx = heroFx(h, now), foe = h.target || (fx && (fx.ghost || fx.tg)) || scnFoe(h, now), mv = Math.abs((h.tx ?? h.x) - h.x) > .6 || Math.abs((h.ty ?? h.y) - h.y) > .6;
  const left = foe ? foe.x < hx : mv && (h.tx ?? h.x) < h.x - .6, d = left ? -1 : 1, fight = compFights(n);
  let atkT = null; if (fight && fx && fx.hits) fx.hits.forEach((x, i) => { if (x.cp) atkT = fx.t + fxTm(fx)[i] - 130; });
  drawSprite(ctx, n, Math.round(hx - d * 14), Math.round(hy + 3), false, now, { moving:mv, left, atkT, expr:fight ? 'normal' : 'happy', noEmo:fight }); }
const monMix = (a, b, t) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const [r1, g1, b1] = p(a), [r2, g2, b2] = p(b); return '#' + [r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t].map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join(''); };
// ================= v17.33：怪物換成 design/monsters 的定案圖（ART.mon，16×16，魔王 24×24，和勇者同比例 1 格＝1 世界單位） =================　§C1 §K6
// 每區一個「族」z0～z6：雜魚 a、c，強敵 b、d，菁英 e（強敵 b 的菁英版）。同一族裡每隻怪用 seed 固定挑一種
// 圖本身不動，動作用程式做：待機上下彈、攻擊往前衝、受傷閃白／泛紅、倒下壓扁變暗
const zoneMon = z => 'z' + Math.max(0, Math.min(6, z));
// v17.107：這隻怪畫出來是哪一種（0～3，照 MON_NAMES 的順序）；狀態列、圖鑑都照畫面上的種類
const monIdx = m => m && m.ph != null ? Math.max(0, 'acbd'.indexOf(monKey('z0', m.ph).slice(-1))) : ((m && m.s) || 0) % 4;
const MON_OUT = '#3f2631';
function monKey(type, seed, elite){ if (!/^z\d$/.test(type)) return ART.mon[type] || BOSSART.has(type) ? type : 'z0a';
  if (elite) return type + 'e';
  const r = ((Math.sin((seed || 0) * 12.9898 + 4.1) * 43758.5453) % 1 + 1) % 1;
  return type + (r < .4 ? 'a' : r < .7 ? 'c' : r < (type === 'z2' ? .8 : .9) ? 'b' : 'd'); }   // v18：出現率照強弱 40／30／20／10（荒地的 b 是強敵木乃伊）
const MON_CACHE = new Map();
function monCanvas(key, kind, f){
  if (BOSSART.has(key)) return BOSSART.canvas(key, kind, f);   // §C3 魔王：bossart.js
  const nz = /^z[0-2][a-dg]$/.test(key) /* g＝守門自己的圖（§C1-6），跟別區守門一樣晚上變樣子 */ && kind !== 'glow' && kind !== 'pic' /* 圖鑑、小卡的圖一律白天的樣子 */ && typeof nightMonOn === 'function' && nightMonOn(+key[1]) && S && S.hero && heroMap(S.hero) === 'wild' ? +key[1] : -1;   // v21.17 夜-1：草原森林荒地晚上換成夜行怪的樣子
  const ck = key + '|' + (kind === 'hurt' ? 'hurt' + (f % 2) : kind === 'down' ? 'down' : kind === 'glow' ? 'glow' : 'n') + (nz >= 0 ? '|nt' : ''); let cv = MON_CACHE.get(ck); if (cv) return cv;
  const M = ART.mon[key], W = M.w, H = M.h; let G = [];
  for (let y = 0; y < H; y++) { const row = []; for (let x = 0; x < W; x++) { const ch = M.px[y * W + x]; row.push(ch === ' ' ? null : M.pal[ART.mch.indexOf(ch)]); } G.push(row); }
  if (kind === 'hurt') G = G.map(r => r.map(c => !c || c === MON_OUT ? c : f % 2 ? '#ffffff' : monMix(c, '#ff4a4a', .45)));
  if (kind === 'down') { const R = Array.from({ length:H }, () => Array(W).fill(null)), sq = .45;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (G[y][x]) { const ny = H - 1 - Math.floor((H - 1 - y) * sq); R[ny][x] = monMix(G[y][x], '#262230', .35); } G = R; }
  if (nz >= 0) { const P = 1, gl = NIGHT_GLOW[nz]; cv = document.createElement('canvas'); cv.width = W + P * 2; cv.height = H + P; const g = cv.getContext('2d');   // 身體偏暗藍、外面一圈亮光（下面貼地不加）
    g.fillStyle = gl; g.globalAlpha = .6; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (G[y][x]) [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const nx = x + dx, ny = y + dy; if (ny < H && !(G[ny] && G[ny][nx])) g.fillRect(nx + P, ny + P, 1, 1); });
    g.globalAlpha = 1; G.forEach((row, y) => row.forEach((c, x) => { if (c) { g.fillStyle = c === MON_OUT ? '#1a1430' : monMix(c, '#2c2a5a', .5); g.fillRect(x + P, y + P, 1, 1); } })); MON_CACHE.set(ck, cv); return cv; }
  cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  G.forEach((row, y) => row.forEach((c, x) => { if (c) { g.fillStyle = c; g.fillRect(x, y, 1, 1); } }));
  MON_CACHE.set(ck, cv); return cv;
}
const monHalf = type => BOSSART.has(type) ? BOSSART.HALF : (/^z\d/.test(type) ? 16 : ART.mon[type] ? ART.mon[type].w : 16) / 2;
const monH = type => BOSSART.has(type) ? BOSSART.H : /^z\d/.test(type) ? Math.max(16, ART.mon[type] ? ART.mon[type].h : 16) /* §C1-6 稻草人比 16 格高 */ : ART.mon[type] ? ART.mon[type].h : 16;
// seed：同一隻怪每次都畫成同一種（例如 m.ph）；elite：用菁英圖
function drawMonster(c, type, x, y, kind, f, elite, left, seed, sq, lift){   // lift：離地幾格（§D1-5 被打飛）；飛的怪給負的＝往下掉
  if (BOSSART.has(type)) { BOSSART.draw(c, type, x, y, kind, f, left, sq, lift); return; }   // §C3
  const key = monKey(type, seed, elite), cv = monCanvas(key, kind, f), t = c.getTransform(), p = Math.max(1, Math.round(t.a));
  const dx = kind === 'attack' ? [1, 3, 1][f % 3] * (left ? -1 : 1) : 0, dy = kind === 'idle' && (f % 4 === 1 || f % 4 === 2) ? -1 : 0;
  const air = Math.max(0, (MFLY.has(key) ? 7 + Math.round(Math.sin(performance.now() / 320 + x) * 1.5) : 0) + (lift || 0)), sx = Math.round(t.a * x + t.e) + dx * p, sy = Math.round(t.d * (y - air) + t.f) + dy * p, w = cv.width * p, hh = Math.round(cv.height * p * (sq || 1));
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false;
  c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(sx - dx * p, Math.round(t.d * y + t.f), w * .34, Math.max(2, p * 2), 0, 0, 7); c.fill();
  if (left) { c.translate(sx, 0); c.scale(-1, 1); c.drawImage(cv, -Math.round(w / 2), sy - hh, w, hh); }
  else c.drawImage(cv, sx - Math.round(w / 2), sy - hh, w, hh);
  c.restore();
}
// ================= v17.4：建築與地景造型（和人物、怪物同風格：粗描邊、平塗、少陰影） =================　§A3 §K總-6
// 每棟建築是一張像素格，像素密度和人物一樣（1 格＝SPR_SCALE 世界單位），快取成小畫布，畫的時候像素對齊。
// 'W' 是窗戶玻璃：白天反光藍、晚上暖黃、深夜暗黃。
const BLD_INK = '#262230';
const BLD_CACHE = new Map(), BLD_LIT = [];   // BLD_LIT：這一格畫面要在夜色上面補畫的窗戶燈光
const bMix = (a, b, t) => monMix(a, b, t);
function bldPainter(W, H){
  const G = Array.from({ length:H }, () => Array(W).fill(null));
  const set = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && x < W && y >= 0 && y < H && c) G[y][x] = c; };
  const get = (x, y) => (G[y] && G[y][x]) || null;
  const rect = (x0, y0, x1, y1, c) => { for (let y = Math.round(y0); y <= Math.round(y1); y++) for (let x = Math.round(x0); x <= Math.round(x1); x++) set(x, y, c); };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const dx = (x - cx) / rx, dy = (y - cy) / ry; if (dx * dx + dy * dy <= 1) set(x, y, c); } };
  const line = (x0, y0, x1, y1, c) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) set(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c); };
  const poly = (pts, c) => { const ys = pts.map(p => p[1]), y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys));
    for (let y = y0; y <= y1; y++) { const xs = []; for (let i = 0; i < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length]; if ((ay <= y + .5 && by > y + .5) || (by <= y + .5 && ay > y + .5)) xs.push(ax + (y + .5 - ay) * (bx - ax) / (by - ay)); }
      xs.sort((a, b) => a - b); for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k] - .5); x <= Math.floor(xs[k + 1] - .5); x++) set(x, y, c); } };
  // 正面看的屋頂（梯形）：yT 屋脊、yB 屋簷；瓦片橫紋＋錯開的縫；屋簷下一排陰影
  const roof = (x0, x1, yT, yB, c, o = {}) => { const top = o.top ?? .28, cx = (x0 + x1) / 2, half = (x1 - x0) / 2, cD = bMix(c, '#1a1420', .25), cL = bMix(c, '#ffffff', .22);
    for (let y = yT; y <= yB; y++) { const t = (y - yT) / Math.max(1, yB - yT), hw = half * (top + (1 - top) * t); rect(cx - hw, y, cx + hw, y, c);
      if (o.tiles !== false && (yB - y) % 3 === 0 && y > yT) rect(cx - hw + 1, y, cx + hw - 1, y, cD);
      else if (o.tiles !== false && y > yT) for (let x = Math.ceil(cx - hw) + ((Math.floor((yB - y) / 3)) % 2 ? 2 : 0); x < cx + hw - 1; x += 4) set(x, y, cD); }
    rect(cx - half * top + 1, yT, cx + half * top - 1, yT, cL);   // 屋脊亮線
    rect(x0, yB + 1, x1, yB + 1, cD); };
  // 牆面：wood 橫板、stone 磚、plaster 灰泥（只有少許斑點）
  const wall = (x0, y0, x1, y1, c, type = 'wood') => { rect(x0, y0, x1, y1, c); const cD = bMix(c, '#1a1420', .16);
    if (type === 'wood') for (let y = y0 + 2; y <= y1; y += 3) rect(x0, y, x1, y, cD);
    else if (type === 'stone') for (let y = y0 + 2, r = 0; y <= y1; y += 4, r++) { rect(x0, y, x1, y, cD); for (let x = x0 + (r % 2 ? 3 : 6); x <= x1; x += 7) rect(x, y - 3, x, y - 1, cD); }
    else for (let k = 0; k < (x1 - x0) * (y1 - y0) / 40; k++) set(x0 + ((k * 37) % (x1 - x0 + 1)), y0 + ((k * 53) % (y1 - y0 + 1)), cD);
    rect(x0, y0, x1, y0, bMix(c, '#1a1420', .3)); };   // 屋簷下陰影
  const win = (x0, y0, w, h, frame = '#6a4428', o = {}) => { rect(x0 - 1, y0 - 1, x0 + w, y0 + h, frame); rect(x0, y0, x0 + w - 1, y0 + h - 1, 'W');
    if (w >= 6) rect(x0 + Math.floor(w / 2), y0, x0 + Math.floor(w / 2), y0 + h - 1, frame);
    if (h >= 5) rect(x0, y0 + Math.floor(h / 2), x0 + w - 1, y0 + Math.floor(h / 2), frame);
    set(x0, y0, 'Wh'); if (o.sill !== false) rect(x0 - 2, y0 + h, x0 + w + 1, y0 + h, bMix(frame, '#ffffff', .25));
    if (o.flowers) for (let x = x0 - 1; x <= x0 + w; x += 2) { set(x, y0 + h - 1, o.flowers); set(x, y0 + h + 1, '#4f8a3a'); } };
  const door = (cx, yB, w, h, c = '#5a3a22', o = {}) => { const x0 = Math.round(cx - w / 2), x1 = x0 + w - 1, y0 = yB - h + 1, fr = o.frame || bMix(c, '#1a1420', .35);
    rect(x0 - 1, y0 - 1, x1 + 1, yB, fr); rect(x0, y0, x1, yB, c);
    if (o.arch) { set(x0, y0, fr); set(x1, y0, fr); }
    if (w >= 8) rect(Math.round(cx), y0, Math.round(cx), yB, fr);
    for (let y = y0 + 2; y < yB; y += 3) { set(x0 + 1, y, bMix(c, '#ffffff', .12)); }
    set(w >= 8 ? Math.round(cx) - 2 : x1 - 1, y0 + Math.round(h * .55), '#f2c14e'); if (w >= 8) set(Math.round(cx) + 1, y0 + Math.round(h * .55), '#f2c14e'); };
  const steps = (x0, x1, yB, n = 2, c = '#a8a090') => { for (let i = 0; i < n; i++) { rect(x0 - i * 2, yB - (n - 1 - i) * 2 - 1, x1 + i * 2, yB - (n - 1 - i) * 2, i % 2 ? c : bMix(c, '#ffffff', .15)); } };
  const base = (x0, x1, yB, h = 3, c = '#8f8a7e') => { rect(x0, yB - h + 1, x1, yB, c); for (let x = x0 + 2; x < x1; x += 5) set(x, yB - h + 1, bMix(c, '#1a1420', .22)); };
  const sign = (x0, y0, w, h, c = '#c89a5a') => { rect(x0, y0, x0 + w - 1, y0 + h - 1, c); rect(x0, y0 + h - 1, x0 + w - 1, y0 + h - 1, bMix(c, '#1a1420', .3)); rect(x0, y0, x0 + w - 1, y0, bMix(c, '#ffffff', .25)); };
  const flag = (x, yB, h, c, wave = 0) => { rect(x, yB - h, x, yB, '#5a4a3a'); poly([[x + 1, yB - h], [x + 7, yB - h + 2 + wave], [x + 1, yB - h + 5]], c); set(x, yB - h - 1, '#f2c14e'); };
  const chimney = (x0, y0, w, h, c = '#8a5a44') => { rect(x0, y0, x0 + w - 1, y0 + h - 1, c); rect(x0 - 1, y0, x0 + w, y0 + 1, bMix(c, '#1a1420', .3)); for (let y = y0 + 3; y < y0 + h; y += 3) rect(x0, y, x0 + w - 1, y, bMix(c, '#1a1420', .18)); };
  return { W, H, G, set, get, rect, ell, line, poly, roof, wall, win, door, steps, base, sign, flag, chimney };
}
// 描邊：外圍一圈墨色（和人物、怪物一致）
function bldOutline(G){ const H = G.length, W = G[0].length, O = G.map(r => r.slice());
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!G[y][x] && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => G[y + b] && G[y + b][x + a])) O[y][x] = BLD_INK;
  return O; }
const bg = n => Math.max(8, Math.round(n / SPR_SCALE));   // 世界單位 → 造型格數
// ---- 各建築畫法（P 是 painter；格子大小由建築在地圖上的大小換算） ----
const BLD_ART = {
  guild(P){ const { W, H } = P, eave = Math.round(H * .36);
    P.wall(4, eave, W - 5, H - 4, '#ead8ac', 'plaster');
    [4, Math.round(W * .3), Math.round(W * .7), W - 5].forEach(x => P.rect(x - 1, eave, x, H - 4, '#6a4428'));   // 木頭骨架
    P.rect(4, Math.round(H * .64), W - 5, Math.round(H * .64) + 1, '#6a4428');
    P.base(3, W - 4, H - 1, 4);
    P.roof(1, W - 2, 3, eave - 1, '#4a78b0', { top:.36 });
    P.win(Math.round(W * .32) + 3, 8, 6, 6, '#3a5a80');   // 屋頂老虎窗
    P.win(Math.round(W * .62) - 4, 8, 6, 6, '#3a5a80');
    P.win(9, eave + 7, 8, 9); P.win(W - 18, eave + 7, 8, 9);
    P.win(9, Math.round(H * .64) + 6, 8, 9, '#6a4428', { flowers:'#ff7b7b' }); P.win(W - 18, Math.round(H * .64) + 6, 8, 9, '#6a4428', { flowers:'#f2c14e' });
    P.door(W / 2, H - 5, 14, 18, '#7a4a28', { arch:true });
    const sx = Math.round(W / 2) - 10; P.sign(sx, eave + 4, 21, 11, '#2f4f78');   // 公會招牌：交叉的劍
    P.line(sx + 5, eave + 6, sx + 15, eave + 12, '#e8ecf2'); P.line(sx + 15, eave + 6, sx + 5, eave + 12, '#e8ecf2'); P.set(sx + 10, eave + 9, '#f2c14e'); P.rect(sx + 4, eave + 12, sx + 6, eave + 12, '#f2c14e'); P.rect(sx + 14, eave + 12, sx + 16, eave + 12, '#f2c14e');
    P.flag(Math.round(W / 2), 6, 6, '#f2c14e'); },
  temple(P){ const { W, H } = P, cx = Math.round(W / 2), st = '#e8e2d2', stD = '#c9c1ac', hall = Math.round(H * .42);
    // 鐘塔
    P.wall(cx - 9, 16, cx + 9, hall + 2, st, 'stone'); P.roof(cx - 11, cx + 11, 5, 15, '#5a8ab8', { top:.0, tiles:false });
    P.rect(cx - 4, 20, cx + 4, 27, '#3a3450'); P.ell(cx, 24, 3, 3, '#f2c14e'); P.set(cx, 21, '#3a3450');   // 鐘
    P.rect(cx, 0, cx, 5, '#f2c14e'); P.rect(cx - 2, 2, cx + 2, 2, '#f2c14e');   // 塔頂的記號
    // 主殿＋三角山牆
    P.wall(3, hall + 10, W - 4, H - 6, st, 'stone');
    P.poly([[0, hall + 11], [cx, hall - 2], [W - 1, hall + 11]], stD); P.poly([[6, hall + 9], [cx, hall + 2], [W - 7, hall + 9]], st);
    P.ell(cx, hall + 6, 3, 2.4, 'W'); P.rect(0, hall + 11, W - 1, hall + 12, stD);
    [8, 20, W - 21, W - 9].forEach(x => { P.rect(x, hall + 13, x + 4, H - 8, '#f6f2e8'); P.rect(x + 3, hall + 13, x + 4, H - 8, stD); P.rect(x - 1, hall + 13, x + 5, hall + 14, stD); P.rect(x - 1, H - 9, x + 5, H - 8, stD); });   // 柱子
    P.door(cx, H - 7, 12, 22, '#8a6a3a', { arch:true, frame:'#b0a68e' });
    P.win(cx - 4, hall + 16, 3, 7, '#b0a68e', { sill:false }); P.win(cx + 2, hall + 16, 3, 7, '#b0a68e', { sill:false });
    P.steps(6, W - 7, H - 1, 3, '#c9c1ac'); },
  mayor(P){ const { W, H } = P, eave = Math.round(H * .4);
    P.chimney(W - 20, 4, 6, 14, '#9a6a54');
    P.wall(4, eave, W - 5, H - 4, '#d8a46a', 'wood'); P.base(3, W - 4, H - 1, 3);
    P.roof(1, W - 2, 6, eave - 1, '#8a4a32', { top:.22 });
    P.win(10, eave + 7, 9, 9, '#6a4428', { flowers:'#ff9ad0' }); P.win(W - 20, eave + 7, 9, 9, '#6a4428', { flowers:'#ff9ad0' });
    // 門廊
    P.rect(Math.round(W / 2) - 12, H - 24, Math.round(W / 2) + 12, H - 22, '#7a4a32'); P.rect(Math.round(W / 2) - 11, H - 21, Math.round(W / 2) - 10, H - 4, '#6a4428'); P.rect(Math.round(W / 2) + 10, H - 21, Math.round(W / 2) + 11, H - 4, '#6a4428');
    P.door(W / 2, H - 4, 10, 15, '#5a3a22');
    P.sign(Math.round(W / 2) - 5, eave + 3, 11, 5, '#f2e2b0'); P.rect(Math.round(W / 2) - 3, eave + 5, Math.round(W / 2) + 3, eave + 5, '#7a4a32'); },
  smith(P){ const { W, H } = P, eave = Math.round(H * .34), st = '#7a7470';
    P.chimney(W - 18, 0, 9, 24, '#5a504a');
    P.wall(4, eave, W - 5, H - 4, st, 'stone'); P.base(3, W - 4, H - 1, 3, '#5a5450');
    P.roof(1, W - 2, 8, eave - 1, '#4a4448', { top:.3 });
    // 敞開的爐口
    const fx = 8, fy = eave + 10; P.rect(fx - 1, fy - 1, fx + 18, H - 5, '#3a3430'); P.rect(fx, fy, fx + 17, H - 5, '#1e1a1a');
    P.rect(fx + 3, H - 12, fx + 14, H - 6, '#c0563f'); P.rect(fx + 5, H - 11, fx + 12, H - 7, '#ffb347'); P.rect(fx + 7, H - 10, fx + 10, H - 8, '#fff0a0');
    // 鐵砧
    const ax = W - 24; P.rect(ax, H - 13, ax + 12, H - 11, '#5a5a66'); P.rect(ax + 3, H - 10, ax + 9, H - 8, '#4a4a56'); P.rect(ax + 1, H - 7, ax + 11, H - 5, '#4a4a56'); P.set(ax + 1, H - 13, '#9aa0b0');
    P.win(W - 22, eave + 7, 7, 6, '#3a3430');
    P.sign(Math.round(W / 2) - 3, eave + 3, 11, 7, '#c89a5a'); P.rect(Math.round(W / 2) - 1, eave + 5, Math.round(W / 2) + 5, eave + 6, '#5a5a66'); P.rect(Math.round(W / 2) + 1, eave + 7, Math.round(W / 2) + 2, eave + 8, '#6a4428'); },
  arena(P){ const { W, H } = P, cx = W / 2, st = '#b8a67e', stD = '#8a7a5a';
    P.ell(cx, 16, W / 2 - 2, 11, stD); P.ell(cx, 16, W / 2 - 6, 8, '#e0c890');   // 上面看得到沙地
    for (let k = 0; k < 6; k++) P.set(cx - 10 + k * 4, 14 + (k % 2), '#c8b078');
    P.rect(2, 16, W - 3, H - 4, st); P.ell(cx, H - 10, W / 2 - 2, 8, st);
    for (let y = 22; y < H - 4; y += 5) P.rect(2, y, W - 3, y, stD);
    [8, Math.round(cx) - 4, W - 16].forEach((x, i) => { P.rect(x, 26, x + 7, 36, '#3a2a1e'); P.ell(x + 3.5, 26, 3.5, 3, '#3a2a1e'); });   // 拱門
    P.rect(Math.round(cx) - 5, H - 18, Math.round(cx) + 5, H - 4, '#3a2a1e'); P.ell(cx, H - 18, 5, 4, '#3a2a1e');
    P.flag(4, 10, 8, '#c0303a'); P.flag(W - 8, 10, 8, '#3f6ea0', 1); P.flag(Math.round(cx), 4, 6, '#f2c14e'); },
  tavern(P){ const { W, H } = P, eave = Math.round(H * .3);
    P.wall(3, eave, W - 4, H - 4, '#5a86b8', 'wood'); P.base(2, W - 3, H - 1, 3);
    P.rect(3, Math.round(H * .6), W - 4, Math.round(H * .6) + 1, '#3a5a80');
    P.roof(0, W - 1, 4, eave - 1, '#3a4a6a', { top:.2 });
    P.win(7, eave + 6, 7, 8, '#2f4f78'); P.win(W - 15, eave + 6, 7, 8, '#2f4f78');
    P.door(W / 2 + 4, H - 4, 10, 15, '#6a4428');
    // 啤酒杯招牌（從牆上伸出來）
    P.rect(1, Math.round(H * .62), 9, Math.round(H * .62), '#5a4a3a'); P.sign(1, Math.round(H * .62) + 2, 10, 10, '#f2e2b0');
    P.rect(3, Math.round(H * .62) + 4, 7, Math.round(H * .62) + 10, '#f2c14e'); P.rect(3, Math.round(H * .62) + 4, 7, Math.round(H * .62) + 5, '#ffffff'); P.rect(8, Math.round(H * .62) + 6, 8, Math.round(H * .62) + 8, '#f2c14e');
    P.rect(3, H - 12, 10, H - 4, '#8a5a3a'); P.rect(3, H - 9, 10, H - 9, '#5a3a22'); P.rect(3, H - 6, 10, H - 6, '#5a3a22'); },   // 木桶
  stage(P){ const { W, H } = P, top = Math.round(H * .48);
    // 紅色布幕＋彩旗
    P.rect(4, 6, W - 5, top, '#a83040'); for (let x = 6; x < W - 5; x += 5) P.rect(x, 8, x, top, '#8a2434');
    P.rect(2, 4, W - 3, 7, '#f2c14e'); P.rect(2, 4, 3, top, '#6a4428'); P.rect(W - 4, 4, W - 3, top, '#6a4428');
    for (let x = 5, k = 0; x < W - 5; x += 6, k++) P.poly([[x, 8], [x + 5, 8], [x + 2.5, 12]], ['#ff7b7b', '#59a8ff', '#6fcf97', '#f2c14e'][k % 4]);
    // 木頭舞台
    P.rect(0, top + 1, W - 1, top + 3, '#d8a46a'); P.wall(1, top + 4, W - 2, H - 3, '#a8784a', 'wood'); P.steps(Math.round(W / 2) - 6, Math.round(W / 2) + 6, H - 1, 2, '#c8935a');
    P.rect(4, top - 6, 5, top, '#3a3a40'); P.ell(4.5, top - 7, 2, 1.5, '#5a5a66'); },   // 麥克風架
  inn(P){ const { W, H } = P, eave = Math.round(H * .3);
    P.chimney(5, 2, 5, 12, '#9a6a54');
    P.wall(3, eave, W - 4, H - 4, '#f0dcc0', 'plaster'); P.base(2, W - 3, H - 1, 3);
    P.rect(3, Math.round(H * .6), W - 4, Math.round(H * .6) + 1, '#8a4a32');
    P.roof(0, W - 1, 4, eave - 1, '#c0563f', { top:.2 });
    P.win(7, eave + 6, 7, 8, '#8a4a32', { flowers:'#ff7b7b' }); P.win(W - 15, eave + 6, 7, 8, '#8a4a32', { flowers:'#ff7b7b' });
    P.door(W / 2, H - 4, 10, 15, '#7a4a28');
    const sx = Math.round(W / 2) - 7; P.sign(sx, Math.round(H * .6) + 3, 15, 8, '#f2e2b0');   // 床的招牌
    P.rect(sx + 3, Math.round(H * .6) + 6, sx + 11, Math.round(H * .6) + 7, '#59a8ff'); P.rect(sx + 3, Math.round(H * .6) + 5, sx + 5, Math.round(H * .6) + 5, '#ffffff'); P.set(sx + 2, Math.round(H * .6) + 8, '#6a4428'); P.set(sx + 12, Math.round(H * .6) + 8, '#6a4428');
    P.ell(5, Math.round(H * .6) + 6, 1.6, 2, '#ffb347'); P.ell(W - 6, Math.round(H * .6) + 6, 1.6, 2, '#ffb347'); },   // 燈籠
  clinic(P){ const { W, H } = P, eave = Math.round(H * .32);
    P.wall(3, eave, W - 4, H - 4, '#f4f0e6', 'plaster'); P.base(2, W - 3, H - 1, 3);
    P.roof(0, W - 1, 6, eave - 1, '#5a9a5a', { top:.2 });
    const cx = Math.round(W / 2); P.rect(cx - 6, eave + 3, cx + 6, eave + 13, '#ffffff'); P.rect(cx - 1, eave + 5, cx + 1, eave + 11, '#4aa04a'); P.rect(cx - 4, eave + 7, cx + 4, eave + 9, '#4aa04a');   // 綠十字
    P.win(6, H - 22, 8, 8, '#4a7a4a'); [[7, '#ff7b7b'], [10, '#59a8ff'], [13, '#6fcf97']].forEach(([x, c]) => { P.rect(x, H - 17, x + 1, H - 15, c); P.set(x, H - 18, '#ffffff'); });   // 窗台上的藥瓶
    P.door(W - 11, H - 4, 9, 14, '#4a7a4a'); },
  house(P, o){ const { W, H } = P, eave = Math.round(H * .4), shop = o && o.shop;
    if (!shop) P.chimney(W - 13, 2, 5, 10, '#9a6a54');
    P.wall(4, eave, W - 5, H - 4, shop ? '#c8906a' : '#b88a62', 'wood'); P.base(3, W - 4, H - 1, 3);
    P.roof(1, W - 2, 4, eave - 1, shop ? '#a8604a' : '#7a5040', { top:.22 });
    P.win(8, eave + 6, 7, 7, '#6a4428', { flowers:shop ? null : '#ff9ad0' });
    P.door(W - 15, H - 4, 8, 13, '#6a4428');
    if (shop) { const c = shop; for (let x = 3; x < W - 3; x++) P.rect(x, eave + 1, x, eave + 4, Math.floor((x - 3) / 4) % 2 ? '#ffffff' : c);   // 條紋遮雨棚
      for (let x = 3; x < W - 3; x += 4) P.set(x + 2, eave + 5, c);
      P.rect(6, H - 12, 18, H - 9, '#8a5a3a'); [[7, '#ff7b7b'], [10, '#f2c14e'], [13, '#6fcf97'], [16, '#ffb347']].forEach(([x, c2]) => P.rect(x, H - 14, x + 1, H - 13, c2)); } },   // 攤子上的貨
  // 你的事務所：外觀跟著階段變氣派；惡名高時變成地下風格
  office(P, o){ const { W, H } = P, st = o.stage || 0, dark = o.dark, eave = Math.round(H * .36);
    const roofC = dark ? '#4a3a5a' : st >= 2 ? '#d8a02e' : '#c99a2e', wallC = dark ? '#6a6070' : st >= 3 ? '#f4ead2' : '#e8d2a0', trim = dark ? '#3a2a3a' : st >= 2 ? '#a83040' : '#7a4a28';
    if (st >= 3) { P.wall(Math.round(W / 2) - 8, 6, Math.round(W / 2) + 8, eave, wallC, dark ? 'stone' : 'plaster'); P.roof(Math.round(W / 2) - 10, Math.round(W / 2) + 10, 0, 7, roofC, { top:0, tiles:false }); P.win(Math.round(W / 2) - 2, 11, 4, 6, trim); }
    P.wall(4, eave, W - 5, H - 4, wallC, dark ? 'stone' : st >= 3 ? 'stone' : 'plaster'); P.base(3, W - 4, H - 1, 4, dark ? '#4a4450' : '#8f8a7e');
    P.roof(1, W - 2, st >= 3 ? 9 : 5, eave - 1, roofC, { top:.32 });
    if (st >= 2) P.rect(1, eave, W - 2, eave + 1, trim);
    // 大招牌：星星
    const sx = Math.round(W / 2) - 13; P.sign(sx, eave + 4, 27, 11, dark ? '#2a2030' : '#fff6d0'); P.rect(sx, eave + 4, sx + 26, eave + 4, trim);
    const sc = dark ? '#c04a6a' : '#e0a020', cy = eave + 9, cx = Math.round(W / 2);
    P.poly([[cx, cy - 4], [cx + 1.2, cy - 1], [cx + 4.5, cy - 1], [cx + 1.8, cy + 1], [cx + 3, cy + 4.5], [cx, cy + 2.4], [cx - 3, cy + 4.5], [cx - 1.8, cy + 1], [cx - 4.5, cy - 1], [cx - 1.2, cy - 1]], sc);
    P.win(8, eave + 8, 8, 9, trim); P.win(W - 17, eave + 8, 8, 9, trim);
    P.win(8, Math.round(H * .7), 8, 9, trim, { flowers:dark ? null : '#ff7b7b' }); P.win(W - 17, Math.round(H * .7), 8, 9, trim, { flowers:dark ? null : '#ff7b7b' });
    P.door(W / 2, H - 5, 14, 19, dark ? '#2a2030' : '#7a4a28', { arch:true });
    // 每升一個階段多一面旗
    const fc = dark ? '#5a1a2a' : '#a83040';
    for (let i = 0; i < st; i++) { const x = i % 2 ? W - 22 - (i >> 1) * 5 : 20 + (i >> 1) * 5; P.rect(x, eave + 20, x + 3, eave + 30, fc); P.set(x + 1, eave + 31, fc); P.set(x + 2, eave + 31, fc); P.set(x + 1, eave + 23, '#f2c14e'); P.set(x + 2, eave + 23, '#f2c14e'); }
    if (st >= 4 && !dark) P.flag(Math.round(W / 2), 2, 0, '#f2c14e');
    if (dark) { P.set(10, eave + 3, '#2a2030'); P.set(W - 12, eave + 6, '#2a2030'); P.line(W - 10, H - 20, W - 7, H - 14, '#4a4450'); } },
  // ---- 周邊與遠方地圖的小東西 ----
  cottage(P, o){ const { W, H } = P, eave = Math.round(H * .42);
    P.wall(3, eave, W - 4, H - 2, o.wall || '#b88a62', 'wood'); P.roof(1, W - 2, 2, eave - 1, o.roof || '#c0563f', { top:.2 });
    P.win(5, eave + 3, 4, 4, '#6a4428', { sill:false }); P.door(W - 8, H - 2, 5, 8, '#6a4428'); },
  tree(P){ const { W, H } = P, cx = W / 2;
    P.rect(cx - 2, H - 9, cx + 1, H - 1, '#6a4428'); P.set(cx - 3, H - 1, '#6a4428'); P.set(cx + 2, H - 1, '#6a4428');
    P.ell(cx, H * .42, W / 2 - 1, H * .36, '#2f6a2c'); P.ell(cx - 3, H * .5, W / 2 - 5, H * .26, '#2a5e27'); P.ell(cx - 2, H * .32, W / 2 - 6, H * .2, '#3f8a3a');
    P.set(cx - 5, H * .26, '#6fbf5a'); P.set(cx - 4, H * .26, '#6fbf5a'); P.set(cx - 5, H * .26 + 1, '#6fbf5a'); P.set(cx + 4, H * .5, '#1f4a1d'); P.set(cx + 5, H * .5, '#1f4a1d'); },
  rock(P){ const { W, H } = P; P.ell(W / 2, H / 2 + 1, W / 2 - 1, H / 2 - 1, '#8a7c64'); P.ell(W / 2 - 2, H / 2 - 1, W / 2 - 5, H / 2 - 3, '#a8987a'); P.set(4, 3, '#cfc0a0'); P.set(5, 3, '#cfc0a0'); P.line(W / 2 + 2, H / 2, W / 2 + 4, H - 3, '#6d6250'); },
  castle(P){ const { W, H } = P, st = '#d9d4c4', stD = '#b0a890', cx = Math.round(W / 2);
    P.wall(6, 30, W - 7, H - 2, stD, 'stone');   // 外牆
    for (let x = 6; x < W - 6; x += 6) P.rect(x, 27, x + 3, 30, stD);
    P.wall(cx - 22, 14, cx + 22, H - 10, st, 'stone');   // 主堡
    for (let x = cx - 22; x < cx + 22; x += 6) P.rect(x, 11, x + 3, 14, st);
    [[2, 18, 16], [W - 18, 18, 16], [cx - 8, 0, 16]].forEach(([x, y, w]) => { P.wall(x, y + 9, x + w - 1, H - 2 - (x === cx - 8 ? 20 : 0), st, 'stone'); P.roof(x - 1, x + w, y, y + 8, '#5a7aa8', { top:0, tiles:false }); P.win(x + w / 2 - 2, y + 14, 3, 5, '#7a7060', { sill:false }); });
    P.flag(cx, 0, 0, '#c0563f'); P.rect(cx, 0, cx, 1, '#5a4a3a');
    P.door(cx, H - 3, 14, 18, '#5a3a22', { arch:true, frame:'#7a7060' }); P.rect(cx - 6, H - 20, cx + 6, H - 19, '#3a3430');
    P.win(cx - 14, 24, 4, 6, '#7a7060', { sill:false }); P.win(cx + 11, 24, 4, 6, '#7a7060', { sill:false });
    P.rect(cx - 14, 36, cx - 11, 46, '#c0563f'); P.rect(cx + 11, 36, cx + 14, 46, '#c0563f'); P.set(cx - 13, 39, '#f2c14e'); P.set(cx + 12, 39, '#f2c14e'); },
  darkcastle(P){ const { W, H } = P, st = '#2e2238', stD = '#1e1428', cx = Math.round(W / 2);
    P.wall(6, 30, W - 7, H - 2, st, 'stone');
    [[2, 12, 14], [W - 16, 12, 14], [cx - 8, 0, 16]].forEach(([x, y, w]) => { P.wall(x, y + 10, x + w - 1, H - 2, st, 'stone'); P.poly([[x - 1, y + 10], [x + w / 2, y], [x + w, y + 10]], '#4a2a5a'); P.win(x + w / 2 - 1, y + 16, 2, 4, stD, { sill:false }); });
    for (let x = 6; x < W - 6; x += 6) P.rect(x, 27, x + 3, 30, st);
    P.rect(cx - 7, H - 20, cx + 7, H - 2, '#100a16'); P.ell(cx, H - 20, 7, 5, '#100a16');
    for (let x = cx - 6; x <= cx + 6; x += 3) P.rect(x, H - 14, x, H - 11, '#8a8090');   // 鐵閘
    P.ell(cx - 3, 22, 1.4, 1, '#ff4a6a'); P.ell(cx + 3, 22, 1.4, 1, '#ff4a6a'); },
  mine(P){ const { W, H } = P; P.ell(W / 2, H, W / 2 - 1, H - 2, '#5a4e44'); P.ell(W / 2, H, W / 2 - 5, H - 6, '#1a1612');
    P.rect(4, 4, 5, H - 1, '#7a5a3a'); P.rect(W - 6, 4, W - 5, H - 1, '#7a5a3a'); P.rect(3, 3, W - 4, 5, '#8a6a44'); P.set(W / 2, 8, '#ffb347'); P.set(W / 2, 9, '#ffd678'); },
  mountain(P){ const { W, H } = P; P.poly([[0, H - 1], [W / 2, 1], [W - 1, H - 1]], '#a8b4c0'); P.poly([[W / 2, 1], [W - 1, H - 1], [W / 2 + 4, H - 1]], '#8a96a6');
    P.poly([[W / 2 - 9, 17], [W / 2, 1], [W / 2 + 9, 17], [W / 2 + 4, 14], [W / 2, 18], [W / 2 - 4, 13]], '#ffffff'); },
};
// mode：day / night / late（深夜窗戶變暗）
const WIN_C = { day:['#8cc0e0', '#e8f6ff'], night:['#ffd678', '#fff2c0'], late:['#a8834a', '#c8a060'] };
function bldCanvas(kind, gw, gh, mode = 'day', opt){
  const key = kind + '|' + gw + 'x' + gh + '|' + mode + '|' + (opt ? JSON.stringify(opt) : ''); let cv = BLD_CACHE.get(key); if (cv) return cv;
  const P = bldPainter(gw, gh); BLD_ART[kind](P, opt || {});
  const O = bldOutline(P.G), wc = WIN_C[mode] || WIN_C.day;
  cv = document.createElement('canvas'); cv.width = gw + 2; cv.height = gh + 2; const g = cv.getContext('2d');
  O.forEach((row, y) => row.forEach((c, x) => { if (!c) return; g.fillStyle = c === 'W' ? wc[0] : c === 'Wh' ? wc[1] : c; g.fillRect(x + 1, y + 1, 1, 1); }));
  // 晚上：另外做一張「燈光層」（窗戶＋一圈淡淡的光暈），等夜色蓋上去之後再補畫，窗戶才亮得起來
  if (mode !== 'day') { const L = document.createElement('canvas'); L.width = cv.width; L.height = cv.height; const lg = L.getContext('2d'), isW = (x, y) => O[y] && (O[y][x] === 'W' || O[y][x] === 'Wh'); let any = 0;
    lg.fillStyle = mode === 'late' ? 'rgba(255,190,100,.12)' : 'rgba(255,200,110,.22)';
    O.forEach((row, y) => row.forEach((c, x) => { if (!isW(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2], [1, 1], [-1, 1], [1, -1], [-1, -1]].some(([a, b]) => isW(x + a, y + b))) lg.fillRect(x + 1, y + 1, 1, 1); }));
    O.forEach((row, y) => row.forEach((c, x) => { if (isW(x, y)) { any = 1; lg.fillStyle = c === 'Wh' ? wc[1] : wc[0]; lg.fillRect(x + 1, y + 1, 1, 1); } }));
    if (any) cv.lit = L; }
  BLD_CACHE.set(key, cv); return cv;
}
// v17.32：斜角建築圖（ART.bld）。'W'／'Wh' 是窗戶，依白天／晚上／深夜上色；晚上另外做燈光層
const ISO_CACHE = new Map();
function isoCanvas(name, mode){ const key = name + '|' + mode; let cv = ISO_CACHE.get(key); if (cv) return cv;
  const B = ART.bld[name], wc = WIN_C[mode] || WIN_C.day, isW = (x, y) => x >= 0 && y >= 0 && x < B.w && y < B.h && (B.px[y * B.w + x] === ART.bch[0] || B.px[y * B.w + x] === ART.bch[1]);
  cv = document.createElement('canvas'); cv.width = B.w; cv.height = B.h; const g = cv.getContext('2d');
  for (let i = 0; i < B.px.length; i++) { const ch = B.px[i]; if (ch === ' ') continue; const c = ART.bpal[ART.bch.indexOf(ch)]; g.fillStyle = c === 'W' ? wc[0] : c === 'Wh' ? wc[1] : c; g.fillRect(i % B.w, Math.floor(i / B.w), 1, 1); }
  if (mode !== 'day') { const L = document.createElement('canvas'); L.width = B.w; L.height = B.h; const lg = L.getContext('2d'); let any = 0;
    lg.fillStyle = mode === 'late' ? 'rgba(255,190,100,.12)' : 'rgba(255,200,110,.22)';
    for (let y = 0; y < B.h; y++) for (let x = 0; x < B.w; x++) if (!isW(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2], [1, 1], [-1, 1], [1, -1], [-1, -1]].some(([a, b]) => isW(x + a, y + b))) lg.fillRect(x, y, 1, 1);
    for (let y = 0; y < B.h; y++) for (let x = 0; x < B.w; x++) if (isW(x, y)) { any = 1; lg.fillStyle = B.px[y * B.w + x] === ART.bch[1] ? wc[1] : wc[0]; lg.fillRect(x, y, 1, 1); }
    if (any) cv.lit = L; }
  ISO_CACHE.set(key, cv); return cv; }
// 地基角（ax, ay）放在世界座標 (wx, wy)；和人物一樣 1 格＝1 世界單位、螢幕上整數倍放大
function drawIso(c, name, wx, wy, mode){ const B = ART.bld[name], cv = isoCanvas(name, mode), t = c.getTransform(), p = Math.max(1, Math.round(t.a));
  const sx = Math.round(t.a * wx + t.e) - B.ax * p, sy = Math.round(t.d * wy + t.f) - B.ay * p;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false; c.drawImage(cv, sx, sy, B.w * p, B.h * p); c.restore();
  if (cv.lit) BLD_LIT.push([cv.lit, sx, sy, B.w * p, B.h * p]); }
// 門前的石板小路：從門口往右下（斜角的正前方，建築正面朝右）延伸到人行道，寬度和門一樣
// 門口沿牆的方向是 (+1, -½)，往前的方向是 (+1, +½)；len＝門口到人行道的高度差
const PATH_CACHE = new Map();
function pathCanvas(w, len){ const key = w + '|' + len; let cv = PATH_CACHE.get(key); if (cv) return cv;
  const x0 = -Math.ceil(w / 2) - 1, x1 = Math.ceil(w / 2) + len * 2 + 2, y0 = -Math.ceil(w / 4) - 1;
  cv = document.createElement('canvas'); cv.width = x1 - x0; cv.height = len - y0 + 1; cv.ox = -x0; cv.oy = -y0; const g = cv.getContext('2d');
  for (let y = y0; y <= len; y++) for (let x = x0; x < x1; x++) { const t = (x + 2 * y) / 2, u = (x - 2 * y) / 2;
    if (u < -w / 2 || u >= w / 2 || t < 0) continue;
    g.fillStyle = u < -w / 2 + 1 || u >= w / 2 - 1 ? '#a8987a' : (Math.floor(t / 3) % 2 ? '#d4c6a6' : '#c8b898'); g.fillRect(x - x0, y - y0, 1, 1); }
  PATH_CACHE.set(key, cv); return cv; }
function isoPath(x, y, len, w){ const cv = pathCanvas(Math.max(3, w || 5), Math.round(len)), t = ctx.getTransform(), p = Math.max(1, Math.round(t.a));
  const sx = Math.round(t.a * x + t.e) - cv.ox * p, sy = Math.round(t.d * y + t.f) - cv.oy * p;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.drawImage(cv, sx, sy, cv.width * p, cv.height * p); ctx.restore(); }
// 把造型畫進世界座標的矩形 [x, y, w, h]：底邊置中對齊，像素對齊（和人物同一個放大倍數）
function drawBld(c, kind, x, y, w, h, mode, opt){
  // 建築要照地圖上的實際大小（不像人物取整數倍），否則相鄰的房子會疊在一起；邊緣對齊到螢幕像素
  const gw = bg(w), gh = bg(h), cv = bldCanvas(kind, gw, gh, mode, opt), t = c.getTransform(), q = t.a * w / gw;
  const L = Math.round(t.a * x + t.e), R = Math.round(t.a * (x + w) + t.e), B = Math.round(t.d * (y + h) + t.f), T = Math.round(B - (gh + 2) * q * t.d / t.a), px = Math.max(1, Math.round(q));
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false;
  c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(L + 2 * px, B - px, R - L - px, 3 * px);   // 影子
  c.drawImage(cv, L - Math.round(q), T + Math.round(q), R - L + 2 * Math.round(q), B - T); c.restore();
  if (cv.lit) BLD_LIT.push([cv.lit, L - Math.round(q), T + Math.round(q), R - L + 2 * Math.round(q), B - T]);
}
// 地面：預先畫好的整張村子／周邊地面（小雜點、石板路），每張圖只畫一次
const GROUND_CACHE = {};
function groundCanvas(key, paint){ if (GROUND_CACHE[key]) return GROUND_CACHE[key]; const cv = document.createElement('canvas'); cv.width = 360; cv.height = 270; const g = cv.getContext('2d'); paint(g); GROUND_CACHE[key] = cv; return cv; }
function speckle(g, x0, y0, w, h, cols, n, seed = 1, sz = 1){ let s = seed * 9301 + 49297; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280; for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.fillRect(Math.floor(x0 + r() * w), Math.floor(y0 + r() * h), sz, sz); } }
function vilGround(){ return groundCanvas('vil', g => {
  g.fillStyle = '#6f9a48'; g.fillRect(0, 0, 360, 270);
  speckle(g, 0, 0, 360, 270, ['#7eab52', '#5f8a3e', '#86b65a'], 900, 3);
  for (let i = 0; i < 60; i++) { const x = (i * 97) % 356, y = (i * 61) % 266; if (y > 110 && y < 186) continue; g.fillStyle = '#4f7a34'; g.fillRect(x, y + 1, 1, 2); g.fillRect(x + 2, y, 1, 3); g.fillRect(x + 4, y + 1, 1, 2); }   // 草叢
  [[30, 108, '#ff9ad0'], [150, 104, '#f2c14e'], [214, 106, '#ffffff'], [70, 190, '#ff7b7b'], [172, 252, '#f2c14e'], [340, 108, '#ff9ad0']].forEach(([x, y, c]) => { g.fillStyle = c; g.fillRect(x, y, 1, 1); g.fillRect(x + 3, y + 2, 1, 1); g.fillRect(x - 2, y + 3, 1, 1); });
  // 大路：石板
  g.fillStyle = '#b89a6e'; g.fillRect(0, 116, 360, 66); g.fillStyle = '#a3865c'; g.fillRect(0, 116, 360, 2); g.fillRect(0, 180, 360, 2);
  for (let y = 120, r = 0; y < 178; y += 6, r++) for (let x = (r % 2) * 5; x < 360; x += 10) { g.fillStyle = (x + y) % 3 ? '#c4a77a' : '#bfa274'; g.fillRect(x + 1, y + 1, 8, 4); }
  speckle(g, 0, 118, 360, 62, ['#9a7c54', '#d2b68a'], 160, 7);
  // 通往各棟建築的小徑
  [[40, 98], [115, 100], [187, 98], [260, 98], [329, 98]].forEach(([x, y]) => { g.fillStyle = '#a8875e'; g.fillRect(x - 5, y, 10, 116 - y); g.fillStyle = '#b89a6e'; g.fillRect(x - 4, y, 8, 116 - y); });
}); }
function outGround(){ return groundCanvas('out', g => {
  g.fillStyle = '#4a7a3f'; g.fillRect(0, 0, 360, 270); speckle(g, 0, 0, 360, 212, ['#558a48', '#3f6c35', '#5e9450'], 700, 5);
}); }
// ---- v17.5 街道用的造型 ----
Object.assign(BLD_ART, {
  gate(P){ const { W, H } = P, wd = '#8a5a3a', wdD = '#6a4428';
    P.rect(4, 6, 8, H - 1, wd); P.rect(W - 9, 6, W - 5, H - 1, wd); P.rect(7, 6, 8, H - 1, wdD); P.rect(W - 6, 6, W - 5, H - 1, wdD);   // 柱子
    P.poly([[0, 3], [W - 1, 3], [W - 4, 9], [3, 9]], '#a8704a'); P.rect(2, 3, W - 3, 4, '#c08a5a'); P.rect(6, 11, W - 7, 13, wdD);   // 橫樑
    const sx = Math.round(W / 2) - 11; P.rect(sx + 4, 14, sx + 4, 16, wdD); P.rect(sx + 18, 14, sx + 18, 16, wdD); P.sign(sx, 17, 23, 12, '#f2e2b0');   // 吊牌
    P.rect(sx + 4, 21, sx + 18, 22, '#8a5a3a'); P.rect(sx + 6, 24, sx + 16, 24, '#8a5a3a');
    P.rect(W - 13, 15, W - 11, 15, '#3a3430'); P.ell(W - 12, 19, 2, 2.6, 'W');   // 燈籠
    P.base(1, 12, H - 1, 3); P.base(W - 13, W - 2, H - 1, 3);
    P.rect(11, H - 20, 12, H - 1, wd); P.poly([[3, H - 22], [15, H - 22], [18, H - 19], [15, H - 16], [3, H - 16]], '#c89a5a'); P.rect(6, H - 20, 13, H - 19, wdD); },   // 往周邊的路標
  home(P, o){ const { W, H } = P, own = o.own, eave = Math.round(H * .42), t = own ? 1 : 0;
    const wall = own ? '#f0d4a8' : '#c8b090', roof = own ? '#c0563f' : '#7a7a8a';
    P.chimney(W - 14, 3, 5, 10, '#9a6a54');
    P.wall(4, eave, W - 5, H - 4, wall, t ? 'wood' : 'plaster'); P.base(3, W - 4, H - 1, 3);
    P.roof(1, W - 2, 4, eave - 1, roof, { top:.24 });
    P.win(8, eave + 5, 8, 8, '#6a4428', { flowers:own || o.mar ? '#ff9ad0' : null });
    P.door(W - 16, H - 4, 9, 14, own ? '#a8603a' : '#6a5a4a');
    if (own) { P.rect(W - 7, H - 12, W - 6, H - 4, '#5a4a3a'); P.rect(W - 9, H - 15, W - 4, H - 12, '#3f6ea0'); }   // 自己的信箱
    if (!own) { P.rect(20, eave + 5, 26, eave + 11, '#ffffff'); P.rect(21, eave + 7, 25, eave + 7, '#a0a0a0'); P.rect(21, eave + 9, 24, eave + 9, '#a0a0a0'); }   // 門邊的租屋告示
    if (o.mar) { const hx = W - 16; P.set(hx - 1, eave + 3, '#ff7b7b'); P.set(hx + 1, eave + 3, '#ff7b7b'); P.rect(hx - 1, eave + 4, hx + 1, eave + 4, '#ff7b7b'); P.set(hx, eave + 5, '#ff7b7b'); }   // 門上的小愛心
    if (o.kid) { P.ell(10, H - 6, 2, 2, '#59a8ff'); P.set(9, H - 7, '#ffffff'); P.rect(9, eave + 6, 10, eave + 7, '#f2c14e'); P.rect(13, eave + 9, 14, eave + 10, '#6fcf97'); } },   // 小孩的球、窗上的畫
  lamp(P){ const { W, H } = P, c = Math.floor(W / 2);
    P.rect(c - 1, 8, c, H - 3, '#3a3a46'); P.rect(c - 3, H - 3, c + 2, H - 1, '#3a3a46');
    P.rect(c - 4, 2, c + 3, 3, '#3a3a46'); P.rect(c - 3, 4, c + 2, 8, 'W'); P.set(c - 3, 4, 'Wh'); P.rect(c - 2, 0, c + 1, 1, '#3a3a46'); },
  crate(P){ const { W, H } = P; P.rect(1, 2, W - 2, H - 1, '#b08050'); P.rect(1, 2, W - 2, 3, '#8a5a3a'); P.rect(1, H - 2, W - 2, H - 1, '#8a5a3a'); P.line(2, 4, W - 3, H - 3, '#8a5a3a'); },
  barrel(P){ const { W, H } = P; P.ell(W / 2 - .5, H / 2, W / 2 - 1, H / 2 - 1, '#9a6a3a'); P.rect(1, 4, W - 2, 4, '#5a4a3a'); P.rect(1, H - 5, W - 2, H - 5, '#5a4a3a'); P.set(3, 3, '#c09060'); },
  flowers(P){ const { W, H } = P; P.rect(0, H - 5, W - 1, H - 1, '#8a5a3a'); P.rect(1, H - 7, W - 2, H - 6, '#4f8a3a'); for (let x = 2; x < W - 2; x += 3) { P.set(x, H - 8 - (x % 2), ['#ff7b7b', '#f2c14e', '#ff9ad0', '#ffffff'][x % 4]); P.set(x, H - 7, '#3f7a2a'); } },
  bench(P){ const { W, H } = P; P.rect(1, H - 7, W - 2, H - 6, '#a8704a'); P.rect(1, H - 11, W - 2, H - 10, '#a8704a'); P.rect(3, H - 5, 4, H - 1, '#5a4a3a'); P.rect(W - 5, H - 5, W - 4, H - 1, '#5a4a3a'); },
});
// 遠山（兩層視差），每層預先畫成一長條
const VHILL = {};
function vilHills(k){ if (VHILL[k]) return VHILL[k]; const f = k === 'far' ? .72 : .45, Wd = Math.ceil(WW * (1 - f) + 400), c = document.createElement('canvas'); c.width = Wd; c.height = 110; const g = c.getContext('2d');
  const top = x => k === 'far' ? 52 + Math.sin(x / 47) * 12 + Math.sin(x / 19 + 1) * 6 + Math.sin(x / 7) * 1.5 : 78 + Math.sin(x / 31 + 2) * 7 + Math.sin(x / 13) * 3;
  for (let x = 0; x < Wd; x++) { const t = Math.round(top(x)); g.fillStyle = k === 'far' ? '#8ea8c8' : '#7fae68'; g.fillRect(x, t, 1, 110 - t);
    if (k === 'far' && t < 50) { g.fillStyle = '#eef4fa'; g.fillRect(x, t, 1, 50 - t); }
    if (k === 'near' && x % 9 === 0) { g.fillStyle = '#5f9450'; g.fillRect(x, t + 2, 3, 3); g.fillRect(x + 1, t, 1, 2); } }
  return VHILL[k] = c; }
// 街道地面：後面的草地、人行道、石板路、前面的草邊
let VSTREET = null;
// 斜角鋪面（村子、王都共用）：人行道小菱形磚、路緣石、車道大菱形石板、前面路緣。畫在 g 的 x0～x1，ox 是世界座標的偏移（讓花紋接得起來）
function paveIso(g, x0, x1, ox){ const hash = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return n - Math.floor(n); };
  const iso = (y0, y1, T, cols, line, o2) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const u = (x + ox + o2) / 2 + y, v = (x + ox + o2) / 2 - y, fu = ((u % T) + T) % T, fv = ((v % T) + T) % T;
    g.fillStyle = fu < 1 || fv < 1 ? line : cols[Math.floor(hash(Math.floor(u / T), Math.floor(v / T)) * cols.length)]; g.fillRect(x, y, 1, 1); } };
  const w = x1 - x0;
  iso(V_BASE, V_ROAD - 2, 6, ['#d8ccb0', '#d2c5a8', '#dcd2b8'], '#b8a888', 0);
  g.fillStyle = '#e6dcc4'; g.fillRect(x0, V_BASE, w, 1);   // 人行道後緣
  g.fillStyle = '#c8bca0'; g.fillRect(x0, V_ROAD - 2, w, 1); g.fillStyle = '#9a8c70'; g.fillRect(x0, V_ROAD - 1, w, 1);   // 路緣石：頂面＋側面（厚度）
  iso(V_ROAD, V_ROAD_B, 10, ['#c4a77a', '#bfa274', '#c9ad82', '#b89a6e'], '#9a7c54', 3);
  speckle(g, x0, V_ROAD, w, V_ROAD_B - V_ROAD, ['#a8895e', '#d2b68a'], w / 3, 7);
  g.fillStyle = '#d2c5a8'; g.fillRect(x0, V_ROAD_B - 1, w, 1); g.fillStyle = '#8a7a5e'; g.fillRect(x0, V_ROAD_B, w, 2); }   // 前面的路緣
function vilStreet(){ if (VSTREET) return VSTREET; const c = document.createElement('canvas'); c.width = VW; c.height = VH; const g = c.getContext('2d');
  // v17.32：斜角版。後面草地、人行道（小菱形磚）、路緣石、車道（大菱形石板）、前面路緣與草地
  g.fillStyle = '#6f9a48'; g.fillRect(0, 92, VW, 26); speckle(g, 0, 92, VW, 26, ['#7eab52', '#5f8a3e'], VW / 2, 11);
  paveIso(g, 0, VW, 0);
  g.fillStyle = '#6f9a48'; g.fillRect(0, V_ROAD_B + 2, VW, VH - V_ROAD_B - 2); speckle(g, 0, V_ROAD_B + 2, VW, VH - V_ROAD_B - 2, ['#7eab52', '#5f8a3e', '#86b65a'], VW / 3, 13);
  return VSTREET = c; }
// ================= v17.7：任務作息 =================　§F4 §野-根
// 委託分成「通勤」（每天回家）和「出差」（在外紮營）；村子裡的事務所任務只在固定時段工作。
// 只改作息和畫面，不改數值；成敗在接任務時就決定好了（preRoll），最後一天收工時當場結算。
const TRIP_N = /跨國|出巡|使節|護送公主/;
const SLOT = { endorse:[9, 11], meet:[13, 15], variety:[9, 11], arena:[9, 11], trial:[8, 18], smith:[10, 12], coach:[9, 11], charity:[13, 15],   // v18.8 開發者：表演類縮短成 2 小時（整段照樣放慢）
  banquet:[20, 24], patrol:[20, 26], guardWh:[21, 28], bouncer:[20, 25], graveWatch:[22, 28] };   // v21.17 夜班   // v17.92 開發者：巡邏 20 點到凌晨 2 點（hourOf 24 以後是隔天凌晨）   // 事務所任務的工作時段（v17.86 開發者指定）
const MSG_TALK = ['praise', 'warn', 'cheer', 'scold', 'sorry', 'ask', 'rest', 'supply'];   // v21.49：送補給放第八格（開發者 12/12 草圖）   // v21.02（I2-互）：日常＝傳訊息，他出門在外、你出門跑業務都能傳（聊心事改成約出去）
function mKind(o){
  if (!o) return null;
  if (o.ug) return 'night';   // v17.9：檯面下的案子是夜班
  if (MSPOT[o.ag]) return 'slot';
  if (o.z == null || o.z < 0 || !ZONES[o.z]) return null;
  if (o.boss || o.boss2 || o.ag === 'border' || TRIP_N.test(o.n || '') || o.z >= 2) return 'trip';   // v17.11：王都以後（荒地起）出差
  return 'commute';
}
// 工作的時段 [開始, 結束]
function mWin(o){ const k = mKind(o); if (k === 'night') return [20, 24]; if (o.nite && (k === 'commute' || k === 'trip')) return [20, Math.max(22, Math.min(o.nite === 2 ? 29 : 26, 29.75 - (k === 'commute' ? tGoOf(o) : 0)))];   /* v21.99 檢查員：通勤的要留走回來的時間，6 點換週前到家 */   /* v21.99（編-4b）：夜裡才出來的怪 20:00～02:00、守一夜 20:00～05:00（05:00～06:00 走回來，6 點換週前到家） */ if (k === 'slot') return SLOT[o.ag] || [9, 17]; return k === 'trip' ? [7, 18] : [8, 17.5]; }
const tGoOf = o => o.tGo ?? (missionTGo(H(), o) || 1);
// 現在是哪一段：prep 準備出門／go 出發／work 工作／back 收工回村／home 晚上在村子／camp 營地／slot 時段中／free 時段外
// v18.38（12/1 17:52 開發者「帶藥師進森林的任務跟護送任務一樣，不可以時間到就回家，要直到打完或失敗」）：護送類收工時間到還沒打完就加班（L.ot），一直打到打完或失敗
const escortOT = h => { const o = h.mission, L = o && o.lv; return !!(L && h.act === 'mission' && ((L.ot && !L.done) || wqLead(o) /* §演-7 */ || (h.dlv && h.dlv.k === 'rescue' && L.done && !L.dlvDone) || stHold(h) /* §故-2-3-演：打完停在現場等著問你 */)); };   // v22.05：救到人帶去大門的路上也算加班（不回家、不紮營）
function mPhase(h){
  const o = h.mission; if (h.act !== 'mission' || !o) return null;
  if (escortOT(h)) return 'work';
  if (typeof otOn === 'function' && otOn(h)) return 'work';   // v22.42：加班趕委託，17:30 以後照樣在那一層打（ot.js）
  const k = mKind(o), hr = hourOf(), d = o.days || 1, first = h.actDays >= d || o.reGo === dk();
  if (k === 'slot') {
    const s = SLOT[o.ag]; return !s || (hr >= s[0] - .5 && hr < s[1]) ? 'slot' : 'free';
  }
  if (k === 'night') return hr < 19.75 || hr >= 24 ? 'free' : hr < 20 ? 'nout' : 'nwork';
  if (o.nite && (k === 'commute' || k === 'trip')) { const e = mWin(o)[1];   // v21.99（編-4b）：夜裡的委託：白天照「晚上要上工」自由活動，算好路程出門、20 點開打，收工走回來（檢查員 12/15：不再寫死 19 點出門、回程一小時）
    if (k === 'trip') return hr < 20 ? (first && hr < 7 ? 'prep' : 'camp') : hr < e ? 'work' : 'camp';
    return hr < 20 - tGoOf(o) ? 'free' : hr < 20 ? 'go' : hr < e ? 'work' : !inVil(h) ? 'back' : 'home'; }
  if (k === 'commute' && o.stay) return hr < 7 ? 'camp' : hr < 17.5 ? 'work' : 'camp';   // v21.91：住在獵人小屋
  if (k === 'commute' && hr >= 18.5 && h.ot && h.ot.d === dk() && !inVil(h)) return 'back';   // v22.42（檢查員）：加班收工後半夜還在走回村，算回家中（不寫在家睡覺、不快轉）
  if (k === 'commute') return hr < huntWake(h) /* §新-1a v23.32：開場不回家吃早餐那天，7 點前排的委託也直接去，不掉頭回家 */ ? 'prep' : hr < 8 ? 'go' : hr < 17.5 ? 'work' : hr < 18.5 ? 'back' : 'home';
  if (k === 'trip') return hr < (first ? huntWake(h) : 7) ? (first ? 'prep' : 'camp') : hr < 18 ? 'work' : 'camp';
  return null;
}
const mHome = h => ['prep', 'back', 'home', 'free'].includes(mPhase(h));   // 人在村子裡
// 進度：只在工作時段推進
function mFrac(h){
  const o = h.mission, d = Math.max(1, o.days || 1), [ws, we] = mWin(o), done = d - Math.max(1, h.actDays);
  if (o.hours) { const dl = we - ws, today = clamp(hourOf() - ws, 0, h.actDays <= 1 ? o.endH - ws : dl); return clamp((done * dl + today) / o.hours, 0, 1); }   // v17.8
  const today = mKind(o) ? clamp((hourOf() - ws) / (we - ws), 0, 1) : S.t / DAY_SEC;
  return clamp((done + today) / d, 0, 1);
}
const fmtH = x => { const m = Math.round(x * 60); return `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };   // v21.97：24 小時制補零（07:00）
// 營地：在任務區域的角落
function campPos(z){ if (z >= 1 && typeof OUTPOST !== 'undefined' && OUTPOST[z] && BFRONT[OUTPOST[z]]) { const R = ZONES[z].rect0; return [R[0] + 2 + BFRONT[OUTPOST[z]][0] / 2 - 9, RY1 - 14]; }   // v19.16：有據點的路線住據點
  const [x0, y0, x1, y1] = ZONES[z].rect; return [x0 + 16 + (x1 - x0) * .08, y1 - 14]; }
function drawCamp(now, view){
  try {
    const h = H(); if (mPhase(h) !== 'camp') return; const z = h.mission.z; if (ZONES[z].map !== view) return;
    if (z >= 1 && typeof OUTPOST !== 'undefined' && OUTPOST[z]) return;   // v19.16：住據點，不搭帳篷
    const [cx, cy] = campPos(z), hr = hourOf(), m = hr >= 18.5 || hr < 7 ? 'night' : 'day';
    drawBld(ctx, 'tent', cx - 20, cy - 20, 24, 20, m);
    drawBld(ctx, Math.floor(now / 180) % 2 ? 'fire' : 'fire2', cx + 2, cy - 9, 10, 10, 'night');   // 火焰一律用亮的顏色
  } catch (e) { if (!scnErr++) console.error(e); }
}
// 營地的晚上：勇者傳來一句話（只是聊天，不影響數值）
function campLine(h){
  const o = h.mission, cn = o && o.comp && npc(o.comp), hut = o.z >= 1 && OUTPOST[o.z], L0 = [hut ? `今天就到這裡，在${cbPostN(o.z)}歇著` : '今天就到這裡，生火紮營了', '野外的星星好多', '明天再拚一下', hut ? '這裡的床好硬……' : '睡袋好硬……', `${ZONES[o.z].n}的晚上好冷`];
  if (h.married || (famNoLove(h) && kidHere(h))) L0.push(kidHere(h) ? `${h.child.name}睡了嗎？好想回家` : '不知道家裡還好嗎……');
  if (cn) L0.push(`${cn.name}在烤肉，聞起來好香`, `跟${cn.name}聊到半夜，${cn.name}其實人很好`);
  if (o.win === 0) L0.push('……這次好像有點難', '今天被打得好慘');
  return pickS(L0);
}
// 作息造型：帳篷、營火（火焰用窗戶色，晚上會亮）
Object.assign(BLD_ART, {
  tent(P){ const { W, H } = P; P.poly([[1, H - 1], [Math.round(W / 2), 1], [W - 2, H - 1]], '#c8a060'); P.poly([[Math.round(W / 2), 1], [W - 2, H - 1], [Math.round(W / 2) + 3, H - 1]], '#a8803a');
    P.poly([[Math.round(W / 2) - 4, H - 1], [Math.round(W / 2), H - 9], [Math.round(W / 2) + 4, H - 1]], '#3a2a1e'); P.rect(Math.round(W / 2), 0, Math.round(W / 2), 1, '#5a4a3a'); },
  fire(P){ const { W, H } = P; P.rect(1, H - 3, W - 2, H - 2, '#6a4428'); P.line(1, H - 1, W - 2, H - 4, '#5a3a22'); P.poly([[2, H - 3], [W / 2, 1], [W - 3, H - 3]], 'W'); P.poly([[W / 2 - 2, H - 3], [W / 2, 4], [W / 2 + 2, H - 3]], 'Wh'); },
  fire2(P){ const { W, H } = P; P.rect(1, H - 3, W - 2, H - 2, '#6a4428'); P.line(1, H - 4, W - 2, H - 1, '#5a3a22'); P.poly([[3, H - 3], [W / 2 - 1, 2], [W - 2, H - 3]], 'W'); P.poly([[W / 2 - 2, H - 3], [W / 2 + 1, 5], [W / 2 + 2, H - 3]], 'Wh'); },
});
// ================= v17.8：任務長短依戰力比 =================　§F4
// 委託上寫的天數是「標準天數」（戰力比 1.3 時要做多久）。越強做得越快（最快 1/6），越弱做得越久（最多 1.3 倍）。
// 以工作時數計算，接任務那一刻就決定好；可能第二天中午就收工。只看得出實力的演法才縮短：
const DUR_W = { slay:1, boss:1, rescue:.5, search:.15, probe:.15, escort:0, guard:0 };
// v22.66（12/18 討論決定 9）：找東西、調查的委託，路上要一處一處翻（找 4 處、查 3 個線索），試跑寫「1 週」實際做 2～4 週、他一直想放棄 → 預計多算 1 週（接案時照現在的戰力和要找的東西重算，記在 o.dx）
// v22.69（試跑 v22.68，開發者 12/19「錢以外的都修」）：要打怪的委託（討伐、守衛、救援、護送）一週實際只打得到 3～4 隻（怪要一批一批走過來、還要走路紮營），原本照一週 4 隻算，寫「1 週」常常第 2 週才打完、他就想放棄 → 也多算 1 週（夜裡的委託照晚上算，不加）
const scnX = o => o.dx != null ? o.dx : (o.boss || o.boss2 || o.ag) ? 0 : ['search', 'probe'].includes(scnType(o)) ? 1 : ['slay', 'guard', 'rescue', 'escort'].includes(scnType(o)) && !o.nite && !o.nk && typeof tmKind === 'function' && tmKind(o) === 'open' ? 1 : 0;   /* 限時的照期限寫，不加（檢查員 12/19） */
const dayLen = o => { const w = mWin(o); return w[1] - w[0]; };
// §F1-10 v23.07（方絢 12/21「委託時間重新計算」；Duet v23.06 第 2、3 局：寫 3 週一天就做完）：要打、要找的委託，照真的要打幾隻來估
//   試跑量（v23.06，草原）：每打倒一隻（連走過去、找東西）約 1.1 小時，每往下一層多 0.6 小時；比建議戰力強越多越快（1.6 倍是基準，最快八折、最慢一倍半）
//   工作時段（8:00～17:30）做不完才算到下一週；夜裡的、限時的、魔王、升格考核、護送、守衛照舊
//   第二階段試跑，方絢 12/22「可以」：四局 52 件對照，討伐和救援在深的層沒那麼慢（抓野豬寫 3 週當天做完），每層多 0.3 小時；找東西、調查照舊 0.6
//   v23.10（第一二階段細跑：寫 2～3 週當天就做完；方絢 12/22 選「三個都照建議改」）：草原、森林重新量過（29 件，加細跑 45 件），每區一組 [每隻幾小時, 每深一層多幾小時]，不分種類；荒地以後還沒量，照舊
const MIS_PACE = 1.1, MIS_PACE_C = .6, MIS_PACE_K = .3, MIS_PACE_Z = [[.6, .08], [.95, .12]];
const misPace = o => { const c = clamp(o.cell || 0, 0, 3), Z = MIS_PACE_Z[o.z]; return Z ? Z[0] + Z[1] * c : MIS_PACE + (['slay', 'rescue'].includes(scnType(o)) ? MIS_PACE_K : MIS_PACE_C) * c; };
// 排程上這件還要佔幾週：照隻數估的看 estW（做超過了至少 1 週），其他的照 actDays
const actWk = h => { const o = h.mission; return h.act === 'mission' && o && o.estW && o.d0 != null ? Math.max(1, o.estW - Math.max(0, dk() - o.d0)) : h.actDays; };
const misLvEst = o => typeof lvOk === 'function' && lvOk(o) && ['slay', 'search', 'probe', 'rescue'].includes(scnType(o)) && !o.nite && !o.nk && !o.boss && !o.boss2 && o.ag !== 'exam' && !o.defW && mKind(o) === 'commute' /* 檢查員 9：住營地的遠地委託照舊 */ && typeof tmKind === 'function' && tmKind(o) === 'open';
// §F1-10 v23.07（Duet v23.06 第 2 局 89-31：同一件委託，帶回卡「2 週」、出發前「不限時」、委託頁「約 N 月」）：帶回卡、委託頁、出發前、他說要出發，「要多久」都用這一個
const misLen = (h, o) => { const tk = typeof tmKind === 'function' ? tmKind(o) : null; if (typeof withPerson === 'function' && withPerson(o)) return '做到完'; if (o.nite === 2 && !o.ag) return '一個晚上'; const w = o.qt ? qWant(o) : ''; if (tk === 'timed') return `${w ? w + '・' : ''}限時 ${o.limW || h && qLim(h, o) || Math.max(1, o.days || 1)} 週`; if (w) return w; if (tk === 'open') return scnType(o) === 'guard' ? '守到完' : scnType(o) === 'probe' ? '查清楚為止' : '做完為止';   /* 不寫幾週（方絢 1/2） */ const t = h ? durTxt(h, o) : `${Math.max(1, o.days || 1)} 週`; return /^約/.test(t) ? t : '約 ' + t; };
function durInfo(h, o){
  const k = mKind(o); if (!k || k === 'slot' || k === 'night' || !o.D || o.ag === 'exam') return null;   // 事務所時段任務、升格考核不縮短
  if (misLvEst(o)) { const n = o.lv && !o.lv.w ? o.lv.total || 4 : wqN(o) /* §演-7 */, hrs = n * misPace(o) * clamp(1.6 / Math.max(.1, ratio(h, misD(o) / misPk(o))), .8, 1.5), dl = dayLen(o), days = Math.max(1, Math.ceil((hrs + walkLoss(h, o)) / dl - 1e-6));
    return { base:days, hours:hrs, days, extra:0, endH:mWin(o)[0] + (hrs - (days - 1) * dl), lv:1 }; }   // lv：照隻數估的，週數直接寫整數
  const base = (o.baseDays || o.days || 1) + (o.baseDays ? 0 : scnX(o)), dl = dayLen(o), w = DUR_W[scnType(o)] ?? 1;
  const r = ratio(h, misD(o) / misPk(o)) * compMul(o.comp), sp = clamp(r / 1.3, 1 / 1.3, 6);
  const cap = o.z <= 1 ? 3 * dl : Infinity;   // v17.88 開發者：草原、森林的任務最多 3 個月
  const hours = Math.min(cap, Math.max(2, base * dl * (w / sp + 1 - w))), extra = 0, days = Math.max(1, Math.ceil(hours / dl - 1e-6));   // v17.13：路上的時間不算進任務
  return { base, hours, days, extra, endH:mWin(o)[0] + (hours + extra - (days - 1) * dl) };
}
function mDur(h){ const o = h.mission; if (o && o.tGo == null) o.tGo = missionTGo(h, o); if (!o || o.hours != null) return; const d = durInfo(h, o); if (!d) return;
  o.baseDays = d.base; o.hours = d.hours; o.days = d.days; o.endH = d.endH; o.extra = d.extra; h.actDays = o.limW || d.days; }
const mEnd = o => o.endH ?? mWin(o)[1];
// v21.94（開發者 12/15「修」）：委託卡、出發訊息寫的週數要算進第一天走過去的路（只算不限時的；限時的時間到就收，照原本寫）（森林要走三、四個小時，原本寫「1 週」實際第二週才打完）；任務本身怎麼算不變
const walkLoss = (h, o) => mKind(o) === 'commute' && tmKind(o) === 'open' && !o.nite ? Math.max(0, (o.tGo ?? missionTGo(h, o)) - (mWin(o)[0] - 7)) : 0;   // v21.99：夜裡的委託算好路程提早出門，不吃開工時間
const estDays = (h, it) => { const d = it.kind === 'rest' ? null : durInfo(h, it); return d ? (it.z === 0 && !d.lv && ['escort', 'guard'].includes(scnType(it)) ? 1 : d.days) : it.days || 1; };   // 第二階段試跑，方絢 12/22「可以」：草原的護送、守衛每次都是出門那週做完，排程上寫 1 週（任務本身怎麼算不變）
function durTxt(h, it){ if (it.kind === 'rest') return '1 週'; const d = durInfo(h, it); if (!d) return `${(it.days || 1) + scnX(it)} 週`; if (d.lv) return `${d.days} 週`; const x = Math.round((d.hours + walkLoss(h, it)) / dayLen(it) * 10) / 10; return Math.abs(x - d.base) < .05 ? `${d.base} 週` : `約 ${Math.max(1, Math.round(x))} 週`; }   // 第二階段試跑，方絢 12/22「可以」：不寫小數
// 狀態列文字（任務期間不在工作時）
function mTxt(h){ const o = h.mission, ph = mPhase(h), hr = hourOf(), w = mWin(o);
  if (ph === 'free' && nightJob(o) && hr < 9) return '在家睡懶覺（晚上要上工）';   // v18.7
  if (o.ug) return { free:hr >= 22.5 ? '在家睡覺' : '20:00 有一件不能說的工作', nout:'天黑了，悄悄出門', nwork:'（不能說的工作）' }[ph] || '';
  if (o.nite && ph === 'free') return hr < 9 ? '在家睡懶覺（晚上要上工）' : `晚上 ${clock24(20 - tGoOf(o))} 出門去「${o.n.replace(/^[^：]*：/, '')}」`;   // v21.99（編-4b）：夜裡的委託
  if (o.nite && ph === 'home') return hr >= 22.5 ? '收工回家，倒頭就睡' : '收工回到村子了';
  if (o.nite && ph === 'camp' && hr < 20) return `白天在營地補眠（20:00 開始「${o.n}」）`;
  return { prep:'準備出門（07:00 出發）', go:o.myDuel ? `去鬥技場，${o.n}` /* §B4-3-戰 */ : `出發去「${o.n}」`, back:heroMapRaw(h) === 'vil' ? '收工回到村子了' : '收工回家中', home:hr >= 22.5 ? '在家睡覺' : '收工了，晚上在村子裡放鬆',
    camp:o.z >= 1 && OUTPOST[o.z] ? (typeof postIn === 'function' && !postIn(h) ? `收工了，${goV(h)}${cbPostN(o.z)}` : hr >= 22.5 || hr < 6.5 ? `在${cbPostN(o.z)}睡覺` : `在${cbPostN(o.z)}休息`) /* v22.42（檢查員）：還在走就寫走去，到了才寫睡覺 */ : o.tent ? (hr >= 22 || hr < 6 ? '在帳篷裡睡覺' : hr < 7 ? '收帳篷，等一下接著打' : hr < 19 ? '紮營' : '在營火邊吃乾糧') /* v22.48 */ : hr >= 22.5 || hr < 6.5 ? '在帳篷裡睡覺' : '在營地休息', free:hr >= 22.5 ? '在家睡覺' : hr < w[0] ? `${fmtH(w[0])} 要去「${o.n}」` : '今天的工作結束了' }[ph] || ''; }
// ================= v17.9：結果揭曉、武鬥大會、地下夜班、升格考核、村民請託 =================　§F4 §名-2 §C2-3
let CP_LAG = 0;   // §I4-9-跟 同伴落後他幾格（不存檔）
let RES = null;   // 地圖中間的結果橫幅
// 小人（觀眾、擡擔架的村民、考官）
const PXP = {};
function pxPerson(x, y, c, k, now, o){ const key = c + '|' + k, p = PXP[key] || (PXP[key] = { seed:'px' + key, name:'', sex:k % 2 ? 'f' : 'm', age:[28, 40, 22, 55][k % 4], _cloth:c }); drawSprite(ctx, p, x, y, false, now + k * 300, { moving:!!(o && o.mv), left:o && o.left != null ? o.left : k % 2 === 1, scale:1, noEmo:true }); }
function pxSay(x, y, t, w){ akSay(x, y, t, w); }   // §美-1 v23.09（第 11 條）：演出的台詞也用平常那種白底粗框泡泡（js/artkit.js akSay）
// 結算外面包一層：記下前後的差別做成橫幅；勇者的感想留到晚上才說；決定要不要村口迎接、擡擔架
// §F4 §F3
function resolveMission(){
  const h = H(), o = h.mission || {}, f0 = S.fame, lv0 = h.lv, live = !offline, k = mKind(o);
  if (live) SAYQ = [];
  const w0 = h.wallet;
  if (o.lv && !o.lv.done && typeof lvFinish === 'function') lvFinish(h, o); if (o.lv && o.lv.qr) { const r = o.lv.qr; delete o.lv.qr; if (h.actDays <= 0 && tmKind(o) === 'timed' && !withPerson(o)) lvEnd(o, false, { why:'time', light:r.light, heavy:r.heavy }); /* 限時到了：不再留著 */ else { if (live) SAYQ = null; qRetreat(h, o, r); return; } }   /* §F1-3-退 */   // v18.11：還沒打完就結算（離線）：從目前進度模擬算完
  const g0 = S.gold;   // §F4-錢：補算時打倒小怪掉的錢不算報酬（下面用錢有沒有變多看成不成功、寫橫幅和結案紀錄）
  try { resolveMission0(); } finally { const q = SAYQ; SAYQ = null; if (live && q && q.length) S.evening = { day:dk(), hid:h.gen, lines:q.slice(0, 3), at:hourOf() }; }
  if (o.biz && typeof bizAfter === 'function') bizAfter(h, o, S.gold > g0);
  if (o.story && typeof stAfter === 'function') stAfter(h, o, !!o.won);   // v21.20：故事線這章做完
  if ((o.rookie || o.defW || o.duel) && typeof ev10After === 'function') ev10After(h, o, o.win != null ? !!o.win : S.fame > f0);   // v19.9：跑業務找來的案子做完
  if (o.boss || o.boss2) try { bossAfter(h, o); } catch (e) { console.error(e); }   // §C2-輸
  if (o.tired) dayOutTired(h, o);   // v18.7：白天打怪打太累，晚上的工作出錯
  if (o.n && typeof qDoneAdd === 'function') try { qDoneAdd(h, o, o.win != null ? !!o.win : S.fame >= f0, S.gold - g0, S.fame - f0); } catch (e) { console.error(e); }   // v20.25：已完成／結案紀錄
  if (!live || H() !== h) return;
  const ok = o.win != null ? !!o.win : S.fame >= f0, hurt = h.bedDays > 0 || h.act === 'bed';
  resPush({ t:performance.now(), ok, sg:o.sg ? 1 : 0 /* §D6-7 守村 */, gc:ok && o.gc && !o.boss && !o.boss2 && !o.rv ? 1 : 0, im:o.qt ? qImg(o) : null, it:ok && o.itOnly && typeof rmItemTxt === 'function' ? rmItemTxt(o) : '' /* §業-風：報酬是東西 */, n:o.n || '', md:o.myDuel || o.dl || o.dlx ? 1 : 0 /* §B4-3-戰 §D1-5-4：決鬥的橫幅標題寫打贏了／輸了 */, gold:S.gold - g0, hunt:Math.round(o.hg || 0) /* §G2-寫 整趟路上打怪的錢 */, fame:S.fame - f0, lv:h.lv > lv0, lvN:h.lv, hn:h.name, hurt });
  if (ok && o.qt === 'rope') qClimGo(o);   /* §演-9-1 登山客 */
  h.retT = S.day;
  const away = k === 'commute' || k === 'trip';
  if (ok && away && !gvWill() /* §F3-發：有人在村口等著道謝 */) { const mt = welMate(h); if (mt) S.welcome = { id:mt.id, day:dk() }; }   // §F4-序（方絢 12/30）：只有結婚後的伴侶會來村口等
  else if (!ok && hurt && away && h.lastHurtK === 'heavy' && h.hurtWk === dk() && !carryOn()) S.carry = { day:dk(), ph:'meet' };   // v23.06（第一階段檢查第 17 條）：只有重傷才擡擔架，輕傷自己走進診所（§D4-2）
}
{ const r0 = resolveMission; resolveMission = function(){ return turnRes(r0); }; }   // §F4-序：看板、升級、說話、圖示一樣一樣出來（js/turn.js）
function drawResBanner(){ }   // 畫法在 feel3.js（收工橫幅）
// §G2-寫 牌子上寫什麼（方絢 1/1：委託報酬和路上打怪分開列，不寫事務所分到）：rows＝一行一筆 [名字, 金額或文字]，sum＝一共賺，notes＝最下面的小字
function resRows(R){ const rows = [], notes = [];
  if (R.mini) { rows.push([R.mis ? '路上打怪' : '打怪', R.earn]); if (R.mis) rows.push(['委託報酬', '做完才有']); }
  else { if (R.ok && (R.it || R.gold > 0)) rows.push([R.md ? '獎金' : '委託報酬', R.it ? R.it : R.gold]); if (R.ok && R.gc) rows.push(['寶箱', '1 個']);   /* 幫忙、救人這種沒報酬的不寫 0 */ if (R.hunt > 0) rows.push([R.sg ? '打倒來攻村的怪' : '路上打怪', R.hunt]);
    const n = [R.fame ? `名聲 ${R.fame > 0 ? '+' : ''}${R.fame}` : '', !R.ok && R.hurt ? '受傷了' : ''].filter(Boolean).join(' · '); if (n) notes.push(n); else if (!R.ok) notes.push('名聲沒有變'); if (R.ok && R.lv) notes.push(`${R.hn}升到 Lv${R.lvN}`); }
  const nums = rows.filter(r => typeof r[1] === 'number'); return { rows, sum:rows.length > 1 && !R.it && nums.length ? nums.reduce((a, r) => a + r[1], 0) : null, notes }; }
// §D4-2b 12/20（方絢「第二個月開始，如果受傷了，就正常進診所養傷，並跳出教學」）：第一次走進（或被擡進）診所躺下，時間停住、跳一張翻頁卡（一頁一句），整局一次；只有第一代
let CLIN_TUT = 0;   // 這次打開期間不重複叫（不存檔）
function clinTutTry(h){ if (!S || S.clinTut || CLIN_TUT || offline || !clinicOn() || h.act !== 'bed' || !S.featNew || (S.gen || 1) > 1 || S.tut && !S.tut.on /* §D4-2d 教學關掉就不跳 */) return; CLIN_TUT = 1;
  const wk = Math.max(1, (h.bedDays || 0) + 1), hurt = bedW(h) === 'hurt';
  const show = () => (S.clinWk = S.featWk === dk() ? S.clinWk : dk() /* 這週只跳了診所卡、沒開新功能：不佔空位（featq.js slotOk） */, S.featDay = S.featWk = dk(), flipCard)(bldIC('clinic', '診所'), '村裡的診所', [`${h.name}${hurt ? '受了傷' : '身體不舒服'}，住進村裡的診所。`, `要在病床上躺到${bedEnd(h.bedDays || 0)}結束，這段時間不能出門。` /* v23.07（Duet v23.06 第 1 局：紀錄寫休息到 2 月第 4 週結束，卡寫躺 2 週）：跟紀錄同一種寫法 */, '好了，他會自己出院回去工作。', '身上藥水帶夠，就比較不會受傷。'], () => { S.clinTut = 1; CLIN_TUT = 0; PC().cl = dk(); popMark(); /* 接著講「照顧」（featq.js）：隔現實 6 秒、遊戲 2 小時 */ if (typeof t1Gap === 'function') t1Gap(); /* v23.06：診所卡關掉後隔 2 小時才來下一樣 */ ev('warn', '診所', `${h.name}第一次住進村裡的診所`); if (typeof save === 'function') save(); });   // 檢查員：卡真的關掉才記
  const busy = () => S.q || S.bq || (typeof DR !== 'undefined' && DR) || (typeof tutHold === 'function' && tutHold()) || document.querySelector('#mission.on, #end.on, #dying.on, #evp.on, #thea, #pop.on');
  if (!busy()) { show(); return; } const t = setInterval(() => { if (!S || busy()) return; clearInterval(t); try { show(); } catch (e) { console.error(e); CLIN_TUT = 0; } }, 800); }
// 擡擔架：失敗受傷的那天，從村口擡到診所
const carryDay = c => c.day === dk() || (c.day === dk() - 1 && hourOf() < 12);   // §D4-2 v23.09（第二輪第 17 條）：擡到一半剛好換週（早上 6 點），擔架不會突然不見，擡完再收
const vCarry = () => !!(S.carry && carryDay(S.carry) && !S.carry.done && heroMap(H()) === 'vil');
// §D4-2 v23.06（第一階段檢查第 17 條，方絢 12/21 看過草圖「可以」）：擔架從診所走出來接。他走到村口先停下（S.carry.ph＝'meet'），
//   兩個村民擡著空擔架從診所門口淡入、沿大街走過來；走到他身邊停 1 秒讓他躺上去（S.carry.w 開始算），再換成原本的擡回診所（ph＝'carry'）。舊存檔沒有 ph 就當已經在擡
const carryOn = () => !!(S.carry && carryDay(S.carry) && !S.carry.done);
const vMeet = () => vCarry() && S.carry.ph === 'meet';
function carryMeetTick(dt, dt0){ const c = S.carry, pl = bedPlace(H()); dt0 = G_MUL > 0 ? dt0 : 0;   // 暫停時擡的人也停
  if (c.cx == null) { c.cx = (VT[pl] || 0) === 0 && VD[pl] != null ? VD[pl] : stairOf(0, true, V.x, VD[pl]).lo; c.fa = 0; }   // 起點：診所門口（擡回家而家不在大街上：從下樓的階梯口）
  c.fa = Math.min(1, (c.fa || 0) + dt0 / .4);   // 從門口淡入，跟人進出門一樣，不憑空出現
  V.mv = false; V.inside = null; V.y += clamp(V_WALK - V.y, -40 * VIL_K * dt, 40 * VIL_K * dt);
  const d = V.x - c.cx;
  if (c.w == null) { if (c.fa < 1) return; const st = V_SPD * .9 * dt; c.left = d < 0; V.left = d > 0;
    if (Math.abs(d) > 1) { c.cx += Math.sign(d) * Math.min(Math.abs(d), st); return; }
    c.cx = V.x; c.w = 0; }
  c.w += dt0; if (c.w >= 1) { c.ph = 'carry'; delete c.cx; delete c.w; delete c.fa; delete c.left; } }   // 停 1 秒（真實時間），他躺上去，才擡起來走
function drawCarryEmpty(now, y){ const c = S.carry; if (!c || c.cx == null) return; const x = Math.round(c.cx), mv = c.w == null && c.fa >= 1, ga = ctx.globalAlpha;
  ctx.globalAlpha = ga * (c.fa ?? 1); ctx.fillStyle = '#8a5a3a'; ctx.fillRect(x - 16, y - 3, 32, 2); ctx.fillStyle = '#d8c9a0'; ctx.fillRect(x - 12, y - 4, 24, 1);   // 空擔架：木桿加一塊布
  pxPerson(x - 15, y + 4, '#5a8a5a', 1, now, { mv, left:c.w == null ? !!c.left : false }); pxPerson(x + 15, y + 4, '#3f6ea0', 2, now, { mv, left:c.w == null ? !!c.left : true }); ctx.globalAlpha = ga; }
function drawCarry(now, x, y){ const o = { mv:!!V.mv, left:!!V.left }; ctx.fillStyle = '#8a5a3a'; ctx.fillRect(x - 16, y - 3, 32, 2); pxPerson(x - 15, y + 4, '#5a8a5a', 1, now, o); pxPerson(x + 15, y + 4, '#3f6ea0', 2, now, o); }   // v23.06（第二輪第 8 條）：擡著走時兩個人一起邁步、一起朝前
// §D4-2d 左上小鏡頭裡的擔架（跟大畫面同一個樣子）
function carryMini(g, h, x, y, now){ const o = { moving:!!V.mv, left:!!V.left, noEmo:true }; g.fillStyle = '#8a5a3a'; g.fillRect(x - 16, y - 3, 32, 2); [[-15, '#5a8a5a', 1], [15, '#3f6ea0', 2]].forEach(([d, c, k]) => { pxPerson(0, -9999, c, k, now); drawSprite(g, PXP[c + '|' + k], x + d, y + 4, false, now + k * 300, o); }); drawSprite(g, h, x, y, true, now, { moving:false, noEmo:true }); }
// 狀態列的進度
function scnCnt(){ const s = SCN; if (!s) return ''; { const o = H() && H().mission; if (o && s.key != null && s.key !== (o.id || 0) + '|' + o.n) return ''; if (o && o.qt && o.lv && !(o.qt === 'pet' && o.lv.done)) return qTxt(o); }   /* 第三階段清單第 15 條：剛換下一件，畫面還留著上一件，不寫上一件的進度 */ const pct = v => Math.round(clamp(v, 0, 1) * 100) + '%';
  { const L0 = H() && H().mission && H().mission.lv;   // v21.05
    if (L0 && L0.w && !L0.goal) return wqTxt(H().mission);   // §演-7：不算隻數的，寫做到哪裡
    if (L0 && s.t === 'probe') return `線索 ${Math.min(3, L0.clue || 0)}/3`;
    if (L0 && s.t === 'search' && L0.done && skPet(H().mission)) return `牽${skOf(H().mission).nm}走回村子大門`;   // §F4-找
    if (L0 && s.t === 'search') return `${skGath(H().mission) ? '採到' : '找了'} ${s.found}/${s.pts.length} 處`;   // v22.23（新手試玩「全修」⑦）：翻找 0/4 看不懂，改「找了 0/4 處」
    if (L0 && s.t === 'guard' && L0.crop != null) return `${L0.w2 && typeof wvName === 'function' ? wvName(H().mission) : '收成'} ${Math.round(L0.crop)}%・打倒 ${s.kills}/${s.total}`;
    if (L0 && s.t === 'rescue') return L0.ph ? `帶人回去・打倒 ${s.kills}/${s.total}` : '去找被困的人'; }
  if (s.t === 'search') return `${skGath(H().mission) ? '採到' : '找了'} ${s.found}/${s.pts.length} 處`;   // §F4-找
  if (s.t === 'probe') return `找到 ${s.found}/${s.pts.length}`;
  if (s.t === 'boss') return `${s.elite ? ELITE_N[s.z] : '魔王'}剩 ${pct(s.bossHp)}`;
  if (s.t === 'escort') return `路程 ${pct(Math.min(s.f || 0, H().mission && H().mission.win === 0 ? .75 : 1))}`;
  return `${s.only ? MON_FULL[+s.only[1]]['acbd'.indexOf(s.only[2])] : '打倒'} ${s.kills}/${s.total}`; }   // v18.35（12/1 14:39 開發者）：沒點名哪種怪的任務寫「打倒」，打哪一種都算（原本寫區域代表怪，像「野豬」）
// ---- 武鬥大會：先把整個賽程算好，再在鬥技場一場一場演，打完才公布 ----　§名-2
const TRN = ['八強', '四強', '決賽'];
// §名-2 §名-2-打：三場一場一場算；每場開打前停下來給你看對手（職業、等級、戰力），按「開打」才演。輪到他的那一場怎麼打、對手多強：tourduel.js（tourPlan、tourRoll）
function tourCalc(pl){ const r = pl.done; if (r >= 3) return; const next = [];
  for (let i = 0; i < pl.rnd.length; i += 2) { const a = pl.rnd[i], b = pl.rnd[i + 1];
    if (a.me || b.me) { const o = a.me ? b : a, mm = { r, n:o.n, ag:o.ag || '', P:o.P, st:pl.st, idx:next.length, me:a.me ? a : b, o }; next.push(null); pl.my.push(mm); }
    else next.push(chance(a.P / (a.P + b.P)) ? a : b); }
  pl.rnd = next; const mm = pl.my.find(x => x.r === r); if (mm) tourRoll(pl, mm); pl.done = r + 1; }
function tourFin(pl){ while (pl.done < 3) tourCalc(pl);
  pl.log = pl.my.map(mm => `${TRN[mm.r]}：對上${mm.ag ? mm.ag + '的' : ''}${mm.n}——${mm.win ? '<b class="dg g">勝</b>' : '<b class="dg r">敗</b>'}`);
  pl.place = pl.my.filter(x => x.win).length; pl.hurt = null; pl.my.forEach(x => { if (x.hurt && (!pl.hurt || !x.win)) pl.hurt = x.hurt; });
  const c = pl.rnd[0]; pl.champ = { n:c.n, ag:c.ag || '', ai:c.ai ?? null, me:!!c.me }; }
function tourStart(st){ const h = H(), hr = hourOf();
  if (!offline && h.mission && h.mission.rescue) { S.tour = { ...S.tour, wait:0, waitMe:1, delayed:1, due:null, aw:1, back:1 }; ev('warn', '武鬥大會', `${h.name}先去救人，大會等他回來才開打`); save(); return; }   // 舊存檔或「晚點再回答」撞在一起：不當場算完，走 events10.js tourLate 重排
  if (!offline && hr < 15 && h.mission && h.act === 'mission') { misPark(h); parkSay(); if (!h.mission) setAct('rest'); }   // 手上有每天回村的委託：先放著去比，比完下一週接著做（原本一答完就當場算完）
  if (offline || hr >= 15 || busyAway(h) || h.act === 'mission') { runTour(st); return; }   // 來不及演就照舊直接算
  S.tourShow = { day:dk(), pl:tourPlan(st), said:0, start:Math.max(10, Math.ceil(hr + .5)) };
  if (h.act === 'hunt') goHome();
  sys(`武鬥大會 ${fmtH(S.tourShow.start)} 開打，地點在王都的大競技場`); }
const tR = k => S.tourShow.start + k * 2.5;   // 第 k 場開始的時間，每場 2 小時
function tourRound(){ const T = S.tourShow; if (!T || T.day !== dk() || T.cap) return -1;   /* §A2-5-2：在王都大競技場比，不在村子裡演（capnew.js） */ const hr = hourOf(); if (hr < T.start - .5 || hr >= T.start + 7) return -1; return clamp(Math.floor((hr - T.start) / 2.5), 0, 2); }
function tourTick(hr){ const T = S.tourShow; if (!T) return;
  if (T.day !== dk() || offline) { tourApply(T.pl); return; } if (T.cap === 1) return;   // 一場一場演：capnew.js
  while (T.cap !== 2 && T.said < T.pl.my.length && hr >= tR(T.said) + 2) { const mm = T.pl.my[T.said]; T.said++;
    if (mm.win && mm.r < 2) say(mm.ag ? pickS([`贏了${mm.n}！${mm.ag}的人臉都綠了`, `終於贏了${mm.n}一次`]) : L('tWin')); else if (!mm.win) say(L('tLose')); }
  if (T.pl.rnd && T.pl.done < 3 && hr >= tR(T.pl.done) - .5) { const k = T.pl.done; tourCalc(T.pl); const mm = T.pl.my.find(x => x.r === k);   // v19.19：下一場要開打了，先給你看對手
    if (mm && !S.agOut && T.cap !== 2) { T.pz = 1; S.paused = true; ask('tAdv', tdQ(k, mm), ['開打'], { k }, 1); } }
  if (T.pz && !(S.q && S.q.key === 'tAdv') && !(S.qq || []).some(q => q.key === 'tAdv')) { T.pz = 0; S.paused = false; }
  if (hr >= T.start + 7) { tourApply(T.pl); save(); renderAll(); } }
function tourTxt(){ const T = S.tourShow, k = tourRound(), hr = hourOf(), mm = T.pl.my[k];
  if (hr < T.start) return `武鬥大會 ${fmtH(T.start)} 開打，在鬥技場準備`;
  if (!mm) return '在場邊看武鬥大會';
  if (hr < tR(k) + 2) return `武鬥大會${TRN[k]}：對上${mm.ag ? mm.ag + '的' : ''}${mm.n}`;
  return `武鬥大會${TRN[k]}：${mm.win ? '贏了！' : '輸了……'}`; }
function drawTourShow(now){
  try {
    const k = tourRound(); if (k < 0) return; const T = S.tourShow, bx = VD.arena, hr = hourOf(), mm = T.pl.my[k], cols = ['#c0563f', '#3f6ea0', '#5a9a5a', '#c87aa0', '#d8a02e', '#7a6ac0'];
    arenaShow(now, 'tour');   // v17.49：彩旗、大旗、觀眾、對手（Kenney 路人）
    nameTag(ctx, '武鬥大會・' + (mm ? TRN[k] : '在場邊看'), bx, 52, 'hero');
    if (mm && hr >= tR(k) + 2) pxSay(V.x ?? bx, 112, mm.win ? '勝！' : '敗……');
  } catch (e) { if (!scnErr++) console.error(e); }
}
// ================= v17.49：鬥技場（任務對打、武鬥大會、特訓）：Kenney 路人小人（ART.room）＋野外那套打法 =================　§名-2 §H3
// 勇者站在鬥技場門口（V.x），對手在右邊 36；觀眾：人行道一排（V_ROAD - 2）、路下方一排（V_ROAD_B + 14），輪流跳一下歡呼
const TINT = new Map();
function tintRoom(n, kind){ const key = n + '|' + kind; let cv = TINT.get(key); if (cv) return cv; const src = rideCanvas(n, 'room'); cv = document.createElement('canvas'); cv.width = src.width; cv.height = src.height;
  const g = cv.getContext('2d'); g.drawImage(src, 0, 0); const d = g.getImageData(0, 0, cv.width, cv.height), p = d.data;
  for (let i = 0; i < p.length; i += 4) { if (!p[i + 3] || (p[i] === 63 && p[i + 1] === 38 && p[i + 2] === 49)) continue;
    if (kind === 'white') p[i] = p[i + 1] = p[i + 2] = 255; else { p[i] = Math.round(p[i] * .55 + 115); p[i + 1] = Math.round(p[i + 1] * .55 + 33); p[i + 2] = Math.round(p[i + 2] * .55 + 33); } }
  g.putImageData(d, 0, 0); TINT.set(key, cv); return cv; }
// 路人小人：腳底中心在 (x, y)；flip＝面向左；hop＝往上跳幾格
function rPerson(n, x, y, flip, tint, hop){ if (!ART.room || !ART.room[n]) return; const cv = tint ? tintRoom(n, tint) : rideCanvas(n, 'room'), X = Math.round(x), Y = Math.round(y), top = Y - cv.height - (hop || 0);
  ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(X, Y, 5, 1.6, 0, 0, 7); ctx.fill();
  if (flip) { ctx.save(); ctx.translate(X, 0); ctx.scale(-1, 1); ctx.drawImage(cv, -Math.floor(cv.width / 2), top); ctx.restore(); } else ctx.drawImage(cv, X - Math.floor(cv.width / 2), top); }
// 現在勇者是不是在鬥技場打（走到了才算）
function arenaMode(h){ if (heroMap(h) !== 'vil' || V.inside || V.mv || V.x == null) return null;
  const k = tourRound(); if (k >= 0) { const hr = hourOf(), mm = S.tourShow.pl.my[k]; return { kind:'tour', fight:!!mm && hr >= tR(k) && hr < tR(k) + 2 }; }
  if (h.act === 'train' && !lzAt(h, 'train') && !(Math.abs(V.x - VD.arena) < 4 && (V.t || 0) === (VT.arena || 0))) return null;   // §K4-1a 真的走到鬥技場才有稻草人（原本在事務所門口就冒出來）
  if (h.act === 'train' || lzAt(h, 'train')) return { kind:'train', fight:!lsRest() && !twStill() /* §I2-3h 喝水、深蹲那兩段不揮劍 */ };
  if (h.act === 'mission' && h.mission && ['arena', 'coach', 'smith'].includes(h.mission.ag) && mPhase(h) === 'slot') return { kind:h.mission.ag, fight:true };
  return null; }
// 一回合：對打 1.2 秒、特訓 1 秒；r＝第幾回合（單數回合對手回擊）
function arenaRound(now, kind){ const P = kind === 'train' ? 1000 : 1200, t0 = now - now % P; return { t0, p:(now - t0) / 1000, r:Math.floor(now / P) }; }
function arenaCrowd(now, cx, rows){ rows.forEach(([y, xs], r) => xs.forEach((dx, i) => { const k = Math.floor(now / 200 + i * 1.7 + r) % 6; rPerson('cw' + ((i + r * 3) % 5), cx + dx, y, dx > 0, null, k === 0 ? 2 : k === 1 ? 1 : 0); })); }
function arenaShow(now, kind){
  try { const h = H(), am = arenaMode(h), hx = V.x ?? VD.arena, cx = (am ? hx : VD.arena) + 18, y = V_WALK, B = V_ROAD - 2, F = VT.arena ? V_WALK + 16 : V_ROAD_B + 14;   /* 搬到上面幾層後，下面就是別人家的屋頂：觀眾往上站在草地上，不踩到屋頂 */
    if (kind === 'tour') {   // 彩旗串＋兩支大旗
      const cl = ['#e84537', '#f7c94a', '#43a0dc', '#43e1b3'];
      ctx.fillStyle = '#3f2631'; ctx.fillRect(cx - 126, 86, 252, 1);
      for (let i = 0; i < 27; i++) { const x = cx - 126 + i * 9.6, yy = 86 - Math.round(Math.sin(i / 26 * Math.PI) * 6) + (i % 2); ctx.fillStyle = '#3f2631'; ctx.beginPath(); ctx.moveTo(x - 1, yy); ctx.lineTo(x + 7, yy); ctx.lineTo(x + 3, yy + 6); ctx.fill(); ctx.fillStyle = cl[i % 4]; ctx.beginPath(); ctx.moveTo(x, yy + .5); ctx.lineTo(x + 6, yy + .5); ctx.lineTo(x + 3, yy + 4.5); ctx.fill(); }
      for (const fx of [cx - 70, cx + 70]) { ctx.fillStyle = '#3f2631'; ctx.fillRect(fx, 70, 2, 46); ctx.beginPath(); ctx.moveTo(fx + 2, 69); ctx.lineTo(fx + 17, 74); ctx.lineTo(fx + 2, 81); ctx.fill(); ctx.fillStyle = '#e84537'; ctx.beginPath(); ctx.moveTo(fx + 3, 71); ctx.lineTo(fx + 14, 74); ctx.lineTo(fx + 3, 79); ctx.fill(); }
      arenaCrowd(now, cx, [[B, [-68, -56, -44, -32, 32, 44, 56, 68]]]);
      const k = tourRound(), hr = hourOf(), fight = hr >= tR(k) && hr < tR(k) + 2, mm = S.tourShow.pl.my[k];
      if (fight && mm && am) arenaFoe(now, ['foe_viking', 'foe_knight', 'foe_archer'][k % 3], y);
      else if (fight && !mm) arOthers(ctx, cx - 12, cx + 12, y, now);   // 別人的比賽
      arenaCrowd(now, cx, [[F, [-90, -76, -62, -48, -34, -20, 20, 34, 48, 62, 76, 90]]]); return; }
    if (!am) return;
    if (kind === 'arena') { arenaCrowd(now, cx, [[B, [-44, -32, 32, 44]]]); { const dv = arDuelP(h); if (dv) arenaGuest(now, dv, y); else arenaFoe(now, 'foe_viking', y); }   /* §B4-3-戰：決鬥時對面畫對手本人 */ arenaCrowd(now, cx, [[F, VT.arena ? [-60, -46, -34, 6, 20, 34, 48, 62] /* 不擋到他的名字 */ : [-60, -46, -32, -18, 18, 32, 46, 60]]]); return; }
    if (kind === 'train' && S.lz && S.lz.vs && lzAt(h, 'train')) { arenaGuest(now, arVs(h), y); return; }   // v21.55：跟旅館的客人過招，不打稻草人
    if (kind === 'train' || kind === 'coach') { const A = arVil(h, now, am), good = arDummy(hx + A.foe, y, am.fight ? A.L : { hit:[], took:[] }, A.c);   // 稻草人（arenafx.js）
      if (kind === 'coach') { [44, 58, 72].forEach((dx, i) => { const x = hx + dx, sw = Math.floor(now / 500 + i) % 2;   // v17.90：新人在稻草人另一邊拿木劍跟著揮
          rPerson('cw' + (i + 1), x, y + 4, true, null, sw); pR2(x - 7, y - 13 - sw * 2, 2, 8, '#d6aa6e'); pR2(x - 7, y - 5 - sw * 2, 2, 2, '#763b36'); });
        if (Math.floor(now / 3000) % 2 === 0) emoAt('認真', hx, y - 22, now % 3000); arenaCrowd(now, cx, [[F, [-30, 40, 54]]]); return; }
      const kx = hx + 52; rPerson('coach', kx, y - 2, true, null, good ? 2 : 0);   // 教練站旁邊，偶爾說「好！」
      if (A.c > 0 && am.fight && !(LS && LS.talk) && Math.floor(now / 2000) % 2 === 0) pxSay(kx, y - 24, '好！');   /* 還在等你來、沒開打就不喊 */
      arenaCrowd(now, cx, [[F, twMe(h) ? [46, 62] /* §K4-1a 你站在左邊：不擋到你和便當 */ : VT.arena ? [-52, -38, 46] : [-38, -24, 46]]]); }
  } catch (e) { if (!scnErr++) console.error(e); }
}
// v17.90：鐵匠鋪試刀：門口的稻草木樁被砍到會晃、掉稻草；老葛在旁邊看，路人圍觀
function smithShow(now){ const h = H(), am = arenaMode(h); if (!am || am.kind !== 'smith') return; const hx = V.x, y = (V_WALK + VOFF[V.t || 0]), R = arenaRound(now, 'smith'), p = R.p, px = hx + 22, tilt = p > .3 && p < .55 ? (p < .42 ? 8 : 4) : 0;
  ctx.save(); ctx.translate(px, y + 1); ctx.rotate(tilt * Math.PI / 180); pR2(-2, -22, 5, 22, '#3f2631'); pR2(-1, -21, 3, 21, '#8a5a3a'); pR2(-4, -19, 9, 12, '#3f2631'); pR2(-3, -18, 7, 10, '#e2c46e'); pR2(-3, -14, 7, 1, '#a07a3a'); pR2(-3, -11, 7, 1, '#a07a3a'); ctx.restore();
  if (p > .3 && p < .45) { const k = (p - .3) / .15; for (let i = 0; i < 4; i++) pR2(Math.round(px + 2 + i * 2 + k * 4), Math.round(y - 16 - i + k * (i - 1) * 3), 1, 1, '#eac46e'); }
  const sm = npc('chen'); if (sm && sm.alive) { drawSprite(ctx, sm, hx + 44, y, false, now, { moving:false, left:true, noEmo:true }); if (Math.floor(now / 2400) % 2 === 0) emoAt('開心', hx + 44, y - 22, now % 2400); }
  plazaCrowd(now, hx, [-44, -30, 64], V_ROAD_B + 12, '驚訝'); }
// ================= v17.51：廣場（代言、綜藝、見粉絲）：Kenney 路人小人＋勇者大頭貼看板 =================　§名-5
// 勇者站在廣場門口前的路上（V.x、V_WALK）；觀眾在路下方一排（V_ROAD_B + 12），輪流跳一下
function plazaMode(h){ if (heroMap(h) !== 'vil' || V.inside || V.mv || V.x == null) return null;
  if (h.act === 'strike' || h.act === 'side') return h.act;   // v17.53：罷工（事務所門口）、接外快（廣場邊擺攤）
  return h.act === 'mission' && h.mission && ['endorse', 'variety', 'meet', 'charity'].includes(h.mission.ag) && mPhase(h) === 'slot' ? h.mission.ag : null; }
// 勇者的姿勢：代言每 1.2 秒換一個（右、左、比讚）；綜藝每 2 秒轉圈＋跳；見粉絲面向右，握手、遞簽名
function plazaPose(h, now){ const k = plazaMode(h); if (!k) return null;
  if (k === 'strike' && h.strikeWhy === 'tired' && typeof rvSign === 'function') return { left:false, expr:'down', crouch:1, hand:(x, y) => rvSign(x, y, now) };   // §夜-3c：太累了罷工——坐在事務所門口，旁邊一塊牌子「今天不出門」
  if (k === 'strike') return { left:false, expr:'angry', hop:Math.floor(now / 500) % 2, arm:now % 1000 < 500 ? 'up' : 'diag', hand:(x, y) => { const cv = rideCanvas('placard', 'room'), up = now % 1000 < 500; y -= up ? 0 : 1; ctx.drawImage(cv, x - 6, y - 37 - (up ? 2 : 0)); flGrip(h, x, y, up ? 'up' : 'diag');   // 舉抗議牌一上一下、跺腳、頭上生氣
    if (Math.floor(now / 1500) % 2 === 0) emoAt('生氣', x - 10, y - 16, now % 1500); } };
  if (k === 'side' || k === 'charity') return { left:false, hop:5, hand:(x, y) => { const cv = rideCanvas('stall', 'room'); ctx.drawImage(cv, x - Math.floor(cv.width / 2), y + 4 - cv.height); } };   // 站在攤子後面露出上半身
  if (k === 'endorse') { const pose = Math.floor(now / 1200) % 3, p = now % 1200;
    return { left:pose === 1, hop:p < 120 ? 2 : 0, arm:pose === 2 ? 'up' : 0 }; }
  if (k === 'variety') { const p = (now % 2000) / 1000; return { left:p < .5 && Math.floor(p / .12) % 2 === 1, hop:p >= .5 && p < .8 ? [0, 3, 5, 5, 3, 0][Math.min(5, Math.floor((p - .5) / .05))] : 0 }; }
  if (h.mission && h.mission.intro) { const p = (now % 3600) / 3600; return { left:p < .75, hop:p > .5 && p < .58 ? 2 : 0 }; }   // 人脈介紹：轉過去跟上前的人打招呼、點頭
  const p = (now % 1800) / 1800;
  return { left:false, hop:0, arm:p > .4 && p < .8 ? 'out' : 0, hand:p > .4 && p < .8 ? (x, y) => { pR2(x + 8, y - 10, 6, 6, '#3f2631'); pR2(x + 9, y - 9, 4, 4, '#ffffff'); pR2(x + 9, y - 7, 3, 1, '#3f2631'); flGrip(h, x, y, 'out'); } : null }; }
const pR2 = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
function plazaCrowd(now, cx, xs, y, emo){ xs.forEach((dx, i) => { const x = cx + dx, k = Math.floor(now / 200 + i * 1.7) % 6; rPerson('cw' + (i % 5), x, y, dx > 0, null, k === 0 ? 2 : k === 1 ? 1 : 0);
  if (emo && (Math.floor(now / 900) + i * 2) % 7 === 0) emoAt(emo, x + 2, y - 17, now % 900); }); }
// 人脈介紹（§K4 村民介紹的聚會）：不是粉絲見面會，照名字擺場面——晚餐會一張長桌、商人聚會堆貨和秤、祭典掛燈籠；大家圍著他，輪流有人上前打招呼
const introNm = o => String(o && o.n || '').replace(/^人脈介紹：/, '') || '朋友的聚會';
function introProp(k, hx, y){ const O = '#3f2631', box = (x, b, w, h, c, c2) => { pR2(x, b - h, w, h, O); pR2(x + 2, b - h + 2, w - 4, h - 4, c); pR2(x + 2, b - h + 2, w - 4, 2, c2); };
  if (k === 0) { const L = hx + 20, T = y - 14; pR2(L + 4, T + 8, 4, 10, O); pR2(L + 52, T + 8, 4, 10, O); box(L, T + 12, 60, 12, '#f4eee0', '#ffffff');   // 長桌：白桌布、麵包、一鍋湯、兩個杯子
    [6, 18, 30, 42].forEach(d => pR2(L + d, T + 6, 6, 2, '#e8846a')); box(L + 6, T + 2, 14, 8, '#d8964a', '#f0bc74'); box(L + 25, T + 2, 14, 10, '#7a8a9a', '#aab8c4'); pR2(L + 28, T - 6, 8, 2, '#e8a850'); [43, 51].forEach(d => { box(L + d, T + 2, 7, 8, '#f7c94a', '#ffe68a'); }); }
  else if (k === 1) { const L = hx + 20; box(L, y + 1, 18, 16, '#b07a4a', '#d09a62'); pR2(L + 2, y - 8, 14, 2, '#8a5a36'); box(L + 17, y + 1, 18, 16, '#9a6a42', '#c08a56'); pR2(L + 19, y - 8, 14, 2, '#7a4e30'); box(L + 9, y - 13, 18, 12, '#5a8ac8', '#8fb4e4'); pR2(L + 16, y - 23, 4, 8, '#f7c94a');   // 木箱、一捆藍布、天秤
    const X = L + 48; box(X - 6, y + 1, 14, 6, '#c98f2c', '#f7c94a'); pR2(X, y - 24, 2, 20, O); pR2(X - 11, y - 25, 24, 2, O); [-13, 9].forEach(d => { pR2(X + d + 2, y - 23, 2, 6, O); box(X + d - 2, y - 12, 10, 6, '#f7c94a', '#ffe68a'); }); } }
function introShow(now, h, hx, y){ const nm = introNm(h.mission), k = /晚餐/.test(nm) ? 0 : /商人/.test(nm) ? 1 : 2, F = V_ROAD_B + 12, P = 3600, n = Math.floor(now / P), p = (now % P) / P;
  if (k === 2 && typeof flLans === 'function') flLans(hx, y, now, 0); else introProp(k, hx, y);
  nameTag(ctx, nm, hx + 8, 66, 'hero');
  const who = i => 'cw' + ((i % 5 + 5) % 5), pr = k === 2 && typeof lfePriestN === 'function' ? lfePriestN() : null;
  [[-62, 2, 0], [-46, 3, 0], [40, 1, k === 2 ? 0 : 10], [58, 4, k === 2 ? 0 : 10]].forEach(([d, i, f]) => { const q = Math.floor(now / 260 + i * 2.3) % 9; rPerson(who(i), hx + d, y + f, d > 0, null, q === 0 ? 1 : 0); if ((Math.floor(now / 1300) + i) % 6 === 0) emoAt(['開心', '想到了'][i % 2], hx + d + 2, y + f - 17, now % 1300); });   // 旁邊站著聊天的
  const my = k === 0 && npc('mayor'); if (my && my.alive && !my.gone) { drawSprite(ctx, my, hx - 28, y, false, now, { moving:false, left:false, noEmo:true }); if (Math.floor(now / 1700) % 3 === 0) emoAt('開心', hx - 26, y - 22, now % 1700); }   // 村長在自己的晚餐會上招呼他
  if (pr) drawSprite(ctx, pr, hx + 24, y, false, now, { moving:false, left:true, noEmo:true });
  // 一個一個上前打招呼：從左邊前面走過來 → 停下來點頭 → 換下一個
  const cx = p < .3 ? hx - 70 + p / .3 * 50 : p < .72 ? hx - 20 : hx - 20 - (p - .72) / .28 * 50; rPerson(who(n), cx, F, p >= .72, null, p > .36 && p < .5 ? Math.floor(now / 120) % 2 : 0); if (p > .42 && p < .7) emoAt('開心', cx + 2, F - 17, (p - .42) * P); }
function plazaShow(now, ag){
  try { const h = H(), k = plazaMode(h); if (k !== ag) return; const hx = V.x, y = V_WALK, F = V_ROAD_B + 12;
    if (ag === 'strike') { const q = (now / 3600) % 1; let px = hx - 80 + q * 160; if (Math.abs(px - hx) < 22) px = px < hx ? hx - 22 : hx + 22; rPerson('cw2', px, y + 6, px > hx); return; }   // 路人經過，繞開勇者
    if (ag === 'charity') { pR2(hx - 23, y - 46, 2, 22, '#8a5a3a'); pR2(hx + 21, y - 46, 2, 22, '#8a5a3a'); pR2(hx - 21, y - 46, 42, 11, '#3f2631'); pR2(hx - 20, y - 45, 40, 9, '#f4eee0');   // v17.90：白底紅心布條、捐款罐
      [[-2, 0], [-1, 0], [1, 0], [2, 0], [-3, 1], [-2, 1], [-1, 1], [0, 1], [1, 1], [2, 1], [3, 1], [-2, 2], [-1, 2], [0, 2], [1, 2], [2, 2], [-1, 3], [0, 3], [1, 3], [0, 4]].forEach(([a, b]) => pR2(hx + a, y - 44 + b, 1, 1, '#e84537'));
      pR2(hx + 13, y - 19, 6, 7, '#3f2631'); pR2(hx + 14, y - 18, 4, 5, '#aad2e6'); pR2(hx + 15, y - 15, 2, 2, '#f7c94a'); }
    if (ag === 'side' || ag === 'charity') { const P = 2400, n = Math.floor(now / P), p = (now % P) / P, cx = p < .35 ? hx + 66 - p / .35 * 34 : p < .7 ? hx + 32 : hx + 32 + (p - .7) / .3 * 50;   // 客人走過來買、投幣、走開
      rPerson('cw' + n % 5, cx, y + 2, p < .7);
      if (p > .4 && p < .6) { const t = (p - .4) / .2, X = Math.round(cx - 10 - t * 6), Y = Math.round(y - 20 - Math.sin(t * Math.PI) * 6); pR2(X - 1, Y - 1, 5, 5, '#3f2631'); pR2(X, Y, 3, 3, '#f7c94a'); }
      if (ag === 'charity' && p > .6 && p < .9) emoAt('戀愛', cx + 2, y - 18, (p - .6) * 3000);
      return; }
    if (ag === 'endorse') { const bx = hx + 28, cv = rideCanvas('billboard', 'room'), L = Math.round(bx - cv.width / 2), T = V_ROAD - 3 - cv.height;   // 看板在人行道，海報貼勇者當下的大頭貼
      ctx.drawImage(cv, L, T); ctx.drawImage(kenCrop(h, 'happy'), KEN_OX, KEN_OY + 1, 16, 15, L + 11, T + 10, 16, 15);
      const cx = hx - 52; rPerson('cam_man', cx, y + 6, false);   // 攝影師：每次換姿勢閃一下
      if (now % 1200 < 150) { const fx = cx + 8, fy = y - 5; ctx.fillStyle = '#ffffff'; ctx.fillRect(fx - 1, fy - 1, 3, 3); ctx.fillRect(fx - 5, fy, 11, 1); ctx.fillRect(fx, fy - 5, 1, 11); }
      plazaCrowd(now, hx - 30, [-70, -56, -42, 52, 66, 80], F); return; }
    if (ag === 'variety') { rPerson('host', hx + 24, y, true); plazaCrowd(now, hx - 4, [-66, -52, -38, -24, 30, 44, 58, 72], F, '開心'); return; }
    if (h.mission && h.mission.intro) return introShow(now, h, hx, y);
    // 見粉絲：右邊排隊，排第一的走上前；見完的往前（畫面下方）走開、冒愛心
    nameTag(ctx, '粉絲見面會', hx + 8, 66, 'hero');
    const P = 1800, n = Math.floor(now / P), p = (now % P) / P;
    if (p < .6) { const lx = hx + 18 + p * 4, ly = y + p * 30; rPerson('cw' + ((n + 4) % 5), lx, ly, true); ctx.globalAlpha = 1 - p / .6; emoAt('戀愛', lx + 2, ly - 17 - p * 8, 600); ctx.globalAlpha = 1; }
    for (let i = 5; i >= 0; i--) rPerson('cw' + ((n + i) % 5), hx + 18 + i * 13 + 13 * (1 - Math.min(1, p / .34)), y, true);
  } catch (e) { if (!scnErr++) console.error(e); }
}
// 村口迎接、晚上來道謝的村民
let WEL_T = 0;   // 小皮從哪時候開始說（只在記憶裡）
function drawVilGuests(now){
  try {
    const hr = hourOf(), h = H();
    const w = welNow();
    if (w) { const x = VD.gate - 24; drawSprite(ctx, w, x, V_WALK, false, now, { moving:false, left:false }); f9UmbIf(w, x, V_WALK, now, false, true); if (heroMap(h) === 'vil' && V.x != null && Math.abs(V.x - x) < 50 && turnNpc() && !BUB.cur /* §F4-序：他說完才輪到 */) { if (!S.welcome.s) { S.welcome.s = 1; WEL_T = now; } pxSay(x, V_WALK - 34, '歡迎回來！'); if (TURN && TURN.ph === 'npc' && TURN.c < 1800) TURN.q = 0; } }
    if (S.welcome && S.welcome.s && !turnGate() && now - WEL_T > 1800) { const id = S.welcome.id; S.welcome = null; if (!ghWel(npc(id))) { GVX.set(id, { x:VD.gate - 24, a:1, at:now }); gvBack(id); } /* 傍晚以後：伴侶直接走回家（gohome.js） */ }   // 說完就自己走回去，不留在路上擋他
    const t = S.thank && S.thank.day === dk() && hr >= 18.5 && hr < 22 ? npc(S.thank.id) : null;
    if (t && t.alive) { const x = VD.home + 18, y = V_WALK + VOFF[VT.home || 0]; drawSprite(ctx, t, x, y, false, now, { moving:false, left:true }); f9UmbIf(t, x, y, now, false, true); pxSay(x, y - 34, '謝謝你！'); }
    gvDraw(now);   // §F3-發 發委託的人在村口道謝（giver.js）
    lzGuest(now); lzShow(now); try { gjShow(now); } catch (e) { if (!scnErr++) console.error(e); } try { boxShow(now); } catch (e) { if (!scnErr++) console.error(e); } try { meetDraw(now); } catch (e) {} meFollow(now); patrolDraw(now); chaseDraw(now);
  } catch (e) { if (!scnErr++) console.error(e); }
}
// §F4-序（方絢 12/30「不用有人在村口等著跟勇者說『歡迎回來』除了結婚後的伴侶」）：誰會來村口等。挑人、畫、街上不另外畫、他要不要停下來聽（turn.js turnWel）都問這裡
//   結婚的伴侶才來（交往中不算）；生病、今晚要在池塘邊等他約會、提著便當等他、在事務所等著講故事、兩個人在吵架：不來
function welMate(h){ const n = typeof kinMate === 'function' ? kinMate(h) : null; if (!n || !n.alive || n.gone || n.dark) return null;
  if (typeof gvIll === 'function' && gvIll(n) || typeof gmAway === 'function' && gmAway(n.id) || typeof rwP === 'function' && rwP('date') || S.tev && S.tev.k === 'date' /* 今晚的約會還沒排到也算 */ || typeof gbOn === 'function' && gbOn(h) || typeof CKB !== 'undefined' && CKB.fight && CKB.fight(h)) return null; return n; }
function welNow(){ const w = S && S.welcome, h = H(); if (!w || !h || w.day !== dk() || hourOf() >= 20) return null; const n = welMate(h); if (!n || n.id !== w.id) { if (!w.s) S.welcome = null; /* 舊存檔排的小皮和村民、後來不能來的伴侶：收掉 */ return null; } return n; }
const guestIds = () => { const hr = hourOf(), a = EPC ? [EPC.npc] : []; { const g = gbOn(H()); if (g) a.push(g.id); }   /* 提著便當在村口等他 */ { const k = H().sitKids, F = typeof TF_SIT !== 'undefined' && TF_SIT; if (k && k.id) a.push(k.id); if (F && F.id) a.push(F.id); if (typeof tfGuest === 'function') a.push(...tfGuest()); if (typeof llGuest === 'function') a.push(...llGuest()); }   /* v22.01：顧小孩那段，家長出門去了（交接、來接由 tufa.js 另外畫） */ { const w = welNow(); if (w) a.push(w.id); } if (S.thank && S.thank.day === dk() && hr >= 18.5 && hr < 22) a.push(S.thank.id); a.push(...gvIds()); if (GMT) a.push(GMT.id); { const z0 = lzOn(H()), z = z0 && !lzDnWait(H(), z0) ? z0 : null; /* v23.07：他還在家吃晚餐，朋友照常在路上 */ if (z && (z.k === 'chat' || z.k === 'date' || z.k === 'lchat') && z.id) a.push(z.id); if (z && z.k === 'lchat' && z.id2) a.push(z.id2); if (z0 && z0.k === 'ytrain' && typeof oydIds === 'function') /* v23.07：後院陪練的人照舊先去後院等 */ a.push(...oydIds()); }   /* v22.29：約來事務所打牌的朋友、後院對練的人也從路上收走（剖面圖畫的是他們本人，不能同時出現兩處） */ { const m = H().mission; if (m && m.ag === 'smith' && H().act === 'mission' && mPhase(H()) === 'slot') a.push('chen'); } if (gjAt(H())) a.push('chen');   /* v22.24：鐵匠在鐵匠鋪門口替他敲（gjShow 畫），平常站的那個不畫 */ if (CH && CH.vic) a.push(CH.vic); if (typeof wpGuest === 'function') a.push(...wpGuest()); /* §I7-15 v23.07：道別演出、道別後走開的朋友 */ return a; };

// 武鬥大會打完才公布（內容和原本的 runTour 後半段一樣）
function tourApply(pl){
  if (pl.rnd) tourFin(pl);   // v19.19：一場一場算的，收尾時補完沒打的場次
  const h = H(), y = curY(), place = pl.place, hurt = pl.hurt, champ = pl.champ, log = pl.log; S.tour = null;
  const c2 = !!S.tourShow && S.tourShow.cap === 2, solo = !offline && c2, went = solo && !!S.tourShow.at, ms0 = solo ? new Set(S.msgs) : null, bn = solo ? BUB.q.length : 0; S.tourShow = null;   // solo：你出門時他自己去比，結果先收著，你回來看重播（方絢 12/24「可以」）
  if (hurt) { if (h.mission) misPark(h); /* §名-2：手上的委託先放著，好了再接著做 */ injure(hurt[0], hurt[1]); if (hurt[0] === 'light') setAct('rest'); parkSay(); }
  let g2 = 0; const rk = 1 + rkx() * .3, fame = Math.round([5, 15, 35, 80][place] * rk);
  addFame(fame); yr().tour = place;
  if (place === 3) { const g = 600 + rkx() * 400; TOUR_G = g; S.gold += g; finEv(g, '武鬥大會獎金'); h.wallet += Math.round(g * .2); adj('mood', 30); adj('trust', 8); remember('champ'); logLife(`第 ${y} 年武鬥大會冠軍`);   /* §B4-3-做（方絢 12/30）：武鬥大會冠軍不算「保護村子裡的人」 */
    ev('good', '武鬥大會', `${h.name}拿下第 ${y} 年武鬥大會冠軍！獎金 ${fmt(g)} 金，名聲 +${fame}`); if (!offline && !solo) say(L('tChamp')); }
  else { if (place === 2) { const g = 200 + rkx() * 120; g2 = g; S.gold += g; finEv(g, '武鬥大會獎金'); logLife(`第 ${y} 年武鬥大會亞軍`); } adj('mood', place >= 2 ? 5 : -8);
    if (champ && champ.ai != null) S.rivals[champ.ai].fame += 60;
    ev(place >= 2 ? 'good' : 'warn', '武鬥大會', `${h.name}${['首輪就被淘汰', '止步四強', '拿下亞軍'][place]}，名聲 +${fame}。冠軍是${champ.ag ? champ.ag + '的' : ''}${champ.n}`); }
  S.tHist = S.tHist || []; S.tHist.push({ y, place, champ:(champ.ag ? champ.ag + '的' : '') + champ.n, me:place === 3, hero:h.name }); if (place === 3 && typeof vaultAdd === 'function') vaultAdd('belt');
  const nw = `第 ${y} 年武鬥大會由${champ.me ? h.name : (champ.ag ? champ.ag + '的' : '') + champ.n}奪冠`, rep = { y, log, place, champ, fame, ...(c2 ? { my:pl.my.map(x => ({ r:x.r, n:x.n, ag:x.ag || '', win:x.win })), gold:place === 3 ? TOUR_G : Math.round(g2) } : {}) };
  if (!solo) news('good', nw); else { rep.nw = nw; BUB.q.length = Math.min(BUB.q.length, bn); }   // solo：看完重播才上週報、他也不先喊出來
  if (solo) { S.tourMs = (S.tourMs || []).concat(S.msgs.filter(m => !ms0.has(m))); S.msgs = S.msgs.filter(m => ms0.has(m)); S.tourRep = rep; if (went && typeof trTourBack === 'function') trTourBack(h); return; }
  if (!offline) tourPop(y, log, place, champ, fame); else S.tourRep = rep;
}

// ---- v17.11：長路的畫法 ----　§A2 §A2-6
// 天空、雲、兩層遠山（整條路共用，視差）
function drawSky(now){
  const hw = 180 / cam.z, L = cam.x - hw - 10, R = cam.x + hw + 10;
  ctx.fillStyle = '#a8d8f0'; ctx.fillRect(L, -400 /* §K2-5：看得比較高 */, R - L, VH + 400); ctx.fillStyle = '#c4e4f4'; ctx.fillRect(L, 50, R - L, 50);
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  for (let i = 0; i < 26; i++) { const u = ((i * 173 + now / 900) % (WW * .3 + 260)) - 130 + cam.x * .7, y = 10 + (i * 37) % 34; if (u < L - 30 || u > R) continue; ctx.fillRect(Math.round(u), y, 22, 5); ctx.fillRect(Math.round(u) + 5, y - 3, 12, 3); }
  [[.72, 'far'], [.45, 'near']].forEach(([f, k]) => ctx.drawImage(vilHills(k), cam.x * f - 200, 0, WW * (1 - f) + 400, 110));
}
// 野外的地面：每區不同的後方地形、路面、前方草邊（預先畫成一長條）
let WGROUND = null;
const ZROAD = ['#b89a6e', '#8a7050', '#a89070', '#7a7068', '#d8c08a', '#c8d0d8', '#4a3a4a'];
function wildGround(){ if (WGROUND) return WGROUND; const W0 = Math.ceil(WW - VW), c = document.createElement('canvas'); c.width = W0; c.height = VH; const g = c.getContext('2d');
  // v17.34：野外是自然土路，寬度和村子的車道一樣（V_ROAD～V_ROAD_B）；上下緣是不規則的草邊，每區用自己的地面顏色
  const n1 = x => Math.sin(x * .31) * .9 + Math.sin(x * .113 + 1.7) * 1.1 + Math.sin(x * 1.37) * .5;
  const seg = (x0, x1, back, road, verge, k) => { const a = Math.round(x0 - VW), w = Math.round(x1 - x0) + 14;
    g.fillStyle = back; g.fillRect(a, 92, w, V_ROAD - 92 + 3); speckle(g, a, 92, w, V_ROAD - 92, [monMix(back, '#ffffff', .12), monMix(back, '#000000', .15)], w / 2, k);
    g.fillStyle = verge; g.fillRect(a, V_ROAD_B - 3, w, VH - V_ROAD_B + 3); speckle(g, a, V_ROAD_B, w, VH - V_ROAD_B, [monMix(verge, '#ffffff', .15), monMix(verge, '#000000', .15)], w / 3, k + 7);
    for (let x = a; x < a + w; x++) { const wx = x + VW, t = V_ROAD + Math.round(n1(wx) * .9), b = V_ROAD_B - 1 + Math.round(n1(wx + 57) * .9);
      g.fillStyle = road; g.fillRect(x, t, 1, b - t + 1);
      g.fillStyle = monMix(road, '#000000', .18); g.fillRect(x, b, 1, 1);   // 下緣的陰影
      g.fillStyle = monMix(road, '#ffffff', .12); g.fillRect(x, t, 1, 1); }
    speckle(g, a, V_ROAD + 2, w, V_ROAD_B - V_ROAD - 4, [monMix(road, '#000000', .14), monMix(road, '#ffffff', .14)], w / 1.5, k + 3);
    // 車轍：兩條淡淡的線
    g.fillStyle = monMix(road, '#000000', .08); for (let x = a; x < a + w; x++) if ((x * 7 + k) % 11 > 2) { g.fillRect(x, V_ROAD + 9, 1, 1); g.fillRect(x, V_ROAD_B - 9, 1, 1); } };
  seg(VW, ZONES[0].rect[0], '#6f9a48', '#b89a6e', '#6f9a48', 1);
  ZONES.forEach((Z, z) => seg(Z.rect[0], Z.rect[2], Z.c, ZROAD[z], z === 4 ? '#e0cc98' : z === 5 ? '#eef3f8' : z === 6 ? '#2e2238' : monMix(Z.c, '#000000', .1), z * 11 + 2));
  seg(CAP.x0 - CAPMIX, CAP.x1 + 14 + CAPMIX, '#8a9a6a', '#c4a77a', '#6f9a48', 99);   // v17.44：往兩邊多鋪 CAPMIX，交界淡出時露出來
  paveIso(g, Math.round(CAP.x0 - VW) - CAPMIX, Math.round(CAP.x1 - VW) + 14 + CAPMIX, CAP.x0 - VW);   // 王都：和村子一樣的菱形石板路
  return WGROUND = c; }
// v17.40：草原、森林、荒地改成正面 Kenney Q 版（ART.wild，design-wip 的 design/wild/wild.py）。每區預先拼成一條長畫布：
// 後方地面＋背景物（腳底對齊 V_BASE 附近）、土路（V_ROAD～V_ROAD_B）、路下方的草邊和小東西
// v17.44：區域交界不再一刀切：草原↔森林在交界前後各 60 混色、兩邊背景物交錯；森林／荒地靠王都那一側，地面用格子交錯慢慢讓給王都的石板路
const WSTRIP = {}, ZMIX = 60, CAPMIX = 72;
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const ZKIT = z => z === 2 ? { g:['s0', 's0', 's0', 's1'], rT:'sT', rM:'sM', rB:'sB' } : z === 1 ? { g:['fg0', 'fg0', 'fg0', 'fg1'], rT:'frT', rM:'frM', rB:'frB' } : { g:['g0', 'g0', 'g0', 'g0', 'g0', 'g1', 'g1', 'g2'], rT:'rT', rM:'rM', rB:'rB' };
// 一區的地面：[後方（V_ROAD 以上）, 路＋路下方]
function zoneGround(z, W, rnd){
  const T = n => rideCanvas(n, 'wild'), K = ZKIT(z), mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = VH; return c; };
  const back = mk(), front = mk(), gb = back.getContext('2d'), gf = front.getContext('2d');
  const row = (g, y, n) => { for (let x = 0; x < W; x += 16) g.drawImage(T(n || K.g[Math.floor(rnd() * K.g.length)]), x, y); };
  for (let y = 92; y < V_ROAD; y += 16) row(gb, y);
  row(gf, V_ROAD - 6, K.rT); row(gf, V_ROAD + 6, K.rM); row(gf, V_ROAD + 18, K.rM); row(gf, V_ROAD_B - 8, K.rB);
  for (let y = V_ROAD_B + 8; y < VH; y += 16) row(gf, y);
  return [back, front]; }
// 疊上另一區的地面，每一欄照 f(x) 的比例混色
function mixCols(dst, src, f){ const g = dst.getContext('2d'); for (let x = 0; x < dst.width; x++) { const t = f(x); if (t <= .01) continue; g.globalAlpha = Math.min(1, t); g.drawImage(src, x, 0, 1, VH, x, 0, 1, VH); } g.globalAlpha = 1; }
// 格子交錯淡出（2 像素一格的 Bayer 點陣）：keep(x) 越小，挖掉的格子越多
function ditherOut(cv, keep){ const g = cv.getContext('2d'), d = g.getImageData(0, 0, cv.width, VH), px = d.data;
  for (let x = 0; x < cv.width; x++) { const k = keep(x); if (k >= .999) continue;
    for (let y = 0; y < VH; y++) if (k * 16 <= BAYER[((y >> 1) & 3) * 4 + ((x >> 1) & 3)]) px[(y * cv.width + x) * 4 + 3] = 0; }
  g.putImageData(d, 0, 0); }
function zoneStrip(z){
  if (WSTRIP[z]) return WSTRIP[z];
  const [x0, , x1] = ZONES[z].rect, W = Math.round(x1 - x0) + 14, c = document.createElement('canvas'); c.width = W; c.height = VH; const g = c.getContext('2d');
  let sd = 1234 + z * 97; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, pk = a => a[Math.floor(rnd() * a.length)];
  const T = n => rideCanvas(n, 'wild'), put = (n, x, b) => { const cv = T(n); g.drawImage(cv, Math.round(x), Math.round(b) - cv.height); };
  // 森林味（0＝草原、1＝森林）：草原尾端和森林開頭照它混；keep：靠王都那一側慢慢讓出來
  const B0 = z === 0 ? W - 7 : -7, fo = z === 2 ? () => 0 : x => sstep(B0 - ZMIX, B0 + ZMIX, x);
  const keep = z === 1 ? x => 1 - sstep(W - CAPMIX, W, x) : z === 2 ? x => sstep(0, CAPMIX, x) : () => 1;
  const [back, front] = zoneGround(z, W, rnd);
  if (z <= 1) { const [b2, f2] = zoneGround(1 - z, W, rnd), m = z === 0 ? fo : x => 1 - fo(x); mixCols(back, b2, m); mixCols(front, f2, m); }
  if (z >= 1) { ditherOut(back, keep); ditherOut(front, keep); }
  g.drawImage(back, 0, 0);
  const items = [];   // [名稱, x, 腳底 y]，最後照腳底排序再畫（後面的先畫）
  const FRONT0 = ['tree', 'tree', 'stree', 'bush', 'atree'], FRONT1 = ['tree', 'tree', 'stree', 'bush', 'mush', 'atree', 'log', 'stump', 'bush'];
  if (z <= 1) {
    if (z === 0) items.push(['farm', W * .12, V_BASE + 2], ['field', W * .42, V_BASE - 6], ['hay', W * .42 + 84, V_BASE - 2], ['hay', W * .42 + 96, V_BASE + 2], ['fence', W * .72, V_BASE + 8], ['fence', 2, V_BASE + 8]);
    // 森林後排兩層：越接近森林越密（草原尾端只零星幾棵）
    for (let i = 0, x = -6; x < W; x += 13, i++) { const p = Math.pow(fo(x + 20), 1.3) * keep(x); if (rnd() < p) items.push([['treeD', 'treeD', 'atreeD', 'treeD', 'streeD'][i % 5], x, 92 + (i * 5) % 7]); }
    for (let i = 0, x = 4; x < W; x += 17, i++) { const p = fo(x + 10) * keep(x); if (rnd() < p) items.push([['treeM', 'streeM', 'treeM', 'atreeM', 'treeM', 'satreeM'][i % 6], x, 104 + (i * 3) % 5]); }
    // 前排：兩邊的東西交錯
    for (let x = 4; x < W - 16; x += 16 + rnd() * 20) { const f = fo(x);
      if (z === 0 && f < .02 && (Math.abs(x - W * .12 - 24) < 34 || (x > W * .42 - 14 && x < W * .42 + 110))) continue;
      if (rnd() > keep(x)) continue;
      items.push([pk(rnd() < f ? FRONT1 : FRONT0), x, V_BASE + 1 + rnd() * (f < .5 ? 4 : 3)]); }
  } else {
    for (let x = 6; x < W - 16; x += 22 + rnd() * 30) { if (rnd() > keep(x)) continue; items.push([pk(['pillar', 'pillar2', 'cactus', 'cactus', 'rock', 'skull', 'pillar']), x, V_BASE - 8 + rnd() * 11]); }
  }
  items.sort((a, b) => a[2] - b[2]).forEach(([n, x, b]) => put(n, x, b));
  g.drawImage(front, 0, 0);
  for (let x = 10; x < W - 16; x += 40 + rnd() * 50) { if (rnd() > keep(x)) continue; const f = fo(x); put(z === 2 ? pk(['rock', 'cactus', 'skull']) : rnd() < f ? pk(['mush', 'bush', 'tree', 'sprout']) : pk(['mush', 'bush', 'sprout']), x, VH + 2 + rnd() * 4); }
  return WSTRIP[z] = c; }
// 每區的遠景
function drawZoneBack(z, x0, x1, bm){
  const w = x1 - x0, at = k => x0 + w * k;
  if (z <= 2 && ART.wild) { if (z === 2) { const gr = ctx.createLinearGradient(x0 - 14, 0, x0 + CAPMIX, 0); gr.addColorStop(0, 'rgba(240,190,120,0)'); gr.addColorStop(1, 'rgba(240,190,120,.3)'); ctx.fillStyle = gr; ctx.fillRect(x0 - 14, 0, w + 28, 92); } ctx.drawImage(zoneStrip(z), x0, 0); return; }   // v17.40
  if (z === 0) { drawBld(ctx, 'field', at(.2), 88, 44, 30, 'day'); drawBld(ctx, 'field', at(.62), 90, 40, 28, 'day'); drawBld(ctx, 'cottage', at(.42), 92, 26, 24, bm, { roof:'#c0563f' }); }
  else if (z === 1) for (let x = x0 + 4, i = 0; x < x1 - 10; x += 19, i++) drawBld(ctx, 'tree', x, 78 + (i % 3) * 6, 22, 34, 'day');
  else if (z === 2) { drawBld(ctx, 'ruins', at(.3), 88, 44, 30, 'day'); drawBld(ctx, 'rock', at(.6), 106, 16, 12, 'day'); drawBld(ctx, 'rock', at(.8), 104, 20, 14, 'day'); ctx.fillStyle = '#a08a60'; ctx.fillRect(at(.05), 70, 50, 48); ctx.fillStyle = '#8a7650'; ctx.fillRect(at(.05), 70, 50, 4); }
  else if (z === 3) { ctx.fillStyle = '#5a524a'; for (let x = x0; x < x1; x += 6) { const t = 50 + Math.round(Math.sin(x / 23) * 10 + Math.sin(x / 7) * 3); ctx.fillRect(x, t, 6, 118 - t); } [.2, .55, .85].forEach(k => drawBld(ctx, 'mine', at(k), 96, 22, 22, 'day')); }
  else if (z === 4) { ctx.fillStyle = '#3d6f9e'; ctx.fillRect(x0, 66, w, 52); ctx.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < 14; i++) ctx.fillRect(x0 + ((i * 53) % w), 72 + (i * 17) % 40, 8, 2); drawBld(ctx, 'wreck', at(.6), 92, 44, 26, 'day'); }
  else if (z === 5) [.1, .35, .62, .85].forEach((k, i) => drawBld(ctx, 'mountain', at(k) - 24, 56 + (i % 2) * 8, 48, 62 - (i % 2) * 8, 'day'));
  else if (z === 6) { ctx.fillStyle = 'rgba(40,20,60,.35)'; ctx.fillRect(x0, 0, w, 118); drawBld(ctx, 'darkcastle', x1 - 96, 28, 76, 90, 'day'); }
}
const CAPG = [RY1, RY1 - 110, RY1 - 214], CAPST = () => CAP_ST.map(([lo, hi]) => ({ lo:CAP.x0 + lo, hi:CAP.x0 + hi }));   // 王都三層的路面、石階（lo＝下面那層的 x、hi＝上面那層的 x）
function capBase(a, b, G, ST){   // v22.35：王都不會動的部分（城牆、塔樓、三層擋土牆、石板路、草地、石階），先畫好存起來（bgCache）
  VG.fillStyle = '#b0aaa0'; VG.fillRect(a, G[2] - 70, b - a, 64); for (let x = a; x < b; x += 12) VG.fillRect(x, G[2] - 76, 6, 6);   // 最後面的城牆
  VG.fillStyle = '#a6a096'; [a + 30, a + 206, a + 478, a + 610, b - 56].forEach(tx => { VG.fillRect(tx, G[2] - 100, 26, 94); [0, 10, 20].forEach(k => VG.fillRect(tx + k, G[2] - 106, 5, 6)); });   // 塔樓
  const tier = i => { const g = G[i], bot = i ? G[i - 1] - 8 : g + 3 * DH + 60;   /* §美-1 v23.09（第 2 條）：牆往下補滿到下面那層的路，中間不再露出一條天空 */
    VG.fillStyle = '#968c80'; VG.fillRect(a, g + 8, b - a, bot - g - 8); VG.strokeStyle = '#807769'; VG.lineWidth = 1; for (let y = g + 12; y < bot; y += 8) for (let x = a + ((y / 8 | 0) % 2) * 10; x < b; x += 20) VG.strokeRect(x + .5, y + .5, 18, 6);   // 擋土石牆
    VG.fillStyle = '#6e665e'; VG.fillRect(a, g + 8, b - a, 2);
    VG.fillStyle = VC.st; VG.fillRect(a, g - 8, b - a, 14); VG.fillStyle = VC.st2; for (let y = g - 5; y < g + 6; y += 5) for (let x = a + ((y / 5 | 0) % 2) * 5; x < b; x += 10) VG.fillRect(x, y, 7, 1);   // 石板路
    VG.fillStyle = WC.ol; VG.fillRect(a, g + 6, b - a, 2); };
  tier(2); tier(1); tier(0);
  { const g = G[0] + 8; VG.fillStyle = VC.g; VG.fillRect(a, g, b - a, 3 * DH + 60); pxBands(a, b, g, [[monMix(VC.g, '#1e3a14', .3), 2], [monMix(VC.g, '#1e3a14', .15), 2, 1]]); }   // 大街前面：草地（跟村子一樣）
  ST.forEach((S2, k) => { const ylo = G[k] - 8, yhi = G[k + 1] + 6, n = 12; for (let o = 0; o < 2; o++) for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, x = S2.lo + (S2.hi - S2.lo) * (t0 + t1) / 2, yb = ylo + (yhi - ylo) * t0, yt = ylo + (yhi - ylo) * t1;
    if (!o) { VG.fillStyle = WC.ol; VG.fillRect(Math.round(x - 11), Math.round(yt) - (i < n - 1 ? 2 : 0), 22, Math.ceil(yb - yt) + 2); continue; }   // §美-1 v23.09（第 3 條）：先鋪一圈粗邊，再畫石階
    VG.fillStyle = '#d2ccc4'; VG.fillRect(Math.round(x - 9), Math.round(yt), 18, Math.ceil(yb - yt)); VG.fillStyle = '#bab4ac'; VG.fillRect(Math.round(x - 9), Math.round(yt) + 3, 18, Math.max(0, Math.ceil(yb - yt) - 3)); VG.fillStyle = '#787068'; VG.fillRect(Math.round(x - 9), Math.round(yt), 18, 1); VG.fillRect(Math.round(x - 9), Math.round(yt), 1, Math.ceil(yb - yt)); } });   // 石階
}
// 王都的房子、路人、路燈：capital.js drawCapital（§A2-5 方絢 12/22 加寬）
function drawWild(now){
  const hw = 180 / cam.z, L = cam.x - hw - 40, R = cam.x + hw + 40; if (R < VW) return;
  const hr = hourOf(), bm = hr >= 20 || hr < 6 ? (hr >= 23 || hr < 6 ? 'late' : 'night') : 'day', h = H();
  if (WILD_ONLY < 2) { ctx.fillStyle = '#76a076'; ctx.beginPath(); ctx.moveTo(VW, 100); for (let x = VW, i = 0; x <= WW + 22; x += 22, i++) ctx.lineTo(x, 70 - Math.round(Math.sin(i * .9) * 4 + Math.sin(i * .37 + 1) * 6)); ctx.lineTo(WW + 22, 100); ctx.fill(); }   // v19.59：野外天空下面一排綠色遠山（草圖 02-03、02-05）
  if (WILD_ONLY < 2) ctx.drawImage(wildGround(), VW, 0, WW - VW, VH);
  // v19.71（開發者 16:26「王都比擬村莊製作，之後會在王都裡加很多東西」→ 16:27 依建議 → 16:28 草圖_王都三層「可以」）：
  //   上中下三層、石砌擋土牆、石階連起來（大街→中層在右、中層→上層在左）、石板地、最後面有塔樓的城牆、路燈晚上亮、衛兵巡邏；
  //   §A2-5 方絢 12/22：大街＝驛站、大武具店、大劇院、分部、往荒地的城門；中層＝商會、拍賣場、貴族、大競技場；上層＝王城
  if (CAP.x1 + 14 > L && CAP.x0 < R) drawCapital(now, h);
  ZONES.forEach((Z, z) => { const [x0, , x1] = Z.rect; if (x1 < L || x0 > R) return;
    if (!WILD_ONLY) drawZoneBack(z, x0, x1, bm); if (typeof drawUnder === 'function') drawUnder(z, now, L, R); if (z === 0 && typeof dunMap === 'function') dunMap(); if (z === 1 && typeof wdMap === 'function') wdMap(L, R);
    // 路標（還沒開放的區域：名字寫在柵欄上方，不立路標）
    const open = zoneOpen(z);
    if (open && z) { ctx.fillStyle = '#6a4428'; ctx.fillRect(x0 + 6, 104, 2, 16); nameTag(ctx, Z.n, x0 + 7, 102, 'npc'); }   /* 草原的入口是村口大門，不另外立路牌 */
    // 魔王在區域盡頭（任務演出中會另外畫）
    const bossScn = SCN && !SCN.off && SCN.t === 'boss' && SCN.z === z;
    const bk = BOSSART.rest(now);   // §C3：平常站著，每 9 秒大笑一下
    if (z === 2 && (S.rv || !h.bossKill) /* 復活期間，打倒過牠的那位也看得到 */ && !bossScn) drawMonster(ctx, S.rv ? 'bonekingrv' : 'boneking', x1 - 78, 146 + 3 * DH, bk.kind, bk.f, false, true);
    if (z === 6 && zoneOpen(6) && !S.boss2Done && !bossScn) drawMonster(ctx, 'abyss', x1 - 56, 147 + 3 * DH, bk.kind, bk.f, false, true);
    // v17.44：還沒開放：Kenney 木柵欄兩排擋路、紅叉木牌、盔甲守衛；柵欄後面漸層變暗
    if (typeof gwBlock === 'function') gwSeam(z, x0), gwBlock(z, x0, x1, now);   // §D1-5-開路：剛打贏守門，把擋路的撤掉
    if (!open) { const FX = x0 + 4, gr = ctx.createLinearGradient(FX - 2, 0, FX + 12, 0);
      gr.addColorStop(0, 'rgba(10,12,20,0)'); gr.addColorStop(1, 'rgba(10,12,20,.45)'); ctx.fillStyle = gr; ctx.fillRect(FX - 2, -400, 14, VH + 400);
      ctx.fillStyle = 'rgba(10,12,20,.45)'; ctx.fillRect(FX + 12, -400, x1 + 14 - FX - 12, VH + 400);
      if (ART.wild && ART.wild.fcol) { const sp = (n, x, b) => { const cv = rideCanvas(n, 'wild'); ctx.drawImage(cv, Math.round(x), Math.round(b) - cv.height); };
        sp('fcol', FX - 6, V_ROAD_B + 6); sp('fcol', FX + 2, V_ROAD_B + 2); sp('xsign', FX - 30, V_ROAD - 1); sp('guard', FX - 28, 146); }
      nameTag(ctx, Z.n, FX + 2, 89, 'npc'); }
  });
}
// 小地圖：整條路（村子＋野外），白框是目前看到的範圍，紅點是勇者（MINI 沿用村子模組的設定）
function drawWorldMini(now){
  if (!S.miniOn) return; MINI.x0 = 20; MINI.x1 = 340; MINI.y = SH - 40; MINI.h = 8;   // v19.0：按「小地圖」才出現，放在下面（K2-4）
  try {
    const { x0, x1, y, h: mh } = MINI, k = (x1 - x0) / WW, hw = 180 / cam.z, hh = H(), hm = heroMap(hh);
    ctx.fillStyle = 'rgba(16,20,30,.6)'; ctx.fillRect(x0 - 2, y - 2, x1 - x0 + 4, mh + 4);
    ctx.fillStyle = '#4f9a8a'; ctx.fillRect(x0, y + 1, VW * k, mh - 2);
    ctx.fillStyle = '#f2c14e'; ctx.fillRect(x0 + (VD.office - 20) * k, y + 1, Math.max(1, 40 * k), mh - 2);
    ctx.fillStyle = '#9aa4b8'; ctx.fillRect(x0 + CAP.x0 * k, y + 1, (CAP.x1 - CAP.x0) * k, mh - 2);
    ZONES.forEach((Z, z) => { ctx.fillStyle = zoneOpen(z) ? Z.c : '#2a2f3c'; ctx.fillRect(x0 + Z.rect[0] * k, y + 1, Math.max(1, (Z.rect[2] - Z.rect[0]) * k), mh - 2); });
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = .7; ctx.strokeRect(x0 + (cam.x - hw) * k, y - 1, hw * 2 * k, mh + 2);
    const px = hm === 'vil' ? V.x : !heroHidden(hh) ? hh.x : null;
    if (px != null) { ctx.fillStyle = '#ff7b7b'; ctx.beginPath(); ctx.arc(x0 + px * k, y + mh / 2, 2, 0, 7); ctx.fill(); }
    // 勇者在屋裡：門口上方冒一個小泡泡（畫在夜色之後）
    if (V.inside && hm === 'vil') doorEmo(now);   // v17.56：門口上方冒 Kenney 表情泡泡
  } catch (e) { console.error(e); }
}
// 鏡頭：整條路高度剛好塞滿畫面，左右跟著勇者（或玩家滑到的地方）
var CAMLOCK = false;   // v19.54：鏡頭鎖在勇者身上（他的腳固定在螢幕正中間的高度）
function worldCam(h, hm, now){
  { const g = typeof gwCam === 'function' ? gwCam(h, now) : null; if (g) { CAMLOCK = true; V.cx = null; return g; } }   // v22.48：打倒守門的勝利畫面，鏡頭先拉近、再看出口
  { const b = typeof vlkOn === 'function' ? vlkOn(h) : null; if (b) { CAMLOCK = true; V.cx = null; if ((V.look.me || V.look.cap) && b.x > GX + 1.5) return camAt(b.x + b.w / 2, b.y ?? 137, Math.max(CAMZ, SH / (VH + 3 * DH + 40)));   /* v21.96：鏡頭跟著跑業務的你，你在野外 */ return camAt(b.x + b.w / 2, V_WALK + VOFF[b.t], Math.max(CAMZ, SH / (VH - VTOP))); } }   // v21.60：看村子別的地方（js/vlook.js）
  const z = SH / VH, panning = V.pan != null && ((V.drag && V.drag.moved) || now - V.panT < 3500); if (!panning) V.pan = null;
  const gone = ['dead', 'retired', 'left'].includes(h.act) || (heroHidden(h) && !(typeof postIn === 'function' && postIn(h)) && !campSleep(h) /* 在帳篷裡睡：鏡頭留在營地（原本跳回村子的事務所，看不到帳篷，夜襲來了才從村子移過去） */);   // v21.91：進據點過夜時鏡頭留在小屋門口（原本跳回村子的事務所，暗下來前閃一下村子）
  const vp = hm === 'vil' ? villagePos(h) : null; let x = panning ? V.pan : hm === 'vil' ? vp[0] : gone ? VD.office : h.x;
  // v17.38：村子裡鏡頭先不動，勇者快走出畫面（離中心超過半個畫面的 55%）才跟過去
  // v19.54（開發者 12/6 10:51 依推薦）：鏡頭一直把勇者放在左右正中間（拿掉原本快出畫面才跟的做法），慢半拍跟上
  V.cx = null; CAMLOCK = !panning && !gone;
  // v19.3（12/4 12:07）：村子裡畫面放大、鏡頭上下也跟著他（看得到約 160 寬）；野外照舊（第 5 批改）
  if (x < VW + 40 && !gone) return camAt(x, vp && !panning ? vp[1] : !panning && h.x <= GX + 1.5 ? h.y : V_BASE + VOFF[1], Math.max(CAMZ, SH / (VH - VTOP)));   // v22.38：他已經算在野外、人還站在村口（剛要出村），鏡頭照他站的高度，不跳到上一層
  const z1 = Math.max(CAMZ, SH / (VH + 3 * DH + 40)); return gone ? [x, VH / 2, z1] /* 他不在：看整片，不用放低 */ : camAt(x, !panning && hm !== 'vil' ? h.y - (inCap(h.x) ? 12 : 0) /* 王都的路比較低，鏡頭高度照舊 */ : VH / 2, z1);   // v19.4：野外也放大、上下跟著他（往下的格子看得到）
}
// 舊存檔：寶箱、精英怪、迷路旅人不在新的路上的話，重新放到該區的路上
function mtFix(mt){ const fix = o => { if (!o || !ZONES[o.z]) return; const R = ZONES[o.z].rect; if (!(o.x >= R[0] && o.x <= R[2] && o.y >= R[1] - 2 && o.y <= R[3] + 2)) { o.x = rand(R[0] + 14, R[2] - 14); o.y = rand(R[1] + 6, R[3] - 4); } };
  (mt.chests || []).forEach(fix); if (!(mt.elite && mt.elite.on)) fix(mt.elite);   /* §C2-5 正在打：跟著他站，不搬走 */ fix(mt.lost); }

// ================= v17.12：交通（徒步、騎馬、驛馬車、傳送陣） =================　§A2-1 §G7-4 §I5
// 勇者照固定速度一步一步走，不再瞬移；路上的時間算進任務。交通工具由勇者依個性和錢包自己選。
const UPH = { walk:160, horse:400, coach:700 };   // 每小時走幾個世界單位（草原入口走路約 1 小時）
const MODE_N = { walk:'走路', horse:'騎馬', coach:'坐驛馬車', tele:'用傳送陣' };
const COACH_FARE = 200, TELE_FEE = 400, HORSE_PRICE = 5000, HORSE_FEED = 100;   // v21.99（開發者 12/15 選甲）：勇者搭驛馬車跟你一樣 200（原本 20）；傳送陣 150 → 400，比馬車貴   // v21.96（開發者 12/15 選丙、「調成一樣」）：勇者的馬跟你的馬同價（原本 600、15）
const COACH_A = () => GX, COACH_B = () => CAPCOACH();   // 驛馬車：村口 ↔ 王都驛站
const teleOpen = () => stageOf() >= 3;   // 事務所到「王國」階段才有傳送陣
// 勇者自己挑交通工具
function pickMode(h, fromX, toX){
  const dist = Math.abs(toX - fromX); if (dist < 60 || h.dlv || h.dlv2 || h.hw || h.fl || h.pkRun === dk()) return 'walk';   /* §D4-2：受傷走回來一律用走的 */   // v22.05（檢查員 12/15）：帶著人的時候用走的（傳送、騎馬、馬車會把人丟在後面）
  const far = Math.max(fromX, toX) > CAP.x1 + 20;
  if (teleOpen() && far && dist > 900 && S.gold >= TELE_FEE * 4) return 'tele';
  const thrift = h.goal === 'etf' || hx(h, 'H') < .3, fancy = h.goal === 'seiko', health = h.goal === 'health';
  if (h.horse && !((h.horse.hurt || 0) > S.day) && !(health && dist < 500)) return 'horse';
  const lo = Math.min(fromX, toX), hi = Math.max(fromX, toX), coachOk = lo <= COACH_A() + 4 && hi >= COACH_B() - 10 && (h.act === 'mission' ? S.gold >= COACH_FARE : h.wallet >= COACH_FARE);   // v21.99：出任務的車費事務所出（錢-1），平常他自己付
  if (coachOk && (fancy || dist > 700 || (!thrift && dist > 450))) return 'coach';
  return 'walk';
}
// 這段路要幾小時
function legHours(h, mode, fromX, toX){
  const wc = wideCut(fromX, toX), dist = Math.abs(toX - fromX) - capCut(fromX, toX) - wc;   // §A2-5：王都加寬後，走一趟的時間照原本   // §A2-寬：野外加寬多出來的路也不算
  if (mode === 'tele') return .3;
  if (mode === 'horse' && hsCross(fromX, toX)) { const seg = hsCross(fromX, toX) - wideCut(Math.max(Math.min(fromX, toX), COACH_A()), hsEnt()); return RIDE_H(h) + Math.max(0, dist - seg) / (UPH.horse * WILD_K * horseSpd(h)); }   // §I5-2 12/22：騎馬去王都 10 分鐘（1/1 改，horse.js RIDE_BASE）（路上演趕路畫面，horse.js）
  if (mode === 'coach') { const lo = Math.min(fromX, toX), hi = Math.max(fromX, toX), seg0 = Math.max(0, Math.min(hi, COACH_B()) - Math.max(lo, COACH_A())), seg = seg0 - (seg0 > 0 ? wideCut(Math.max(lo, COACH_A()), Math.min(hi, COACH_B())) : 0);
    return .25 + (dist - seg) / (h.horse ? UPH.horse * WILD_K * horseSpd(h) : UPH.walk * WILD_K); }   /* v19.72：坐馬車那段瞬間到 */   // 平均等車 15 分鐘
  return dist / (UPH[mode] * (mode === 'horse' ? WILD_K * horseSpd(h) : mode === 'walk' ? WILD_K * (typeof lgWalk === 'function' ? lgWalk(h) : 1) /* §I2-3i 散步 */ * (h.hw ? HW_SPD[h.hw.k] || .6 : 1) / (h.hw ? 1.25 : 1) : 1));   /* §D4-2：一跛一跛走，連停下來喘氣的時間一起算 */   // 12/15：他走路照野外新速度（你跑業務的 agwalk 不用這個，照舊）   // v17.102：馬的感情越好跑越快
}
// 任務的單程時間（接任務時算好，存在任務上）
function missionTGo(h, o){ if (!o || o.z == null || o.z < 0 || !ZONES[o.z]) return 0; const R = ZONES[o.z].rect, cx = (R[0] + R[2]) / 2, m = pickMode(h, GX, cx); return legHours(h, m, GX, cx); }
// 開始一段路：選交通工具、付錢、算速度
function startLeg(h){
  const fromX = h.x, toX = h.tx, dist = Math.hypot(h.tx - h.x, h.ty - h.y), mode = pickMode(h, fromX, toX), hours = Math.max(.05, legHours(h, mode, fromX, toX) + Math.abs(layY(h.ty) - layY(h.y)) * .5 * (hasP(h, 'compass') ? .6 : 1));   // v19.4：每深一格單程多約半小時；方向感好省一點
  const wc = wideCut(fromX, toX), leg = { tx:h.tx, fromX, toX, dist, mode, hours, spd:Math.max(1, dist - wc) / (hours * DAY_SEC / 24) /* §A2-寬：加寬多出來的路不算時間，也不讓他走得比較快（時鐘放慢，wideSlow） */, eta:hourOf() + hours, big:Math.abs(toX - fromX) > 150, enc:null, met:0 };
  if (mode === 'coach') { const F = h.fareAt, dr = Math.sign(toX - fromX); if (!(F && F.d === dk() && F.dr === dr && Math.abs(F.x - fromX) < 20)) { if (h.act === 'mission') { S.gold -= COACH_FARE; finAdd('trav', -COACH_FARE); } else { h.wallet -= COACH_FARE; trPay(h, COACH_FARE); } } h.fareAt = { d:dk(), dr, x:fromX }; }   // v21.92：還站在上車的地方、只是目的地改了，不再付一次
  if (mode === 'tele') { S.gold -= TELE_FEE; finAdd('trav', -TELE_FEE); leg.tp = performance.now(); leg.tpFrom = [h.x, h.y]; h.x = h.tx - Math.sign(toX - fromX) * 12; h.y = h.ty; }
  if (leg.big && !offline && !h.hw && h.pkRun !== dk() /* §D4-逃：逃回來的路上不遇到別人 */ && !(h.dlv && (h.dlv.pet || h.dlv.k === 'rescue')) /* §F4-找、§演-7：牽著牛、羊、帶著人走的時候，路上不遇到旅人 */ && chance(mode === 'walk' ? .1 : .15)) { leg.enc = 'trav';   /* §D1-5-路（方絢 1/2「路上擋路的怪物 不用再有」「路上的商人也刪掉」）：怪、賣茶商人那兩份＝這趟沒遇到人，旅人的機會不變 */ if (leg.enc === 'trav' && (!lostOk() || S.mt && S.mt.lost)) leg.enc = null; /* 抽到旅人但還沒隔半年：這趟就沒遇到人 */ leg.encX = fromX + (toX - fromX) * rand(.4, .6); }   // v20.73（開發者 12/7「路上的人不要突然跑出來」）：一出發就站在半路上（還在畫面外），他走到面前才碰上
  if (mode === 'horse' && !h.hw) { const c = hsCross(fromX, toX); if (c && leg.hours > RIDE_H(h) + .02 && dist > c + 1) leg.spd = Math.max(1, dist - c - (wc - wideCut(Math.max(Math.min(fromX, toX), COACH_A()), hsEnt()))) / ((leg.hours - RIDE_H(h)) * DAY_SEC / 24); }   // §I5-2 12/22：路上騎馬那段（10 分鐘，RIDE_H）由趕路畫面走掉，畫面上騎的這段照剩下的時間算（原本回村前半段快得像飛）
  h.leg = leg;
}
const trPay = (h, v) => { h.trSpent = (h.trSpent || 0) + v; h.trM = (h.trM || 0) + v; };
// 每一格模擬：要走遠路就開始一段；走到了就結束；走到一半可能遇到人
function legTick(h, d){
  if (offline) { h.leg = null; return; }
  if (h.act === 'mission' && h.tx > GX + 1.5 && mPhase(h) === 'prep') { h.leg = null; return; }   // v21.92：接到任務的那一刻還在家準備（7 點才出門），不先上車——原本馬車錢會付兩次
  if (d > 60 && (!h.leg || Math.abs(h.leg.tx - h.tx) > 30)) startLeg(h);
  const L = h.leg; if (!L) return;
  { const nw = performance.now(); if (L.stop > nw + 10000) L.stop = nw; if (L.encT > nw) L.encT = nw - 99999; if (L.tp > nw) L.tp = 0; }   // v21.02：保險——停下來的時間不可能超過 10 秒，超過就是舊時鐘留下來的（bug 表 #17、#64）
  if (d <= 2) { h.leg = null; return; }
  const prog = 1 - d / Math.max(1, L.dist);
  if (L.enc && !L.met && !pkBusy() && (L.encX != null ? Math.abs(h.x - L.encX) < 32 || (h.x - L.encX) * (L.toX - L.fromX) > 0 : prog > .45)) { L.met = 1; L.encT = performance.now(); if (L.enc === 'trav') S.lostW = dk();
    { const dir = Math.sign(L.toX - L.fromX) || 1; L.npx = L.encX != null ? L.encX : h.x + dir * 30; L.npy = h.y; L.stop = L.encT + ENC_STOP / Math.max(1, Math.min(G_MUL, 3));   // v18.22：旅人站在路邊，勇者停下來講兩句
      L.npt = pickS(['請問……村子往哪走？', '勇者大人！我迷路了……', '這條路我走了三圈了']); } }
  // v18.22：路上遭遇的結果（對方先開口，1.3 秒後勇者回話、給影響）
  if (L.enc && L.met && !L.done2 && performance.now() - L.encT > ENC_REPLY / Math.max(1, Math.min(G_MUL, 3))) { L.done2 = 1; encResult(h, L); }
}
const ENC_STOP = 2600, ENC_REPLY = 1300;
function encResult(h, L){ const z = Math.max(0, ZONES.findIndex(Z => h.x >= Z.rect[0] && h.x <= Z.rect[2] + 14));
  if (chance(.5)) { const g = ri(10, 30) + z * 15; h.wallet += g; adj('mood', 4); L.gain = `+${g} 金`; say(pickS([`幫迷路的旅人指了路，他塞了 ${g} 金給我`, `迷路的旅人說謝謝，硬塞了 ${g} 金`]));   /* v20.47：原本沒頭沒尾的「他」 */ }
  else { adj('mood', 5); addFame(1); L.gain = '心情 +5'; say(pickS(['幫他指了路，他一直跟我道謝', '順路帶他走了一段，聊得很開心'])); }
}
// §D1-3 v23.07（方絢 12/21「回村時間預計正負 20 分鐘以內都可以」；Duet v23.06 第 1、3 局：回村比預計早 40 分鐘到 1 小時 20 分）：
//   原本照出發時排的平均速度算（每爬一層多算半小時、草原大門到村口那段也照走路算），他實際用 50 走、那段一下子就換過去，所以早到
//   → 照他接下來真的會走的路算：先走到繩子、一層一層爬（每層 DH）、再橫著走；草原大門↔村口不算；速度用他實際走的（受傷一跛一跛的連喘氣算進去）；路上會停下來講話的多算 25 分鐘
function wClimb(z, La, Lb, x){ let d = 0; if (z < 0 || La === Lb) return [0, x];
  let n = 0; const hop = vx => { const w = Math.abs(x - vx); d += (n++ && Math.abs(w - VINE_GAP) < 2 ? VINE_GAP0 : w) + DH; x = vx; };   // §A2-寬：兩條藤蔓中間橫走的 120 格，時鐘放慢成原本 44 格的時間，預計幾點到也照 44 算
  if (La > Lb) for (let c = La - 1; c >= Lb; c--) hop(VINEX(z, c));
  else for (let c = La; c < Lb; c++) hop(VINEX(z, c));
  return [d, x]; }
function wPathLen(x, y, tx, ty){ const inV = X => X <= GX + 1.5;
  if (inV(x) && inV(tx)) return Math.hypot(tx - x, ty - y);
  if (inV(x)) { x = ENTX(); y = WY0 + 4; }
  if (inV(tx)) { tx = ENTX(); ty = WY0 + 4; }
  const zh = routeOf(x), zt = routeOf(tx), Lh = zh >= 0 ? layY(y) : 0, Lt = zt >= 0 ? layY(ty) : 0;
  if (zh === zt && zh >= 0) { const [a, x1] = wClimb(zh, Lh, Lt, x); return a + Math.abs(x1 - tx); }
  const [a, x1] = wClimb(zh, Lh, 0, x); if (zt < 0 || !Lt) return a + Math.abs(x1 - tx);   // 要去別的路線：先爬回地面那層，橫著走過去
  const xe = x1 < tx ? ZONES[zt].rect0[0] + 4 : ZONES[zt].rect0[2] - 14, [b, x2] = wClimb(zt, 0, Lt, xe);   // 到那條路線的入口，再往下爬
  return a + Math.abs(x1 - xe) + b + Math.abs(x2 - tx); }
const walkSpd = h => HERO_WALK * (typeof lgWalk === 'function' ? lgWalk(h) : 1) * (hasP(h, 'lame') ? [.7, .85, .95][h.aid || 0] : 1) * (h.hw ? (HW_SPD[h.hw.k] || .6) / 1.2 : 1);   // 每一秒（遊戲裡的秒）走幾格；一跛一跛走時，大約六分之一的時間停下來喘氣（試跑量）
const ENC_H = .4;   // 試跑量：路上停下來跟旅人講兩句，大約多花 25 分鐘
const wNearX = X => X <= GX + 1.5 ? ENTX() : X;   // §A2-寬：人在村子裡的，路從草原大門算起
const wNear = X => X <= GX + 1.5 || [0, 1].includes(routeOf(X));   // 檢查員 8：村子、草原、森林才照路算；王都以後中間有一下子換過去的出入口，照舊的算法
function walkLeft(h){ const L = h.leg, now = performance.now(); if (!wNear(h.x) || !wNear(h.tx)) return null; let t = Math.max(0, wPathLen(h.x, h.y, h.tx, h.ty) - wideCut(wNearX(h.x), wNearX(h.tx))) /* §A2-寬 */ / Math.max(walkSpd(h), L.spd || 0) / (DAY_SEC / 24);
  if (L.enc && !L.met) t += ENC_H; else if (L.stop > now) t += ENC_H * clamp((L.stop - now) / ENC_STOP, 0, 1);   // 前面路上站著人、或正停下來講話
  return t; }
// 狀態列：「走路去森林，預計 9:40 到」
function legTxt(h){ const L = h.leg; if (!L || !L.big || offline) return '';
  const toV = L.toX <= GX + 2, z = ZONES.findIndex(Z => L.toX >= Z.rect[0] - 2 && L.toX <= Z.rect[2] + 14), cap = L.toX >= CAP.x0 && L.toX <= CAP.x1;
  if (!toV && !cap && z >= 0) { const R = ZONES[z].rect; if (h.x >= R[0] - 2 && h.x <= R[2] + 14) return ''; }   // v21.41（第八輪試跑錯 AB）：人已經在那一區（不管站在哪一排）就不寫「預計到」
  if (h.fighting) return '';   // v18.10：已經在那一區裡（任務中換位置）就不寫「走路去」
  const rem = Math.hypot(h.tx - h.x, h.ty - h.y), wl = L.mode === 'walk' ? walkLeft(h) : null, e0 = hourOf() + (wl != null ? wl : rem / Math.max(1, L.dist / L.hours));   // v18.10：預計時間照剩下的路重算（原本出發時算一次，晚了還寫早的時間）   // §D1-3 v23.07：走路的照實際會走的路和實際速度算
  const dest = toV ? '村子' : cap ? '王都' : z >= 0 ? ZONES[z].n : '野外', e1 = (L.etaH != null && Math.abs(L.etaH - e0) < .5) ? L.etaH : (L.etaH = Math.ceil(e0 * 6) / 6), eta = e1 >= 30 ? '明天' : fmtH(e1);   /* §D1-3 v23.09（試跑 12/22：受傷一跛一跛走回村，預計 19:00→19:10→19:00→19:20 一直跳；方絢「可以」）：差半小時以上才改 */   // v22.84（Duet 五局：「預計 19:39 到」一下變 19:32、19:31）：算到 10 分鐘，不一直跳
  if (h === H() && V.exiting && performance.now() < V.exiting) return `${MODE_N[L.mode]}${toV ? '回' : '去'}${dest}`;   // 還在村子裡走向村口：先不寫預計時間（不然時間一直往後跳）
  return `${MODE_N[L.mode]}${toV ? '回' : '去'}${dest}，${eta === '明天' ? '預計明天到' : `預計 ${eta} 到`}`; }   // v20.99：「預計 明天 到」多空格
// 畫交通工具：回傳 'hide' 表示勇者在車裡，不畫人；回傳數字表示勇者要往上抬幾格（騎在馬上）
let SUBP = [0, 0];   // §K-順-2：這一格替勇者補了多少；畫站在路上不動的人、馬、怪時先扣回去，不然換他們抖
function drawRide(now, h, x, y){
  const L = h.leg; if (!L || offline) return 0; ctx.translate(-SUBP[0], -SUBP[1]);
  if (L.tp && now - L.tp < 1500) { const a = 1 - (now - L.tp) / 1500; ctx.globalAlpha = a; [[x, y], L.tpFrom].forEach(([px, py]) => { ctx.strokeStyle = '#c9b6ff'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(px, py + 1, 14, 4, 0, 0, 7); ctx.stroke(); ctx.fillStyle = '#f1e8ff'; for (let i = 0; i < 5; i++) ctx.fillRect(px - 10 + i * 5, py - 6 - ((now / 60 + i * 7) % 18), 1.5, 3); }); ctx.globalAlpha = 1; }
  if (L.enc && !L.met && L.encX != null) { const ey = y, left = L.encX > x;   // v20.73：還沒碰上：站在半路等（旅人面向他來的方向）
    { const pk = '#59a8ff', key = pk + '|enc', p = PXP[key] || (PXP[key] = { seed:'px' + key, name:'', sex:'m', age:30, _cloth:pk });
      drawSprite(ctx, p, L.encX, ey, false, now, { moving:false, left, scale:1, noEmo:true }); } }
  if (L.encT && now - L.encT < 3100) {
    if (L.npx != null) { const a = clamp(Math.min(L.encX != null ? 1 : (now - L.encT) / 250, (2500 + 600 - (now - L.encT)) / 600), 0, 1); ctx.globalAlpha = a;   // v18.22：站在路邊不動（原本跟著勇者一起滑），面向勇者
      const pk = '#59a8ff', key = pk + '|enc', p = PXP[key] || (PXP[key] = { seed:'px' + key, name:'', sex:'m', age:30, _cloth:pk });
      drawSprite(ctx, p, L.npx, L.npy, false, now, { moving:false, left:L.npx > x, scale:1, noEmo:true }); ctx.globalAlpha = 1;
      if (now - L.encT < ENC_REPLY / Math.max(1, Math.min(G_MUL, 3)) + 200) ENC_BUB = [L.npt, L.npx, L.npy, 18]; } }
  ctx.translate(SUBP[0], SUBP[1]);
  const left = L.toX < L.fromX;
  // v17.39：驛馬車（灰白馬走路、輪子轉）；進出驛馬車路段時勇者和馬車交叉淡入淡出
  if (L.mode === 'coach' && h.x >= COACH_A() - 2 && h.x <= COACH_B() + 2) {
    const k = clamp(Math.min(h.x - (COACH_A() - 2), COACH_B() + 2 - h.x) / 10, 0, 1);
    const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * k; drawRideSpr(ctx, 'coach_' + (Math.floor(now / 170) % 4), x, y + 1, left); ctx.globalAlpha = a0;
    if (k >= 1) return 'hide'; RIDE_HA = 1 - k; return 0; }
  // v17.39：勇者騎馬（棕馬跳躍式跑法）：先畫馬，勇者坐上去，再把馬背以下和馬頭蓋在勇者前面
  if (opStay() && (L.mode === 'horse' || L.mode === 'coach' && h.horse)) { drawRideSpr(ctx, 'horse_stand', x, y + 1, OPT.s < 0, RIDE_AX); RIDE_FRONT = ['horse_standF', x, y + 1, OPT.s < 0]; return 10; }   // §F3-發-據 停下來聽他說：馬站著
  if (L.mode === 'horse' || (L.mode === 'coach' && h.horse)) { const f = Math.floor(now / 90) % 4;
    drawRideSpr(ctx, 'horse_run_' + f, x, y + 1, left, RIDE_AX); RIDE_FRONT = ['horse_runF_' + f, x, y + 1, left]; return 10 - RIDE_LIFT[f]; }
  return 0;
}
// v17.39：側面 Q 版的馬、馬車（design/rides）。x 是對齊點（騎馬＝勇者的位置，其他＝圖的中間），y 是腳底；left＝朝左（左右翻轉）
const RIDE_CACHE = new Map(), RIDE_AX = 11, RIDE_LIFT = [1, 1, 0, 1];
let RIDE_FRONT = null, RIDE_HA = 1;
// v21.59（開發者 12/13「依建議」）：my_office＝你的事務所，跟公會同一張背景，但桌子後面沒有櫃檯小姐（公會照舊用 bg_office）
if (typeof ART !== 'undefined' && ART.room && ART.room.bg_office) ART.room.my_office = ART.room.bg_office;
function rideCanvas(name, src = 'ride'){ const ck = src + ':' + name; let cv = RIDE_CACHE.get(ck); if (cv) return cv; const R = ART[src][name];
  cv = document.createElement('canvas'); cv.width = R.w; cv.height = R.h; const g = cv.getContext('2d');
  for (let i = 0; i < R.px.length; i++) { const ch = R.px[i]; if (ch === ' ') continue; g.fillStyle = R.pal[ART.mch.indexOf(ch)]; g.fillRect(i % R.w, Math.floor(i / R.w), 1, 1); }
  if (name === 'my_office') { g.fillStyle = '#ecdebe'; g.fillRect(61, 21, 15, 6); g.fillRect(65, 27, 11, 5); g.fillStyle = '#3f2631'; g.fillRect(65, 32, 11, 1); }
  RIDE_CACHE.set(ck, cv); return cv; }
function drawRideSpr(c, name, x, y, left, ax, src){ src = src || (ART.ride && ART.ride[name] ? 'ride' : 'wild'); if (!ART[src] || !ART[src][name]) return; const cv = rideCanvas(name, src), t = c.getTransform(), p = Math.max(1, Math.round(t.a)), w = cv.width * p, hh = cv.height * p;
  const a = (ax != null ? ax + (cv.f3 || 0) /* 外框補粗過的圖左邊多 2 格 */ : cv.width / 2) * p, sx = Math.round(t.a * x + t.e), sy = Math.round(t.d * y + t.f);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false;
  if (left) { c.translate(sx, 0); c.scale(-1, 1); } c.drawImage(cv, left ? -Math.round(a) : sx - Math.round(a), sy - hh, w, hh); c.restore(); }
// 每個月：養馬的飼料費；錢夠了就自己去買匹馬（照個性）
function travelMonthly(h){
  if (!h || ['dead', 'retired', 'left'].includes(h.act)) return;
  h.trM = 0;
  if (h.horse && h.horse.by === 'you') return;   // v17.102：你送的馬，飼料由事務所付（life.js horseMonthly）
  if (h.horse) { if (h.wallet >= HORSE_FEED) { h.wallet -= HORSE_FEED; trPay(h, HORSE_FEED); } else { h.horse = null; ev('warn', '賣馬', `${h.name}養不起馬，只好把馬賣了`); if (!offline) say('……馬賣掉了，以後又要走路了'); } return; }
  if (S.careP && S.careP.some(x => x.k === 'chorse' || x.k === 'chbuy')) return;   // 你正要送他、或他已經付錢了
  const want = h.wallet >= HORSE_PRICE + (h.goal === 'etf' ? 2000 : h.goal === 'health' ? 1200 : 300 + (hx(h, 'H') < .3 ? 600 : 0));   // v21.96：馬變 5000 金，改成「買完還剩多少」才買（原本 900～2600 是照 600 金的馬定的）
  if (want && h.act !== 'visit' /* §I2-5c：人在老家不買 */ && chance(.25)) { h.wallet -= HORSE_PRICE; const hs = hsSelf(h); if (offline) CARE_FX.chbuy(h, { hs, wallet:HORSE_PRICE }); else { careQ('chbuy', { hs, hr:15, wallet:HORSE_PRICE }); sys(`${h.name}從錢包拿出 ${fmt(HORSE_PRICE)} 金，說這幾天下午要去馬廄挑一匹馬`); } }   // §I5 12/22：照個性挑一匹（演一段），再問你叫什麼名字好（horse.js）
}
function trLine(){ const h = H(); if (!h || !(h.trSpent > 0)) return ''; return `<div class="k" style="font-size:12px;margin-top:6px">${h.name}自己付的交通費（車資、養馬）：這個月 ${fmt(h.trM || 0)} 金，累計 ${fmt(h.trSpent)} 金${h.horse ? ' · 有一匹馬' : ''}</div>`; }
// 造型：站牌、傳送陣（馬、驛馬車 v17.39 改用 ART.ride）
Object.assign(BLD_ART, {
  stop(P){ const { W, H } = P; P.rect(W / 2 - 1, 6, W / 2, H - 1, '#5a4a3a'); P.rect(1, 0, W - 2, 8, '#f2e2b0'); P.ell(W / 2 - .5, 4, 2.5, 2, '#3f6ea0'); },
});

// ================= v17.14：急報（整頁大事件）20 秒；v17.58：一般問題也改成限時 15 秒（拿掉「已讀不回」），時間到勇者自己決定 =================　§Z5-1 §K3
// 一般問題只在看著主畫面時倒數（打開選單、暫停、切到別的 App 時停住）；剩多少存在 q.rem（毫秒），重開頁面接著倒數
const URGENT_MS = 15000, ASK_MS = 15000;
// v21.26（試玩報告，開發者 12/11 依推薦）：字多的問題照字數加長（超過 40 個字每個字多 0.25 秒），最長 30 秒
const qMs = q => clamp(15000 + Math.max(0, String(q.text || '').length + (q.opts || []).join('').length - 40) * 250, 15000, 30000);   // v17.89 開發者：大事件也統一 15 秒
// v21.26（試玩報告第二段，開發者 12/11 定）：挖角離隊、徵召、隱藏事件、王國查帳、退休求婚——這五種不倒數、不替你選，停下來等你
const NO_AUTO = new Set(['retLast', 'contract', 'hop', 'aPoach', 'aLeave', 'draft', 'draft2', 'hid', 'vAudit', 'vQuit', 'vWhistle', 'retire', 'propose', 'vPropose']);
// v21.50：點泡泡打開的小問題也不倒數（js/bubq.js）
// v21.28（清單 62、64）：大事、要先聊幾輪的長對話、「想放棄」也停下等你回答，不倒數、不替你選（離線補跑照舊，只有 NO_AUTO 那幾種會留著等你）
const qWaits = q => (typeof t1Safe === 'function' && t1Safe()) /* v22.58：新手第一個月問題不倒數 */ || !!q.bub || !!(q.data && q.data.back) /* §A1-4 離線-6：離線回來補問的 */ || NO_AUTO.has(q.key) || BIG_Q.has(q.key) || q.key === 'giveup' || (typeof TALK_OF !== 'undefined' && !!TALK_OF[q.key]);
let qLast = Date.now();
function qTick(){
  const now = Date.now(), dt = Math.min(1000, now - qLast); qLast = now;
  try {
    if (!S || !S.q || offline || typeof cpyHold === 'function' && cpyHold() || typeof lswHold === 'function' && lswHold()) return;   // 「存好了，可以關掉了」開著：不倒數
    const q = S.q, big = BIG_Q.has(q.key), tot = qMs(q);
    if (q.rem == null) { q.rem = q.dl ? clamp(q.dl - now, 0, tot) : tot; delete q.dl; }   // 舊存檔的 dl（到期時刻）換成剩多少
    if (qWaits(q)) { q.rem = tot; ['evCd', 'qCd'].forEach(id => { const e = document.getElementById(id); if (e) e.textContent = '等你回答'; }); ['evBar', 'qBar'].forEach(id => { const e = document.getElementById(id); if (e) e.style.width = '100%'; }); return; }
    if (typeof qIntro === 'function' && qIntro(q)) return;   // 「老闆，問你一下——」那一句還在講的時候不算
    if (!document.hidden && !(typeof DR !== 'undefined' && DR) && (big || (!sheetT && !S.paused && !$('app').classList.contains('chatx')))) q.rem -= dt;   // v21.26：紀錄開著（問題框被蓋住）也不倒數   // v19.15：劇場開著時不倒數
    const left = Math.max(0, Math.ceil(q.rem / 1000));
    const a = document.getElementById('evCd'); if (a) a.textContent = `${left} 秒`;
    const a2 = document.getElementById('evBar'); if (a2) a2.style.width = clamp(q.rem / tot * 100, 0, 100) + '%';
    const b = document.getElementById('qCd'); if (b) b.textContent = `${left} 秒`;
    const c = document.getElementById('qBar'); if (c) c.style.width = clamp(q.rem / tot * 100, 0, 100) + '%';
    if (q.rem <= 0) { $('evp').classList.remove('on'); answer(-1); save(); renderAll(); }
  } catch (e) { console.error(e); }
}
setInterval(qTick, 250);

// §I4 小插曲（v17.15）拿掉了（方絢 12/28「村民會突然衝過來跟勇者講話，然後原地消失，應該是舊的對話模式，要刪掉」）：
//   原本訊息裡提到某個村民的名字，就讓他走過來說一句固定招呼、4.2 秒後不畫。訊息列那一則照舊；別的檔還在看 EPC、EPQ「有沒有人正在演」，留著空的
let EPQ = [], EPC = null;
function epFromEv(){}
function drawEpisode(){}
// 勇者頭上的泡泡：排隊，每則至少停 3.5 秒
// 難過的話後面要不要接一個「……」：後面本來就停一下的、有別的事在等他說完的（故事要開、教學、收工順序、問你話、回老家）都不接
const bubHush = (t, h) => bubSad(t, h) && !(typeof RXM !== 'undefined' && RXM.st && RXM.kind === 'sad') /* 旁邊有村民：他先沉默，再輪到勇者 */ && !/…$/.test(t) && !(BUB.q[0] || '').startsWith('…') && !TURN && !S.q && !S.bq && !(S.tut && S.tut.line) && !(typeof CKB !== 'undefined' && CKB.hold > performance.now()) && !(typeof TRIP !== 'undefined' && TRIP && TRIP.st === 'talk');
// §F4-序-1（方絢 12/25「回村莊的台詞顯示太久了」）：字跑完以後再停多久（毫秒）。剛走進村口的 45 秒內、或收工那一串還沒走完，用短的；其他時候照舊。難過的話、被擔架擡回來照舊
const BUB_STAY = { min:3500, base:2200, ch:160 }, BUB_HOME = { min:1100, base:1000, ch:34, win:45000 };   // 回村：方絢 12/25 選「3 秒」（17 個字那句，含跑字）
const bubHome = (h, now) => !offline && heroMapRaw(h) === 'vil' && !carryOn() && (!!TURN || V.homeAt > 0 && now >= V.homeAt && now - V.homeAt < BUB_HOME.win);
const bubStay = (n, P, h, now) => { const B = !P.sad && !(BUB_PART.get(P.t) || {}).sad /* 整段難過、切成兩個泡泡的 */ && bubHome(h, now) ? BUB_HOME : BUB_STAY; return Math.max(B.min, B.base + n * B.ch); };
// §F4-序-2：點他頭上的話＝這一句先收掉，接下一句（他問你話、一直掛著的那種不收；剛冒出來 0.3 秒內不算，免得手滑）
function bubTap(px, py){ const b = HERO_BT, c = BUB.cur, now = performance.now(); if (!b || b.x0 == null || now - b.at > 250 || !c || c.pin || b.t !== c.t || c.until < now) return false;
  if (px < b.x0 || px > b.x1 || py < b.y0 || py > b.y1) return false; if (now - (c.until - c.dur) > 300) c.until = now - 1; return true; }
function bubbleTick(now){ turnTick(now); const h = H(); if (!h) return;
  if (BUB.h !== h) { BUB.h = h; BUB.q = []; BUB.cur = null; }   // 換了一代勇者，上一代的話不要接著冒出來
  if (BUB.cur && !BUB.cur.pin && BUB.cur.until < now && bubHush(BUB.cur.t, h)) BUB.q.unshift('……');   // §K總-10-11 難過的話說完，自己再沉默一下
  if (BUB.cur && (BUB.cur.until < now || BUB.cur.until - now > (BUB.cur.dur || 3500) + 100)) BUB.cur = null;   // 時間到，或時間對不上（例如分頁被暫停過）就收掉
  { const q = S.q, qt = q && !(typeof apMine === 'function' && apMine(q)) /* §K3-1-4 先冒「！」，那句開演才說 */ && !offline && !q.text.startsWith('（') ? (typeof qIntro === 'function' && qIntro(q) ? (now - QI.t < 450 ? '！' : QI.line) : q.text) : null;   // v20.83：先「！」、再開場一句，選項出來時換成問題   // v20.80（開發者 12/7「頭上的對話泡泡要一直留著，等玩家選完才消失」）：他問你話時，那句話一直掛在頭上
    if (qt && qt === q.text) { BUB.q = BUB.q.filter(t => t !== q.text && !(t.length >= 4 && q.text.includes(t))); BUB.cur = null; return; }   // v20.86（開發者 12/8「要」）：說話框出來後，頭上不再重複同一句
    if (qt) { BUB.q = BUB.q.filter(t => t !== q.text && !(t.length >= 4 && q.text.includes(t))); BUB.cur = { t:qt, until:now + 3500, pin:1 }; return; }
    if (BUB.cur && BUB.cur.pin) BUB.cur = null; }
  if (turnHush() || RES && RES.mini && now - RES.t < 4200 /* §G2-日：收工的牌子掛在他頭上，跟「委託完成」一樣，他的話先收著，牌子收掉再說 */ || bqStayVis() || window.hidOpening && hidOpening() /* 有人冒「！」等你點：別的話先等 */) { if (BUB.cur) { BUB.q.unshift(BUB.cur.t); BUB.cur = null; } return; }   // §F4-序：看板、升級布條、進倉庫的圖示演的時候，話先等；§I2-7：早上「？」等你點的那幾秒也是
  // §K0-1-1 v23.07（Duet v23.06 第 1 局：錢卡開著，他頭上還一句一句講）：小卡開著時他頭上的話先收起來、後面的停住；卡關掉隔 1.5 秒，從被收起來那句重講
  if (document.querySelector('#mission.on')) { if (BUB.cur && !BUB.cur.pin) { BUB.q.unshift(BUB.cur.t); BUB.cur = null; } BUB.hold = now; return; }
  if (BUB.hold && now - BUB.hold < 1500 && now >= BUB.hold) return;
  if (!BUB.cur && BUB.q.length && !turnGv() && (!rxHold() || bubMore()) /* §K總-10-12 旁邊的人正在回他 */ && !(typeof CKB !== 'undefined' && CKB.hold > now) /* §惡-7 有一段正在等他把這句說完：後面排的先不接 */) { const t = BUB.lt = BUB.q.shift(); const P = bubPlan(t, h), dur = (P.dots ? 1300 : bubStay([...t].length, P, h, now)) + P.ms;   /* v23.04（同上）：字越多留越久，看得完 */ BUB.cur = { t, until:now + dur, dur }; } }   // 字一個一個跑出來，跑字的時間補回去（dur：上面「時間對不上」的保險照這個比，檢查員 12/20）

// ================= v17.94：體力照時數加減（每遊戲小時）；開發者 11/27「依建議」 =================　§B5-2
// 睡著 +3、白天在家休息／臥床 +2.5、打怪／出任務工作 -3.5、時段工作 -3、特訓 -3、外快 -2、酒館 +0.5、其他 0
function staSleep(h, hr){
  if (isAsleep()) return true;
  if (h.act === 'bed' && hr >= 22.5) return true;
  if (h.act === 'post' && (hr >= 20.5 || hr < 6.5)) return true;   // v19.18：據點裡睡
  const z = lzOn(h); return !!z && z.k === 'sleep' && hr >= 19 && (offline || V.inside === 'home' || typeof CKB !== 'undefined' && CKB.inNow && CKB.inNow(h) === 'office'); }
// v21.35（開發者 12/11 晚選甲「讓疲勞會累積」、依推薦，數字暫定）：累積疲勞 h.fat 0～12；有工作的一週 +1、休假或養傷的一週 −4（sim.js dayEnd）；每 1 點晚上少補 4% 體力，最多少補一半
const FAT_MAX = 12, FAT_STEP = .04, FAT_REST = 4;
const fatK = h => 1 - Math.min(.5, (h.fat || 0) * FAT_STEP);
const slpK = h => fatK(h) * (typeof stT === 'function' && stT('out', 1) ? 1.1 : 1);   // §故-2-3-演聲（方絢 12/23 選）：發光的貝殼「交給據點」版，睡覺時體力多回一成（家裡、帳篷、委託紮營都算；白天休息不算）
const NITE_REST = 2.5;   // 等天黑的白天每小時回多少體力（暫定）；改成 0＝白天都不回
function staRate(h, hr){ const a = h.act;
  if (a === 'dying' || h.leg) return 0;
  if (a === 'camp') return hr >= 21 || hr < 6.5 ? 1.8 * slpK(h) : 0;
  if (typeof mcIn === 'function' && mcIn(h)) return 3 * MC_STA * slpK(h);   // v22.48：委託紮營，帳篷睡體力只回 7 成   // v21.05（野-1）：帳篷沒有家裡好睡，體力只回六成
  if (staSleep(h, hr)) return 3 * slpK(h);   // v21.35：很久沒休假，睡一覺補回的體力變少（fatK）
  if (['rest', 'bed', 'slack', 'strike'].includes(a) || a === 'home' && gateHm(h) && V.inside === 'home' /* 打贏守門提早回來休息 */) return 2.5;
  if (a === 'hunt') return hr >= 7 && hr < 17.5 || (h.nightHunt === dk() && hr >= 20 && hr < (h.nightTo || 26)) || (typeof otHunt === 'function' && otHunt(h)) /* §夜-3：晚收工照樣花體力 */ ? (hx(h, 'C') < .3 ? -2.85 : -3.5) : 0;   // v21.17：夜裡打怪也扣
  if (a === 'train') return hr >= 9 && hr < 17 ? -3 : 0;
  if (a === 'side') return hr >= 9 && hr < 17 ? -2 : 0;
  if (a === 'drink') return .5;
  { const z = lzOn(h); if (z && z.k === 'nap' && (offline || V.inside === 'home')) return 2.5; }   // v18.7：白天補眠
  if (offline && a === 'mission' && h.mission && typeof isFight === 'function' && isFight(h.mission)) return 2.5;   // v21.32（清單 122，保險）：離線時萬一還停在要打的委託上，體力照休息算
  if (a === 'mission' && h.mission) { const o = h.mission, k = mKind(o), ph = mPhase(h);
    if (ph === 'work' || ph === 'nwork') return -3.5;
    if (NITE_REST && nightJob(o) && hr < 20 && (ph === 'camp' || ph === 'free' && (offline || V.inside === 'home'))) return NITE_REST;   // §B5-2 v23.09（第三階段重跑；暫定，方絢還沒確認）：接了夜裡的委託，等天黑的白天在家、小屋、營地休息都回體力，跟放假一樣（原本只有早上 9 點前在家才回）。走路、坐車在最上面 h.leg 就回 0 了
    if (ph === 'slot') return hr >= (SLOT[o.ag] || [0])[0] ? -3 : 0;
    if (!k) return hr >= 9 && hr < 17 ? -3 : 0;   // 臥底等不分時段的
    return 0; }
  const z = lzOn(h); if (z && ['drink', 'tchat', 'boss'].includes(z.k) && (offline || V.inside === 'tavern')) return .5;
  return 0; }
// v21.15（開發者 12/9 選甲「不逼他每晚睡，可以為了賺錢熬夜」）：晚上 9 點到早上 6 點還醒著，每小時多扣 1；體力到 0 就累倒
// v21.63（開發者 12/13 選乙、甲）：做什麼都更花體力——打怪、委託、練功、接外快每小時扣的都變 2 倍（數字暫定，等快跑）；離線照舊不加。熬夜多扣的 1 不加倍
const STA_USE = 2;
function staTick(h, hr, dt){ let r = staRate(h, hr); if (r < 0 && !offline) r *= STA_USE;
  if ((hr >= 21 || hr < 6) && r <= 0 && h.act !== 'dying' && !h.leg && !['dead', 'retired', 'left'].includes(h.act)) r -= 1;
  if (r) adj('sta', r * dt / DAY_SEC * 24);
  if (h.staMin == null || h.sta < h.staMin) h.staMin = h.sta;   // v21.30（開發者 12/11「過勞依照體力值決定」）：記這一週體力最低掉到多少，週末結算倦怠用（dayEnd）
  if (h.sta <= 0 && r < 0 && h.faintDay !== dk()) staFaint(h); }
function staFaint(h){ if (typeof allOn === 'function' && allOn(h)) { allFaint(h); return; }   // §夜-3-5：24 小時不休息撐到昏倒＝被抬回村、躺一週
  h.faintDay = dk(); h.wkFaint = 1;
  if (h.mission && h.act === 'mission') {   // v21.63：委託中累倒＝硬撐著做完，話和畫面要對得上（他人還在工作）；同一件委託只說一次。tired 2＝委託中累倒、1＝白天打怪打太累
    if (h.mission.tired !== 2) { h.mission.tired = 2; ev('warn', '累倒', `${h.name}累到站不穩，還是撐著做「${h.mission.ug ? '晚上的工作' : h.mission.n}」`); if (!offline) say(pickS(['……眼皮好重……再撐一下就好……', '不行了……腳不聽使喚……'])); }
    return; }
  ev('warn', '累倒', `${h.name}撐不住，累倒了`); if (!offline) say(pickS(['……眼皮好重……先、先睡一下……', '不行了……腳不聽使喚……', '我只是……閉一下眼睛……']));
  if (h.mission) { h.mission.tired = 1; if (h.act === 'hunt') { huntBanner(h); goHome(); } return; }   // 晚上才上工、白天自己去打怪累倒：先回村子（dayOutTick 接手），晚上的工作會出錯
  if (['hunt', 'train', 'side', 'idle', 'home'].includes(h.act)) { goHome(); setAct('rest'); } }   // 打怪、練功累倒：回家休息，今天的工作沒了

// ================= v17.16：勇者真的睡著了，時間才加快（約 3 倍） =================　§A1
function isAsleep(){ try { const h = H(), hr = hourOf(); if (!h || hr < 22.5 || h.leg) return false;
  if (['idle', 'rest', 'home'].includes(h.act) && typeof inVil === 'function' && !inVil(h)) return false;   // v21.99 檢查員：深夜收工還在野外走回來，不算睡著、不快轉
  if (!offline && heroMapRaw(h) === 'vil' && V.x != null && !V.inside) return false;   // v17.93：人還在村子路上走，就還沒睡，不加速
  if (h.ot && h.ot.d === dk() && !offline && ((h.act === 'post' && typeof postIn === 'function' && !postIn(h)) || (h.act === 'camp' && typeof campAt === 'function' && !campAt(h)))) return false;   // §夜-3（檢查員）：打怪晚收工後走去小屋、帳篷的路上不算睡著、不快轉
  if (sleeping()) return true;
  if (h.act === 'mission' && mPhase(h) === 'camp' && h.mission.z >= 1 && OUTPOST[h.mission.z] && typeof postIn === 'function' && !postIn(h)) return false;   // v22.42（檢查員）：加班收工走去小屋的路上不算睡著、不快轉
  if (h.act === 'mission') { const ph = mPhase(h); return ph === 'camp' || ph === 'home' || ph === 'prep' || (ph === 'free' && !(h.mission.ug && hr < 24)); }
  return ['bed', 'slack', 'rest', 'idle', 'home', 'post', 'camp'].includes(h.act); } catch (e) { return false; } }

// ================= v17.17：村子的交通設施、左端景色 =================　§A3
Object.assign(BLD_ART, {
  stable(P){ const { W, H } = P, eave = Math.round(H * .38);
    P.wall(3, eave, W - 4, H - 3, '#a8784a', 'wood'); P.roof(1, W - 2, 4, eave - 1, '#7a4a32', { top:.3 });
    const dx = Math.round(W / 2) - 9; P.rect(dx, eave + 6, dx + 18, H - 3, '#3a2a1e'); P.rect(dx + 2, H - 9, dx + 16, H - 3, '#d8b860'); P.set(dx + 4, H - 10, '#e8cc78'); P.set(dx + 11, H - 11, '#e8cc78');   // 敞開的門、乾草
    P.line(dx, eave + 6, dx + 18, H - 3, '#6a4428'); P.line(dx + 18, eave + 6, dx, H - 3, '#6a4428');
    P.rect(5, H - 8, 11, H - 4, '#c8a060'); P.win(W - 12, eave + 5, 6, 5, '#6a4428', { sill:false }); },
  station(P){ const { W, H } = P, eave = Math.round(H * .4);
    P.wall(4, eave, W - 5, H - 3, '#e8dcc0', 'plaster'); P.roof(1, W - 2, 6, eave - 1, '#3f6ea0', { top:.25 });
    P.sign(Math.round(W / 2) - 9, eave + 3, 19, 8, '#f2e2b0'); P.rect(Math.round(W / 2) - 6, eave + 5, Math.round(W / 2) + 4, eave + 8, '#3f6ea0'); P.set(Math.round(W / 2) + 6, eave + 7, '#8a5a3a');
    P.win(7, eave + 13, 7, 7, '#2f4f78'); P.door(W - 12, H - 3, 9, 13, '#2f4f78'); P.rect(8, H - 6, 20, H - 5, '#8a5a3a'); },
  telepad(P){ const { W, H } = P, cx = W / 2 - .5;
    P.ell(cx, H - 7, W / 2 - 1, 6, '#8a8f9e'); P.ell(cx, H - 8, W / 2 - 4, 4, '#a8aebc'); P.ell(cx, H - 8, W / 2 - 8, 2, 'W');
    for (let k = 0; k < 6; k++) P.set(cx + Math.cos(k) * (W / 2 - 5), H - 8 + Math.sin(k) * 3, 'Wh');
    [3, W - 5].forEach(x => { P.rect(x, H - 24, x + 2, H - 7, '#9aa0b0'); P.set(x + 1, H - 25, 'W'); }); },
  lot(P){ const { W, H } = P; P.rect(1, H - 5, W - 2, H - 2, '#8a7a58'); for (let x = 1; x < W - 1; x += 5) P.rect(x, H - 10, x, H - 2, '#8a5a3a'); P.rect(1, H - 9, W - 2, H - 9, '#8a5a3a');
    P.rect(Math.round(W / 2) - 1, H - 22, Math.round(W / 2), H - 8, '#6a4428'); P.sign(Math.round(W / 2) - 8, H - 26, 17, 7, '#f2e2b0'); },
});
// 村子最左邊：一條往前流的河、橋、對岸長著樹的小山坡，最邊邊立一塊村界牌
function drawVilEnd(now){
  try {
    const hw = 180 / cam.z; if (cam.x - hw > 120) return;
    ctx.fillStyle = '#7fae68'; ctx.beginPath(); ctx.ellipse(18, 104, 44, 30, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#6f9a48'; ctx.fillRect(0, 92, 52, 78);
    drawBld(ctx, 'tree', 2, 70, 22, 32, 'day'); drawBld(ctx, 'tree', 20, 78, 20, 28, 'day');
    ctx.fillStyle = '#3d6f9e'; ctx.fillRect(56, 92, 34, 78); ctx.fillStyle = '#5a8cc0'; ctx.fillRect(60, 92, 26, 78);
    ctx.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 7; i++) { const y = 94 + ((i * 13 + now / 40) % 74); ctx.fillRect(62 + (i * 7) % 20, y, 5, 1.5); }
    ctx.fillStyle = '#8a5a3a'; ctx.fillRect(52, 124, 42, 32); ctx.fillStyle = '#a8784a'; for (let x = 53; x < 94; x += 5) ctx.fillRect(x, 125, 4, 30);   // 木橋
    ctx.fillStyle = '#6a4428'; ctx.fillRect(52, 120, 42, 2); ctx.fillRect(52, 156, 42, 2); [52, 72, 92].forEach(x => { ctx.fillRect(x, 114, 2, 8); ctx.fillRect(x, 150, 2, 8); });
    ctx.fillStyle = '#6a4428'; ctx.fillRect(30, 118, 2, 14); nameTag(ctx, '村界', 31, 116, 'npc');
  } catch (e) { if (!scnErr++) console.error(e); }
}

// ================= v17.18：事件小窗格（畫面正中央演幾秒） =================　§I4 §K2
// 勇者進屋、看不到人、或在屋裡時有村民來訪，就在畫面中央開一個小窗格演 4.5 秒，演完自動收起；點一下可提早收起。
const PIP = { q:[], ep:null, k:null, t0:0, hid:null, box:null, boxT:0 }, PIP_EP_MS = 4500;
const pipHurt = h => h.act === 'bed' || (h.bedDays || 0) > 0;
const pipTired = h => !pipHurt(h) && (h.hp < .4 || h.stress > 70);
function pipCtx(h){
  if (!h || ['dead', 'retired', 'left', 'dying'].includes(h.act)) return null;
  const hr = hourOf(), m = h.mission;
  if (h.act === 'camp' || (typeof mcTent === 'function' && mcTent(h))) return null;   // v22.48：委託紮營也在那一層看帳篷   // v21.05：野外紮營照草圖在那一層看（不換成整頁小場景）
  if (typeof tfOutside === 'function' && tfOutside(h)) return null;   // v22.01：守夜、跟銀月的勇者坐長椅時他在據點門口（tufa.js、tufa2.js 畫），不開屋內小窗
  if (typeof capBedIn === 'function' && capBedIn(h)) return { k:'capbed' };   // §A2-5-1 庚：在分部樓上養傷
  if (typeof postIn === 'function' && postIn(h)) return { k:'post', z:postZ(h), cb:typeof cbAt === 'function' && cbAt(h) /* 早上他出門、小窗淡出時還是同一間 */, sig:(isAsleep() || postSleep(h) ? 's' : 'a') + (h.mood >= 70 ? 2 : h.mood < 35 ? 0 : 1) };   // v20.37：據點屋裡（醒著／睡覺）   // v19.18
  if (h.act === 'mission' && m) {
    if (m.ug && hr >= 20 && hr < 24) return { k:'ug' };
    if (m.ag === 'banquet' && hr >= 20 && hr < 24) return { k:'banquet' };   // v17.90
    if (mPhase(h) === 'camp' && isAsleep()) return { k:'camp', sig:'c' + (h.mood >= 70 ? 2 : h.mood < 35 ? 0 : 1) };
  }
  if (h.act === 'private') return { k:'private' };
  if (h.act === 'visit') { const s = hr >= 22 || hr < 6.5 ? 'sleep' : (hr >= 11 && hr < 13) || (hr >= 17.5 && hr < 20) ? 'eat' : hr < 11 ? 'yard' : hr < 17.5 ? 'tea' : 'chat'; return { k:'visit', sig:s }; }   // v18.26：回老家照時間換畫面
  if (h.act === 'gone') return { k:'gone' };
  if (heroMap(h) !== 'vil' || !V.inside) return null;
  const sig = [h.house ? 1 : 0, h.married ? 1 : 0, h.child ? 1 : 0, pipHurt(h) ? 1 : pipTired(h) ? 2 : 0, h.mood >= 70 ? 2 : h.mood < 35 ? 0 : 1].join('');
  { const r = routineNow(h); if (V.inside === 'home' && (r === 'bf' || r === 'dn')) return { k:h.house && r === 'dn' && hourOf() < MEAL_T.dn[0] + .25 ? 'cook' : 'meal', sig:sig + r }; if (V.inside === 'home' && r === 'bath' && h.act !== 'bed') return { k:'bath', sig }; if (V.inside === 'tavern' && r === 'dnT') return { k:'tmeal', sig }; }   // v18.22
  if (V.inside === 'home') return { k:isAsleep() ? 'sleep' : h.act === 'bed' ? 'hurt' /* §D4-2b 第一個月受傷在家躺 */ : lzAt2(h, 'read') ? (h.child && h.kidPlay === dk() ? 'kplay' : 'read') : h.child && h.kidSick === dk() && hourOf() < 12.5 ? 'ksick' : 'home', sig };   // v20.87：陪小孩玩、小孩發燒
  if (V.inside === 'tavern' && lzAt2(h, 'arm')) return { k:'arm', sig:S.lz.with ? 1 : 0 };   // v18.33
  if (V.inside === 'clinic') return { k:m && m.ag === 'trial' ? 'trial' : 'clinic', sig };
  return { k:V.inside, sig };
}
function pipPush(c){ if (offline) return; PIP.q.push({ ...c, at:performance.now() }); if (PIP.q.length > 3) PIP.q.shift(); }
// v17.18.1：小窗格一直開著，直到勇者的這個動作結束；村民來訪的小插曲插播 4.5 秒
function pipTick(now){
  const h = H(), c = pipCtx(h), k = c ? c.k : null;
  if (k !== PIP.k) { PIP.k = k; PIP.t0 = now; PIP.hid = null; }
  const inB = !!(PIP.ep && PIP.ep.bath), dayB = hourOf() % 24 >= 6 && hourOf() % 24 < 21;
  if (PIP.ep && (now - PIP.ep.t0 > PIP_EP_MS || inB && dayB)) PIP.ep = null;   // 天亮了（快轉時）就不再演洗澡
  if (!PIP.ep) { while (PIP.q.length && now - PIP.q[0].at > 30000) PIP.q.shift(); const e = PIP.q.shift(); if (e) PIP.ep = { ...e, t0:now, bath:k === 'bath' || (inB && !dayB) /* 接連來兩位：第二位也在浴室門外 */ }; }
  if (PIP.ep) return PIP.ep.bath ? { k:'bath', sig:'ep', t0:PIP.ep.t0, ep:PIP.ep } : PIP.ep;   // 他正在洗澡：留在浴室，村民在門外敲門、講那一句（不再跳去臥室）
  return c && PIP.hid !== k ? { ...c, t0:PIP.t0 } : null;
}
// 點一下：這次的動作先收起來（動作換了會再出現）
const pipIn = () => { try { if (typeof CBS !== 'undefined' && CBS && CBS.k === 'new') return false; return !!(PIP.shown || (V.look && H() && pipCtx(H()))); } catch (e) { return !!PIP.shown; } };   // v21.60：他現在是不是在屋裡（鏡頭在看別的地方時屋內畫面不開，不能只看 PIP.shown）
function pipHit(){ return !!PIP.shown; }   // v20.85：屋內改成整個畫面，點一下不再收起來（也不會點到後面看不到的村子）
// 小窗格的位置：避開左上角的勇者名牌和下方的狀態列，放在中間剩下的空間
function pipBox(now){
  if (PIP.box && now - PIP.boxT < 500) return PIP.box;
  let top = 8, bot = SH - 8;
  // v20.19：狀態列搬到左上角名牌下面了，原本拿它當下緣，小窗被擠到最上面 → 上緣避開名牌和狀態列，下緣用「回村子」按鈕／對話框
  try { const r = cv.getBoundingClientRect(), u = 360 / r.width;
    ['cap', 'actRow', 'tbtn'].forEach(id => { const e = $(id); if (!e) return; const q = e.getBoundingClientRect(); if (q.height) top = Math.max(top, (q.bottom - r.top) * u + 6); });
    ['caps', 'chat'].forEach(id => { const e = $(id); if (!e || !e.getClientRects().length) return; const q = e.getBoundingClientRect(); if (q.height && q.top > r.top) bot = Math.min(bot, (q.top - r.top) * u - 6); }); } catch (e) {}
  const k = Math.max(.5, Math.min(1, (bot - top) / 136, 340 / 206));
  const mid = SH / 2, k2 = Math.max(.5, Math.min(k, 2 * Math.min(mid - top, bot - mid) / 136));   // v20.32（開發者「勇者動畫要顯示在正中央」）：放畫面正中間，上下不夠就縮小
  const cy = k2 < k - .01 ? (top + bot) / 2 : mid;   // v20.73（開發者 12/7「動畫被縮小」）：下面浮出選項時，放不下正中間就往上移到空的地方，不再縮小
  PIP.box = { k:k2 < k - .01 ? k : k2, cy }; PIP.boxT = now; return PIP.box;
}
// ---- 場景小工具（場景座標 100×54，畫的時候放大 2 倍） ----
function pR(x, y, w, hh, c){ ctx.fillStyle = c; ctx.fillRect(x, y, w, hh); }
function pWin(x, y, w, hh, now, curtain){ const hr = hourOf() % 24, night = hr >= 19 || hr < 6;
  pR(x - 1, y - 1, w + 2, hh + 2, '#3a2a1c'); pR(x, y, w, hh, night ? '#1b2340' : '#8ec6f0');
  if (night) { pR(x + w - 6, y + 2, 4, 4, '#f3e6a6'); if (Math.floor(now / 600) % 2) pR(x + 2, y + 3, 1, 1, '#fff'); } else pR(x + 3, y + 3, 5, 2, '#fff');
  pR(x + w / 2 - .5, y, 1, hh, '#3a2a1c'); if (curtain) { pR(x, y, w / 2, hh, '#8a3a4a'); pR(x + w / 2, y, w / 2, hh, '#7a3242'); } }
function pZ(x, y, now){ const t = Math.floor(now / 500) % 3; ctx.fillStyle = '#cfd8ff'; ctx.font = '6px Cubic11, sans-serif'; ctx.fillText('z', x, y - t); if (t > 0) { ctx.font = '8px Cubic11, sans-serif'; ctx.fillText('Z', x + 4, y - 4 - t); } }
function pBubble(x, y, now, kind){ const c = akThink(kind === 'heart' ? 'heart' : 'dots'); ctx.drawImage(c, Math.round(x - 3), Math.round(y - 3 + Math.sin(now / 300) * .8)); }   // §美-1 v23.09（第 12 條）：屋裡想事情的泡泡加上 2 格粗框
function pShadow(x, y){ pR(x - 6, y - 26, 12, 26, '#0c0c14'); pR(x - 4, y - 32, 8, 7, '#0c0c14'); }
// 床：租屋是破床、自己買的房子是大床；病床白色
function pBed(kind){ if (kind === 'clinic') { pR(8, 34, 48, 4, '#e8eef2'); pR(8, 38, 48, 3, '#9aa4b8'); pR(9, 41, 2, 5, '#9aa4b8'); pR(53, 41, 2, 5, '#9aa4b8'); pR(8, 28, 3, 13, '#b8c2d0'); return; }
  if (kind === 'house') { pR(4, 24, 4, 22, '#7a4a2a'); pR(4, 22, 6, 3, '#9a6a3a'); pR(8, 34, 52, 5, '#8a5a3a'); pR(8, 31, 52, 4, '#b04a5a'); pR(9, 29, 8, 3, '#f4f0e8'); pR(8, 39, 52, 2, '#6a3a22'); pR(9, 41, 2, 5, '#6a3a22'); pR(57, 41, 2, 5, '#6a3a22'); return; }
  pR(8, 35, 42, 4, '#6a4a30'); pR(8, 32, 42, 4, '#7a8a6a'); pR(30, 32, 6, 3, '#a08a5a'); pR(9, 30, 7, 3, '#d8d0c0'); pR(9, 39, 2, 7, '#5a3a22'); pR(47, 39, 2, 5, '#5a3a22'); pR(46, 44, 4, 2, '#8a7a6a'); }
// 勇者躺著（頭在左邊）：受傷纏繃帶、累壞了敷冰毛巾、心情差翻來覆去
function pLie(h, x, y, now, mood){ const toss = mood === 0 && Math.floor(now / 900) % 2;
  drawSprite(ctx, h, x, y, true, now, { moving:false, left:!!toss, expr:pipHurt(h) || pipTired(h) ? 'sick' : mood === 0 ? 'sad' : undefined });
  const hx0 = toss ? x + 5 : x - 12;
  if (pipHurt(h)) { pR(hx0, y - 18, 7, 1.5, '#fff'); pR(hx0 + 2, y - 18, 1, 1.5, '#d04a4a'); }
  else if (pipTired(h)) pR(hx0, y - 19, 7, 2, '#a8d4f0'); }
function pRoom(h, now, sig){ const own = h.house, wall = own ? '#6a5a7a' : '#5a4a3a';
  pR(0, 0, 100, 46, wall); if (own) for (let x = 3; x < 100; x += 8) pR(x, 0, 1, 46, '#76668a'); else { pR(22, 6, 1, 8, '#3a2e24'); pR(23, 13, 1, 6, '#3a2e24'); pR(80, 30, 6, 4, '#6a5a4a'); }
  pR(0, 46, 100, 8, own ? '#6a4a30' : '#4a3628'); if (own) pR(20, 47, 40, 6, '#8a4a4a');
  pWin(68, 8, 18, 13, now); }
// ---- v17.47：屋裡的新畫法（ART.room，design-wip 的 design/rooms/rooms.py）：Kenney Q 版、家具 2 像素粗線 ----　§K2-6
let momHide = 0;   // §I2-5b 媽媽過世後，回老家的小畫面只有爸爸
const RM = (n, x, yb) => { if (momHide && n === 'mom') { if (momHide === 1) return; n = 'dad'; } if (!ART.room || !ART.room[n]) return; const cv = rideCanvas(n, 'room'); ctx.drawImage(cv, Math.round(x), Math.round(yb) - cv.height); };
const rNight = () => { const hr = hourOf() % 24; return hr >= 19 || hr < 6; };
function rWin(x, y, rent){ RM((rent ? 'winR_' : 'win_') + (rNight() ? 'n' : 'd'), x, y + 18); }
// 家：背景、窗戶、家具（床上沒人）。租屋：破舊、漏水；自己的房子：石牆、大床、掛畫、地毯
// v21.26：馬廄、旅館大通鋪、旅館單人房各自的房間（Claude 畫的新圖，外框兩格粗）；床的位置跟租屋的床一樣，躺下去對得上
const rentK = h => !h.house && typeof homeK === 'function' && HOME_AT[homeK(h)] ? homeK(h) : '';
function rentBg(h, now){ const k = rentK(h); if (!k) return false;
  if (k === 'stable') { rmStable(now); return true; }   // rooms.js
  if (k === 'dorm') { rmBack('dorm');
    // v21.77（開發者 12/13「旅館裡的睡覺小人很奇怪」→ 草圖_大通鋪睡覺的人 選甲）：一排單人床，旁邊睡的是這週住旅館的客人，跟他同一種畫法；白天客人起床了，床空著；小孩住進來時那邊放小孩的東西
    if (!kidHere(h)) { RM('bed_rent', 56, 48); const g = S.vg && S.vg.inn && S.vg.inn[0];
      if (g && vcSleepT()) { drawSprite(ctx, vcP(g), 67, 37, true, now, { moving:false, noEmo:true }); RM('blk_rent', 69, 42); if (!rmLater(now, () => rZ(76, 12, now + 400))) rZ(76, 12, now + 400); } }
    RM('bed_rent', 6, 48); return true; }
  rmSingle(h, now); return true; }   // 單人房（rooms.js）
function rHome(h, now){
  if (h.house) { rmBack('bed'); RM('pic', 34, 22); if (!dbBed(h, now)) RM('bed_house', 4, 48); RM('rug', 44, 51); RM('table', 62, 48); RM('mug', 66, 38); }
  else if (rentBg(h, now)) {}
  else { rmCot(h); if (!dbBed(h, now)) RM('bed_rent', 6, 48); RM('stool', 50, 48); RM('lamp', 48, 41); RM('bucket', 66, 49);
    const d = Math.floor(now / 83) % 30; if (d < 24) pR(69, 2 + d, 1, 2, '#8cc8ec'); }   // 天花板漏水滴進水桶
  if (kidBaby(h) && !h.house) RM('crib', 80, 48);   // v20.87：買的房子嬰兒床在育嬰室
  if (h.house) rHobby(h, 12, 5, 50, 6); else if (rentK(h) === 'single') rHobby(h, 46, 6, 46, 6); else rHobby(h, 12, 7, 46, 4); }
// v21.26（錢-4，草圖 草圖_嗜好品擺在房間.png）：他買的嗜好品擺在臥室牆上、架上；買 1 個擺 1 個、3 個擺 2 個、6 個以上擺 3 個
// Claude 畫的新圖：外框兩格粗（hO）
function hO(x, y, w, hh, c){ pR(x - 2, y - 2, w + 4, hh + 4, FINK); pR(x, y, w, hh, c); }
const HOB_ART = {
  sword(x, y, n){ for (let i = 0; i < n; i++) { const X = x + i * 7; hO(X, y, 2, 12, '#d8dde6'); pR(X, y, 1, 12, '#ffffff'); hO(X - 1, y + 12, 4, 1, '#c99a2e'); hO(X, y + 14, 2, 3, '#7a4a32'); } },
  wine(x, y, n){ hO(x - 2, y + 8, n * 7 + 1, 2, '#9a6a44'); for (let i = 0; i < n; i++) { const X = x + i * 7; hO(X, y, 4, 8, ['#5a2a4a', '#2f6a3a', '#7a2a2a'][i % 3]); pR(X + 1, y - 3, 2, 3, FINK); pR(X + 1, y + 2, 1, 3, '#f4eee0'); } },
  novel(x, y, n){ hO(x - 2, y + 12, 18, 2, '#9a6a44'); for (let i = 0; i < n; i++) hO(x + (i % 2) * 2, y + 8 - i * 4, 12, 2, ['#e84537', '#6eaadc', '#f7c94a'][i % 3]); },
  fish(x, y, n){ for (let i = 0; i < n; i++) { const X = x + i * 5; hO(X, y, 1, 18, '#9a6a44'); pR(X + 1, y + 2, 2, 1, '#c8c8c8'); } },
  cloth(x, y, n){ hO(x - 2, y, n * 6 + 2, 2, '#7a4a32'); for (let i = 0; i < n; i++) hO(x + i * 6, y + 4, 4, 9, ['#e84537', '#6eaadc', '#c070c0'][i % 3]); },
  plant(x, y, n){ hO(x - 2, y + 12, n * 7 + 1, 2, '#9a6a44'); for (let i = 0; i < n; i++) { const X = x + i * 7; hO(X, y + 6, 4, 4, '#bd6c4a'); hO(X + 1, y + 1, 2, 3, '#4aa04a'); pR(X, y + 2, 1, 1, '#6cc06c'); pR(X + 3, y + 2, 1, 1, '#6cc06c'); } },
  lute(x, y, n){ for (let i = 0; i < n; i++) { const X = x + i * 10; hO(X, y + 8, 6, 7, '#c08040'); pR(X + 2, y + 10, 2, 3, FINK); hO(X + 2, y, 2, 6, '#7a4a32'); } },
  charm(x, y, n){ for (let i = 0; i < n; i++) { const X = x + i * 7; pR(X + 1, y, 1, 4, '#c8b090'); hO(X, y + 4, 3, 4, ['#f7c94a', '#e84537', '#6eaadc'][i % 3]); } },
};
function rHobby(h, ax, ay, bx, by){ try { if (!h.hob || (!h.house && typeof homeK === 'function' && ['stable', 'dorm'].includes(homeK(h)))) return; const one = !h.house && typeof homeK === 'function' && homeK(h) === 'single';   // 單人房只擺得下一種   // 馬廄、大通鋪沒地方放，先寄放
  const ks = Object.keys(h.hob).filter(k => h.hob[k] > 0 && HOB_ART[k]), cnt = v => v >= 6 ? 3 : v >= 3 ? 2 : 1;
  ks.slice(0, one ? 1 : 2).forEach((k, i) => HOB_ART[k](i ? bx : ax, i ? by : ay, cnt(h.hob[k]))); } catch (e) {} }
// 躺在床上：頭在枕頭、眼睛瞇著，被子從脖子蓋到腳（只露頭）；受傷纏繃帶、累壞了敷冰毛巾
function rLie(h, x, now, blk){ if (dbLie(h, x, now, blk)) return; /* §K2-6-6 雙人床（gohome.js） */ drawSprite(ctx, h, x, 37, true, now, { moving:false, noEmo:true, expr:pipHurt(h) || pipTired(h) ? 'sick' : undefined });
  if (pipHurt(h)) { pR(x - 7, 25, 2, 10, '#f4eee0'); pR(x - 7, 28, 1, 1, '#e84537'); } else if (pipTired(h)) pR(x - 7, 25, 2, 10, '#a8d4f0');
  RM(blk, x + 2, x === 18 ? 43 : 42); }
function rZ(x, y, now){ const k = Math.floor(now / 250) % 3; ctx.fillStyle = '#cfd8ff'; ctx.font = '8px Cubic11, sans-serif'; ctx.fillText('z', x, y + 8 - k); if (k) { ctx.font = '10px Cubic11, sans-serif'; ctx.fillText('Z', x + 6, y + 2 - k); } }
function rClinic(h, now){ rmBack('clinic'); FD(potBtl('r'), 11, 13); FD(potBtl('b'), 19, 13); RM('cross', 60, 23); RM('bed_clinic', 8, 48); rLie(h, 18, now, 'blk_clinic'); RM('iv', 46, 48); const bs = bsClinic(h, now); /* §D4-2d 你坐在床邊（bedside.js） */ rmDimK('clinic', now); if (bs === 2) rZ(80, 18, now + 400); }
// ---- 各場景 ----
// 比腕力的力量條：外框兩格粗、中間有刻度，亮線是兩邊頂住的地方；兩端頭像
function armBar(v, shake, flash){ const x = 20 + shake, y = 4, w = 60, hh = 7, m = Math.round(clamp(v, 0, 1) * w), K = '#3f2631';
  pR(x - 1, y - 2, w + 2, hh + 4, K); pR(x - 2, y - 1, w + 4, hh + 2, K); pR(x, y, w, hh, '#e8894a'); pR(x, y, w, 2, '#f7b27a'); pR(x, y + hh - 1, w, 1, '#b85f35');
  pR(x, y, m, hh, flash ? '#a9d8f7' : '#5a9fdc'); pR(x, y, m, 2, flash ? '#ffffff' : '#9fd0f2'); pR(x, y + hh - 1, m, 1, '#3a6fae'); pR(x + w / 2, y - 2, 1, 2, '#fff3c4'); pR(x + w / 2, y + hh, 1, 2, '#fff3c4');
  if (m > 1 && m < w - 1) { pR(x + m - 2, y - 1, 4, hh + 2, K); pR(x + m - 1, y - 1, 2, hh + 2, '#fff3c4'); } }
function armFace(p, x, y, left, now, expr){ const K = '#3f2631'; ctx.save(); pR(x - 1, y - 2, 14, 16, K); pR(x - 2, y - 1, 16, 14, K); pR(x, y, 12, 12, '#fff3c8'); ctx.beginPath(); ctx.rect(x, y, 12, 12); ctx.clip(); clwNoBack(() => drawSprite(ctx, p, x + 6, y + 14, false, now, { moving:false, left, expr, noEmo:true })); ctx.restore(); }
// ---------- 酒館裡面（§K2-6 v23.21，方絢 12/23「酒館裡有藥水要跟現在的藥水圖一樣然後不要太凌亂」「酒館可以」） ----------
// 100×54 格，人和吧台的位置跟原本一樣。架子放五瓶倉庫同一張的小瓶藥水（紅紅綠藍藍，間隔一樣）；noPot＝架子和窗戶不畫（比腕力的力量條和臉在那裡）
// 事務所交誼廳（office5.js、withme.js）是另一間，照舊用 bg_tavern
const TAV_POT = {}, TAV_C = {}; ['h', 's', 'm'].forEach(k => { const i = new Image(); i.onload = () => { for (const c in TAV_C) delete TAV_C[c]; }; i.src = MAT_IMG['pot_' + k + '0']; TAV_POT[k] = i; });
function tavCv(night, noPot){ const ck = (night ? 'n' : 'd') + (noPot ? 1 : 0); if (TAV_C[ck]) return TAV_C[ck]; const c = document.createElement('canvas'); c.width = 100; c.height = 54; const g = c.getContext('2d'), q = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(x, y, w, h); }, bx = (x, y, w, h, k) => { q(x - 2, y - 1, w + 4, h + 2, FINK); q(x - 1, y - 2, w + 2, h + 4, FINK); q(x, y, w, h, k); };
  q(0, 0, 100, 46, '#a9684a'); for (let x = 11; x < 100; x += 14) q(x, 0, 1, 46, '#955840');   // 木牆
  q(0, 34, 100, 12, '#83493a'); q(0, 33, 100, 1, FINK); q(0, 34, 100, 1, '#b87456'); q(0, 0, 100, 4, '#6a3c2c'); q(0, 0, 100, 1, '#94583c'); q(0, 4, 100, 1, FINK);   // 護牆板、橫樑
  q(0, 46, 100, 8, '#7a4434'); q(0, 46, 100, 1, FINK); for (let y = 47, r = 0; y < 54; y += 3 + r, r++) { if (r) q(0, y, 100, 1, '#64382e'); q(0, y + (r ? 1 : 0), 100, 1, '#8a5040'); for (let x = (r * 13 + 7) % 24; x < 100; x += 24) { q(x, y, 1, 3 + r, '#64382e'); q(x + 5 + r * 3, y + 2, 5, 1, '#74402f'); } }   // 木地板
  if (!noPot) { bx(4, 19, 64, 2, '#c07a48'); q(4, 19, 64, 1, '#eaa56c'); ['h', 'h', 's', 'm', 'm'].forEach((k, i) => { const p = TAV_POT[k]; if (p.complete && p.naturalWidth) g.drawImage(p, 2 + i * 13, 3); }); }
  if (noPot) return TAV_C[ck] = c;   // 比腕力：右上角是對手的臉，窗戶也不畫（原本就沒有）
  bx(80, 9, 16, 14, '#a8703f'); q(81, 10, 14, 12, night ? '#1c2350' : '#8fd0f4'); if (night) { q(90, 11, 3, 3, '#fff6c8'); [[83, 12], [85, 16], [92, 17]].forEach(([x, y]) => q(x, y, 1, 1, '#fff')); } else { q(82, 12, 5, 2, '#fff'); q(81, 19, 14, 3, '#7cbf68'); }   // 窗：看得到外面的天色
  q(87, 10, 2, 12, '#a8703f'); q(81, 15, 14, 1, '#a8703f'); q(80, 9, 16, 1, '#e0a468'); bx(79, 24, 18, 1, '#e8a468'); [[78, 0], [94, 3]].forEach(([x, s]) => { bx(x, 8, 4, 13, '#3a6a5a'); q(x + s, 8, 1, 13, '#255045'); }); bx(77, 6, 22, 1, '#d29628');   // 窗台、窗簾
  return TAV_C[ck] = c; }
function tavBack(g, noPot){ g.drawImage(tavCv(rNight(), noPot), 0, 0); }
// 晚上：整間暗一點，吧台和客人那邊亮（一圈一圈，不用平滑漸層）；放在人和東西畫完之後、字和泡泡之前
const TAV_LIT = {};
function tavDim(now){ if (!rNight()) return; RM_LAST = now; const f = Math.floor(now / 300) % 2; if (!TAV_LIT[f]) { const c = document.createElement('canvas'); c.width = 100; c.height = 54; const g = c.getContext('2d'), L = [[36, 22, 46 + f], [78, 34, 34 + f]], disc = (x, y, r) => { for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); g.fillRect(x - w, y + j, w * 2 + 1, 1); } };
    g.fillStyle = 'rgba(20,16,58,.34)'; g.fillRect(0, 0, 100, 54); g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,.42)'; L.forEach(([x, y, r]) => [1, .74, .48].forEach(k => disc(x, y, Math.round(r * k))));
    g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(255,160,60,.05)'; L.forEach(([x, y, r]) => { disc(x, y, Math.round(r * .8)); disc(x, y, Math.round(r * .45)); }); TAV_LIT[f] = c; } ctx.drawImage(TAV_LIT[f], 0, 0); }
const PIP_DRAW = {
  sleep(h, now, c){ const mood = h.mood >= 70 ? 2 : h.mood < 35 ? 0 : 1, blk = h.house ? 'blk_house' : 'blk_rent';
    rHome(h, now); const mt = dbMate(h, now); rLie(h, 17, now, blk); rmDim(h, now, 1); rZ(mt ? 36 : 24, mt ? 9 : 12, now); if (mt) rZ(22, 7, now + 400);   // §K2-6-6 結婚後雙人床，伴侶睡裡面那邊
    if (mood === 2) pBubble(50, 4, now, 'heart'); else if (mood === 0) pBubble(50, 4, now, '…'); },
  home(h, now){ if (lsRoom(h, now)) return;   /* §I2-3h 在家一段一段做不同的事（leisure.js） */ rHome(h, now); const bob = Math.floor(now / 1000) % 2;
    drawSprite(ctx, h, h.house ? 58 : 38, 47 - bob, false, now, { moving:false, expr:h.mood < 35 ? 'sad' : undefined }); rmDim(h, now); },
  arm(h, now){ tavBack(ctx, 1); RM('counter', 2, 48); tvPlqIn();   // v18.33：比腕力
    // §動-村（方絢 12/22「比腕力不用真的畫手 可以用條狀來表示」）：左右拉鋸的力量條，藍＝他、橘＝對手；你陪著玩的那次由 grass5.js 給 A
    const A = typeof g5ArmA === 'function' ? g5ArmA(h, now) : null, op = (A && A.op) || (typeof npc === 'function' && npc('chen') && npc('chen').alive ? npc('chen') : null);
    const v = A ? A.v : .5 + .16 * Math.sin(now / 900) + .07 * Math.sin(now / 310), end = A ? A.end : 0, wob = !end && Math.floor(now / 130) % 2, fl = !!(A && A.fl), push = v > .5 ? 1 : -1;
    const sp = (p, x, y, o) => { if (p) drawSprite(ctx, p, x, y, false, now, Object.assign({ moving:false, left:false, noEmo:true }, o)); }, ex = end > 0 ? ['happy', 'sad'] : end < 0 ? ['sad', 'happy'] : ['serious', 'serious'];
    if (A) A.crowd.forEach((n, i) => sp(n, 49 + i * 11, 36 - (fl ? 1 : 0), { left:i > 0, expr:end > 0 ? 'happy' : undefined }));   // 圍觀的村民
    sp(h, 39 + (end ? 0 : push + wob), 50 - (end > 0 && Math.floor(now / 200) % 2 ? 2 : 0), { expr:ex[0] });
    if (op) sp(op, 71 + (end ? 1 : push - wob), 50, { left:true, expr:ex[1] }); else RM('patron', 71, 50);
    FD(MEAL_FS.mtab(), 44 + wob, 51);
    if (A ? !A.solo : wmOn()) { sp(bossP(), 17, 53 - (fl ? 2 : 0), { moving:!end && Math.floor(now / 300) % 2 === 0 }); if (!A && Math.floor(now / 1500) % 2) { ctx.fillStyle = '#ffffff'; ctx.font = '8px Cubic11, sans-serif'; ctx.fillText('加油', 10, 33); } }
    tavDim(now); armBar(end > 0 ? Math.max(v, .86) : v, fl && wob ? 1 : 0, fl); armFace(h, 4, 2, false, now, ex[0]); if (op) armFace(op, 84, 2, true, now, ex[1]);
    if (A && A.sp > 0 && A.sp < 1) for (let i = 0; i < 10; i++) { const an = -Math.PI * (.08 + i / 9 * .84), r = 3 + A.sp * (9 + (i % 3) * 4); pR(Math.round((end > 0 ? 80 : 20) + Math.cos(an) * r), Math.round(9 + Math.sin(an) * r + A.sp * A.sp * 8), i % 4 ? 1 : 2, i % 4 ? 1 : 2, i % 2 ? (end > 0 ? '#9fd0f2' : '#f7b27a') : '#fff3c4'); } },
  tavern(h, now){ tavBack(ctx); llBar(now); RM('counter', 2, 48); tvPlqIn(); RM('juice', 10, 32); if (!llMug() && !(lsIs('tmore') && LS.t < 1100)) RM('juice', 44, 32); lsTavBack(); RM('stool', 70, 48); RM('stool', 86, 48); const TH = llTavHero() || { x:74, y:43 };   /* §I2-3f 酒館的聊天和小事（lzlife.js）：小莎站在吧台後面 */
    const up = Math.floor(now / 1750) % 2; const cup = 'juice'; /* §I2-10 方絢 12/24：酒館的杯子都換成果汁 */ const uA = up ? 'up' : 'diag', uB = up ? 'diag' : 'up'; const LT = lsTavHero(h, now); /* §I2-3h */ if (!LT) { if (TH.nocup) RM(cup, 71, 40); else flArm(h, 1, uA); drawSprite(ctx, h, TH.x, TH.y, false, now, { moving:!!TH.mv, left:!!TH.left, expr:h.mood < 35 ? 'sad' : 'happy', noEmo:llOn() }); } if (!LT && !TH.nocup) { RM(cup, TH.x + 5, TH.y - 4 - up * 2); flGrip(h, TH.x, TH.y, uA, 1); } llTavGuest(now); if (LT && wmHere(now)) duTav(h, now); else if (wmMe(58, 44, now, { armF:uB })) { RM(cup, 63, 40 - (1 - up) * 2); flGrip(bossP(), 58, 44, uB, 1); }   /* v18.33：陪他喝；v21.53：少年時他和你都拿果汁，別的客人照舊 */
    llTavDraw(now); tavDim(now); llTavDraw(now, 1); if (LT) lsTavTop(); if (up && !LT && !llOn()) { ctx.fillStyle = '#f3c86a'; ctx.font = '9px Cubic11, sans-serif'; ctx.fillText('♪', 62, 28); } },
  clinic(h, now){ rClinic(h, now); },
  // §D4-2b 12/20（方絢「第一個月不要進診所」）：第一個月受傷躺在自己床上：頭上綁繃帶、床邊放著紅藍藥水；隔一陣子撐起來拿紅瓶喝一口再躺回去，頭上冒「…」
  hurt(h, now){ rHome(h, now); const blk = h.house ? 'blk_house' : 'blk_rent', bx = h.house ? 40 : 36, cyc = now % 9000, sip = cyc > 6200 && cyc < 8000;
    FD(potBtl('r'), bx, 49); FD(potBtl('b'), bx + 6, 49);
    if (sip) { const k = Math.min(1, (cyc - 6200) / 400), up = Math.round(3 * k) + (dbIs(now) ? 5 : 0) /* 雙人床的被子比較高 */; drawSprite(ctx, h, 22, 40 - up, false, now, { moving:false, noEmo:true, expr:'sick' }); pR(29, 29 - up - (cyc > 6800 && cyc < 7600 ? 3 : 0), 3, 4, '#e84537'); pR(30, 28 - up - (cyc > 6800 && cyc < 7600 ? 3 : 0), 1, 1, '#f4eee0'); if (!dbTop(h, now)) RM(blk, 19, 42); bsMe(h, now, 54, 49); rmDim(h, now); }
    else { rLie(h, 17, now, blk); bsMe(h, now, 54, 49); /* §D4-2d */ rmDim(h, now); pBubble(30, 6, now, '…'); } },
  meal(h, now){ if (h.house) { HROOM.kitchen(h, now, 'eat'); return; } const k = rentK(h);   // v20.87：買的房子在廚房吃   // §動-村-7 v22.98（開發者 12/20 草圖「可以」）：換新畫風，坐在凳子上、桌子在前面，一口一口吃（rMeal）
    if (rentBg(h, now)) {} else { rmCot(h); if (!dbBed(h, now)) RM('bed_rent', 6, 48); RM('stool', 50, 48); RM('lamp', 48, 41); }
    if (kidBaby(h)) RM('crib', 80, 48);   // v21.49：孩子長大就不擺嬰兒床；跟平常在家同一個位置（畫在桌子後面）
    rMeal(h, now, k === 'dorm' ? 43 : k === 'stable' ? 54 : 87, 48, hourOf() < 12, k === 'dorm' ? 46 : k === 'stable' ? null : 80); if (hourOf() >= 12) wmMeal(k === 'dorm' ? 68 : k === 'stable' ? 30 : 62, 48, now, k === 'dorm'); rmDim(h, now); },   // 單人房在窗戶底下吃；大通鋪在兩張床中間；馬廄在稻草堆旁邊
  tmeal(h, now){ tavBack(ctx); llBar(now); RM('counter', 2, 48); tvPlqIn(); RM('juice', 10, 32); RM('juice', 44, 32);   // §動-村-7 v23.01（方絢 12/20「酒館吃飯的飯還是舊畫風」）：酒館吃晚餐，跟在家吃同一套（rMeal），多一杯果汁
    const cup = 'juice'; if (wmHere(now)) { const u = Math.floor(now / 1750) % 2, uA = u ? 'up' : 'diag'; if (wmMe(56, 44, now, { armF:uA })) { FD(MEAL_FS[cup](), 61, 40 - u * 2); flGrip(bossP(), 56, 44, uA, 1); } } else if (!(lzOn(h) && (S.lz.k === 'boss' || S.lz.with))) RM('patron', typeof DKR !== 'undefined' && DKR.poor() ? 50 : 38, 44);   // §I2-3j 等你來的時候位子空著，不坐別的客人   // 陪他吃；沒陪時吧台前站一位客人（整個放在 100 格裡面）
    rMeal(h, now, 76, 46, false, null, cup); tavDim(now); },
  bath(h, now, c){ HROOM.bath(h, now, c && c.ep ? c : 'bath'); },   // v20.87：浴室自己一間（租的木澡盆、買的白浴缸）
  cook(h, now){ HROOM.kitchen(h, now, 'cook'); },   // v20.87：買房後晚餐前先煮
  kplay(h, now){ if (h.house) HROOM.nursery(h, now, 'play'); else rentKid(h, now, 0); },   // v20.87：陪小孩玩
  ksick(h, now){ if (h.house) HROOM.nursery(h, now, 'sick'); else rentKid(h, now, 1); },   // v20.87：小孩發燒在家陪
  read(h, now){ if (h.house && !kidHere(h)) { HROOM.study(h, now, 1); return; } rHome(h, now); const x = h.house ? 58 : 38; if (lsRead(h, x, now)) { if (h.house) wmRead(38, now, false); else wmRead(62, now, true); rmDim(h, now); lsReadTop(); return; }   /* §I2-3h */ drawSprite(ctx, h, x, 47, false, now, { moving:false, expr:'happy', noEmo:true });   // v17.90：在家看書（書本 8×6）   // v20.87：沒小孩在書房，有小孩回臥室
    const t = Math.floor(now / 2500) % 4 === 3; pR(x + 2, 34, 9, 7, '#3f2631'); pR(x + 3, 35, 7, 5, t ? '#f4eee0' : '#e84537'); pR(x + 4, 35, 5, 5, '#f4eee0'); pR(x + 6, 35, 1, 5, '#8b9bb4'); pR(x + 4, 37, 2, 1, '#8b9bb4'); pR(x + 7, 37, 2, 1, '#8b9bb4'); if (h.house) wmRead(38, now, false); else wmRead(62, now, true);   /* §I2-3d 你陪他看 */ rmDim(h, now);
    if (hx(h, 'O') >= .6 && Math.floor(now / 4000) % 3 === 0) emoAt('想到了', x, 26, now % 4000); },
  banquet(h, now){ ctx.drawImage(akHall(), 0, 0);   // §美-1 v23.09（第 7 條）：整間重畫（花紋壁紙、長窗、畫像、水晶吊燈、鋪桌巾的長桌；燭火會晃、會舉杯）
    const ch = akChand(), fl = (x, y, i) => { const k = (Math.floor(now / 180) + i) % 3; pR(x, y - 2 - (k === 1 ? 1 : 0), 1, 2 + (k === 1 ? 1 : 0), '#ffb43c'); pR(x, y - 1, 1, 1, '#fff0a0'); };
    ctx.fillStyle = `rgba(255,214,120,${.13 + .02 * Math.sin(now / 260)})`; ctx.beginPath(); ctx.ellipse(50, 6, 26, 12, 0, 0, 7); ctx.fill(); ctx.drawImage(ch, 36, -2); [1, 6, 16, 21].forEach((d, i) => fl(39 + d, 2, i));
    RM('mom', 17, 41); RM('dad', 31, 41); RM('patron', 73, 41); const up = Math.floor(now / 1500) % 2 ? 3 : 0, tA = up ? 'up' : 'diag'; drawSprite(ctx, h, 63, 41, false, now, { moving:false, expr:'happy', noEmo:true, armF:tA });
     pR(68, 27 - up, 5, 6, '#3f2631'); pR(69, 28 - up, 3, 3, '#c83c50'); pR(69, 28 - up, 3, 1, '#f4eee0'); pR(69, 32 - up, 3, 3, '#3f2631'); pR(70, 31 - up, 1, 3, '#f4eee0'); { const [a, b] = flHandAt(tA); pR(63 + a - 1, 41 + b - 1, 2, 2, flSkin(h)); }   // 他舉杯，手握著杯腳
    const T = akTable(); ctx.drawImage(T, 13, 53 - T.height); ctx.drawImage(akFood(0), 32, 34); ctx.drawImage(akFood(1), 72, 34); { const c = akCandle(); ctx.drawImage(c, 46, 29); [2, 6, 10].forEach((d, k) => fl(46 + d, 31, k)); }
    if (dw(h, 'status') && Math.floor(now / 3000) % 2) emoAt('戀愛', 63, 20, now % 3000); },
  trial(h, now){ rClinic(h, now); RM('stool', 82, 48); RM('flask', 83, 38); const b = Math.floor(now / 250) % 3; pR(87 + b % 2, 22 - b, 1, 1, '#c8f0a0'); pR(86 - b % 2, 20 - b * 2, 1, 1, '#c8f0a0'); },
  // v17.55：第二批改 Kenney Q 版（design/rooms/rooms2.py）；不會動的在背景圖裡，會動的在這裡畫
  office(h, now){ RM('my_office', 0, 54); rWin(40, 6); drawSprite(ctx, h, 38, 47, false, now, { moving:false }); },
  capbed(h, now){ cbSick(h, now); },
  post(h, now, c){ const sl = c && c.sig && c.sig[0] === 's', mood = h.mood >= 70 ? 2 : h.mood < 35 ? 0 : 1; if (c && c.cb) { cbRoom(h, now, sl, mood); return; }   // v20.37：據點的木屋裡：木牆、床、桌上一杯熱飲、窗外是野外
    rmBack('cot'); { const G0 = { 2:'#efd7a2', 3:'#978979', 4:'#4a9ad0', 5:'#f2f7fb', 6:'#3a2d48' }[c && c.z]; if (G0 && !rNight()) { pR(82, 20, 1, 3, G0); pR(85, 20, 5, 3, G0); } }   /* 窗外的地面照那一區 */ RM('bed_rent', 6, 48); RM('table', 60, 48); RM('mug', 64, 38); RM('lamp', 48, 41);
    if (sl) { rLie(h, 17, now, 'blk_rent'); rmDimK('cotZ', now); rZ(24, 12, now); return; }
    drawSprite(ctx, h, 52, 47, false, now, { moving:false, noEmo:true }); rmDimK('cot', now); if (mood === 2) pBubble(58, 6, now, 'heart'); else if (mood === 0) pBubble(58, 6, now, '…'); },
  camp(h, now){ RM('bg_camp', 0, 54); for (let i = 0; i < 14; i++) if ((Math.floor(now / 500) + i) % 5) pR((i * 37) % 100, (i * 13) % 28, 1, 1, '#ffffff');
    const f = Math.floor(now / 250) % 3; ctx.fillStyle = `rgba(240,160,60,${f % 2 ? .18 : .14})`; ctx.beginPath(); ctx.ellipse(54, 44, 20, 10, 0, 0, 7); ctx.fill(); RM('fire' + f, 52, 50);   // 營火
    drawSprite(ctx, h, 17, 48, true, now, { moving:false, noEmo:true }); RM('bedroll', 18, 53); rZ(18, 22, now); if (h.mood >= 70) pBubble(40, 6, now, 'heart'); },
  gone(h, now){ RM('bg_alley', 0, 54); ctx.fillStyle = '#f3c86a'; ctx.font = '11px Cubic11, sans-serif'; ctx.fillText('?', 44, 17 + Math.floor(now / 250) % 2); },
  ug(h, now){ RM('bg_ug', 0, 54); const fl = Math.floor(now / 250) % 7 === 3 ? .4 : 1; ctx.fillStyle = `rgba(240,192,96,${.22 * fl})`; ctx.beginPath(); ctx.moveTo(50, 8); ctx.lineTo(26, 46); ctx.lineTo(74, 46); ctx.fill();   // 吊燈偶爾閃
    drawSprite(ctx, h, 30, 45, false, now, { moving:false }); RM('hooded', 64, 46); RM('ctable', 36, 50); },
  private(h, now){ RM('bg_private', 0, 54); if (Math.floor(now / 1500) % 2) pR(33, 22, 5, 9, '#784050'); },   // 窗簾後面的人影晃一下
  visit(h, now, c){ const v = (c && c.sig) || 'eat'; if (h.kidGo && kidAt(h)) { const k = kidP(h.child); if (v === 'sleep') { rmBack('fri'); RM('bed_house', 4, 48); RM('rug', 44, 51); rLie(h, 17, now, 'blk_house'); rmDimK('friS', now); rZ(24, 12, now); return; } akVisitBg(now); RM('picnic', 48, 53); drawSprite(ctx, h, 38, 45, false, now, { moving:false, expr:'happy' }); drawSprite(ctx, k, 66, 45, false, now, { moving:false, left:true, noEmo:true, expr:'happy' }); akVisitDim(now); return; }   /* v21.57：去看出外闖蕩的孩子 */ akVisitBg(now);   // §美-1 v23.09（第 8 條）：老家照村子房子重畫（瓦片、磚腳、木柱、蘋果樹；煙囪照樣冒煙）
    if (v === 'sleep') { const wm = wmOn(); rmBack('old'); RM('pic', 34, 22); RM('bed_house', 4, 48); RM('rug', 44, 51); rLie(h, 17, now, 'blk_house'); if (wm) { wmMe(70, 48, now, { lie:true }); RM('bedroll', 71, 53); } rmDimK('oldZ', now); rZ(24, 12, now); if (wm) rZ(74, 26, now + 300); return; }   // 睡在小時候的房間；你陪他回來的話打地鋪
    if (v === 'yard') { const up = Math.floor(now / 500) % 2; wmMe(30, 45 - (1 - up), now, { expr:'happy' }); drawSprite(ctx, h, 48, 45 - up, false, now, { moving:false, expr:'happy' }); RM('dad', 64, 46); RM('bucket', 76, 49); akVisitDim(now); return; }   // 早上幫爸爸做事
    if (v === 'tea') { wmMe(36, 46, now, { expr:'happy' }); drawSprite(ctx, h, 54, 45, false, now, { moving:false, expr:'happy' }); RM(famMomGone(h) ? 'dad' : 'mom', 70, 46); RM('picnic', 52, 53); RM('mug', 62, 46); return; }   // 下午陪媽媽喝茶
    wmMe(40, 46, now, { expr:'happy' }); drawSprite(ctx, h, 58, 45, false, now, { moving:false, expr:'happy' }); RM('dad', 66, 46); if (!famMomGone(h)) RM('mom', 82, 46); RM('picnic', 52, 53);
    if (v === 'chat') { akVisitDim(now); return; }   // 晚上聊天
    const k = Math.floor(now / 250) % 2; (famMomGone(h) ? [53, 72] : [53, 72, 86]).forEach(x => { RM('dish', x - 1, 50); pR(x + 3, 40 - k, 1, 1, '#ffffff'); pR(x + 4, 38 - k, 1, 1, '#ffffff'); }); akVisitDim(now); },   // 盤子放在桌子前緣，不蓋住臉（§I2-5c）
  house(h, now){ const n = S.lz && S.lz.id ? npc(S.lz.id) : null, u = Math.floor(now / 1200) % 2; vcHouseBg(); wmMe(13, 49, now, { expr:u ? 'happy' : undefined }); drawSprite(ctx, h, 30, 48 - u, false, now, { moving:false, expr:'happy' }); if (n) drawSprite(ctx, n, 74, 47 + u, false, now, { moving:false, left:true, noEmo:true, expr:'happy' }); rmDimK('fri', now); },   // v21.55：在朋友家吃飯
  ep(h, now, c){ const room = c.room || 'home'; (room === 'home' ? (H2 => rHome(H2, now)) : PIP_DRAW[room] ? (H2 => PIP_DRAW[room](H2, now)) : (H2 => pRoom(H2, now)))(h);
    if (room === 'home') drawSprite(ctx, h, 50, 47, false, now, { moving:false });
    const n = npc(c.npc); if (n && n.alive) { const k = Math.min(1, (now - c.t0) / 900), x = Math.round(94 - 22 * k); drawSprite(ctx, n, x, 46, false, now, { moving:k < 1, left:true }); if (room === 'home') rmDim(h, now); if (k >= 1 && c.hi) { akSay(x, 27, c.hi); } } else if (room === 'home') rmDim(h, now); },
};
function pipCap(h, c){ const n = h.name, p = h.married && h.partner && npc(h.partner), mood = h.mood >= 70 ? 2 : h.mood < 35 ? 0 : 1;
  switch (c.k) {
    case 'sleep': return pipHurt(h) ? `${n}帶著傷睡著了` : pipTired(h) ? `${n}累壞了，額頭敷著冰毛巾` : mood === 0 ? `${n}翻來覆去睡不著` : mood === 2 ? `${n}睡得很甜，好像在做好夢` : `${n}睡得很熟`;   // v17.55：畫面不再畫另一半，說明也不提
    case 'home': { const t = lsTxt(h); if (t) return n + t; } return h.act === 'slack' ? `${n}在家耍廢` : `${n}在家休息`;
    case 'tavern': if (S.lz && S.lz.day === dk() && S.lz.k === 'boss') return n + LZ.boss.txt(S.lz);   // v21.41：跟你約的那晚，不寫「一個人喝悶酒」「喝一杯」
      if (S.lz && S.lz.day === dk() && S.lz.party && S.lz.k === 'drink') return n + '在酒館慶功';   // §D4-3：打倒守門那晚
      { const t = lsTxt(h); if (t && mood && S.lz && S.lz.day === dk() && S.lz.k === 'tchat' && S.lz.nm) return `${n}在酒館和${S.lz.nm}聊天`; if (t && mood) return n + t; }   // §I2-3h
      if (youth(h)) return mood === 0 ? `${n}一個人在酒館喝果汁發呆` : `${n}在酒館喝果汁`;   // v21.50 少年
      return mood === 0 ? `${n}一個人在酒館喝悶酒` : `${n}在酒館喝一杯`;
    case 'clinic': return `${n}躺在診所的病床上`;
    case 'hurt': return `${n}${bedW(h) === 'hurt' ? '受了傷，' : ''}躺在家裡${bedN(h)}`;   // §D4-2b
    case 'house': return `${n}${S.lz && S.lz.nm ? `在${S.lz.nm}家吃飯` : '在朋友家'}`;
    case 'read': return n + (lsTxt(h) || '在家看書');
    case 'meal': return hourOf() < 12 ? `${n}在吃早餐` : `${n}在吃晚餐`;
    case 'cook': return `${n}在煮晚餐`;
    case 'kplay': return `${n}在陪${(h.child && h.child.name) || '小孩'}玩`;
    case 'ksick': return `${n}在照顧發燒的${(h.child && h.child.name) || '小孩'}`;
    case 'tmeal': return `${n}在酒館吃晚餐`;
    case 'bath': if (c.ep) return pipCap(h, c.ep); return mood === 0 ? `${n}泡在澡盆裡發呆` : `${n}在洗澡，哼著歌`;
    case 'banquet': return `${n}在王都的貴族晚宴`;
    case 'trial': return `新藥試驗中……${n}有點緊張`;
    case 'office': return `${n}在事務所`;
    case 'capbed': return `${n}在王都分部${bedN(h)}`;
    case 'post': return c.sig && c.sig[0] === 's' ? `${n}在${cbPostN(postZ(h) || c.z) || '據點'}裡睡覺` : `${n}在${cbPostN(postZ(h) || c.z) || '據點'}裡休息`;
    case 'camp': return typeof postZ === 'function' && postZ(h) ? `${n}在${cbPostN(postZ(h))}過夜` : `${n}在野外紮營過夜`;
    case 'gone': return `${n}不知道去了哪裡`;
    case 'ug': return '地下夜班';
    case 'private': return '私事，不便打擾';
    case 'arm': return `${n}在酒館跟人比腕力` + (S.lz && S.lz.with ? '，你在旁邊加油' : '');
    case 'visit': if (h.kidGo) return ({ sleep:`${n}在${h.kidGo}那邊睡著了`, yard:`${n}在幫${h.kidGo}整理東西`, tea:`${n}和${h.kidGo}坐著聊天`, chat:`${n}和${h.kidGo}聊到很晚`, eat:`${n}和${h.kidGo}一起吃飯` })[c.sig || 'eat']; if (h.famT) return `${n}在床邊陪著媽媽`; return ({ sleep:`${n}睡在小時候的房間`, yard:`${n}在老家幫爸爸做事`, tea:famMomGone(h) ? `${n}陪爸爸喝茶聊天` : `${n}陪媽媽喝茶聊天`, chat:famTxt(`${n}和爸媽聊到很晚`), eat:famMomGone(h) ? `${n}和爸爸一起吃飯` : `${n}和家人一起吃飯` })[c.sig || 'eat'];
    case 'ep': { const v = npc(c.npc); return v ? `${v.name}來找${n}` : `有人來找${n}`; }
  } return ''; }
// v20.85（開發者 12/8「勇者的動畫不用小窗，完全都採用大螢幕執行，就跟現在勇者走來走去是一樣的」）：他在屋裡／據點／回老家……整個畫面換成那個場景
// 換場景時先暗下來再亮起來（約半秒）；場景上下空出來的地方用場景最上面、最下面那排的顏色補滿
const PIPF = { c:null, t0:0, out:null, last:null, col:{} }, PIPF_MS = 260;
// v20.86（開發者 12/8 選 A「剖面小屋」，「新圖要維持目前同畫風，邊框兩格粗」）：屋內大畫面外面包一間切開的房子：屋頂、煙囪、閣樓窗、天空、草地
// 用村子房子同一套畫法（bldPainter）；村子的房子描一格邊，這裡再往內多描一圈＝兩格
const SHELL_H = 99, SHELL_RY = 40, ROOM_X = i => 9 + i * 106, SHELL_WN = n => 12 + 106 * n;   // 房間（100×54）在外殼裡的位置；一間一間往右排，中間隔 6 格（牆＋兩邊墨框）
// v20.87（開發者 12/8：房子不只一間，依推薦丙＋一層四間）：租的＝臥室｜浴室；買的＝廚房｜臥室｜書房（有小孩變育嬰室）｜浴室
const HOUSE_K = new Set(['sleep', 'hurt', 'home', 'meal', 'cook', 'bath', 'read', 'kplay', 'ksick']);
const homeRooms = h => h.house ? ['kitchen', 'bed', kidHere(h) ? 'nursery' : 'study', 'bath'] : rentK(h) === 'stable' ? ['bed'] : ['bed', 'bath'];
function homeRoomOf(h, c){ const k = c.k === 'ep' ? 'home' : c.k;
  if (!h.house && rentK(h) === 'stable') return 'bed';
  if (k === 'bath') return 'bath';
  if (!h.house) return 'bed';
  if (k === 'cook' || k === 'meal') return 'kitchen';
  if (k === 'kplay' || k === 'ksick') return 'nursery';
  if (k === 'read' && !kidHere(h)) return 'study';
  return 'bed'; }
function shellOf(h, c){ const k = c.k === 'ep' ? (c.room || 'home') : c.k;
  if (HOUSE_K.has(k)) { const rooms = homeRooms(h); return { ...(h.house ? { roof:'#c0563f', wall:'#f0d4a8', t:'wood' } : rentK(h) === 'stable' ? { roof:'#6a4428', wall:'#9a6a44', t:'wood' } : rentK(h) ? { roof:'#8a4a3a', wall:'#d8c8a8', t:'plaster' } : { roof:'#7a7a8a', wall:'#c8b090', t:'plaster' }), ch:rentK(h) === 'stable' ? 0 : 1, n:rooms.length, rooms, cur:rooms.indexOf(homeRoomOf(h, c)) }; }
  if (['tavern', 'tmeal', 'arm'].includes(k)) return { roof:'#3a4a6a', wall:'#5a86b8', t:'wood', ch:1, n:1 };
  if (['clinic', 'trial'].includes(k)) return { roof:'#5a9a5a', wall:'#f4f0e6', t:'plaster', n:1 };
  if (k === 'house') return { roof:'#7a7a8a', wall:'#e0c8a0', t:'plaster', ch:1, n:1 };
  if (k === 'office') return { roof:'#c99a2e', wall:'#e8d2a0', t:'plaster', n:1 };
  if (k === 'capbed' || k === 'post' && c.cb) return { roof:'#c8402e', wall:'#f0dcb0', t:'plaster', ch:1, n:1, city:1 };   // §A2-5-1：王都分部樓上的小房間
  if (k === 'post') return { roof:'#7a4a32', wall:'#a8784a', t:'wood', ch:1, n:1, z:c.z || 0 };   // z＝哪一區的據點：外面畫那一區的遠景和地面，雪山的屋頂積雪
  return null; }   // 露天（營地、暗巷）、地下、王都晚宴、回老家、私人行程：照舊
// v20.86（開發者 12/8 選 A「剖面小屋」，「新圖要維持目前同畫風，邊框兩格粗」）：屋內大畫面外面包一間切開的房子：屋頂、煙囪、閣樓窗、天空、草地
// 用村子房子同一套畫法（bldPainter）；村子的房子描一格邊，這裡再往內多描一圈＝兩格
let GBAR = null;   // 守門的血條這一刻畫在哪（combat.js drawHuntFx 記）
const shellChY = W => Math.max(1, Math.round(5 + 29 * clamp((W - 26 - W * .8) / (W * .2), 0, 1)) - 12);   // 煙囪頂的高度：照屋頂斜面算，露出來 12 格
BLD_ART.pipShell = (P, o) => { const { W } = P, ry = SHELL_RY, eave = 34;
  if (o.ch) P.chimney(W - 30, shellChY(W), 7, 26, '#9a6a54');   // §美-1 v23.09（第 9 條）：房間多的時候屋頂斜面比較低，煙囪跟著往下接到屋頂上，不再浮在空中
  P.wall(3, eave + 1, W - 4, SHELL_H - 4, o.wall, o.t); P.base(2, W - 3, SHELL_H - 1, 3);
  P.roof(0, W - 1, 5, eave, o.roof, { top:.2 });
  P.win(Math.round(W / 2) - 4, 17, 8, 8, '#6a4428', { sill:false });   // 閣樓小窗（晚上會亮）
  for (let i = 0; i < (o.n || 1); i++) P.rect(ROOM_X(i) - 2, ry - 2, ROOM_X(i) + 101, ry + 55, BLD_INK);   // 切開的地方：每間外面一圈兩格粗的墨色框
  if (o.z === 5) for (let x = 0; x < W; x++) { let y = 0; while (y < SHELL_H && !P.G[y][x]) y++; if (y >= eave + 2) continue; const n = y < shellChY(W) + 2 && y < 8 ? 2 : 4 + (x * 7 % 5 === 0 ? 1 : 0); for (let i = 0; i <= n; i++) if (P.G[y + i] && P.G[y + i][x]) P.set(x, y + i, i === n ? '#bcd4e6' : '#f6fbff'); }   // 積雪
  const G = P.G, edge = [];   // 外圍再往內描一圈：加上村子那一圈，邊框兩格粗
  for (let y = 0; y < SHELL_H; y++) for (let x = 0; x < W; x++) if (G[y][x] && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => !(G[y + b] && G[y + b][x + a]))) edge.push([x, y]);
  edge.forEach(([x, y]) => P.set(x, y, BLD_INK)); };
// ---- 新家具（v20.87）：照屋內圖的畫法，平塗、外框兩格粗、同一組顏色；第一次用到時畫好存起來 ----
const FURN = {}, FINK = '#3f2631';
function furn(n, w, h, fn){ if (FURN[n]) return FURN[n]; const W = w + 4, H = h + 4, G = Array.from({ length:H }, () => Array(W).fill(null));
  const set = (x, y, c) => { x = Math.round(x) + 2; y = Math.round(y) + 2; if (x >= 0 && y >= 0 && x < W && y < H) G[y][x] = c; }, rect = (x, y, ww, hh, c) => { for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) set(x + i, y + j, c); };
  fn(set, rect);
  for (let pass = 0; pass < 2; pass++) { const add = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!G[y][x] && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => G[y + b] && G[y + b][x + a])) add.push([x, y]); add.forEach(([x, y]) => G[y][x] = FINK); }
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); G.forEach((r, y) => r.forEach((c, x) => { if (c) { g.fillStyle = c; g.fillRect(x, y, 1, 1); } })); return FURN[n] = cv; }
const potBtl = k => furn('potBtl_' + k, 4, 7, (set, rect) => { rect(1, 0, 2, 1, '#c8a878'); rect(1, 1, 2, 1, '#e8eef2'); rect(0, 2, 4, 5, k === 'r' ? '#e84537' : '#4a7ae8'); set(1, 3, '#f4eee0'); set(1, 4, '#f4eee0'); });   // §D4-2b 床邊的小藥水瓶（紅＝血量、藍＝魔力），外框兩格
const FD = (cv, x, yb) => ctx.drawImage(cv, Math.round(x) - 2, Math.round(yb) - cv.height + 2);   // 左下角對齊（外框不算）
const FS = {
  tubW:() => furn('tubW', 30, 13, (s, r) => { r(0, 0, 30, 13, '#bd6c4a'); r(0, 0, 30, 2, '#eaa56c'); r(2, 0, 26, 1, '#8cc8ec'); for (let x = 5; x < 30; x += 6) r(x, 2, 1, 11, '#763b36'); r(0, 4, 30, 1, '#8b9bb4'); r(0, 9, 30, 1, '#8b9bb4'); }),
  tubP:() => furn('tubP', 36, 15, (s, r) => { r(0, 0, 36, 12, '#f4eee0'); r(1, 0, 34, 2, '#8cc8ec'); r(0, 9, 36, 3, '#c0cbdc'); r(3, 12, 3, 3, '#f7c94a'); r(30, 12, 3, 3, '#f7c94a'); r(32, -5, 2, 5, '#8b9bb4'); r(30, -5, 4, 1, '#8b9bb4'); }),
  // 浴室：每種住處一套（馬廄半截木桶＋夜壺 → 大通鋪公用大木池 → 單人房木澡盆＋拉繩馬桶 → 小屋銅澡盆 → 自己的房子白瓷浴缸）
  tubB:() => furn('tubB', 22, 13, (s, r) => { r(0, 0, 22, 13, '#a8703f'); r(0, 0, 22, 2, '#d49a5c'); r(2, 0, 18, 1, '#8cc8ec'); for (let x = 4; x < 22; x += 5) r(x, 2, 1, 11, '#83522e'); r(0, 5, 22, 1, '#8b9bb4'); r(0, 10, 22, 1, '#8b9bb4'); }),
  tubD:() => furn('tubD', 40, 14, (s, r) => { r(0, 0, 40, 14, '#b0703c'); r(0, 0, 40, 3, '#dca468'); r(3, 0, 34, 2, '#8cc8ec'); r(6, 0, 5, 1, '#d8f0fa'); r(27, 1, 6, 1, '#d8f0fa'); r(0, 7, 40, 1, '#83522e'); r(0, 11, 40, 1, '#83522e'); for (let x = 8; x < 40; x += 12) r(x, 3, 1, 4, '#83522e'); for (let x = 14; x < 40; x += 12) r(x, 8, 1, 3, '#83522e'); }),
  tubC:() => furn('tubC', 34, 15, (s, r) => { r(0, 0, 34, 11, '#d8783c'); r(0, 0, 34, 2, '#f8b878'); r(2, 0, 30, 1, '#8cc8ec'); r(2, 4, 12, 2, '#f8b878'); r(0, 8, 34, 1, '#a84c28'); r(1, 11, 32, 1, '#a84c28'); r(4, 12, 3, 3, '#a84c28'); r(27, 12, 3, 3, '#a84c28'); }),
  wcPot:() => furn('wcPot', 9, 6, (s, r) => { r(0, 0, 9, 6, '#e8e0d0'); r(0, 0, 9, 1, '#6a4a3a'); r(0, 4, 9, 2, '#c0b8a8'); r(9, 1, 2, 3, '#c0b8a8'); }),   // 夜壺
  wcW:() => furn('wcW', 14, 20, (s, r) => { r(2, 0, 10, 8, '#c98a5a'); r(3, 1, 8, 1, '#eaa56c'); r(6, 1, 1, 7, '#8a5236'); r(0, 8, 14, 3, '#eaa56c'); r(3, 8, 8, 2, FINK); r(4, 10, 6, 1, '#ffd09a'); r(0, 11, 14, 9, '#bd6c4a'); r(0, 15, 14, 1, '#763b36'); r(4, 11, 1, 9, '#8a5236'); r(9, 11, 1, 9, '#8a5236'); }),   // 木箱馬桶
  wcG:() => furn('wcG', 13, 12, (s, r) => { r(0, 0, 13, 2, '#bd6c4a'); r(0, 0, 13, 1, '#eaa56c'); r(1, 2, 11, 4, '#f4f4f0'); r(3, 6, 7, 6, '#f4f4f0'); r(8, 6, 2, 6, '#c0cbdc'); r(1, 5, 11, 1, '#c0cbdc'); }),   // 白瓷座、木座圈（水箱畫在牆上）
  wcP:() => furn('wcP', 15, 21, (s, r) => { r(1, 0, 13, 8, '#fbf6ea'); r(1, 0, 13, 2, '#ffffff'); r(1, 7, 13, 1, '#c0cbdc'); r(3, 3, 3, 1, '#f7c94a'); r(0, 9, 15, 2, '#e88aa0'); r(0, 9, 15, 1, '#fbc0cc'); r(1, 11, 13, 4, '#fbf6ea'); r(4, 15, 7, 6, '#fbf6ea'); r(9, 15, 2, 6, '#c0cbdc'); r(1, 14, 13, 1, '#c0cbdc'); r(3, 20, 9, 1, '#f7c94a'); }),   // 有水箱的白瓷馬桶
  basin:() => furn('basin', 14, 20, (s, r) => { r(2, 0, 10, 4, '#f4eee0'); r(3, 0, 8, 1, '#8cc8ec'); r(0, 4, 14, 2, '#eaa56c'); r(1, 6, 2, 14, '#bd6c4a'); r(11, 6, 2, 14, '#bd6c4a'); r(1, 13, 12, 2, '#bd6c4a'); }),   // 木架子上的臉盆
  mirG:() => furn('mirG', 14, 18, (s, r) => { r(2, 0, 10, 18, '#f7c94a'); r(0, 2, 14, 14, '#f7c94a'); r(3, 2, 8, 14, '#8cc8ec'); r(2, 4, 10, 10, '#8cc8ec'); r(4, 4, 2, 5, '#f4fbff'); r(6, 0, 2, 1, '#fff3a0'); }),   // 金框鏡子
  sink:() => furn('sink', 16, 22, (s, r) => { r(0, 0, 16, 5, '#f4eee0'); r(2, 1, 12, 2, '#8cc8ec'); r(0, 4, 16, 1, '#c0cbdc'); r(5, 5, 6, 17, '#f4eee0'); r(9, 5, 2, 17, '#c0cbdc'); }),
  mirror:() => furn('mirror', 12, 15, (s, r) => { r(0, 0, 12, 15, '#eaa56c'); r(2, 2, 8, 11, '#8cc8ec'); r(3, 3, 2, 4, '#f4eee0'); }),
  stove:() => furn('stove', 28, 30, (s, r) => { r(0, 6, 28, 24, '#8b9bb4'); r(0, 6, 28, 3, '#52607c'); r(0, 27, 28, 3, '#52607c'); r(7, 13, 14, 10, FINK); r(20, 0, 5, 6, '#52607c'); }),
  pot:() => furn('pot', 14, 8, (s, r) => { r(0, 0, 14, 8, '#52607c'); r(0, 0, 14, 2, '#8b9bb4'); r(-2, 2, 2, 2, '#52607c'); r(14, 2, 2, 2, '#52607c'); }),
  pan:() => furn('pan', 8, 12, (s, r) => { r(3, 0, 2, 5, '#763b36'); r(0, 5, 8, 7, '#52607c'); r(1, 6, 6, 5, '#8b9bb4'); }),
  shelf:() => furn('shelf', 30, 3, (s, r) => { r(0, 0, 30, 3, '#bd6c4a'); r(0, 0, 30, 1, '#eaa56c'); }),
  chair:() => furn('chair', 9, 16, (s, r) => { r(0, 0, 2, 16, '#bd6c4a'); r(0, 8, 9, 2, '#eaa56c'); r(7, 10, 2, 6, '#bd6c4a'); }),
  books:() => furn('books', 26, 38, (s, r) => { r(0, 0, 26, 38, '#bd6c4a'); [3, 15, 27].forEach((y, i) => { r(2, y, 22, 9, '#763b36'); const C = ['#e84537', '#6eaadc', '#f7c94a', '#8cc8ec', '#a0282c', '#f4eee0']; let x = 3; for (let k = 0; x < 23; k++) { const w = 2 + (k + i) % 2, hh = 6 + (k * 3 + i) % 3; r(x, y + 9 - hh, w, hh, C[(k + i * 2) % 6]); x += w + 1; } r(2, y + 9, 22, 1, '#eaa56c'); }); }),
  horse:() => furn('horse', 22, 18, (s, r) => { r(4, 4, 12, 6, '#eaa56c'); r(14, 0, 6, 7, '#eaa56c'); r(15, 0, 2, 4, '#e84537'); r(18, 2, 1, 1, FINK); r(5, 10, 2, 5, '#bd6c4a'); r(13, 10, 2, 5, '#bd6c4a'); r(0, 15, 22, 2, '#bd6c4a'); r(0, 14, 2, 1, '#bd6c4a'); r(20, 14, 2, 1, '#bd6c4a'); }),
  blkB:() => furn('blkB', 6, 6, (s, r) => { r(0, 0, 6, 6, '#6eaadc'); r(0, 0, 6, 1, '#8cc8ec'); }),
  blkR:() => furn('blkR', 6, 6, (s, r) => { r(0, 0, 6, 6, '#e84537'); r(0, 0, 6, 1, '#f7c282'); }),
  blkY:() => furn('blkY', 6, 6, (s, r) => { r(0, 0, 6, 6, '#f7c94a'); r(0, 0, 6, 1, '#f4eee0'); }),
  kid:() => furn('kid', 7, 9, (s, r) => { r(1, 0, 5, 1, '#763b36'); r(0, 1, 7, 4, '#f7c282'); r(0, 1, 1, 2, '#763b36'); r(6, 1, 1, 1, '#763b36'); s(2, 3, FINK); s(4, 3, FINK); r(1, 5, 5, 3, '#6eaadc'); s(1, 8, '#f7c282'); s(5, 8, '#f7c282'); }),
  candle:() => furn('candle', 3, 6, (s, r) => { r(0, 0, 3, 6, '#f4eee0'); }),
};
// ---- 吃飯（§動-村-7；12/20 開發者「吃早餐的畫面還是舊的」→ 換新畫風）：桌子、凳子、食物都是外框兩格的像素圖；他坐在桌子後面一口一口吃 ----
// 早餐：麵包＋煎蛋＋一杯牛奶（窗戶斜斜照進晨光）；晚餐：一碗燉肉＋麵包。照吃飯時間吃掉，最後拍拍肚子
const MEAL_FS = {
  mtab:() => furn('mtab', 22, 9, (s, r) => { r(0, 0, 22, 2, '#bd6c4a'); r(0, 0, 22, 1, '#eaa56c'); r(1, 2, 20, 1, '#763b36'); r(2, 3, 2, 6, '#763b36'); r(18, 3, 2, 6, '#763b36'); r(4, 6, 14, 1, '#763b36'); }),
  mtabM:() => furn('mtabM', 33, 9, (s, r) => { r(0, 0, 33, 2, '#bd6c4a'); r(0, 0, 33, 1, '#eaa56c'); r(1, 2, 31, 1, '#763b36'); r(2, 3, 2, 6, '#763b36'); r(29, 3, 2, 6, '#763b36'); r(4, 6, 25, 1, '#763b36'); }),   // §G2-缺 平常晚餐的長桌
  mtabL:() => furn('mtabL', 41, 9, (s, r) => { r(0, 0, 41, 2, '#bd6c4a'); r(0, 0, 41, 1, '#eaa56c'); r(1, 2, 39, 1, '#763b36'); r(2, 3, 2, 6, '#763b36'); r(37, 3, 2, 6, '#763b36'); r(4, 6, 33, 1, '#763b36'); }),
  mstool:() => furn('mstool', 12, 7, (s, r) => { r(0, 0, 12, 2, '#eaa56c'); r(1, 2, 2, 5, '#bd6c4a'); r(9, 2, 2, 5, '#bd6c4a'); }),
  plate:() => furn('plate', 7, 1, (s, r) => { r(0, 0, 7, 1, '#f4eee0'); }),
  egg:() => furn('egg', 5, 1, (s, r) => { r(0, 0, 5, 1, '#f4eee0'); r(1, 0, 2, 1, '#f7c94a'); }),
  bread3:() => furn('bread3', 7, 3, (s, r) => { r(1, 0, 5, 1, '#eaa56c'); r(0, 1, 7, 2, '#bd6c4a'); s(2, 1, '#f7c282'); s(4, 1, '#f7c282'); }),
  bread2:() => furn('bread2', 5, 3, (s, r) => { r(1, 0, 4, 1, '#eaa56c'); r(0, 1, 5, 2, '#bd6c4a'); r(0, 1, 1, 2, '#f7c282'); }),
  bread1:() => furn('bread1', 2, 2, (s, r) => { r(0, 0, 2, 2, '#bd6c4a'); s(0, 0, '#f7c282'); }),
  bite:() => furn('bite', 4, 3, (s, r) => { r(0, 0, 4, 3, '#bd6c4a'); r(0, 0, 4, 1, '#eaa56c'); r(3, 1, 1, 2, '#f7c282'); }),   // 手上那一口
  mug:() => furn('mmug', 3, 4, (s, r) => { r(0, 0, 3, 4, '#f4eee0'); r(0, 0, 3, 1, '#c0cbdc'); s(3, 1, '#f4eee0'); s(3, 2, '#f4eee0'); }),
  bowl:() => furn('mbowl', 7, 3, (s, r) => { r(0, 0, 7, 3, '#6eaadc'); r(0, 0, 7, 1, '#8cc8ec'); r(1, 2, 5, 1, '#52607c'); }),
  roast:() => furn('mroast', 9, 5, (s, r) => { r(0, 4, 9, 1, '#f4eee0'); r(1, 1, 6, 3, '#c0703a'); r(2, 0, 4, 1, '#eaa56c'); r(2, 1, 2, 1, '#f7c282'); r(7, 2, 2, 1, '#f4eee0'); }),   // §G2-缺 平常晚餐的一桌菜
  roast0:() => furn('mroast0', 9, 2, (s, r) => { r(0, 1, 9, 1, '#f4eee0'); r(2, 0, 4, 1, '#d8d0c0'); }),
  salad:() => furn('msalad', 7, 4, (s, r) => { r(0, 2, 7, 2, '#c0563f'); r(1, 0, 5, 2, '#6aa84a'); s(2, 0, '#a0d060'); s(4, 1, '#e84537'); }),
  salad0:() => furn('msalad0', 7, 2, (s, r) => { r(0, 0, 7, 2, '#c0563f'); r(1, 0, 5, 1, '#8a3a2c'); }),
  juice:() => furn('mjuice', 3, 5, (s, r) => { r(0, 0, 3, 5, '#eaa56c'); r(0, 0, 3, 1, '#f4eee0'); s(1, 2, '#f7c94a'); }),   // 酒館的果汁
  bento:() => furn('mbento', 9, 4, (s, r) => { r(0, 0, 9, 4, '#c0563f'); r(1, 0, 4, 2, '#f4eee0'); r(5, 0, 3, 1, '#f7c94a'); r(5, 1, 3, 1, '#6aa84a'); }),   // 野外午餐的便當
  onigiri:() => furn('monigiri', 4, 4, (s, r) => { r(1, 0, 2, 1, '#f4eee0'); r(0, 1, 4, 2, '#f4eee0'); r(1, 3, 2, 1, '#3f2631'); }),
  spoon:() => furn('mspoon', 2, 4, (s, r) => { r(0, 0, 2, 1, '#c0cbdc'); s(1, 1, '#8b9bb4'); s(1, 2, '#8b9bb4'); s(1, 3, '#8b9bb4'); }),
};
// 吃到哪：0＝剛坐下，1＝吃完（照遊戲時鐘，吃飯時間內慢慢吃完）
// 從他坐下那一刻算（跑腿晚回家、晚上 9 點才吃也從頭吃起）；只記在記憶體、不存檔
let MEAL_AT = null;
function mealProg(h, bf){ const T = MEAL_T[bf ? 'bf' : 'dn'], hr = hourOf(), key = dk() + (bf ? 'b' : 'd'), t0 = T[0] + (!bf && h.house ? .25 : 0);   // 買了房子的晚餐先煮到 18:15 才坐下
  if (!MEAL_AT || MEAL_AT.key !== key || hr < MEAL_AT.hr) MEAL_AT = { key, hr:hr > T[1] || !bf && h.noDn === dk() /* 晚回家補吃的 */ ? hr : Math.min(hr, t0) };   // 照時間吃的從開飯算；過了飯點才開始（跑腿晚回家）從現在算
  return clamp((hr - MEAL_AT.hr) / (T[1] - T[0]), 0, 1); }
// x＝他站的位置（桌子在他前面）；yb＝地板
function rMeal(h, now, x, yb, bf, wx, drink){   // drink：酒館多一杯（'juice'），休息那拍舉起來喝
  const p = mealProg(h, bf), done = p > .84, cyc = now % 3600, ph = done ? 'full' : cyc < 900 ? 'take' : cyc < 1800 ? 'chew' : cyc < 2700 ? (bf ? 'sip' : 'spoon') : 'rest';
  if (bf && wx != null) { ctx.save(); ctx.globalAlpha = .14; ctx.fillStyle = '#fff3c4'; for (let i = 0; i < 26; i++) ctx.fillRect(wx - i * .6, 18 + i, 10, 1); ctx.restore(); }   // 晨光從窗戶斜斜照進來
  const sink = ph === 'chew' && Math.floor(cyc / 220) % 2 ? 1 : 0, lean = done ? -1 : 0, hy = yb - 8 + sink;   // 坐在凳子上（矮兩格）；嚼的時候頭一點一點；吃完往後靠
  const aP = done ? '' : ph === 'take' ? (cyc < 360 ? 'chest' : 'cheek') : ph === 'chew' || ph === 'sip' || ph === 'rest' && drink ? 'cheek' : ph === 'spoon' ? (cyc > 2020 && cyc < 2480 ? 'cheek' : 'chest') : '';   // 用他自己的手送到嘴邊（feel.js）
  FD(MEAL_FS.mstool(), x - 6, yb);
  drawSprite(ctx, h, x + lean, hy, false, now, { moving:false, expr:done || ph === 'chew' ? 'happy' : undefined, noEmo:true, armF:aP });
  const tx = x - 11, ty = yb - 9; FD(MEAL_FS.mtab(), tx, yb);   // 桌子在他前面，蓋住肚子以下
  const left = 3 - Math.min(3, Math.floor(p * 3.6)), egg = p < .28, mugX = x + 5;   // 麵包剩幾塊、蛋吃掉了沒
  if (bf) { FD(MEAL_FS.plate(), tx, ty); if (left) FD(MEAL_FS['bread' + left](), tx + 1, ty - 1); if (egg) FD(MEAL_FS.egg(), tx + 2, ty - 4);   // 煎蛋疊在麵包上
    if (h.bfGoodDay === dk()) { FD(MEAL_FS.plate(), tx + 8, ty); if (p < .5) FD(MEAL_FS.egg(), tx + 9, ty - 1); }   // v23.05：前一晚說好吃好一點，旁邊多一盤煎蛋（吃到一半蛋吃掉，空盤留著）
    if (ph !== 'sip') { FD(MEAL_FS.mug(), mugX, ty); if (p < .8) pR(mugX, ty - 4, 3, 1, '#f4eee0'); } }
  else { const bx = drink ? x - 3 : x + 4, poor = typeof DKR !== 'undefined' && DKR.poor();   // §G2-缺 省錢的日子：一碗湯和麵包；平常是一桌菜（烤肉、青菜、燉菜、麵包）
    if (!poor) { const two = !drink && !wmHere(now), e = two ? 19 : 11; FD(MEAL_FS[two ? 'mtabL' : 'mtabM'](), tx - e, yb); FD(MEAL_FS[p < .6 ? 'roast' : 'roast0'](), tx - e + 1, ty); if (two) FD(MEAL_FS[p < .4 ? 'salad' : 'salad0'](), tx - 7, ty); }   // 桌子往左接長；你坐旁邊、酒館有客人時少一盤
    FD(MEAL_FS.bowl(), bx, ty); if (p < .8) pR(bx + 1, ty - 3, 5, 1, poor ? '#e8dcb0' : '#c0703a'); if (left) FD(MEAL_FS['bread' + left](), tx + 1, ty); }
  if (p < .7 && ph !== 'sip') { const k = Math.floor(now / 300) % 4, sx = bf ? mugX + 1 : drink ? x : x + 7; ctx.globalAlpha = .7; pR(sx, ty - 7 - k, 1, 2, '#ffffff'); pR(sx + 2, ty - 9 - (k + 2) % 4, 1, 2, '#ffffff'); ctx.globalAlpha = 1; }   // 冒熱氣
  const mx = x + 4 + lean, my = hy - 5;   // 嘴角（拿的東西靠在嘴邊，不擋住整張臉）   // 嘴巴
  if (ph === 'take' && left) { const t = Math.min(1, cyc / 600), ax = Math.round(tx + 3 + (mx - 1 - tx - 3) * t), ay = Math.round(ty - 1 + (my - ty + 1) * t - Math.sin(t * Math.PI) * 3); FD(MEAL_FS.bite(), ax, ay + 2); }   // 拿起一塊送到嘴邊
  if (ph === 'chew') { if (left) FD(MEAL_FS.bite(), mx - 1, my + 2); const c = Math.floor(cyc / 180) % 4; pR(mx - 2 + (c % 2) * 4, my + 3 + c, 1, 1, '#eaa56c'); }   // 嚼，掉麵包屑
  if (ph === 'sip') FD(MEAL_FS.mug(), mx - 1, my + 3);   // 舉杯喝牛奶
  if (ph === 'spoon') { const t = (cyc - 1800) / 900, up = t < .5 ? t * 2 : 2 - t * 2; FD(MEAL_FS.spoon(), Math.round((drink ? x + 1 : x + 8) + (mx - (drink ? x + 1 : x + 8)) * up), Math.round(ty - 3 + (my - ty + 3) * up)); }   // 舀一口燉肉
  if (drink) { if (ph === 'rest') FD(MEAL_FS[drink](), mx - 1, my + 4); else FD(MEAL_FS[drink](), x + 6, ty); }   // 酒館：舉杯喝一口
  if (aP === 'cheek') flGrip(h, x + lean, hy, aP, 1);
  if (done) { if (Math.floor(now / 1400) % 2) emoAt('開心', x, hy - 16, now % 1400); else pNote(x - 12, hy - 12, now); }   // 吃飽了
}
const pNote = (x, y, now) => { if (Math.floor(now / 900) % 2) { ctx.fillStyle = '#f3c86a'; ctx.font = '9px Cubic11, sans-serif'; ctx.fillText('♪', x, y); } };
const pMobile = (cx, now) => { const sw = Math.round(Math.sin(now / 500)); pR(cx, 0, 1, 12, FINK); pR(cx - 7, 12, 16, 1, FINK); pR(cx - 7 + sw, 13, 3, 3, '#f7c94a'); pR(cx + sw, 13, 3, 3, '#6eaadc'); pR(cx + 6 + sw, 13, 3, 3, '#e84537'); };   // 嬰兒床上的床鈴
// 每間房間：he＝他在這間做什麼（null＝空房間，鏡頭滑過去時、或從隔壁看到的一角）
const HROOM = {
  bed(h, now){ rHome(h, now); rmDim(h, now); },
  bath(h, now, he){ HROOM.bathIn(h, now, he); const ep = he && he.ep, n = ep && npc(ep.npc); if (!n || !n.alive) return; if (!ep.seen) { ep.seen = 1; ep.t0 = now; }   // 鏡頭滑到浴室了才開始算；村民來找他：門在右邊，先敲門、再隔著門講話
    const t = now - ep.t0; if (t < 1000) akSay(75, 24, '叩叩'); else if (ep.hi) akSay(75, 24, ep.hi); },
  bathIn(h, now, he){ const r = rentK(h), own = h.house, sad = h.mood < 35, me = (x, y) => clwNoBack(() => drawSprite(ctx, h, x, y, false, now, { moving:false, expr:sad ? 'sad' : 'happy', noEmo:true }));   // 只露頭
    const steam = x => { for (let i = 0; i < 3; i++) { const t = ((now / 1400) + i / 3) % 1; ctx.globalAlpha = .55 * (1 - t); pR(x - 8 + i * 8 + Math.round(Math.sin(t * 6 + i) * 2), 32 - t * 18, 3, 3, '#ffffff'); ctx.globalAlpha = 1; } if (!sad && !(he && he.ep)) pNote(x - 17, 25, now); };
    if (r === 'stable') { rentBg(h, now); FD(FS.wcPot(), 84, 50);   // 馬廄：馬欄旁邊半截木桶，冷水從頭淋下來；角落一個夜壺
      if (he) { me(48, 41); FD(FS.tubB(), 37, 51); hO(40, 10, 7, 6, '#8a9ab0'); pR(40, 10, 7, 1, '#c0cbdc'); for (let i = 0; i < 4; i++) { const t = ((now / 700) + i / 4) % 1; pR(47 + (i % 2), 13 + t * 10, 1, 3, '#8cc8ec'); } } else FD(FS.tubB(), 37, 51);
      rmDim(h, now); return; }
    const k = own ? 'bath' : r === 'dorm' ? 'dbath' : r === 'single' ? 'gbath' : 'cbath', x = 42; rmBack(k);
    if (own) { FD(FS.wcP(), 4, 49); FD(FS.mirG(), 79, 27); FD(FS.sink(), 78, 50); }
    else if (k === 'dbath') RM('bucket', 64, 50);
    else if (k === 'gbath') { FD(FS.wcG(), 5, 49); FD(FS.mirror(), 80, 30); FD(FS.sink(), 78, 50); }
    else { FD(FS.wcW(), 5, 49); FD(FS.mirror(), 80, 26); FD(FS.basin(), 79, 50); const d = (now / 1600) % 1; RM('bucket', 64, 50); if (d < .8) pR(68, 4 + d * 44, 1, 2, '#8cc8ec'); }   // 小屋屋頂照舊漏水
    if (he) me(x, 39);
    if (own) FD(FS.tubP(), x - 18, 51); else if (k === 'dbath') FD(FS.tubD(), x - 20, 50); else if (k === 'gbath') FD(FS.tubW(), x - 15, 49); else FD(FS.tubC(), x - 17, 51);
    rmDimK(k, now); if (he) steam(x); },
  kitchen(h, now, he){ rmBack('kit');
    FD(FS.stove(), 4, 50); FD(FS.shelf(), 38, 17); RM('dish', 38, 14); RM('dish', 49, 14); RM('mug', 60, 14); FD(FS.pan(), 32, 22);
    if (he === 'cook') { const f = Math.floor(now / 200) % 3; pR(12, 37, 12, 4, f ? '#e84537' : '#f7c94a'); pR(14 + f, 34, 3, 3, '#f7c94a'); pR(19 - f, 35, 3, 2, '#f7c94a'); }   // 爐火
    FD(FS.pot(), 6, 26); if (he === 'cook') { const k = Math.floor(now / 300) % 4; ctx.globalAlpha = .7; pR(10, 14 - k, 2, 2, '#ffffff'); pR(14, 12 - (k + 2) % 4, 2, 2, '#ffffff'); ctx.globalAlpha = 1; }
    if (he === 'eat') { FD(FS.chair(), 90, 48); rMeal(h, now, 68, 48, hourOf() < 12, 76); if (hourOf() >= 12) wmMeal(90, 48, now, true, 1); rmDimK('kit', now); return; }   // §動-村-7 v22.98：在廚房吃，跟租屋同一套（rMeal）
    const x = 58; FD(FS.chair(), 90, 48); RM('table', x + 4, 48);
    if (he === 'cook') { wmMe(58, 47, now, { left:true }); drawSprite(ctx, h, 40, 47, false, now, { moving:false, left:true, noEmo:true }); const up = Math.floor(now / 400) % 2; pR(16, 20 + up * 2, 14, 1, '#bd6c4a'); pR(15, 20 + up * 2, 1, 4, '#bd6c4a'); } rmDimK('kit', now); },   // 拿湯勺攪
  study(h, now, he){ rmBack('study'); FD(FS.books(), 6, 50); FD(FS.books(), 74, 50);
    RM('rug', 36, 51); RM('table', 46, 48); FD(FS.candle(), 62, 34); const fl = Math.floor(now / 250) % 2; pR(62, 25 - fl, 2, 3, '#f7c94a'); pR(63, 26, 1, 2, '#e84537');
    if (he && lsRead(h, 42, now)) { wmRead(80, now, true); rmDimK('study', now); lsReadTop(); return; }   // §I2-3h
    if (he) { const x = 42; wmRead(80, now, true); drawSprite(ctx, h, x, 47, false, now, { moving:false, expr:'happy', noEmo:true }); const t = Math.floor(now / 2500) % 4 === 3; pR(x + 2, 34, 9, 7, FINK); pR(x + 3, 35, 7, 5, t ? '#f4eee0' : '#e84537'); pR(x + 4, 35, 5, 5, '#f4eee0'); pR(x + 6, 35, 1, 5, '#8b9bb4'); }
    rmDimK('study', now); if (he && hx(h, 'O') >= .6 && Math.floor(now / 4000) % 3 === 0) emoAt('想到了', 42, 26, now % 4000); },
  nursery(h, now, he){ rmBack('nurs'); pR(0, 4, 100, 1, FINK); for (let x = 4; x < 100; x += 9) { const c = ['#e84537', '#f7c94a', '#6eaadc', '#8cc8ec'][(x / 9 | 0) % 4]; for (let j = 0; j < 3; j++) pR(x + j, 5 + j, 6 - j * 2, 1, c); }   // 彩旗
    RM('rug', 30, 51);
    if (he === 'sick') { RM('crib', 52, 48); pMobile(63, now); pR(57, 34, 7, 2, '#8cc8ec'); pR(57, 34, 7, 1, '#f4eee0');   // 小孩額頭敷冰毛巾
      FD(FS.chair(), 32, 48); drawSprite(ctx, h, 42, 47, false, now, { moving:false, expr:'sad', noEmo:true }); RM('mug', 80, 49); rmDimK('nurs', now); if (Math.floor(now / 1500) % 2) pBubble(48, 6, now, '…'); return; }
    RM('crib', 6, 48); pMobile(17, now); FD(FS.horse(), 74, 50);
    if (he === 'play') { const hop = Math.floor(now / 350) % 2, st = Math.floor(now / 1200) % 3; wmMe(24, 47, now, { crouch:true, expr:'happy' }); drawSprite(ctx, h, 40, 47, false, now, { moving:false, crouch:true, expr:'happy', noEmo:true }); FD(FS.kid(), 54, 50 - hop * 2);
      FD(FS.blkB(), 62, 50); if (st > 0) FD(FS.blkR(), 62, 44); if (st > 1) FD(FS.blkY(), 62, 38); rmDimK('nurs', now); pNote(52, 28, now); return; }
    FD(FS.blkB(), 56, 50); FD(FS.blkR(), 63, 50); FD(FS.blkY(), 59, 44); rmDimK('nurs', now); },
};
// 租的房子沒有育嬰室：陪小孩玩、照顧小孩在臥室（嬰兒床在臥室）
function rentKid(h, now, sick){ rHome(h, now);
  if (sick) { pR(84, 34, 7, 2, '#8cc8ec'); pR(84, 34, 7, 1, '#f4eee0'); drawSprite(ctx, h, 68, 47, false, now, { moving:false, expr:'sad', noEmo:true }); rmDim(h, now); if (Math.floor(now / 1500) % 2) pBubble(74, 6, now, '…'); return; }
  const hop = Math.floor(now / 350) % 2; wmMe(36, 47, now, { crouch:true, expr:'happy' }); drawSprite(ctx, h, 52, 47, false, now, { moving:false, crouch:true, expr:'happy', noEmo:true }); FD(FS.kid(), 64, 50 - hop * 2); rmDim(h, now); pNote(62, 28, now); }
function pipNightA(){ const hr = hourOf(); let a = 0; if (hr < 7.5) a = (7.5 - hr) / 1.5 * .35; if (hr >= 18) a = Math.max(a, Math.min(1, (hr - 18) / 2.5) * (hr > 28.5 ? Math.max(.4, (30 - hr) / 1.5) : 1) * .5); return a; }
// 鏡頭：停在他那間；換房間時鏡頭滑過去、他走過去（每間 0.8 秒）
const HCAM = { key:'', cur:-1, from:0, t0:0, dur:0 };
const HCAM_MS = 800;
function pipShellScene(h, now, c, o, t0, bot){
  const n = o.n || 1, SW = SHELL_WN(n), k = Math.min(360 / 116, (bot - t0) / (SHELL_H + 14)); if (k < 2.2) return false;   // 太矮（面板打開）就照舊只畫屋內
  const hr = hourOf(), mode = hr >= 23 || hr < 6 ? 'late' : hr >= 18.5 ? 'night' : 'day', cv = bldCanvas('pipShell', SW, SHELL_H, mode, o);
  // 鏡頭位置（房子座標：看哪一間的中間）
  const zs = o.z > 0 && SCE_Z[o.z];
  const cur = Math.max(0, o.cur || 0), key = n > 1 ? o.rooms.join(',') + '|' + o.roof : '', at = i => ROOM_X(i) + 51;
  if (key !== HCAM.key || !key) { HCAM.key = key; HCAM.cur = cur; HCAM.dur = 0; }
  else if (cur !== HCAM.cur) { const t = HCAM.dur ? Math.min(1, (now - HCAM.t0) / HCAM.dur) : 1, e = t < .5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t); HCAM.from = HCAM.dur ? HCAM.from + (at(HCAM.cur) - HCAM.from) * e : at(HCAM.cur); HCAM.cur = cur; HCAM.t0 = now; HCAM.dur = HCAM_MS * Math.max(1, Math.abs(at(cur) - HCAM.from) / 106); }
  const tt = HCAM.dur ? Math.min(1, (now - HCAM.t0) / HCAM.dur) : 1, ee = tt < .5 ? 2 * tt * tt : 1 - 2 * (1 - tt) * (1 - tt), walking = tt < 1, camX = walking ? HCAM.from + (at(cur) - HCAM.from) * ee : at(cur);
  const w = cv.width * k, hh = cv.height * k, X = Math.round(180 - camX * k), Y = Math.round(t0 + (bot - t0 - hh) * .6), gy = Y + hh - Math.round(2 * k), q = Math.max(1, Math.round(k));
  ctx.save(); ctx.imageSmoothingEnabled = false;
  { ctx.save(); ctx.scale(q, q); try { sc4Pip(Math.ceil(360 / q), Math.round(gy / q), now, o.city, zs ? o.z : 0); } finally { ctx.restore(); } }   // 天空、遠山跟大畫面同一片；§A2-5-1 王都分部：窗外是王都的屋頂和外城牆（scene4.js）
  if (o.city) { ctx.fillStyle = '#8f8a86'; ctx.fillRect(0, gy, 360, SH - gy); ctx.fillStyle = '#6f6a6a'; ctx.fillRect(0, gy, 360, q); for (let j = 0, y = gy + 3 * q; y < SH; y += 6 * q, j++) { ctx.fillRect(0, y, 360, q); for (let x = j % 2 * 8 * q - 8 * q; x < 360; x += 16 * q) ctx.fillRect(x, y, q, 6 * q); } }   // 石板路
  else if (zs) { ctx.fillStyle = zs.g; ctx.fillRect(0, gy, 360, SH - gy); ctx.fillStyle = 'rgba(40,44,80,.22)'; ctx.fillRect(0, gy, 360, q); for (let i = 0; i < 46; i++) { ctx.fillStyle = i % 3 ? 'rgba(40,60,100,.1)' : 'rgba(255,255,255,.55)'; ctx.fillRect(Math.round(((i * 89) % 360) / q) * q, gy + 2 * q + Math.round(((i * 47) % Math.max(1, SH - gy)) / q) * q, (1 + i % 2) * q, q); } }   // 別區的據點：那一區的地面
  else { ctx.fillStyle = VC.g; ctx.fillRect(0, gy, 360, SH - gy); ctx.fillStyle = VC.gd; ctx.fillRect(0, gy, 360, q); }   // 草地
  if (!o.city && !zs) for (let i = 0; i < 46; i++) { ctx.fillStyle = i % 3 ? VC.g2 : VC.gd; ctx.fillRect(Math.round(((i * 89) % 360) / q) * q, gy + 2 * q + Math.round(((i * 47) % Math.max(1, SH - gy)) / q) * q, q, q); }
  try { drawWeather(now); } catch (e) {}   // v21.76：屋外下雨下雪，跟村子同一套（畫在房子後面）
  ctx.drawImage(cv, X, Y, w, hh);
  const na = pipNightA(); if (na > 0) { ctx.fillStyle = `rgba(10,16,40,${na})`; ctx.fillRect(0, 0, 360, SH);
    ctx.globalAlpha = Math.min(1, na * 2); ctx.fillStyle = '#fff6d0'; if (clearSky()) for (let i = 0; i < 26; i++) { const sy = (i * 53) % Math.max(1, Y - 10); if (((now / 700 | 0) + i) % 7) ctx.fillRect(Math.round(((i * 97) % 360) / q) * q, Math.round(sy / q) * q, q, q); }
    if (cv.lit) { ctx.globalAlpha = Math.min(1, na * 2.6); ctx.drawImage(cv.lit, X, Y, w, hh); } ctx.globalAlpha = 1; }
  if (o.ch) { const ph = now / 900; for (let i = 0; i < 3; i++) { const t = (ph + i / 3) % 1, cx = X + (SW - 26 + 1) * k + Math.sin(t * 5 + i) * 2 * k, cy = Y + (shellChY(SW) - t * 12) * k; ctx.globalAlpha = .6 * (1 - t); ctx.fillStyle = '#e8e8ee'; ctx.fillRect(Math.round(cx / q) * q, Math.round(cy / q) * q, 3 * q, 3 * q); } ctx.globalAlpha = 1; }   // 煙囪冒煙
  const ry = Math.round(Y + (SHELL_RY + 1) * k);
  for (let i = 0; i < n; i++) { const rx = Math.round(X + (ROOM_X(i) + 1) * k); if (rx > 360 || rx + 100 * k < 0) continue;
    ctx.save(); ctx.beginPath(); ctx.rect(rx, ry, Math.round(100 * k), Math.round(54 * k)); ctx.clip(); ctx.translate(rx, ry); ctx.scale(k, k);
    try { if (i === cur && !walking) (PIP_DRAW[c.k] || PIP_DRAW.home)(h, now, c); else HROOM[o.rooms ? o.rooms[i] : 'bed'](h, now, null); } catch (e) { if (!scnErr++) console.error(e); }
    ctx.restore(); }
  if (walking) { const hx0 = (HCAM.from + (at(cur) - HCAM.from) * tt) - 1; ctx.save(); ctx.beginPath(); ctx.rect(0, ry, 360, Math.round(54 * k)); ctx.clip(); ctx.translate(X, Y); ctx.scale(k, k);   // 他從這間走到那間
    if (wmOn()) drawSprite(ctx, bossP(), hx0 + (at(cur) < HCAM.from ? 16 : -16), SHELL_RY + 1 + 47, false, now, { moving:true, left:at(cur) < HCAM.from, noEmo:true });   // 你跟在後面
    drawSprite(ctx, h, hx0, SHELL_RY + 1 + 47, false, now, { moving:true, left:at(cur) < HCAM.from, noEmo:true }); ctx.restore(); }
  ctx.restore(); return true; }
function pipScene(h, now, c, a){ pxClr(cv);   // §K-順-7-補2（方絢 1/1「他回老家 但還是出現「出租小屋」」）：屋裡蓋滿整個畫面，後面村子的門牌、名字、泡泡先整張清掉（房間是裁切著畫的，pxText 不會幫忙擦）；屋裡自己的字在這之後才寫
  { const o = shellOf(h, c); if (o) { const { top, bot } = houseBox(); if (pipShellScene(h, now, c, o, top, bot)) return; } }
  const { top:t0, bot } = houseBox(), k = Math.max(2, Math.min(3.6, (bot - t0) / 54)), top = Math.round(Math.max(t0, (t0 + bot - 54 * k) / 2)), x0 = Math.round(180 - 50 * k);
  ctx.save(); ctx.fillStyle = '#1a1424'; ctx.fillRect(0, 0, 360, SH);
  ctx.save(); ctx.beginPath(); ctx.rect(x0, top, 100 * k, 54 * k); ctx.clip(); ctx.translate(x0, top); ctx.scale(k, k);
  RM_LAST = -1; try { (PIP_DRAW[c.k] || PIP_DRAW.home)(h, now, c); } catch (e) { if (!scnErr++) console.error(e); }
  ctx.restore();
  const lit = RM_LAST === now ? RM_KEY : '', key = c.k + '|' + (h.house ? 1 : 0) + '|' + (c.room || '') + '|' + (c.k === 'visit' ? c.sig : '') + '|' + (lit || (rNight() ? 'n' : 'd')), px = lit ? x0 + 2 * k : 180;   // 日夜分開記；有燈光時改取左邊角落的顏色，不然會取到燈下最亮的地方
  let col = PIPF.col[key] || (c.k === 'banquet' ? ['#963c46', '#5e2e2a'] : null);   // §美-1 v23.09：晚宴正中間是吊燈，上下補的顏色直接用壁紙和地板的顏色
  if (!col) { try { const d = cv.width / 360, at = y => ctx.getImageData(Math.round(Math.max(1, px) * d), Math.round(y * d), 1, 1).data, A = at(top + 2), B = at(top + 54 * k - 2); col = PIPF.col[key] = [`rgb(${A[0]},${A[1]},${A[2]})`, `rgb(${B[0]},${B[1]},${B[2]})`]; } catch (e) { col = ['#1a1424', '#1a1424']; } }
  ctx.fillStyle = col[0]; ctx.fillRect(0, 0, 360, top + 1); ctx.fillStyle = col[1]; ctx.fillRect(0, top + 54 * k - 1, 360, SH);
  if (x0 > 0) { ctx.fillStyle = col[0]; ctx.fillRect(0, top, x0, 54 * k - 1); ctx.fillRect(x0 + 100 * k, top, 360, 54 * k - 1); }
  ctx.restore(); }
const pipVeil = a => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = Math.min(1, a); ctx.fillStyle = '#0c0a14'; ctx.fillRect(0, 0, 360, SH); ctx.restore(); };
// §K2-6 v23.14（細跑第 14 條，方絢 12/23 選「畫面暗一下再換」）：在同一間房裡換了位置（床上、床邊、桌子旁、澡盆），原本直接跳過去
const PIP_SPOT = { sleep:'bed', hurt:'bed', home:'mid', read:'mid' }, pipSpot = c => PIP_SPOT[c.k] || c.k;
let pipMoved = (h, x, y) => pipSpot(x) !== pipSpot(y) && homeRoomOf(h, x) === homeRoomOf(h, y);
function drawPip(now){
  try {
    PIP.shown = false; if (!S || offline) return;
    if (V.look) { PIPF.c = null; PIPF.last = null; PIPF.out = null; return; }   // v21.60：鏡頭在看別的地方，不畫他屋裡的畫面
    if ($('evp') && $('evp').classList.contains('on')) return;   // 整頁大事件開著時先不畫
    const h = H(), c = pipTick(now), F = PIPF, same = (x, y) => x && y && ((x.k === y.k && (x.npc || '') === (y.npc || '')) || (HOUSE_K.has(x.k) && HOUSE_K.has(y.k) && !pipMoved(h, x, y)));   // v20.87：家裡換房間不暗一下，鏡頭滑過去；§K2-6 v23.14：在同一間換位置（床邊看書 → 桌子旁吃飯）才暗一下再換
    if (c) { if (!same(c, F.c)) { F.last = F.c && !F.out ? F.c : null; F.c = c; F.t0 = now; } else F.c = c; F.out = null; }
    else if (F.c) { if (F.out == null) F.out = now; if (now - F.out > PIPF_MS * 2) { F.c = null; F.out = null; return; } }
    else return;
    if (F.out != null) { const d = now - F.out; if (d < PIPF_MS) { pipScene(h, now, F.c, 1); pipVeil(d / PIPF_MS); } else pipVeil(1 - (d - PIPF_MS) / PIPF_MS); return; }   // 出門：暗下來，再亮回村子
    const d = now - F.t0; PIP.shown = true;
    if (d < PIPF_MS) { if (F.last) pipScene(h, now, F.last, 1); pipVeil(d / PIPF_MS); return; }   // 進門：先暗下來
    pipScene(h, now, F.c, 1); pipVeil(1 - (d - PIPF_MS) / PIPF_MS);   // 再亮成屋子裡
  } catch (e) { if (!scnErr++) console.error(e); }
}
// 狀態列寫場景說明（原本小窗下面那行字）
function pipTxt(h){ const c = PIPF.c; if (!PIP.shown || !c || PIPF.out != null) return ''; let t = pipCap(h, c) || ''; if (t.startsWith(h.name)) t = t.slice(h.name.length);
  if (c.k === 'visit') t += '・' + ((h.visit || 0) <= 1 ? '下週回來' : `${h.visit} 週後回來`); return t; }
// ================= v17.10：委託卡演法、月曆條、平常打怪的作息與收工橫幅 =================　§F4 §K4-2
function typeTag(o){
  if (o.ug) return '';
  const t = MSPOT[o.ag] ? '活動' : o.ag === 'exam' ? '考核' : QT_NM[o.qt] || SCN_NAME[scnType(o)] || '';
  return t ? t + ' · ' : '';
}
// 排程的月曆條：參考月曆 App 的月份列＋橫跨好幾格的事件條，今天的月份用金色圓角標出來
const KC = { commute:'#4f9a6a', trip:'#c98a2e', slot:'#3f78b8', night:'#7a5aa8', rest:'#4a5568', busy:'#6a6a7a' };
const KN = { commute:'通勤', trip:'出差', slot:'時段', night:'夜班', rest:'休息' };
function calStrip(h, eta){
  try {
    const N = 12, d0 = S.day, mo0 = d0 % 12, bars = [], warn = [];
    const add = (st, len, n, k, bad) => { if (st >= N || len <= 0) return; const s0 = Math.max(0, st); bars.push({ st:s0, len:Math.min(len - (s0 - st), N - s0), n, k, bad }); };
    if (h.act === 'mission' && h.mission) add(0, Math.max(1, actWk(h)), h.mission.n, mKind(h.mission) || 'trip');
    else { const b = (h.bedDays || 0) + (h.visit || 0) + (h.goneDays || 0); if (b > 0) add(0, b, ACT_TXT(h), 'busy'); }
    const tCol = 9 - mo0 + (mo0 > 9 ? 12 : 0), reg = !!(S.tour && S.tour.y === curY() && mo0 <= 9), yCol = 11 - mo0;
    let offersBefore = 0;
    S.queue.forEach((it, i) => { const st = eta[i] - d0, len = estDays(h, it), en = st + len - 1, k = it.kind === 'rest' ? 'rest' : mKind(it) || 'trip';
      const late = !!(it.until && eta[i] > it.until), tour = reg && k !== 'rest' && k !== 'slot' && st <= tCol && en >= tCol;
      if (late) warn.push(`「${it.n}」會趕不上期限（${dueTxt(it.until)}）`);
      if (tour) warn.push(`「${it.n}」會撞到武鬥大會，可能被延後`);
      if (it.kind === 'offer' && en <= yCol) offersBefore++;
      add(st, len, it.n, k, late || tour); });
    const done = yr().mis, need = quotaNeed(), cur = h.act === 'mission' && h.mission && !h.mission.ag && actWk(h) - 1 <= yCol ? 1 : 0;
    if (false && done + offersBefore + cur < need) warn.push(`年度配額可能不夠：今年完成 ${done}/${need} 件，年底前排到的委託 ${offersBefore + cur} 件`);
    let head = '', marks = '';
    for (let c = 0; c < N; c++) { const mo = (mo0 + c) % 12, y = Math.floor((d0 + c) / 12) + 1;
      head += `<div class="cm${c === 0 ? ' now' : ''}"><i>${mo === 0 || c === 0 ? y + '年' : ''}</i><b>${mo + 1}月</b></div>`;
      const ev = []; if (c === tCol) ev.push(`<span class="ce${reg ? ' on' : ''}">武鬥</span>`); if (c === yCol) ev.push('<span class="ce">結算</span>');
      S.queue.forEach(it => { if (it.until && it.until - d0 === c) ev.push('<span class="ce r">期限</span>'); });
      marks += `<div class="cmk">${ev.join('')}</div>`; }
    const barHtml = bars.map(b => `<div class="cb${b.bad ? ' bad' : ''}" style="grid-column:${b.st + 1} / span ${Math.max(1, b.len)};background:${KC[b.k] || KC.trip}" title="${esc(b.n)}">${esc(b.n)}</div>`).join('');
    const legend = Object.keys(KN).map(k => `<span><i style="background:${KC[k]}"></i>${KN[k]}</span>`).join('');
    return `<style>.cal{margin:4px 0 10px;border:1px solid var(--line);border-radius:12px;padding:8px 6px;background:var(--panel)}.cal .g{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:2px}.cal .cm{text-align:center;font-size:12px;color:var(--muted);line-height:1.15}.cal .cm i{display:block;font-style:normal;font-size:12px;height:11px}.cal .cm b{font-weight:500;display:inline-block;padding:1px 3px;border-radius:8px}.cal .cm.now b{background:var(--gold);color:#161b27}.cal .cb{font-size:12px;color:#fff;border-radius:6px;padding:3px 4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:4px;min-height:20px}.cal .cb.bad{outline:2px solid #ff7b7b;outline-offset:-2px}.cal .cmk{text-align:center;min-height:14px;margin-top:3px}.cal .ce{display:inline-block;font-size:12px;padding:0 3px;border-radius:5px;background:rgba(255,255,255,.1);color:var(--muted)}.cal .ce.on{background:rgba(242,193,78,.25);color:var(--gold)}.cal .ce.r{background:rgba(255,123,123,.2);color:#ff9a9a}.cal .lg{display:flex;flex-wrap:wrap;gap:8px;font-size:12px;color:var(--muted);margin-top:6px}.cal .lg i{display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:3px}.cal .wn{font-size:12px;color:#ff9a9a;margin-top:6px;line-height:1.5}</style>`
      + `<div class="cal" aria-label="接下來 12 個月的排程"><div class="g">${head}</div><div class="g">${barHtml || '<div class="k" style="grid-column:1/-1;font-size:12px;margin-top:4px">接下來沒有排任何事</div>'}</div><div class="g">${marks}</div><div class="lg">${legend}</div>${warn.map(w => `<div class="wn">● ${esc(w)}</div>`).join('')}</div>`;
  } catch (e) { console.error(e); return ''; }
}
// 平常打怪：記下今天一開始的打倒數，收工時做成小橫幅
function huntMark(h){ if (h.act === 'hunt' && (!S.huntDay || S.huntDay.day !== dk())) S.huntDay = { day:dk(), k0:h.kills || 0, z:h.zone, e0:h.earnToday || 0 /* 今天先做完委託再打怪：只算打怪的 */ }; }
function huntBanner(h){ if (offline || !S.huntDay || S.huntDay.day !== dk() || (RES && !RES.mini) /* 「委託完成」還沒演完，不蓋掉 */) return; const z = ZONES[S.huntDay.z];
  RES = { t:performance.now(), mini:1, ok:true, n:z ? z.n : '', kills:Math.max(0, (h.kills || 0) - S.huntDay.k0), earn:Math.max(0, (h.earnToday || 0) - (S.huntDay.e0 || 0))};  }
// §G2-寫 委託還沒做完的那天（方絢 1/1）：收工時也跳一張，寫今天路上打怪賺多少；加班的等加班收工才跳（mPhase 加班中是 work）
function misBanner(h, hr){ const o = h.mission, T = o && o.td; if (offline || h.act !== 'mission' || !T || T.sh || T.d !== dk() || !(T.g > 0) || S.q || RES || o.lv && (o.lv.done || o.lv.endWait) || typeof turnBusy === 'function' && turnBusy()) return;
  if (hr < (o.nite ? mWin(o)[1] : 17.6) /* 剛到 17:30，先等他決定要不要加班；夜裡的委託白天也算在營地，要過了它自己的收工時間 */ || typeof pkBusy === 'function' && pkBusy() || elOn('mis') || EL_DOWN || !['back', 'home', 'camp'].includes(mPhase(h)) || h.fighting) return;
  T.sh = 1; BUB.q = []; BUB.cur = null; /* 做事時說到一半的話收掉，不然牌子收了又講一次 */ RES = { t:performance.now(), mini:1, mis:1, ok:true, n:'委託做到一半', kills:T.n, earn:T.g }; }

// ================= v17.6：任務演出 =================　§F4 §演-根
// 接下委託時就先擲好成敗（preRoll，機率和原本一樣），演出照這個結果走：
// 會成功的一路打到完；會失敗的越打越吃力，最後一段倒下。
// 演出只影響畫面（勇者要走去哪、哪隻怪被打倒），不改變任何數值。
function preRoll(h){ const o0 = h.mission; if (typeof lvOk === 'function' && lvOk(o0)) { if (o0.tGo == null) o0.tGo = missionTGo(h, o0); lvInit(h, o0); return; }   // v18.11：要打的任務當場打，不先擲結果、不照戰力縮短天數
  mDur(h); const o = h.mission; if (!o || !o.D || o.win != null) return;
  if (typeof dlMake === 'function' && dlMake(h, o)) return;
  if (typeof dlIs === 'function' && dlIs(o)) { o.dlx = 1; o.win = chance(winP(ratio(h, misD(o)))) ? 1 : 0; return; }   // 萬一整場算不出來：照寫出來的對手戰力擲一次，結算一樣走輕的那條（不退回舊的重傷、扣信任）   // §D1-5-4（方絢 12/31）：決鬥、下戰帖、新秀挑戰照野外同一套規則整場算好（duel.js）；輸贏只有這一個出口
  if (o.myDuel) { o.win = chance(winP(ratio(h, misD(o)))) ? 1 : 0; return; }   // §B4-3-戰（檢查員 12/31）：你排的戰帖照排程上寫的對手戰力算輸贏，不走下面「打 4 隻荒地怪」的試打
  const res = simMission(h, o); o.res = { light:res.light ? 1 : 0, heavy:res.heavy ? 1 : 0, nd:res.nd ? 1 : 0, why:res.why, kills:res.kills, total:res.total, foe:res.foe }; o.win = res.ok ? 1 : 0;   // v18：真的打一遍
  if (!o.win && typeof entrustP === 'function' && chance(entrustP(h))) o.win = 1; }
const winOf = (o, p) => o && o.win != null ? !!o.win : chance(p);
// 依委託名稱決定演法
// §F1-3：新規則的委託照 quest.js 分的類別演（打怪的＝討伐；送水、找東西這些＝搜尋），其他照名字（scnType0）
function scnType(o){ const t = qType(o); return !t ? scnType0(o) : QT_HIT[t] ? 'slay' : 'search'; }
function scnType0(o){
  if (o.boss || o.boss2 || o.ag === 'exam') return 'boss';
  if (o.ag === 'herb' || o.ag === 'harvest') return 'search';   // v17.90
  const n = o.n || '';
  if (/護送|出巡|使節/.test(n)) return 'escort';
  if (/救出|救/.test(n) || o.rescue) return 'rescue';
  if (/(尋找|找).*(孩子|遇難者)/.test(n) && !(o.lv && o.lv.sp && o.lv.sp.length)) return 'rescue';   /* 舊存檔已經照搜尋在做的，照舊演完 */   // v22.05（開發者 12/15「有關於別人存在的任務」）：找人的委託演成救援：找到人、帶他走到大門
  if (/調查|偵察|潛入|怪事/.test(n)) return 'probe';
  if (/採|找回|尋找|找|奪回|草藥/.test(n)) return 'search';
  if (/守衛|駐守|圍事|守/.test(n) || o.ag === 'border' || o.ag === 'ugGuard') return 'guard';
  return 'slay';
}
const SCN_NAME = { slay:'討伐', escort:'護送', rescue:'救援', probe:'調查', search:'搜尋', guard:'守衛', boss:'魔王戰' };
let SCN = null, scnErr = 0;
const hash01 = s => { let x = 7; for (const ch of String(s)) x = (x * 31 + ch.charCodeAt(0)) % 100003; return (x % 1000) / 1000; };
function scnFrac(h){ const o = h.mission, L = o && o.lv; if (!L) return mFrac(h); if (o.qt) return clamp(qCnt(o) / o.qn, 0, 1);   /* §F1-3 */ if (L.w) return wqFrac(h); if (L.ef != null) return L.ef; const c = L.q[L.fi];   // v21.99：護送＝篷車走了多遠   // v18.11：當場打的任務，進度＝打倒幾隻（魔王、精英＝血掉多少）
  return L.total === 1 ? (c ? clamp(1 - L.mhp / c.hp, 0, 1) : 1) : L.kills / L.total; }
const scnHas = h => h.act === 'mission' && h.mission && !h.mission.ug && h.mission.z >= 0 && !MSPOT[h.mission.ag] && !heroHidden(h) && ZONES[h.mission.z];
function scnOn(h){ return scnHas(h) && (!mKind(h.mission) || mPhase(h) === 'work'); }
// v17.37：任務演出改用和野外打怪同一套：踏步揮擊→命中閃白擊退→倒下壓扁淡出；
// 怪物只站在路面上、互相間隔一格，最多 3 隻，從畫面外走進來；任務名稱有怪名就只出那種，護送、救援出該區雜魚
const MON_NAMES = [['史萊姆', '蜜蜂', '野豬', '稻草人'], ['蘑菇怪', '樹樁怪', '哥布林', '毒蜘蛛'], ['仙人掌怪', '沙蟲', '木乃伊', '禿鷹'], ['石頭精', '蝙蝠', '骷髏礦工', '石魔像'],
  ['章魚', '海星', '魚人', '螃蟹'], ['雪球怪', '冰狼', '雪怪', '冰晶'], ['小惡魔', '惡魔之眼', '黑騎士', '暗黑法師']];   // 照 a、c、b、d 的順序
function scnOnly(o){ const n = (o.monN || '') + (o.n || ''), L = 'acbd'; let best = null;
  MON_NAMES.forEach((row, z) => row.forEach((w, i) => { if (n.includes(w) && (!best || w.length > best[0].length)) best = [w, 'z' + z + L[i]]; }));
  return best && ART.mon[best[1]] ? best[1] : null; }
const MON_FULL = [['史萊姆', '蜜蜂', '野豬', '稻草人'], ['蘑菇怪', '樹樁怪', '哥布林', '毒蜘蛛'], ['仙人掌怪', '沙蟲', '木乃伊', '禿鷹'], ['水晶石頭精', '洞窟蝙蝠', '骷髏礦工', '石魔像'],
  ['章魚寶寶', '海星', '魚人', '大螃蟹'], ['雪球怪', '冰狼', '雪怪', '冰晶元素'], ['小惡魔', '惡魔之眼', '黑騎士', '暗黑法師']];   // 狀態列顯示用的全名
const SCN_Y0 = WY1 - 9, SCN_Y1 = WY1 - 5;   // 怪物腳底的範圍（路面中間，和野外打怪一樣）；v19.85 跟著 v19.78 移到路面上（原本 127～133 浮在半空）
function scnMake(h){
  const o = h.mission, z = o.z, [xr0, y0, x1, y1] = ZONES[z].rect, x0 = typeof safeEnd === 'function' ? Math.max(xr0, safeEnd(z) + 34) : xr0, t = scnType(o),   /* v19.85（開發者 12/6「門口到農田末端的地區屬於安全區域，不會有怪物出現，也不會有怪物進入」）：任務的怪、演出範圍都從安全區後面開始 */ a = hash01(o.n), b = hash01(o.n + 'y');
  const sx = x0 + (x1 - x0) * (.3 + .4 * a), sy = SCN_Y0 + (SCN_Y1 - SCN_Y0) * b, d = Math.max(1, o.days || 1);
  const s = { key:(o.id || 0) + '|' + o.n, t, z, mz:misMZ(o) /* §D6-1 */, sx, sy, mob:o.boss ? (o.rv ? 'bonekingrv' : 'boneking') : o.boss2 ? 'abyss' : zoneMon(misMZ(o)), mobs:[], kills:0, found:0, pts:[], R:[x0, y0, x1, y1], side:1, rt:0 };
  s.only = t === 'boss' ? null : scnOnly(o); s.trash = !s.only && (t === 'escort' || t === 'rescue');
  s.total = { slay:Math.min(14, 3 * d + 2), guard:Math.min(16, 3 * d + 3), escort:2 * d, rescue:3, probe:d, search:0, boss:1 }[t];
  if (t === 'search' || t === 'probe') { const k = t === 'search' ? 2 * d + 1 : d + 1; for (let i = 0; i < k; i++) s.pts.push([clamp(sx + Math.cos(i * 2.3 + a * 6) * (18 + i * 6), x0 + 10, x1 - 10), clamp(sy + Math.sin(i * 2.3 + a * 6) * 6, WY0, WY1)]); }
  if (t === 'escort') { s.p0 = [x0 + 14, sy + 6]; s.p1 = [x1 - 14, sy + 6]; }
  s.elite = s.examiner = o.ag === 'exam'; s.fav = o.favor || null; s.work = o.ag === 'herb' || o.ag === 'harvest' ? o.ag : null;
  if (o.boss || o.boss2) s.sx = x1 - 70;   // v17.11：魔王在區域盡頭
  if (t === 'rescue') s.sx = Math.min(s.sx, x1 - 56 - (monHalf(s.mob) + 13) - 48);   // v18.50（12/1 21:11 開發者截圖「檢查bug」）：勇者守在人質前面（sx+56），怪從前面來；原本離區域右邊太近時，怪被擋在邊界、疊在勇者身上
  s.prop = t === 'probe' ? null /* §F4-查：調查的東西由 probefx.js 畫 */ : o.ag === 'harvest' || /田|農/.test(o.n) ? 'field' : /遺跡|調查|偵察/.test(o.n) ? 'ruins' : /沉船/.test(o.n) ? 'wreck' : /礦/.test(o.n) ? 'mine' : null;
  if (s.prop === 'field' && z === 0) { s.farm = 1; if (t === 'guard') { s.sx = x0 + 4; } }
  { const c = s.farm ? 0 : clamp(o.cell || 0, 0, 3);   // v21.17（開發者 12/9 截圖「任務異常，跟規則衝突」：第 3 層的救援畫在入口那層、往森林木牌旁）：委託綁在哪一層，就畫在那一層（守田照舊在入口的農田）
    if (c && !o.boss && !o.boss2) { const dy = c * DH, nx0 = xr0 + 10; s.dy = dy; s.c = c; if (nx0 < x0) { s.sx = nx0 + (x1 - nx0) * (.3 + .4 * a); if (t === 'rescue') s.sx = Math.min(s.sx, x1 - 56 - (monHalf(s.mob) + 13) - 48); s.R[0] = nx0; }
      s.sy += dy; s.R[1] += dy; s.R[3] += dy; s.pts = s.pts.map(([px, py]) => [px, py + dy]); if (s.p0) { s.p0 = [s.R[0] + 14, s.sy + 6]; s.p1 = [x1 - 14, s.sy + 6]; } } }
  wvMake(s, o);   // §演-8：護送的起點終點（跨區）、守衛站到據點的安全區邊線   // v21.13（開發者 12/9「應該是安全區的那一個才是農田」→ 甲）：草原的田就是門口安全區那片；守田時他站在安全區邊上擋，怪走到邊線就算在啃（不進安全區）；野外不另外畫田
  return s;
}
// 進度：照時間走；會失敗的最多做到七成
function scnWant(s, h, total){ const f = scnFrac(h), lose = h.mission.win === 0; return Math.floor(Math.min(f, lose ? .7 : 1) * total + (lose ? 0 : f >= .97 ? 1 : 0)); }
// 補怪：從畫面外（勇者左右約 100 格）走進來；守衛兩側輪流、護送從前面、其他多半從前面
function scnSpawn(s, h, now){ const [x0, , x1] = s.R, hx = h.x; let d;
  if (s.t === 'guard') d = s.side = -s.side;
  else if (s.t === 'escort' || (s.t === 'rescue' && H().mission && H().mission.lv)) d = 1;   // v18.32：當場打的救援，怪從前面來（人質在勇者身後）
  else if (s.t === 'probe') { const p = s.pts[Math.min(s.found, s.pts.length - 1)]; d = p[0] >= hx ? 1 : -1; }
  else d = Math.random() < .65 ? 1 : -1;
  const bx = s.t === 'escort' && s.cart ? s.cart[0] + (s.fav ? 16 : 42) : s.t === 'rescue' && h.mission && h.mission.lv ? Math.max(hx, s.sx + 56) : hx;   // v17.107：護送從篷車前面來（原本照勇者位置，勇者一路往前打，篷車被丟在畫面外）
  let x = bx + d * rand(92, 104); if ((x > x1 - 8 || x < x0 + 8) && s.t !== 'escort' && !(s.t === 'rescue' && h.mission && h.mission.lv)) { d = -d; x = bx + d * rand(92, 104); } x = clamp(x, x0 + 8, x1 - 8);
  const type = s.only || (s.trash ? zoneMon(s.z) + (Math.random() < .57 ? 'a' : 'c') : zoneMon(s.z));
  s.mobs.push({ x, y:rand(SCN_Y0, SCN_Y1) + (s.dy || 0), born:now, ph:Math.random() * 6, type, vx:0 }); }
const scnGap = s => monHalf(s.mob) + 13;
const topI = z => Math.max(0, MON2[z].findIndex(r => r[1] === '強敵'));   // 那一區的強敵排第幾（荒地的木乃伊排第 3，不是第 4）
const lvType = (z, i) => { const j = MON_NAMES[z].indexOf(MON2[z][i][0]), t = 'z' + z + 'acbd'[j]; return j >= 0 && ART.mon[t] ? t : zoneMon(z); };   // v18.11：隊伍裡的怪 → 畫面上的怪   // 勇者和怪物中間留的距離（v17.34）
const gateType = z => ART.mon['z' + z + 'g'] ? 'z' + z + 'g' : lvType(z, topI(z));   // §C1-6 守門畫哪一張：有自己的圖（草原＝南瓜頭稻草人大王）就用，沒有就用那區強敵那隻
const elTop = z => Math.max(21, monH(zoneMon(z) + 'e') + 3);   // 精英怪頭上冒表情的高度（含王冠）
const monTall = key => Math.max(0, monH(key) - 16);   // 比 16 格高多少：頭上的血條跟著往上
const monTallOf = m => { try { if (!m || m.mimic) return 0; if (m.gate) return monTall(gateType(m.z)); if (m.roam) return Math.max(0, monTall(zoneMon(m.z) + 'e') - 3); return monTall(/^z\d[a-d]$/.test(m.type || '') ? m.type : monKey(zoneMon(m.z != null ? m.z : H().zone), m.ph)); } catch (e) { return 0; } };
// ---------- v21.05 任務演出（開發者 12/9 演-1～演-5b 都選甲；「不用畫草圖，直接修改程式」） ----------　§演-根 §F4
// 演-1：怪本來就站在那一層的路上（接任務就擺好），他一路走過去一隻一隻打，不會從旁邊突然冒出來
// 演-3：救援＝人在最裡面，找到後帶他走回出口；護送＝篷車有血；靠近的怪會打人／篷車
// 演-4：守農田＝怪分波從右邊走向農田，碰到就啃收成；演-5a：搜尋＝路上幾個地方一處處翻；演-5b：調查＝3 個線索，查完揭曉
function stageArr(s, o){ const c = o.cell || 0, [x0, , x1] = s.R, A = c ? clamp(VINEX(s.z, c - 1), x0 + 10, x1 - 10) : x0 + 10, F = A - x0 > x1 - A || wBoss(s.z, c) /* §C3-繩：不站到魔王旁邊 */ ? x0 + 14 : x1 - 14; return [A, F, F >= A ? 1 : -1]; }   // 進來的地方（繩子底下／入口）、最裡面、往哪走
function stageLay(s, h, o){ const L = o.lv; if (L.sp && (L.w || (L.mx && L.mx.length === L.q.length))) return;
  const [A, F, dir] = stageArr(s, o), n = L.w ? monN(s.z, o.cell || 0) : L.q.length, hid = L.w ? Array(n).fill(false) : L.q.map(q => !!q.hid), nm = hid.filter(x => !x).length;
  if (L.vhp == null && (s.t === 'rescue' || s.t === 'escort')) L.vhp = 100;
  if (L.crop == null && s.t === 'guard' && s.prop === 'field') L.crop = 100;
  // 路線：從進來的地方先往近的那頭走，再掉頭走到另一頭（整層都用上）；救援直接往最裡面；護送照篷車的路
  const E2 = F, E1 = s.t === 'rescue' ? A : (dir > 0 ? s.R[0] + 14 : wBoss(s.z, o.cell || 0) ? wldEnd(s.z) : s.R[2] - 14), L1 = Math.abs(E1 - A), Lt = L1 + Math.abs(E2 - E1);
  const xAt = t => t <= L1 ? A + Math.sign(E1 - A) * t : E1 + Math.sign(E2 - E1) * (t - L1);
  let a = Math.min(30, Lt * .2), b = Lt - (s.t === 'rescue' || s.t === 'probe' ? 40 : 0); if (s.t === 'escort') { a = 0; b = 1; }
  const np = s.t === 'search' ? (s.work ? 2 * Math.max(1, o.days || 1) + 1 : skGath(o) ? skGathN() : 4) : s.t === 'probe' ? 3 : 0, seq = [];
  for (let i = 0; i < nm; i++) seq.push('m');
  for (let j = 0; j < np; j++) { const at = s.t === 'probe' && j === np - 1 ? seq.length : Math.round((j + 1) * (nm + j) / (np + (s.t === 'probe' ? 0 : 1))); seq.splice(Math.min(at, seq.length), 0, 'p'); }   // 怪和翻找點交錯；調查的第 3 個線索在最裡面
  const tAt = i => a + (b - a) * (seq.length < 2 ? .5 : i / (seq.length - 1)), pos = i => Math.round(s.t === 'escort' ? s.R[0] + 74 + (s.R[2] - 84 - s.R[0] - 74) * tAt(i) : xAt(tAt(i))), mfi = [];
  for (let fi = 0; fi < n; fi++) if (!hid[fi]) mfi.push(fi); if (s.t === 'rescue') mfi.reverse();   // 救援：回程先碰到的排前面
  L.mx = []; L.mt = []; L.sp = []; let mi = 0; seq.forEach((k, i) => { if (k === 'm') { const fi = mfi[mi++]; L.mx[fi] = pos(i); L.mt[fi] = i; } else L.sp.push({ x:pos(i), d:0, t:i }); });   // t＝沿路的順序
  for (let fi = 0; fi < n; fi++) if (hid[fi]) { L.mx[fi] = F; L.mt[fi] = seq.length; }
  if (L.w) L.mx = L.mt = null;   // §演-7：怪站哪裡不用排
  L.hit = s.t === 'search' && !s.work && np ? skGath(o) ? np - 1 : Math.floor(Math.random() * np) : -1; L.dir = dir; L.ax = A; qLaySp(s, h, o); /* §F1-3-順：用這件自己記著的那幾處 */ }
const stageType = (s, q) => q.hid || q.ext ? lvType(s.mz, q.i) :   /* v22.46：路上別種的怪照牠自己的樣子 */ s.only || (q.i != null ? lvType(s.mz, q.i) : zoneMon(s.mz));
// v21.99（開發者 12/15「打任務時……應該是怪物一直存在著，勇者打怪物就會累積進程」→ 甲）：任務那層跟平常野外一樣，路上站幾隻怪（一層 monN 格、一格一隻，跟平常一樣多），
//   他打最近的那隻，打倒算一隻、空出來的格子過一下再冒一隻（離他 80 以外、淡入），直到任務要打的數量都出完；原本是接任務就把整批怪排滿路上
const stgSlots = s => { const n = monN(s.z, s.c || 0), lo = s.R[0] + 14, hi = monHiC(s.z, s.c || 0) ?? (wBoss(s.z, s.c || 0) ? wldEnd(s.z) : s.R[2] - 14 - (s.z === 2 || s.z === 6 ? 56 : 0)), w = (hi - lo) / n;
  return [...Array(n)].map((_, i) => [lo + w * i + 9, lo + w * (i + 1) - 9]); };
function stagePlace(s, h, o, now, gm, run){ if (dfOn(o)) { dfPlace(s, h, o, now); return; } /* §D6-4 */ if (o.lv.w) { wqPlace(s, h, o, now, gm, run); return; } const L = o.lv; stageLay(s, h, o); if (L.done) return;
  const live = s.mobs.filter(m => !m.kt && !m.fl && m.fi != null), has = new Set(live.map(m => m.fi)), SL = stgSlots(s), first = !s.built;
  if (s.t === 'guard') stageWave(s, h, o, now, gm, run);
  if (!first && (!run || now - (s.spT || 0) < 1500 / gm)) return;   // 補怪：一次一隻，隔 1.5 秒
  // 一開始：原本站在這層的那幾隻接過來（位置不變；擺設怪種類一樣就直接接，不一樣、或原本是野外會打的怪，就原地淡出淡入），不夠的再補
  const c0 = s.c || 0, amb = !first ? [] : s.z > 0 ? pkGive(s.z, c0).map(m => ({ x:m.x, y:m.y, t:m.type, ph:m.ph, sd:m.ph, left:m.left })) : grsSeen(c0, now).map(m => ({ x:m.x, y:m.y, t:monKey('z0', m.ph), ph:m.ph, sd:m.ph, left:m.wl ?? m.ph > 3, real:1 }));
  for (let fi = L.fi; fi < L.q.length; fi++) { const q = L.q[fi]; if (!q.hid || has.has(fi) || (L.clue || 0) < 3) continue; const F = stageArr(s, o)[1];   // 調查：躲著的強怪查滿 3 個線索才在最裡面現身
    s.mobs.push({ x:F, home:F, born:now, y:SCN_Y0 + (SCN_Y1 - SCN_Y0) * Math.random() + (s.dy || 0), ph:Math.random() * 6, type:stageType(s, q), vx:0, fi }); has.add(fi); }
  for (let fi = L.fi; fi < L.q.length; fi++) { if (has.has(fi)) continue; const q = L.q[fi]; if (q.hid) continue; if (q.hd && (live.length || s.mobs.some(e => e.kt && performance.now() < e.kt + 700))) break;   // §D6-2：前面的都倒了，帶頭的才上來
    if (live.filter(m => !L.q[m.fi].hid).length >= monN(s.z, c0)) break;
    const busy = i => live.some(m => m.home >= SL[i][0] - 9 && m.home <= SL[i][1] + 9);
    let cand = SL.map((r, i) => i).filter(i => !busy(i));
    if (s.t === 'escort' && s.cart) cand = cand.filter(i => SL[i][1] > s.cart[0] + 80);   // 護送：只在篷車前面的路上出
    let ab = null; const pos = i => { const [a, b] = SL[i]; if (first) { ab = amb.find(e => !e.u && e.x >= a - 9 && e.x <= b + 9) || null; if (ab) { ab.u = 1; return ab.x; } } for (let k = 0; k < 12; k++) { const x = rand(a, b); if (first || Math.abs(x - h.x) >= (k < 8 ? 80 : 40) || Math.abs(h.y - (s.sy + 4)) > 14) return x; } return null; };   // 層比較窄時，退到離他 40
    let x = null; for (const i of (first ? cand : cand.sort(() => Math.random() - .5))) { x = pos(i); if (x != null) break; } if (x == null) break;
    if (ab && !ab.real && stageType(s, q) !== ab.t && (fi !== L.fi || L.first)) { const j = L.q.findIndex((e, k) => k > fi && !has.has(k) && !e.hid && !e.hd && stageType(s, e) === ab.t); if (j > 0) { lvSwap0(L, fi, j); if (fi === L.fi) L.mhp = L.q[fi].hp - (L.q[fi].pre || 0); } }   // 接過來的那隻是什麼怪，就拿隊伍裡同種的那筆
    const q2 = L.q[fi], m = { x, home:x, y:ab ? SCN_Y1 + (s.dy || 0) : SCN_Y0 + (SCN_Y1 - SCN_Y0) * hash01(o.n + fi) + (s.dy || 0), ph:hash01(o.n + 'p' + fi) * 6, type:stageType(s, q2), vx:0, fi, hd:q2.hd };
    if (!ab || ab.real || ab.t !== m.type) m.born = now;   // 種類一樣的擺設怪直接接過來；其他的淡入
    if (q2.hd) { m.home = Math.min(s.R[2] - 20, h.x + 60); m.x = Math.min(s.R[2] - 14, h.x + 125); }   // 從村口外那邊走進來
    if (q2.hd && !L.hdS) { L.hdS = 1; ev('warn', '防衛戰', `最後一隻是${q2.nm}，比前面的都強`); }   // §D6-2
    s.mobs.push(m); live.push(m); has.add(fi); s.spT = now; if (!first) break; }
  if (first) mobFade(amb.filter(e => !e.u || e.real || !s.mobs.some(m => m.x === e.x && m.type === e.t && !m.born)), now);   // 換掉的、沒接到的原地淡出
  s.built = 1; }
// 守衛：站在路上的怪，一波 2～3 隻（離他守的地方最近的那幾隻）走過來啃農田，打完喘口氣再來下一波
function stageWave(s, h, o, now, gm, run){ const L = o.lv; if (elHold()) run = false; if (!run || L.done || L.endWait) return;   /* 檢查員 12/16：跟精英、寶箱怪打的時候不放怪 */ const live = s.mobs.filter(m => !m.kt && !m.fl && m.fi != null);
  const post = s.sx + (s.farm ? -34 : L.crop != null ? 24 : 0);   // 他守的位置（跟 stageGoal 同一點）
  if (!s.wN && (Math.abs(h.x - post) > 40 || Math.abs(h.y - (s.sy + 4)) > 14)) return;   // v21.87：他走到位置了，第一批才來（不然人還沒到，田先被啃）
  // v22.46（開發者 12/16「守護農田是因為怪物被農田吸引而靠近，不是特地生成怪物一波一波來」，看草圖「守田可以」）：不再一批一批放，
  // 那一層原本在遊蕩的怪，每隔 2.5～6 秒有一隻被農田吸引、頭上冒愛心走過來（七成是離田最近那隻）
  if (now < (s.nextLure || 0)) return;
  const idle = live.filter(m => !m.go && !(m.born && now - m.born < 900)).sort((a, b) => Math.abs(a.x - post) - Math.abs(b.x - post)); if (!idle.length) return;
  const m = idle[chance(.7) ? 0 : Math.min(1, idle.length - 1)]; m.go = 1; m.lureT = now; s.wN = (s.wN || 0) + 1; s.nextLure = now + rand(2500, 6000) / gm; }
// 他打哪一隻：最近的那隻（護送＝篷車前面最近的、守衛＝走過來的）；還沒開打才換，換的時候兩隻的資料對調（怪的樣子跟著自己的資料）
// §D6-2：怪物潮帶頭的強敵：跟守門一樣畫大 2 倍、腳下一圈金光
function hdDraw(m, x, a, kind, f, left, sq, lift){ const y = m.y + 4; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = `rgba(242,193,78,${.3 * a})`; ctx.beginPath(); ctx.ellipse(x, y, monHalf(m.type) * GATE_K + 4, 6, 0, 0, 7); ctx.fill();
  ctx.translate(x, y); ctx.scale(GATE_K, GATE_K); ctx.translate(-x, -y); drawMonster(ctx, m.type, x, y, kind, f, true, left, m.ph, sq, lift); ctx.restore(); }
const lvSwap0 = (L, i, j) => { const q = L.q; [q[i], q[j]] = [q[j], q[i]]; ['mx', 'mt'].forEach(k => { const a = L[k]; if (a) [a[i], a[j]] = [a[j], a[i]]; }); };
function lvSwap(L, s, j){ const i = L.fi; if (i === j || !L.q[j]) return; lvSwap0(L, i, j); s.mobs.forEach(m => { if (m.fi === i) m.fi = j; else if (m.fi === j) m.fi = i; }); L.mhp = L.q[i].hp - (L.q[i].pre || 0); L.first = 1; }   // v22.39：換成另一隻＝新的一隻（遠程重新拉開、先射）
// v22.39（開發者 12/16 看草圖「可以」）：委託畫面的弓手、法師也照遠程打法——新的一隻先退開到射程（離怪 gap＋RANGE_FAR）射第一下，怪被射了才衝過來（30／秒，跟著遊戲速度），他站著等；魔王照舊近戰
const scnRgWait = L => !!(L && L.first && !(L.rgT && performance.now() - L.rgT > 2000 && performance.now() >= L.rgT));   // 還沒射第一下、也還沒等滿 2 秒（等滿還退不開就讓怪走過來）
const scnRanged = (h, o) => { const c = o && o.lv && o.lv.q[o.lv.fi]; return RANGED(h) && !!c && !c.boss; };
function scnFightX(s, h, tg, o){ const g = scnGap(s), sd = h.x > tg.x ? 1 : -1; if (!scnRanged(h, o)) return edgeX(s.z, tg.x + sd * g);   /* §A2-5-界-1：不超出這一區的邊 */
  const far = g + rgFar(h), dd = Math.abs(h.x - tg.x);
  if (o.lv.first) { if (!scnRgWait(o.lv)) return edgeX(s.z, tg.x + sd * g); let x = clamp(tg.x + sd * far, s.R[0] + 6, s.R[2] - 6); if (s.t === 'escort' && s.cart && sd < 0) { const c = s.cart[0] + (s.fav ? 16 : 42); x = Math.max(x, edgeX(s.z, c) < c ? tg.x - g : c); /* §A2-5-界-1：篷車快到邊時，他前面沒有路了，站在怪面前打 */ } return x; }   // 還沒射第一下：退到射程（護送不退到篷車、馬身上）
  return edgeX(s.z, dd <= far + 4 && dd >= g - 2 ? h.x : tg.x + sd * (dd < g - 2 ? g : far)); }   // 射了之後站著不動，等怪衝過來
function stageAim(s, h, o, now){ const L = o.lv; if (dfOn(o)) return; /* §D6-4：照排隊的順序打 */ if (!L || L.done || s.t === 'boss' || (L.w ? L.endWait : s.t === 'rescue' && !L.ph)) return; if (!L.first) { const c = L.w && s.mobs.find(m => m.fi === L.fi && !m.kt); if (!L.w || (c && Math.abs(c.x - h.x) < 100)) return; }
  let pool = s.mobs.filter(m => !m.kt && !m.fl && m.fi != null && m.fi >= L.fi && !(m.born && now - m.born < 900)); if (s.t === 'guard') pool = pool.filter(m => m.go);
  if (s.t === 'escort' && s.cart) { const a = pool.filter(m => m.x > s.cart[0] - 10 || (L.w && m.bite) /* §演-7：從後面咬篷車的也要回頭打 */); if (a.length) pool = a; } if (!pool.length) return;
  const ref = s.t === 'escort' && s.cart ? s.cart[0] + 22 : h.x, d = m => Math.abs(m.x - ref) + (Math.abs(h.y - (m.y + 4)) > 14 ? 999 : 0), best = L.w ? wqPick(s, h, o, pool, d) : pool.reduce((a, m) => d(m) < d(a) ? m : a), cur = pool.find(m => m.fi === L.fi);
  if (cur && (cur === best || !L.w || !L.q[cur.fi].ext) && d(cur) <= d(best) + 12) return; lvSwap(L, s, best.fi); }
// 怪怎麼動：正在打的那隻走到他面前、下一隻排後面；靠近被保護的人就去打；守衛一直往農田走；其他站在原地　§演-7-討
// §演-7-討 討伐委託裡不主動打人的怪站在原地（下面那行）
function stageMove(s, h, o, now, sdt, run){ if (dfOn(o)) { dfMove(s, h, o, now, sdt, run); return; } /* §D6-4 */ if (elHold() || s.rv /* §F4-找：翻到的那一下，怪先不走過來 */) run = false;   /* 檢查員 12/16：跟精英、寶箱怪打的時候，任務的怪停著看（不啃田、不打被保護的人） */ const L = o.lv, hx = h.x, gap = scnGap(s), mv = run ? sdt : 0, sameL = Math.abs(h.y - (s.sy + 4)) < 14;
  if (L.w && (L.endWait || L.done || L.gate)) { s.mobs.forEach(m => { m.bite = 0; m.vx = 0; m.go = 0; m.home = m.x; }); return; }   // §演-7：做完了，剩下的留在原地
  if (L.w && (s.t === 'escort' || s.t === 'guard')) { const rx = s.t === 'escort' ? (s.cart ? s.cart[0] + 22 : null) : s.sx, d = rx != null && sameL && routeOf(hx) === s.z ? Math.abs(hx - rx) : 1e9; s.near = d < (s.near ? 260 : 130); if (!s.near || (L.w2 && typeof otMealPh === 'function' && otMealPh(h))) { s.mobs.forEach(m => { m.bite = 0; m.vx = 0; if (!L.w2) m.go = 0; /* §演-8：衝到一半的那一波先停著，他回來再衝 */ }); return; } }   // §演-7（試跑 v23.35）：他還在半路上，怪先不咬篷車、不啃田（原本人還沒到，篷車就被打壞）
  const ex = s.t === 'escort' && s.cart ? s.cart[0] + 22 : L.w && s.t === 'rescue' ? (L.ph && h.dlv && h.dlv.ph === 'walk' && layY(h.dlv.y) === (s.c || 0) ? h.dlv.x : null) : s.t === 'rescue' && L.ph && s.vic && !L.done ? s.vic[0] : null, T = s.t === 'guard' ? s.sx + (L.crop != null ? 6 : 0) : null, SD = { 1:0, '-1':0 }; let bite = 0;
  if (L.w3) wqBreath(s, mv, now);
  s.mobs.forEach(m => { if (m.kt || m.fl || m.fi == null) return; const cur = m.fi === L.fi, dh = Math.abs(m.x - hx), sd = m.x >= hx ? 1 : -1; let w = m.home, sp = m.in ? 48 : m.born && now - m.born < 2500 ? 14 : 10; m.bite = 0;
    if (s.t === 'rescue' && !L.ph && !L.w) w = m.home;
    else if (s.t === 'guard' && !m.go) w = L.w3 ? wqWalk(s, m, mv) : m.home + Math.sin(now / 1800 + m.ph) * 3;   // v21.99：守衛時還沒輪到的怪站在原地
    else if (cur && typeof otMealPh === 'function' && otMealPh(h)) w = m.home;   // v22.42：他坐下吃晚餐時，正要打的那隻退回原地，不湊過來
    else if ((cur || m.fi === L.fi + 1) && L.w && s.t === 'slay' && !scnRanged(h, o) && !(s.z > 0 && (pkHost(s.z, s.c || 0) || !L.first)) && Math.abs(m.x - m.home) < 6) w = cur ? m.home : m.home + Math.sin(now / 1800 + m.ph) * 3;   /* 已經走到他身邊的不退回去；正在打的那隻不晃，他才不用跟著挪 */   // §演-7-討（方絢 1/1「不要永遠在原地就可以一直打」）：討伐委託裡不會主動打人的怪（草原；森林第 1、2 層還沒被打到時）站在原地，他自己走過去打；正在打的、排下一隻的都不湊過來。會追人的層照 §C1-群、弓手法師照舊
    else if (cur && (dh < 70 || (scnRanged(h, o) && !scnRgWait(L) && dh < rgFar(h) + 40) || s.t === 'escort') && sameL && !(L.w && s.t === 'rescue' && !MOB_ON(s.z) && !m.bite && !(ex != null && Math.abs(m.x - ex) < 45) && !wqBlock(s, h, o, wqTo(s, h, o)))) { const rg = scnRanged(h, o); if (rg && scnRgWait(L) && !(L.w2 && m.go) /* §演-8：衝過來的那一波不等他先射（不然離射程外時，他、怪、篷車三邊互等） */) w = m.x; else { w = hx + sd * gap; if (rg && dh > gap + 2) sp = RG_RUN; } }   // v21.17：他還沒爬到這層，怪不追；v22.39：遠程還沒射之前怪站著，射了才衝過來
    else if (L.w2 && m.go && ex != null) { w = ex + (m.x >= ex ? 1 : -1) * (12 + 9 * bite); if (Math.abs(m.x - w) < 2) { m.bite = 1; bite++; } }   // §演-8：這一波的每一隻都衝到篷車旁邊咬
    else if (m.fi === L.fi + 1 && dh < 55 && T == null && sameL) w = hx + sd * (gap + 24);   // 守衛：只有正在打的那隻停下來，其他的繞過他走向農田
    else if (ex != null && Math.abs(m.x - ex) < 45 && !(L.w && bite >= (L.w3 ? 2 : 1)) /* 被救的人同時最多 2 隻撲（方絢 1/2） */) { w = ex + (m.x >= ex ? 1 : -1) * (12 + (L.w3 ? 9 * bite : 0)); if (Math.abs(m.x - w) < 2) { m.bite = 1; bite++; } }
    else if (T != null) { w = T + (m.x >= T ? 1 : -1) * (4 + (L.w2 ? 9 * bite : 0)); sp = 9; if (Math.abs(m.x - w) < 3) { m.bite = 1; if (L.crop != null) bite++; } }
    else if (L.w && s.z > 0 && sameL && dh < PK_SEE && (pkHost(s.z, s.c || 0) || !L.first) && !(L.w3 && !wqJoin(s, m, hx)) && !(typeof otMealPh === 'function' && otMealPh(h))) { SD[sd]++; m.chz = now; w = hx + sd * (gap + 13 * SD[sd]); sp = MON_SPD[(MON2[s.z][(L.q[m.fi] || {}).i] || [])[0]] || 40; }   // §D1-2：旁邊的也圍上來，貼到身邊才打得到
    else w = L.w3 ? wqWalk(s, m, mv) : m.home + Math.sin(now / 1800 + m.ph) * 3;
    if (L.w2 && m.go) sp = Math.max(sp, wvSpd(s, L, m));   // §演-8：衝過來的用野外追人的速度
    w = clamp(w, s.R[0] + 6, s.R[2] - 6); const dx = w - m.x; m.vx = Math.abs(dx) > .6 ? Math.sign(dx) : 0; if (m.vx) m.x += Math.sign(dx) * Math.min(Math.abs(dx), sp * mv / wideNow() /* §A2-寬 */); });
  if (L.endWait) { s.mobs.forEach(m => { m.bite = 0; }); return; }   /* 都打贏了、等他撿寶箱：怪不再咬人、啃田 */
  if (!run || !bite || L.done) return; const dmg = 2.2 * sdt * bite;
  if (T != null && L.crop != null) { L.crop = Math.max(0, L.crop - dmg * (L.w2 ? 100 / (2.2 * WV.keep) * WV.per / Math.max(1, L.goal || WV.per) : 1) /* §演-8：每週（10 隻）能被咬 45 秒 */); s.cHurt = now; if (L.crop <= 0) { lvEnd(o, false, { why:'crop' }); say(pickS(L.keep ? ['……沒守住', '來不及了，被牠們衝進去了'] : ['……農田被啃光了', '來不及了，作物都沒了'])); } }
  else if (ex != null && L.vhp != null) { L.vhp = Math.max(0, L.vhp - dmg * (L.w2 && s.t === 'escort' ? 100 / (2.2 * (L.w3 ? WV.cart3 : WV.cart)) /* §演-8：整趟能被咬 60 秒（方絢 1/2；更新前出發的 90 秒） */ : L.w && s.t === 'escort' ? .8 : 1.3)); /* §演-7：路上一直有怪，篷車耐打一點；一次也只有一隻咬 */ s.vHurt = now; if (L.vhp <= 0) lvEnd(o, false, { why:'vic' }); } }
// 救援：先走到最裡面找到人，再帶他走回出口（人跟在他後面）
function stageRescue(s, h, o, now, sdt, run){ const L = o.lv; stageLay(s, h, o); if (L.post) { s.phase = 0; s.vic = null; return; }   /* 人在據點等他 */ if (L.w && L.ph) { s.phase = 1; if (!L.done) s.vic = null; return; }   /* §演-7：跟在後面的人由 follow.js 帶、畫 */ const dir = L.dir || 1, F = stageArr(s, o)[1], A = L.ax;
  if (!s.vic) s.vic = [L.ph && L.vx != null ? L.vx : F - dir * 16, s.sy];   // 重新整理後人還在原本的位置
  if (!L.ph) { s.phase = 0; s.vicMv = false; s.vic[0] = F - dir * 16; if (Math.abs(h.x - (s.vic[0] - dir * 12)) < 5 && Math.abs(h.y - (s.sy + 4)) < 8) { L.ph = 1; if (L.w) wqFound(s, h, o); say(pickS(['找到你了！跟緊我', '沒事了，我帶你回去', '別怕，我來了'])); } return; }
  s.phase = 1; const dx = h.x + dir * 14 - s.vic[0];
  s.vicMv = run && Math.abs(dx) > 1.5 && !s.mobs.some(m => m.bite); if (s.vicMv) s.vic[0] += Math.sign(dx) * Math.min(Math.abs(dx), 20 * sdt);
  L.vx = Math.round(s.vic[0]); s.vicHome = Math.abs(s.vic[0] - A) < 6; }
// 打倒最後一隻時：還有事沒做完就先不算完成
function scnNeedMore(o){ const s = SCN, L = o.lv; if (L && L.w) { const t = scnType(o); return t === 'rescue' || !!L.ph || (t === 'guard' && L.w3 ? !((L.gh || 0) >= WV.hrs) : QT_WORK[o.qt] ? !L.qc : t === 'search' ? !(L.got || (skGath(o) && (L.sp || []).length && L.sp.every(p => p.d))) : t === 'probe' ? (L.clue || 0) < 3 : t === 'escort' ? !(L.ef >= .995) : false); }   /* §演-7 */ if (!s || s.off || !L || s.key !== (o.id || 0) + '|' + o.n) return false;
  if (s.t === 'search') return !(L.got || (s.work && (L.sp || []).length && L.sp.every(p => p.d))); if (s.t === 'probe') return (L.clue || 0) < 3; if (s.t === 'escort') return !(L.ef >= .995); return false; }   // v21.99：護送打完怪還要等篷車走到
// 他要往哪走
function stageGoal(s, h, o){ const L = o.lv; if (dfOn(o)) return dfGoal(s, h); /* §D6-4 */ if (!L || (!L.mx && !(L.w && L.sp))) return null; if (L.w && (L.endWait || L.done)) return [h.x, h.y, 0]; const now = performance.now(), tg = s.tg && !s.tg.kt && !(s.tg.born && now - s.tg.born < 400) ? s.tg : null, gap = scnGap(s), fx = scnFxOn(h, now, 1.1), dir = L.dir || 1;
  if (fx && fx.kill) return [h.x, h.y, 0];
  const fight = () => [scnFightX(s, h, tg, o), tg.y + 4, 1];   // v22.39：遠程站遠一點
  if (L.w && s.t === 'rescue') { const x = s.vic ? s.vic[0] - dir * 12 : h.x; return wqBlock(s, h, o, x) || [x, s.sy + 4, 0]; }   // §演-7：去找人的路上，擋路的先打
  if (s.t === 'rescue') { if (!L.ph) return [s.vic ? s.vic[0] - dir * 12 : h.x, s.sy + 4, 0]; if (tg) return fight(); return [L.ax - dir * 12, s.sy + 4, 0]; }
  if (s.t === 'guard') { if (tg && Math.abs(tg.x - h.x) < 140) return fight(); return [s.sx + (s.farm ? -34 : L.crop != null ? 24 : 0), s.sy + 4, 0]; }   // 草原守田：他站在安全區裡、農田旁邊等，怪到邊線再迎上去
  if (o.qt === 'water' && o.pd != null && !(tg && Math.abs(tg.x - h.x) < gap + 30)) return [o.pd, s.sy + 4, 0];   // 送水：打完回去提桶子
  if ((s.t === 'search' || s.t === 'probe') && s.rv) return [h.x, h.y, 0];   // §F4-找：翻到的那一下演完才走
  if (s.t === 'search' || s.t === 'probe') { const p = (L.sp || []).find(q => !q.d);
    if (tg && (!p || ((tg.x - h.x) * (p.x - h.x) > 0 && Math.abs(tg.x - h.x) < Math.abs(p.x - h.x) + 10) || Math.abs(tg.x - h.x) < gap + 30)) return fight(); if (p) return [s.t === 'search' ? QT_WORK[o.qt] && L.sp === o.sps ? qWkX(s, h, o, p) : skX(s, h, o, p) : inqX(s, h, o, p) /* §F4-查 */, s.sy + 4, 0]; return [h.x, h.y, 0]; }   // v21.99：擋在路上、或走到面前的怪先打
  if (tg) return fight(); return L.w && s.t === 'slay' && Math.abs(h.y - (s.sy + 4)) < 14 ? [h.x, s.sy + 4, 0] : null; }
// 畫：收成條、被保護的人的血條、翻找的灰塵、冒出來的字
function stageDraw(s, now){ const h = H(), o = h && h.mission, L = o && o.lv; if (!L) return;
  const bar = (x, y, v, hurt) => { x = Math.round(x); y = Math.round(y); pR2(x - 12, y - 1, 24, 5, '#3f2631'); pR2(x - 10, y + 1, 20, 1, '#2a2430'); pR2(x - 10, y + 1, Math.round(20 * clamp(v / 100, 0, 1)), 1, hurt ? '#ffffff' : v > 50 ? '#8bd450' : v > 25 ? '#f0c040' : '#e05050'); };
  const lab = (t, x, y) => { ctx.font = fz(8) + 'px Cubic11, sans-serif'; const w = ctx.measureText(t).width; ctx.fillStyle = '#3f2631'; ctx.fillText(t, Math.round(x - w / 2) + 1, Math.round(y) + 1); ctx.fillStyle = '#fff7e0'; ctx.fillText(t, Math.round(x - w / 2), Math.round(y)); };
  if (s.t === 'guard' && L.crop != null) { const y = V_ROAD - (s.cropY || 34) + (L.keep ? s.dy || 0 : 0), bx = s.cropX || s.sx; bar(bx, y, L.crop, s.cHurt && now - s.cHurt < 200 && Math.floor(now / 100) % 2); { ctx.font = fz(8) + 'px Cubic11, sans-serif'; const t = (L.w2 ? wvName(o) : '收成') + ' ' + Math.round(L.crop) + '%'; lab(t, bx - 12 + ctx.measureText(t).width / 2, y - 3); } }   // 字從收成條左邊開始，靠畫面邊也不會被切掉
  if (L.vhp != null && !L.done) { const hurt = s.vHurt && now - s.vHurt < 200 && Math.floor(now / 100) % 2;
    if (s.t === 'escort' && s.cart) bar(s.cart[0], s.cart[1] - 30, L.vhp, hurt); else if (L.w) { if (wqLead(o) && s.t === 'rescue' && h.dlv && h.dlv.ph === 'walk') bar(h.dlv.x, h.dlv.y + (h.dlv.oy || 0) - 22, L.vhp, hurt); } else if (s.t === 'rescue' && s.vic && L.ph) bar(s.vic[0], s.vic[1] - 26, L.vhp, hurt); } }
// v21.99：任務收工、紮營時，那層剩下的怪淡出，同時原本擺著的怪淡入
//   （函式名不要跟換場景用的 scnFade 撞名）
function scnLeave(s, now){ if (!s.wasOn) return; s.wasOn = 0; if (s.w) { wqHold(s, now); s.mobs = []; s.built = 0; s.tg = null; return; }   /* §演-7：剩下的怪留在原地 */ mobFade(s.mobs.filter(m => !m.kt && !m.fl && !m.boss && (!m.born || now - m.born > 400)).map(m => ({ type:m.type, x:m.x, y:m.y, ph:m.ph, hd:m.hd, left:H().x < m.x })), now);
  if (H() && H().mission && dfOn(H().mission)) { s.mobs = []; s.built = 0; s.tg = null; }   // §D6-4：隔天重新從右邊走進來
  if (s.z > 0) AMB_IN = { z:s.z, c:s.c || 0, t:now }; else grsOf(s.c || 0).forEach(m => { m.born = now; }); }   /* §C1-4-住：守村打完，原本那幾隻淡入 */
function scnTick(dt, now){
  try {
    const h = H(); if (SCN && SCN.t === 'rescue' && h.act === 'mission' && h.mission && heroHidden(h) && SCN.key === (h.mission.id || 0) + '|' + h.mission.n) { SCN.off = 1; return; }   // v21.94：他進小屋、睡帳篷，被救的人還在原地
    if (!scnHas(h)) { if (SCN && !offline) scnLeave(SCN, now); SCN = null; return; }   // v21.05：任務結束，那一層的怪淡入（不閃現）
    const o = h.mission, key = (o.id || 0) + '|' + o.n; if (!SCN || SCN.key !== key) { if (SCN && SCN.w && !offline) scnLeave(SCN, now); SCN = scnMake(h); } SCN.w = wqOn(o) ? 1 : 0; wqBack(h, o);
    if (!scnOn(h)) { scnLeave(SCN, now); SCN.off = 1; SCN.rv = null; /* §F4-找：翻到一半收工，那一處明天重翻 */ const L0 = h.mission.lv;   // v21.94（開發者 12/15「修」）：救援收工過夜，被救的人留在原地等他（原本整個不見，隔天又冒出來）；重新整理後也擺回去
      if (SCN.t === 'rescue' && !SCN.vic && L0 && !L0.done && !(L0.w && L0.ph) && !L0.post) { const F = stageArr(SCN, h.mission)[1]; SCN.vic = [L0.ph && L0.vx != null ? L0.vx : F - (L0.dir || 1) * 16, SCN.sy]; }
      return; } if (SCN.off) SCN.mobs.forEach(m => { if (!m.kt && !m.boss) m.born = now; }); SCN.off = 0; SCN.wasOn = 1;   // v17.7：收工、紮營時演出暫停；v21.99：隔天回來，站著的怪淡入
    const s = SCN, f = scnFrac(h), lose = o.win === 0, run = !S.paused && !(typeof lswHold === 'function' && lswHold()) /* §K-順-8-2：測試中委託的怪、篷車也停 */ && !elOn('mis') && !EL_DOWN /* §C2-5：跟精英怪打的時候，委託的怪、篷車停著 */ && !(typeof hmOn === 'function' && hmOn()) /* §D4-5 */; s.f = f; s.back = s.t === 'escort' && lose && !!(o.lv && o.lv.done) && !(o.res && o.res.nd); s.down = lose && (dfOn(o) ? !!(o.lv.done && o.res && (o.res.heavy || o.res.nd)) /* §D6-4：在柵欄前倒下 */ : f > .86) && !s.back;   // v18.31：護送撤退時護著篷車往回跑（瀕死還是倒下）
    const sdt = o.lv ? dt * Math.max(1, Math.min(G_MUL || 1, 10)) : dt, gm = o.lv ? Math.max(1, Math.min(G_MUL || 1, 10)) : 1;   // v18.11：當場打的任務，怪物走路跟著遊戲速度（不然 3 倍速時一天打不了幾隻）
    s.mobs = s.mobs.filter(m => (!m.kt || now - m.kt < (m.boss ? 2700 : 1150) + (m.kd || 0)) && (!m.fl || now - m.fl < (m.far ? 2200 : 1400)));   // v17.45：魔王倒得久一點；v17.107：逃走的 1.4 秒後消失
    s.mobs.forEach(m => { if (m.fl && now > m.fl && run) { m.x += m.fd * (m.far ? 62 : 42) * dt; m.vx = m.fd; } });
    if (wqLead(o) && run) wqLeg(s, h, o, now);   // §演-7：帶人回來，走到哪一層就換哪一層的怪
    const alive = s.mobs.filter(m => !m.kt && !m.fl), hx = h.x, hy = h.y, gap = scnGap(s);
    // 護送：貨車照進度往前走
    if (s.t === 'escort' && o.lv) {   // v21.99（開發者 12/15「護送任務則是依照馬車移動的距離算進程，而勇者負責將馬車前進路線的怪清除」）：篷車自己照固定速度往前走，前面路上有怪就停，他把怪清掉再走；進度＝篷車走了多遠，走到終點就完成
      const L = o.lv, P0 = s.p0[0], P1 = s.p1[0]; if (!s.cart) s.cart = [L.cx != null ? clamp(L.cx, P0, P1) : P0 + (P1 - P0) * clamp(f, 0, 1), s.p0[1]];
      if (s.back) { s.backT = s.backT || now; if (s.backX == null) s.backX = Math.max(s.R[0] + 24, s.cart[0] - 90); const bx2 = s.backX; s.cartMv = run && s.cart[0] > bx2; if (s.cartMv) s.cart[0] = Math.max(bx2, s.cart[0] - 22 * sdt); s.cartWant = false; s.stall = 0; } else {
      const lead = s.fav ? 16 : 42, room = escWaitOn(s, h) ? 1e9 : h.x - lead - s.cart[0], ahead = alive.some(m => m.x > s.cart[0] - 10 && m.x < s.cart[0] + lead + 50 && Math.abs(m.y - s.sy) < 14), fight = alive.some(m => Math.abs(m.x - hx) < gap + 40), v = clamp((P1 - P0) / 26, 6, 16);   // 沒有怪擋路時，大約半天走完全程（護送時間到也不收工，main.js L.ot）
      s.cartWant = !L.done && !fight && !ahead && s.cart[0] < P1 - .5 && !(L.w2 && wvRush(s)) /* §演-8：這一波打完才走 */; s.cartMv = run && s.cartWant && room > .5; if (s.cartMv) s.cart[0] = Math.min(P1, s.cart[0] + Math.min(room, v * sdt / wideNow() /* §A2-寬 */));
      L.cx = s.cart[0]; L.ef = clamp((s.cart[0] - P0) / Math.max(1, P1 - P0), 0, 1); s.stall = 0; s.arrived = s.cart[0] >= P1 - 1; wvCart(s, h, o, now, gm, run);   /* §演-8 */
      if (s.arrived && !L.done && o.win !== 0) lvEnd(o, true); } }
    else if (s.t === 'escort') {   // v18.29 開發者：篷車慢慢往前走，有怪的時候停下來等打完（原本照進度瞬間移過去）
      const tx = s.p0[0] + (s.p1[0] - s.p0[0]) * Math.min(f, lose ? .75 : 1); if (!s.cart) s.cart = [tx, s.p0[1]];
      if (s.back) { s.backT = s.backT || now; if (s.backX == null) s.backX = Math.max(s.R[0] + 24, s.cart[0] - 90); const bx2 = s.backX; s.cartMv = run && s.cart[0] > bx2; if (s.cartMv) s.cart[0] = Math.max(bx2, s.cart[0] - 22 * sdt); s.cartWant = false; s.stall = 0; } else {
      const dx = tx - s.cart[0], room = escWaitOn(s, h) ? 1e9 : h.x - (s.fav ? 16 : 42) - s.cart[0], fight = alive.some(m => Math.abs(m.x - hx) < gap + 40);   // 怪走到勇者面前（開打）才停
      s.cartWant = !fight && dx > .5; s.cartMv = run && s.cartWant && room > .5; if (s.cartMv) s.cart[0] += Math.min(dx, room, (16 + dx * .4) * sdt / wideNow() /* §A2-寬 */);   /* 篷車不會超過勇者 */ else if (dx < -.5) s.cart[0] = tx;
      s.stall = s.cartWant && !s.cartMv && run ? (s.stall || 0) + dt : 0; s.arrived = dx <= 1 || s.stall > 1.5; } }   // arrived：打完之後篷車走到終點才收工（main.js escortHold）
    // 救援：前半段打倒看守的怪，後半段帶人走回入口
    if (s.t === 'rescue' && o.lv) {   // v18.32 開發者：當場打的救援：先把看守的怪全部打完，才帶人質慢慢走回入口；失敗時人質死掉
      const e = s.R[0] + 12; s.vicDead = o.lv.done && !o.win; s.phase = o.lv.done && o.win ? 1 : 0;
      if (s.vicDead) {   // 失敗：一半機率有路過的冒險者幫忙救走（o.saved，結算時照這個算）
        if (o.saved == null) o.saved = chance(.5); s.saved = o.saved; if (!s.vic) s.vic = [s.sx + 30, s.sy];
        if (s.saved) { s.svT = s.svT || now; const t = (now - s.svT) / 1000 * gm; if (!s.fled) { s.fled = 1; if (!wqOn(o)) /* §演-7：剩下的怪留在原地 */ alive.forEach(m => { m.fl = now; m.fd = m.x >= s.vic[0] ? 1 : -1; }); }
          if (t < 2) { s.pb = [e - 20 + (s.vic[0] - 14 - (e - 20)) * t / 2, s.sy]; s.vicMv = false; } else if (t > 2.4) { s.vicUp = 1; s.vicMv = run && s.vic[0] > e - 30; if (s.vicMv) s.vic[0] -= 20 * sdt; s.pb = [s.vic[0] - 14, s.sy]; } } }
      else stageRescue(s, h, o, now, sdt, run); }   // v21.05（演-3）
    else if (s.t === 'rescue') { s.phase = f < .5 ? 0 : 1; if (s.phase) { const k = Math.min(1, (f - .5) * 2), e = [s.R[0] + 12, s.sy]; s.vic = [s.sx + (e[0] - s.sx) * k - 14, s.sy]; } else s.vic = [s.sx + 30, s.sy]; }
    const L = o.lv; let want = 0, cap = 3;
    if (L) {   // v18.11：當場打的任務：畫面上的怪跟著真的隊伍走（正在打的那隻＋排在後面那隻）
      s.kills = L.kills; s.total = L.total; s.mobs.forEach(m => { if (m.fi != null && m.fi < L.fi && !m.kt) m.kt = now; });
      if (s.t === 'boss') { if (!s.mobs.length && !L.kills) s.mobs.push({ x:s.sx + 14, y:s.sy, ph:0, boss:1, type:s.mob, vx:0, fi:0 }); const c = L.q[0]; s.bossHp = c && !L.kills ? clamp(L.mhp / c.hp, 0, 1) : 0; }
      else if (!L.done) stagePlace(s, h, o, now, gm, run);   // v21.05（演-1）：怪一開始就站在路上
    } else {
      want = s.t === 'search' ? 0 : s.t === 'boss' ? 1 : scnWant(s, h, s.total); cap = s.t === 'boss' ? 1 : 3;
      if (s.t === 'boss') { if (!s.mobs.length && !s.kills) s.mobs.push({ x:s.sx + 14, y:s.sy, ph:0, boss:1, type:s.mob, vx:0 }); s.bossHp = lose ? 1 - Math.min(f, .86) * .75 : 1 - f; }
      else if (s.t !== 'search' && run && s.kills + alive.length < s.total && alive.length < cap && (s.kills < want || (alive.length === 0 && s.t !== 'escort')) && !(s.t === 'rescue' && s.phase) && now - (s.spT || 0) > 700) { scnSpawn(s, h, now); s.spT = now; }
    }
    // 站位：勇者兩側各排一列，最靠近的那隻走到勇者面前，後面的每隻再隔 24 排隊，不會疊在一起
    if (s.t !== 'boss' && L) stageMove(s, h, o, now, sdt, run);   // v21.05
    else if (s.t !== 'boss') [-1, 1].forEach(d => { s.mobs.filter(m => !m.kt && !m.fl && (m.x >= hx ? 1 : -1) === d).sort((a, b) => (L ? (b.fi === L.fi) - (a.fi === L.fi) : 0) || Math.abs(a.x - hx) - Math.abs(b.x - hx)).forEach((m, k) => {   // v21.02（開發者 12/9「救出迷路的小孩 這個任務有 BUG」）：正在打的那隻排最前面；原本照遠近，排第二的先擠到面前，正在打的被排到後面走不過來，整天打倒 0 隻
      const w = clamp(hx + d * (gap + 24 * k), s.R[0] + 8, s.R[2] - 8), dx = w - m.x, sp = (now - (m.born || 0) < 2500 ? 16 : 10) * (run ? sdt : 0);
      m.vx = Math.abs(dx) > .6 ? Math.sign(dx) : 0; if (m.vx) m.x += Math.sign(dx) * Math.min(Math.abs(dx), sp); }); });
    // 鎖定最近的一隻
    if (L) stageAim(s, h, o, now);   // v21.99：打最近的那隻
    const live = s.mobs.filter(m => !m.kt && !m.fl); let tg = L ? live.find(m => m.fi === L.fi) || null : live.sort((a, b) => Math.abs(a.x - hx) - Math.abs(b.x - hx))[0] || null;
    if (tg && L && s.t === 'guard' && !tg.go) tg = null;   // 守衛：還站在原地的怪不去打
    if (L && L.w && (L.endWait || L.done)) tg = null;
    s.tg = tg;
    // 每回合（約 1 秒）：勇者揮一次；進度到了這一下就打倒；越危險越常被反擊
    const reach = tg && Math.abs(Math.abs(hx - tg.x) - gap) < 6 && Math.abs(hy - (tg.y + 4)) < 6 && !(tg.born && now - tg.born < 500);
    const di = danger(ratio(h, misD(o) || 1) * compMul(o.comp)).i, rate = Math.min(.85, [.15, .45, .9][di] + (lose ? .4 : 0));
    if (!L && reach && run && !s.down && now - s.rt > (s.kills < want - 1 ? 900 : 1150)) { s.rt = now;
      const kill = s.t === 'boss' ? !lose && f >= .965 : s.kills < want, hurt = !kill && Math.random() < rate;
      s.rn = (s.rn || 0) + 1;
      // v17.45：魔王每 3～4 回合蓄力一次（越危險越常）：1.3 秒蓄力 → 衝過來反擊，傷害加倍
      if (s.t === 'boss' && !kill && s.rn % [4, 3, 3][di] === 0) { s.fx = { t:now, tg, kill:0, hurt:1, charge:1, dmg:(di + 1 + (lose ? 1 : 0)) * 2 }; s.rt = now + 1300; }
      else { s.fx = { t:now, tg, kill, hurt, dmg:di + 1 + (lose ? 1 : 0) }; if (kill) { tg.kt = now; s.kills++; s.bossKt = s.t === 'boss' ? now : 0; }
        else if (s.t !== 'boss' && (tg.hits = (tg.hits || 0) + 1) >= 5 && !hurt) { tg.fl = now + 600; tg.fd = tg.x >= hx ? 1 : -1; } } }   // v17.107：還不到該打倒的時候，被打 5 下就逃走（原本同一隻被打好幾個小時）
    // 搜尋／調查：一個點一個點找
    if (L && L.w3 && QT_WORK[o.qt]) qWkTick(s, h, o, now, sdt, run);   // §演-9-1
    else if (L && s.t === 'search') skTick(s, h, o, now, sdt, run);   // §F4-找
    else if (L && s.t === 'probe') inqTick(s, h, o, now, sdt, run);   // §F4-查（probefx.js）
    else if (s.t === 'search' || s.t === 'probe') s.found = Math.min(s.pts.length, Math.floor(Math.min(f, lose ? .7 : 1) * s.pts.length + (f >= .97 && !lose ? 1 : 0)));
    if (!L && s.t === 'search') skWork(s, h, o, now, dt, run);   // §F4-找
  } catch (e) { if (!scnErr++) console.error(e); SCN = null; }
}
const scnFxOn = (h, now, dur = 1.2) => SCN && !SCN.off && SCN.fx && h && h.act === 'mission' && now - SCN.fx.t < (SCN.fx.charge ? 2.3 : dur) * 1000 + (SCN.fx.hx ? fxDly(SCN.fx.hx) * 1000 : 0) ? SCN.fx : null;
// §C3 魔王頭上的血條：跟著跳出來的傷害數字一格一格掉，不先掉完
function scnBossBar(s, m, now){ const fx = HFX, end = clamp(s.bossHp, 0, 1), g = fx && fx.mis && fx.tg === m && fx.hits && fx.seg && fx.seg[0]; if (!g) return end;
  const age = now - fx.t, tm = fxTm(fx); if (fx.hits.every((x, i) => age >= tm[i])) return end; let v = g.mhp0; fx.hits.forEach((x, i) => { if (x.d && age >= tm[i]) v -= x.d / g.mmax; }); return clamp(v, 0, 1); }
// 任務中勇者要面向哪隻怪
function scnFoe(h, now){ const s = SCN; if (!s || s.off || !h || h.act !== 'mission') return null; const fx = scnFxOn(h, now); if (fx) return fx.tg; if (elOn('mis')) return elOn('mis');   // §C2-5 委託中跟精英怪打：臉朝著牠
  return s.tg && !s.tg.kt && Math.abs(s.tg.x - h.x) < scnGap(s) + 20 ? s.tg : null; }
// 給模擬用：勇者現在要往哪走（只影響畫面上的位置）
// v22.39（開發者 12/16「現在勇者會直接穿到下一張地圖，改成勇者在終點等候，馬車穿越他走到目的地」）：護送時他走到終點前一點停下，篷車從他身邊經過走到終點才結算
const escWaitX = s => s.p1[0] - 20, escWaitOn = (s, h) => !!(s && s.p1 && !s.back && h && h.x >= escWaitX(s) - 3);   // 他站到等的位置後，篷車可以越過他
function scnGoal(h){
  const s = SCN; if (!s || s.off || !scnOn(h)) return null;
  if (s.key !== (h.mission.id || 0) + '|' + h.mission.n) return [h.tx, h.ty, 0];   // §演-7-1（方絢 12/27「這個畫面卡住不動」）：剛做完一件、同一格就接了下一件，這時演出還是上一件的（下一次畫圖 scnTick 才換）：照剛排好的目的地走，不拿上一件的人、篷車來算要走去哪（帶人回來的那件，人已經交給 follow.js、這裡是空的，會跳錯整個停住）
  if (s.down) return [h.x, h.y, 0];
  if (s.back && s.cart) return [s.cart[0] + 42, s.cart[1], 0];
  if (s.vicDead) return [h.x, h.y, 0];   // 人質沒救成功：站在原地
  if (h.mission.lv && s.t !== 'boss' && s.t !== 'escort') { const g = stageGoal(s, h, h.mission); if (g) return g; }   // v21.05
  if (s.t === 'rescue' && h.mission.lv && !s.phase) return [s.sx + 56, s.sy + 4, 0];   // v18.32：守在人質前面，怪自己走過來   // 撤退：擋在篷車和怪物中間一起往回跑
  const tg = s.tg && !s.tg.kt && !(s.tg.born && performance.now() - s.tg.born < 400) ? s.tg : null, fx = scnFxOn(h, performance.now(), 1.1);
  if (fx && fx.kill) return [h.x, h.y, 0];   // 打倒的那隻倒下時先站著
  if (tg && Math.abs(tg.x - h.x) < 70 && !(s.t === 'escort' && s.cart && Math.abs(tg.x - (s.cart[0] + 42)) > 110)) { return [scnFightX(s, h, tg, h.mission), tg.y + 4, 1]; }   /* v22.39：遠程站遠一點 */   // v17.34：和怪物保持距離，不重疊；v17.107：護送時不離開篷車太遠
  if (s.t === 'escort') return [Math.min(escWaitX(s), s.cart[0] + (s.fav ? 16 : 42) + (s.cartWant ? 26 : 0)), s.cart[1], 0];   // v22.39：走到終點就停下來等，不再一路走到下一張地圖   // v18.29：要上路時勇者先走在前面帶路，篷車跟在後面   // v17.91：篷車比較長，勇者走在馬前面
  if (s.t === 'rescue') return s.phase ? [s.vic[0] - 12, s.vic[1] + 4, 0] : [s.sx, s.sy + 4, 0];
  if (s.t === 'guard') return [s.sx, s.sy + 4, 0];
  if (s.t === 'search') { const p = skPs(s, h.mission).find(q => !q.d); return s.rv || !p ? [h.x, s.sy + 4, 0] : [skX(s, h, h.mission, p), s.sy + 4, 0]; }   // §F4-找
  if (s.t === 'probe' && s.found < s.pts.length) { const p = s.pts[s.found]; return [p[0] - 17, s.sy + 4, 0]; }
  return [s.sx, s.sy + 4, 0];
}
// v17.91：2 像素粗線的小旗（守衛黃、考官藍），木桿＋三角旗＋白點，旗子微微飄
function scnFlag(x, y, c, now){ const w = Math.floor(now / 400) % 2; pR2(x - 1, y - 23, 4, 24, '#3f2631'); pR2(x, y - 22, 2, 22, '#bd6c4a');
  ctx.fillStyle = '#3f2631'; ctx.beginPath(); ctx.moveTo(x + 2, y - 23); ctx.lineTo(x + 15 + w, y - 18); ctx.lineTo(x + 2, y - 12); ctx.fill(); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x + 3, y - 21); ctx.lineTo(x + 12 + w, y - 18); ctx.lineTo(x + 3, y - 14); ctx.fill(); pR2(x + 5, y - 18, 2, 1, '#f4eee0'); }
// v22.05（開發者 12/15「有關於別人存在的任務」）：守衛伐木工人：旗子後面兩個工人輪流蹲下劈木頭，旁邊一截樹樁、一堆木柴；劈下去時木屑噴一下
function lumberDraw(s, now){ const y = s.sy, k1 = '#8a6a3a|wood', k2 = '#6a8a4a|wood', w1 = PXP[k1] || (PXP[k1] = { seed:'px' + k1, name:'', sex:'m', age:40, _cloth:'#8a6a3a' }), w2 = PXP[k2] || (PXP[k2] = { seed:'px' + k2, name:'', sex:'m', age:28, _cloth:'#6a8a4a' });
  const x0 = Math.round(s.sx - 30); pR2(x0 - 22, y - 6, 12, 6, '#3f2631'); pR2(x0 - 21, y - 5, 10, 5, '#a0703a'); pR2(x0 - 20, y - 6, 8, 1, '#deb650');   // 樹樁
  for (let i = 0; i < 3; i++) { pR2(x0 + 12 + i * 4, y - 3 - (i === 1 ? 3 : 0), 5, 3, '#3f2631'); pR2(x0 + 13 + i * 4, y - 2 - (i === 1 ? 3 : 0), 3, 1, '#c8964f'); }   // 木柴
  [[w1, x0 - 8, 0], [w2, x0 - 34, 650]].forEach(([p, x, off]) => { const ph = ((now + off) % 1300) / 1300, down = ph > .55 && ph < .8;
    drawSprite(ctx, p, x, y, false, now, { moving:false, left:x > x0 - 16, crouch:down, noEmo:true });
    if (down && ph < .65) { const dx = x > x0 - 16 ? -10 : 10; pR2(x + dx, y - 8, 1, 1, '#deb650'); pR2(x + dx + Math.sign(dx) * 2, y - 10, 1, 1, '#c8964f'); } }); }
// 在地圖上畫演出（勇者以外的部分）
function drawScene(now, view){
  try {
    const s = SCN; if (!s || ZONES[s.z].map !== view) return;
    if (s.off) { const h = H(), L = h.mission && h.mission.lv;   // v21.94：收工過夜時，被救的人還是要在：還沒找到＝綁在原地；找到了＝坐在原地休息
      if (s.t === 'rescue' && s.vic && L && !L.done && !s.vicDead) { const p = PXP['#59a8ff|3'] || (PXP['#59a8ff|3'] = { seed:'px#59a8ff|3', name:'', sex:'f', age:22, _cloth:'#59a8ff' }), [x, y] = s.vic.map(Math.round);
        if (!L.ph) { drawSprite(ctx, p, x, y, false, now, { moving:false, left:true, crouch:true, noEmo:true }); pR2(x - 5, y - 9, 10, 1, '#763b36'); pR2(x - 5, y - 7, 10, 1, '#763b36'); }
        else drawSprite(ctx, p, x, y, false, now, { moving:false, left:true, crouch:true, noEmo:true }); }   // 救出來了：坐在原地休息，等他明天來
      return; }
    const b0 = s.lg || s;   // §演-7：帶人走到上面的層了，路邊的東西還是在原本那層
    if (s.prop && !s.farm && b0.z <= 2 && ART.wild && (s.prop === 'field' || s.prop === 'ruins')) drawRideSpr(ctx, s.prop === 'field' ? 'field' : 'pillar', s.sx, V_ROAD - 2 + (b0.dy || 0), false);   // v17.40：新風格
    else if (s.prop && !s.farm) drawBld(ctx, s.prop, s.sx - 22, V_ROAD - 31 + (b0.dy || 0), 44, 30, 'day');   // 田、遺跡等放在路邊，不擋路
    const cfa = s.fadeT ? Math.max(0, 1 - (now - s.fadeT) / 850) : 1, ga0 = ctx.globalAlpha;   // v22.39：篷車（和坐車的朋友）到終點後淡出
    if (s.t === 'escort' && s.cart && !s.fav) { ctx.globalAlpha = ga0 * cfa; drawRideSpr(ctx, 'wagon_' + (!s.cartMv ? 0 : Math.floor(now / 170) % 4), s.cart[0], s.cart[1] + 1, !!s.back); ctx.globalAlpha = ga0; }   /* 撤退時篷車掉頭 */   // v17.91：棕馬拉的篷車
    if (s.examiner) { pxPerson(s.sx - 34, s.sy, '#3f6ea0', 2, now); scnFlag(s.sx - 26, s.sy, '#5a96dc', now); }   // 公會考官
    if (s.fav) { const n = npc(s.fav); if (n && n.alive) { const p = s.t === 'escort' && s.cart ? [s.cart[0] - 2, s.cart[1] + 2] : [s.sx - 22, b0.sy + 2]; const fa = s.t === 'escort' ? cfa : 1; ctx.globalAlpha = ga0 * fa; drawSprite(ctx, n, p[0], p[1], false, now, { moving:s.t === 'escort' && !!s.cartMv, left:false }); ctx.globalAlpha = ga0; } }   // 拜託的村民（護送到了一起淡出）
    if (s.t === 'rescue' && s.vic && !(H().dlv && H().dlv.k === 'rescue')) { const [x, y] = s.vic,   /* v22.05：開始帶人走之後改由 drawDlv 畫 */ key = '#59a8ff|3', p = PXP[key] || (PXP[key] = { seed:'px' + key, name:'', sex:'f', age:22, _cloth:'#59a8ff' });   // v17.91：Kenney 村民
      if (s.vicDead && !s.saved) drawSprite(ctx, p, x, y, true, now, { moving:false, left:true, noEmo:true });   // v18.32：沒救成功
      else if (s.vicDead && s.vicUp) drawSprite(ctx, p, x, y, false, now, { moving:!!s.vicMv, left:true, noEmo:true });   // 被路人救走
      else if (!s.phase) { drawSprite(ctx, p, x, y, false, now, { moving:false, left:true, crouch:true, noEmo:true }); if (!(H().mission && H().mission.lv && H().mission.lv.ph)) { pR2(x - 5, y - 9, 10, 1, '#763b36'); pR2(x - 5, y - 7, 10, 1, '#763b36'); }   // 坐在地上、身上兩圈繩子（已經鬆綁的不畫）
        if (Math.floor(now / 1600) % 2 === 0) emoAt('驚訝', x, y - 18, now % 1600); }
      else drawSprite(ctx, p, x, y, false, now, { moving:H().mission && H().mission.lv ? !!s.vicMv : !s.down && !S.paused, left:true, noEmo:true }); }   // 救出來：跟在勇者後面走
    if (s.t === 'rescue' && s.saved && s.pb) { const k2 = '#c8a040|5', q = PXP[k2] || (PXP[k2] = { seed:'px' + k2, name:'', sex:'m', age:30, _cloth:'#c8a040' }); drawSprite(ctx, q, s.pb[0], s.pb[1], false, now, { moving:!s.vicUp || !!s.vicMv, left:!!s.vicUp, noEmo:true }); }   // v18.32：路過的冒險者
    if (s.t === 'guard') scnFlag(s.sx + 12, s.sy, '#f7c94a', now);
    if (s.t === 'guard' && /伐木工人/.test((H().mission && H().mission.n) || '')) lumberDraw(s, now);   // v22.05：守衛伐木工人：畫兩個在砍樹的工人
    stageDraw(s, now);   // v21.05
    const h = H(), fx = scnFxOn(h, now);
    s.mobs.slice().sort((a, b) => a.y - b.y).forEach(m => { let kind = 'idle', f = Math.floor(now / (m.vx ? 150 : 240) + m.ph) % 4, dx = 0, a = 1;
      const left = m.vx && !m.kt ? m.vx < 0 : h.x < m.x, d = left ? 1 : -1;   // 走路時面向前進方向，其他時候面向勇者
      if (m.born) { a = Math.min(1, (now - m.born) / 400); if (a >= 1 && now - m.born > 2500) m.born = 0; }
      if (m.fl && now > m.fl) a = Math.max(0, 1 - Math.max(0, now - m.fl - (m.far ? 1400 : 0)) / 800);   // far＝§D6-4 衝進村子的怪跑遠一點才淡出
         // v17.107：逃走：轉身跑開、淡出
      let sq = 1, lift = 0;
      if (m.kt && m.boss) { const p = (now - m.kt - (m.kd || 0)) / 1000;   // v17.45：魔王倒下：閃三下＋抖 → 坐倒（眼睛打叉、吐舌頭）→ 淡出
        if (p > .3 && p < 1) { kind = Math.floor((p - .3) / .117) % 2 ? 'idle' : 'hurt'; f = 1; dx = d * 2 + (Math.floor(now / 50) % 2 ? 1 : -1); }
        else if (!BOSSART.has(m.type || s.mob)) { if (p >= 1 && p < 1.6) { dx = d * 2; sq = 1 - (p - 1) / .6 * .45; } else if (p >= 1.6) { kind = 'down'; f = 0; dx = d * 2; a = Math.max(0, 1 - (p - 1.6) / .9); } }   // 不是魔王的照舊
        else if (p >= 1 && p < 1.25) { kind = 'down'; f = 0; dx = d * 2; sq = 1.12 - (p - 1) / .25 * .24; }   // §C3：砰一聲坐倒，再躺一會才淡出
        else if (p >= 1.25) { kind = 'down'; f = 0; dx = d * 2; sq = p < 1.4 ? .88 + (p - 1.25) / .15 * .12 : 1; a = Math.max(0, 1 - (p - 2.1) / .5); } }
      else if (m.kt) { const p = (now - m.kt) / 1000;   // 被打倒：命中閃白、擊退、壓扁淡出（和野外打怪一樣）
        const q = ffKt(m, now, d);   // §D1-5
        if (q !== undefined) { if (!q) a = 0; else { kind = q.kind; f = q.f; dx = q.dx; lift = q.lift || 0; sq = q.sq ?? 1; a = q.a ?? 1; } }
        else if (p > .3 && p < .45) { kind = 'hurt'; f = 1; dx = d * 2; } else if (p >= .45) { kind = 'down'; f = 0; dx = d * 3; a = Math.max(0, 1 - (p - .45) / .65); } }
      else if (fx && fx.tg === m && fx.charge) { const p = Math.max(0, now - fx.t) / 1000;   // v17.45：蓄力 → 反擊
        if (p < 1.3) { dx = d * Math.round(2 * Math.min(1, p * 3)); kind = Math.floor(now / 100) % 2 ? 'glow' : 'wind'; f = Math.floor(now / 125) % 2 ? 1 : 0;
          const gc = m.type === 'abyss' || s.mob === 'abyss' ? '192,48,42' : '170,80,255', r = monHalf(m.type || s.mob) + 4 + Math.sin(now / 70) * 2;
          ctx.fillStyle = `rgba(${gc},${.25 + .3 * p})`; ctx.beginPath(); ctx.ellipse(m.x + dx, m.y + 4, r, 4.5, 0, 0, 7); ctx.fill();
          ctx.fillStyle = m.type === 'abyss' || s.mob === 'abyss' ? '#ff9a8a' : '#dcaaff';
          for (let i = 0; i < 6; i++) { const ang = i * 1.05 + now / 330, rr = 20 * (1 - ((p * 3 + i / 6) % 1)); ctx.fillRect(m.x + dx + Math.cos(ang) * rr - .5, m.y - 8 + Math.sin(ang) * rr * .6 - .5, 1, 1); }
        }
        else if (p < 2.2) { kind = 'attack'; f = Math.floor((p - 1.3) / .1) % 4; dx = -d * [0, 6, 10, 10, 8, 5, 3, 1, 0][Math.min(8, Math.floor((p - 1.3) / .1))]; } }
      else if (s.mobs.length && h.mission && h.mission.lv && (!fx || fx.hx)) { const q = ffMon(m, now, left); if (q) { kind = q.kind; f = q.f; dx = q.dx; } else if (m.boss && BOSSART.has(m.type) && (ffWind(m, now) ?? BOSSART.winding(h))) { kind = Math.floor(now / 140) % 2 ? 'glow' : 'wind'; f = Math.floor(now / 160) % 4; } }   // §D1-5、§C3
      else if (fx && fx.tg === m) { const hx2 = fx.hx, p = Math.max(0, now - fx.t) / 1000 - (hx2 ? fxDly(hx2) : 0), ha = hx2 ? fxHitAge(hx2, now) / 1000 : p;   // v18.12：當場打的任務，跟著每一下閃
        if (hx2 ? ha > .18 && ha < .43 : p > .3 && p < .55) { kind = 'hurt'; f = (hx2 ? ha < .3 : p < .42) ? 1 : 0; dx = d * 2; }
        else if (fx.hurt && p > .65 && p < .9) { kind = 'attack'; f = Math.min(2, Math.floor((p - .65) / .08)); } }
      if (m.bite && !m.kt && kind === 'idle') { kind = 'attack'; f = Math.floor(now / 160) % 3; }   // v21.05：在啃農田／打被保護的人
      if (a <= 0) return;
      if (m.hd) hdDraw(m, m.x + dx, a, kind, f, left, sq, lift);   // §D6-2
      else { ctx.globalAlpha = a; drawMonster(ctx, m.type || s.mob, m.x + dx, m.y + 4, kind, f, !!(s.elite && m.boss), left, m.ph, sq, lift); } ctx.globalAlpha = 1; });
    if (s.w && H().mission && H().mission.lv && H().mission.lv.w2) s.mobs.forEach(m => { if (m.go && m.lureT && !m.kt && now >= m.lureT && now - m.lureT < 1100) emoAt('驚訝', m.x, m.y + 4 - monH(m.type || s.mob) - 2, now - m.lureT); });   // §演-8：衝過來的那一波頭上冒驚嘆號
    else if (s.t === 'guard' && (s.prop === 'field' || s.farm)) s.mobs.forEach(m => { if (m.lureT && !m.kt && now - m.lureT < 1600) emoAt('戀愛', m.x, m.y + 4 - monH(m.type || s.mob) - 2, now - m.lureT); });   // v22.46：被農田吸引的那隻頭上冒愛心
    if (s.t === 'boss' && s.mobs[0] && (!s.mobs[0].kt || now < s.mobs[0].kt + (s.mobs[0].kd || 0) + 500)) { const m = s.mobs[0], w = BOSSART.has(s.mob) ? 44 : 28, by = m.y + 4 - monH(s.mob) - 5, v = scnBossBar(s, m, now); s.barW = Math.max(v, (s.barW ?? v) - Math.max(.003, ((s.barW ?? v) - v) * .08));
      ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(m.x - w / 2, by, w, 3); ctx.fillStyle = '#ffffff'; ctx.fillRect(m.x - w / 2, by, w * s.barW, 3); ctx.fillStyle = '#ff7b7b'; ctx.fillRect(m.x - w / 2, by, w * v, 3);   // v17.45：血條在頭上，寬 28
      if (fx && fx.charge && fx.tg === m && now - fx.t < 1300) { ctx.font = fz(10) + 'px Cubic11, sans-serif'; ctx.fillStyle = 'rgba(16,20,30,.8)'; ctx.fillText('!', m.x - 1, by - 2); ctx.fillStyle = '#ff5a5a'; ctx.fillText('!', m.x - 2, by - 3); } }   // 蓄力時頭上的「！」
    if (s.bossKt && s.mobs[0] && s.mobs[0].kt) { const m = s.mobs[0], p = (now - s.bossKt - (m.kd || 0)) / 1000; if (p > 1.6 && p < 2.7) { ctx.globalAlpha = Math.min(1, (2.7 - p) / .3); nameTag(ctx, '打倒了！', m.x, m.y - (BOSSART.has(s.mob) ? 56 : 14) - Math.min(4, (p - 1.6) * 10), 'hero'); ctx.globalAlpha = 1; } }
  } catch (e) { if (!scnErr++) console.error(e); }
}
// 勇者腳下的血條、被打中的傷害數字（進度數字在下方狀態列）
function drawScnHero(now, hx, hy){
  try {
    const s = SCN, h = H(); if (!s || s.off) return;
    if (h.mission.lv) { const fx = hfxOn(h, now), hp = fx && fx.hurt && Math.max(0, now - fx.t) < fxTook(fx) ? fx.hp0 : h.hp;   // v18.11：當場打的任務：真的血條＋魔力條（和野外一樣）
      ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(hx - 12, hy + 4, 24, 3); ctx.fillStyle = hp <= .25 && Math.floor(performance.now() / 300) % 2 ? '#ffffff' : '#ff5a4a' /* v22.84（開發者 12/20「勇者下面的綠條也改為紅色」「血很少閃」）：血條紅、魔力條藍；剩不到四分之一紅白閃 */; ctx.fillRect(hx - 12, hy + 4, 24 * clamp(hp, 0, 1), 3);
      mpBar(h, hx, hy); return; }
    const lose = h.mission.win === 0, di = danger(ratio(h, misD(h.mission) || 1) * compMul(h.mission.comp)).i, fx = scnFxOn(h, now);
    let hp = lose ? 1 - .9 * Math.min(s.f / .86, 1) : 1 - .35 * s.f * di / 2;
    const hT = fx && fx.charge ? 1450 : 720;
    if (fx && fx.hurt && now - fx.t < hT) hp += fx.charge ? .08 : .04;   // 血條等怪物打到才掉
    ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(hx - 12, hy + 4, 24, 3); ctx.fillStyle = hp <= .25 && Math.floor(performance.now() / 300) % 2 ? '#ffffff' : '#ff5a4a' /* v22.84（開發者 12/20「勇者下面的綠條也改為紅色」「血很少閃」）：血條紅、魔力條藍；剩不到四分之一紅白閃 */; ctx.fillRect(hx - 12, hy + 4, 24 * clamp(hp, 0, 1), 3);
    if (fx && fx.hurt) { const k = (now - fx.t - hT) / 700; if (k >= 0 && k < 1) { ctx.globalAlpha = 1 - k; ctx.fillStyle = '#ff7b7b'; ctx.font = fz(fx.charge ? 12 : 9) + 'px Cubic11, sans-serif'; ctx.fillText('-' + fx.dmg, hx + 6, hy - 20 - k * 10); ctx.globalAlpha = 1; } }
  } catch (e) { if (!scnErr++) console.error(e); }
}
// 地圖下方的任務小卡（螢幕座標，畫在夜色之後）
// 村子裡的事務所任務：在街上演
function drawVilShow(now){
  try {
    const h = H(); if (h.act !== 'mission' || !h.mission || !MSPOT_B[h.mission.ag] || heroMap(h) !== 'vil' || mPhase(h) !== 'slot') return;
    const ag = h.mission.ag, bx = VD[MSPOT_B[ag]];
    const person = (x, y, c, k) => { const b = Math.round(Math.sin(now / 260 + k) * 1); ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(x - 3, y, 7, 1); ctx.fillStyle = c; ctx.fillRect(x - 3, y - 7 + b, 6, 7); ctx.fillStyle = ['#e8b98a', '#c8966a', '#f0c8a0'][k % 3]; ctx.fillRect(x - 2, y - 11 + b, 5, 4); ctx.fillStyle = ['#4a2a1a', '#2a2a30', '#8a5a2a', '#c8a040'][k % 4]; ctx.fillRect(x - 2, y - 12 + b, 5, 2); };
    const cols = ['#c0563f', '#3f6ea0', '#5a9a5a', '#c87aa0', '#d8a02e', '#7a6ac0'];
    if (ag === 'endorse' || ag === 'variety' || ag === 'meet') plazaShow(now, ag);   // v17.51
    if (ag === 'arena' || ag === 'coach') { ctx.save(); ctx.translate(0, VOFF[VT.arena] || 0); arenaShow(now, ag); ctx.restore(); }   // 鬥技場在上層：對手、觀眾畫在那一層（原本畫到最下面大街，他對著空氣打）
    if (ag === 'charity') plazaShow(now, 'charity');
    if (ag === 'smith') smithShow(now);
  } catch (e) { if (!scnErr++) console.error(e); }
}
// 演出用的小東西
Object.assign(BLD_ART, {
  field(P){ const { W, H } = P; for (let r = 0; r < 5; r++) { const y = 6 + r * 5; P.rect(1, y, W - 2, y + 2, '#8a6a3a'); for (let x = 3; x < W - 3; x += 4) { P.set(x, y - 1, '#6fbf5a'); P.set(x, y - 2, '#4f9a3a'); } } P.rect(0, 2, 0, H - 1, '#a8875e'); P.rect(W - 1, 2, W - 1, H - 1, '#a8875e'); for (let x = 0; x < W; x += 5) P.set(x, 2, '#a8875e'); },
  ruins(P){ const { W, H } = P; P.rect(4, 8, 10, H - 1, '#b0a890'); P.rect(4, 6, 11, 8, '#c8c0a8'); P.rect(W - 12, 16, W - 6, H - 1, '#b0a890'); P.rect(W - 13, 14, W - 5, 16, '#c8c0a8'); P.rect(16, H - 6, 30, H - 1, '#9a9280'); P.set(20, H - 7, '#9a9280'); P.rect(6, 12, 6, 16, '#8a8270'); P.set(W - 9, 20, '#8a8270'); },
  wreck(P){ const { W, H } = P; P.poly([[2, H - 12], [W - 3, H - 16], [W - 8, H - 2], [6, H - 2]], '#7a5a3a'); P.rect(6, H - 9, W - 9, H - 9, '#5a3a22'); P.rect(Math.round(W / 2), 2, Math.round(W / 2) + 1, H - 14, '#5a4a3a'); P.poly([[Math.round(W / 2) + 2, 4], [Math.round(W / 2) + 12, 10], [Math.round(W / 2) + 2, 14]], '#d8d0c0'); },
  cart(P){ const { W, H } = P; P.rect(2, 3, W - 3, H - 7, '#a8784a'); P.rect(2, 3, W - 3, 4, '#c89a5a'); P.rect(4, 0, W - 5, 2, '#e8dcc0'); P.ell(6, H - 4, 3, 3, '#5a4a3a'); P.ell(W - 7, H - 4, 3, 3, '#5a4a3a'); P.set(6, H - 4, '#c8b090'); P.set(W - 7, H - 4, '#c8b090'); },
  sign(P){ const { W, H } = P; P.rect(2, 0, W - 3, H - 6, '#f2e2b0'); P.rect(2, 0, W - 3, 1, '#c89a5a'); P.ell(W / 2 - .5, (H - 6) / 2, 3, 3, '#f2c14e'); P.set(W / 2 - 1, (H - 6) / 2 - 1, '#fff6d0'); P.rect(4, H - 6, 4, H - 1, '#6a4428'); P.rect(W - 5, H - 6, W - 5, H - 1, '#6a4428'); },
});
// v17.110：泡泡貼在頭頂正上方（y＝尖角的底），長句換行（tone.js toneLay），不再截斷
const vOff = (x, y) => x < -6 || x > 366 || y < 0 || y > SH + 20;
// §K-順-7（方絢 12/30「修」）：泡泡下面的尖角。尖角不是長方形，字那一層原本不知道它蓋到哪，壓到名牌時名牌的字會穿出來 → 在字那一層照樣塗一次
function pxTri(c, x1, y1, x2, y2, x3, y3){ const f = g => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.closePath(); g.fill(); }; f(c); if (c.pxAtop) c.pxAtop(f); }
function drawBubble(t, x, y, who){ if (V.look && vOff(x, y)) return;   // v19.39（定案草圖 01-01 小事）：白底、3 點深色粗框、方角、下面尖角也描邊；字用粉圓 13（約手機 14 點）
  const TP = bubPlan(t, who), tMs = bubType(t, who, TP), TL = toneLay(ctx, TP, 150);   // 字一個一個跑出來（方絢 12/20「講話時噠噠噠」）：框先照整句（含放大的字）的大小畫好，字照語氣露出來（§K總-10-11，tone.js）
  ctx.font = '13px GenSen, Cubic11, sans-serif';
  const O = 2.6, w = TL.w + 22, hh = 12 + TL.h, bx = Math.round(clamp(x - w / 2, 3, 357 - w)), by = Math.round(y - 7 - hh), tx = clamp(x, bx + 12, bx + w - 12);
  if (BUB_R.length > 8) BUB_R.length = 0; BUB_R.push({ y:by, h:hh, x:bx, w });   // v20.84：記下這一格泡泡在哪，「今天收工」字卡避開
  ctx.fillStyle = 'rgba(63,38,49,.35)'; ctx.fillRect(bx + 2, by + hh + 1, w - 2, 2.5);
  ctx.fillStyle = '#3f2631'; ctx.fillRect(bx, by, w, hh); pxTri(ctx, tx - 6 - O, by + hh - 1, tx + 6 + O, by + hh - 1, tx, y + O * .6);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(bx + O, by + O, w - 2 * O, hh - 2 * O); pxTri(ctx, tx - 6, by + hh - O - .5, tx + 6, by + hh - O - .5, tx, y - O * .8);
  ctx.fillStyle = '#3f2631'; tonePaint(ctx, TP, tMs, bx + 11, by + 6, 150);
}
// 打字：每句記下開始的時間；每個字多快、多大照語氣（tone.js tonePlan）；每露出一個字（標點、「……」不算）響一聲講話聲（sfx.js sfxTalk）；兩秒沒畫到的句子忘掉，下次出來重打
const BUB_TW = new Map();
// 勇者的話最多跑 6 秒（留的時間會跟著補）；村民、路人最多 1.6 秒，他們說話留的時間不用跟著改（檢查員 12/20）
const BUB_GRIEF = new Set();   // 整句都算難過的話（家裡出事那幾句，home_letter.js famTalk）
const bubPlan = (t, who) => tonePlan(t, who, { cap:who && who === H() ? 6000 : 1600, tn:who && who === H() && BUB_GRIEF.has(t) ? 'sad' : undefined });
// 一段話切成幾個泡泡：記下是第幾個、整段難不難過；旁邊的人等整段說完才反應（§K總-10-12）
const BUB_PART = new Map();
function bubPart(L){ if (L.length < 2) { BUB_PART.delete(L[0]); return L; } if (BUB_PART.size > 60) BUB_PART.clear(); const h = H(), sad = L.some(x => bubPlan(x, h).sad); L.forEach((x, i) => BUB_PART.set(x, { i, last:i === L.length - 1, sad })); return L; }
const bubSad = (t, h) => { const p = BUB_PART.get(t); return p ? p.last && p.sad : bubPlan(t, h).sad; };
const bubMore = () => { const p = BUB_PART.get(BUB.lt), q = BUB_PART.get(BUB.q[0]); return !!p && !p.last && !!q && q.i === p.i + 1; };   // 這一段還沒說完
function bubType(t, who, P){ const now = performance.now(), key = (who && who.name || who || '') + '|' + t; let r = BUB_TW.get(key);   // 誰說的也算進去：兩個人講同一句各跑各的
  if (!r || now - r.seen > 2000) { r = { at:now, k:0 }; BUB_TW.set(key, r); } r.seen = now;
  const ms = now - r.at, k = toneAt(P, ms); if (k > r.k) { r.k = k; toneTalk(P, k - 1, who); }
  if (BUB_TW.size > 12) for (const [kk, v] of BUB_TW) if (now - v.seen > 2000) BUB_TW.delete(kk);
  return ms; }
// v19.0：資訊牌左上角的經紀人頭像（H1 經紀人人物做進來前先用固定的樣子）
const ME_LOOK = { id:'me', seed:'me', name:'', sex:'f', role:'villager', age:28, hex:{ H:60, E:50, X:60, A:60, C:60, O:50 } };
function drawMe(c){ if (!c || drawMe.ok) return; try { const g = c.getContext('2d'); alFace(g, 32); drawMe.ok = 1; } catch (e) {} }
function drawFace(c, force, roomy){
  if (!c) return; const h = H(); if (!h) return;
  const e = typeof force === 'string' ? force : force === -1 ? 'nervous' : exprOf(h);
  const N = roomy ? 48 : 32, fy = roomy ? 16 : 0;   // v17.48：roomy（大事件的大頭像）：臉放左下、表情泡泡放右上，不蓋到臉
  if (c.width !== N) { c.width = N; c.height = N; }
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, N, N); g.drawImage(kenCrop(h, e), KEN_OX, KEN_OY + 1, 16, 16, 0, fy, 32, 32);
  const nm = e !== 'normal' && EMO_OF[e]; if (nm) { const s = emoStrip(nm); if (s) { const i = s.e.n > 1 ? ART_STILL(s) : 0; g.drawImage(s.cv, i * s.e.w, 0, s.e.w, s.e.h, N - s.e.w, 0, s.e.w, s.e.h); } }
}
// 靜態代表格：非透明像素最多的那一格（動畫的第一格常是空的）
function ART_STILL(s){ if (s.still != null) return s.still; const g = s.cv.getContext('2d'); let best = 0, bn = -1; for (let i = 0; i < s.e.n; i++) { const d = g.getImageData(i * s.e.w, 0, s.e.w, s.e.h).data; let n = 0; for (let k = 0; k < d.length; k += 4) if (d[k + 3] && (d[k] < 240 || d[k + 1] < 240)) n++; if (n > bn) { bn = n; best = i; } } return s.still = best; }
function drawLying(c){ if (!c) return; const g = c.getContext('2d'); g.fillStyle = '#a9a59e'; g.fillRect(1, 3, 6, 6); g.fillStyle = '#55524c'; g.fillRect(0, 2, 3, 8); g.fillStyle = '#7e8a88'; g.fillRect(7, 3, 9, 7); g.fillStyle = '#5a5650'; g.fillRect(16, 4, 6, 2); g.fillRect(16, 7, 6, 2); g.fillStyle = '#2a2826'; g.fillRect(10, 10, 8, 1); }


// v22.35（開發者 12/16「鐵匠鋪的畫風跟目前不同」選甲）：新鐵匠鋪樓下爐口（圖上 21～25、49～52 格）的火三格輪流跳，旁邊牆上映一點火光
function smithFire(ix, iy, now){ const f = Math.floor(now / 140) % 3, P = [['#fff4b0', '#ffe066', '#ff9a2e', '#e85a24'], ['#ffe066', '#fff4b0', '#ffe066', '#ff9a2e'], ['#ff9a2e', '#ffe066', '#fff4b0', '#ffe066']][f], tips = [[0, 2, 4], [1, 3], [0, 2, 3, 4]][f];
  ctx.fillStyle = '#3a221c'; ctx.fillRect(ix + 21, iy + 49, 5, 1); ctx.fillStyle = P[1]; tips.forEach(k => ctx.fillRect(ix + 21 + k, iy + 49, 1, 1));
  ctx.fillStyle = P[2]; ctx.fillRect(ix + 21, iy + 50, 5, 1); ctx.fillStyle = P[0]; ctx.fillRect(ix + 22 + (f % 2), iy + 51, 3, 1); ctx.fillStyle = P[3]; ctx.fillRect(ix + 21, iy + 51, 1, 1); ctx.fillRect(ix + 25, iy + 51, 1, 1);
  ctx.fillStyle = '#fff4b0'; ctx.fillRect(ix + 21, iy + 52, 5, 1); ctx.save(); ctx.globalAlpha = .25 + .1 * f; ctx.fillStyle = '#ff9a2e'; ctx.fillRect(ix + 29, iy + 48, 2, 6); ctx.restore(); }

// ================= v17.29：回饋特效（點點英雄式：跳字往上飄、Lv UP 橫幅、星星、光圈） =================　§K2
const FX_OF1 = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1], [0, 2]], FX_OF2 = []; for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 3; dy++) if (Math.abs(dx) + Math.abs(dy) <= 3) FX_OF2.push([dx, dy]);
function fxText(t, x, y, col, size, thick){   // thick：v22.35 浮出提示沒有底了，字描粗一點才看得清
  ctx.font = `${size}px Cubic11, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#3b2616';
  for (const [dx, dy] of (thick ? FX_OF2 : FX_OF1)) ctx.fillText(t, Math.round(x) + dx, Math.round(y) + dy);
  ctx.fillStyle = col; ctx.fillText(t, Math.round(x), Math.round(y)); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
}
// v22.21（開發者 12/16）：他自己買東西 → 頭上一顆一顆彈出小牌子「藥水圖示 +幾」…「金幣圖示 -幾」
// 每顆：彈出（放大一下再縮回）→ 慢慢往上飄 → 最後一起淡掉；藥水那顆冒一下小星星，金幣那顆先轉一圈、底下掉兩個小金幣（錢出去了）
// v22.35（開發者 12/16「浮出來的畫風也不同，不長方格底，但可以邊框不同顏色來凸顯物品」選甲）：拿掉深色長方形底；圖示沿著形狀描一圈彩色邊（拿到＝綠、花掉＝紅），外面再一圈深色；數字直接浮著、深色描粗邊
const BUY_SIL = {}; function buySil(im, col){ const k = im.src.length + ':' + im.src.slice(-40) + col; let c = BUY_SIL[k]; if (c) return c; c = BUY_SIL[k] = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const q = c.getContext('2d'); q.drawImage(im, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, c.width, c.height); return c; }
const BUY_RING = { good:'#6fd35a', bad:'#ff6a52' };
const buySz = it => it.src ? [16, 16] : it.ic && ART.ui && ART.ui[it.ic] || null;   // §E1-2-1：src＝素材、寶箱那種直接給圖的
const BUY_IM = {}; function buySrc(s){ let im = BUY_IM[s]; if (!im) { im = BUY_IM[s] = new Image(); im.src = s; } return im.complete && im.naturalWidth ? [im, 16, 16] : null; }
function buyImg(n){ const u = ART.ui && ART.ui[n]; if (!u) return null; let im = BUY_IM[n]; if (!im) { im = BUY_IM[n] = new Image(); im.src = u[2]; } return im.complete && im.naturalWidth ? [im, u[0], u[1]] : null; }
let BUY_DRAW = [], BUY_BT = null;   // 這一格要畫的牌子、他說話泡泡的上緣（沒泡泡＝null）
function drawBuyLayer(now){ BUY_DRAW.forEach(([f, sx, sy, a]) => { if (f.ln == null) { const L = BUY_DRAW.map(q => q[0].ln); f.ln = 0; while (L.includes(f.ln)) f.ln++; }   /* 進倉庫、買東西兩組同時在：後來的往上一排 */ ctx.save(); drawBuyFx(f, now, sx, sy, a, BUY_BT); ctx.restore(); }); }
function drawBuyFx(f, now, sx, sy, a, bt){
  const ms = now - f.t, H = 20, gap = 8, zz = typeof cam !== 'undefined' && cam.z ? cam.z : 1; ctx.font = '12px Cubic11, sans-serif';
  const W = f.items.map(it => { const u = buySz(it); return (u ? u[0] + 4 : ctx.measureText(it.nm || '').width + 2) + 3 + ctx.measureText(it.t).width + 2; });
  const tw = W.reduce((s, w) => s + w, 0) + gap * (W.length - 1); let x = clamp(sx, tw / 2 + 6, 354 - tw / 2) - tw / 2;
  const fade = a > .78 ? (1 - a) / .22 : 1;
  f.items.forEach((it, j) => { const w = W[j], t0 = j * 220, e = ms - t0, cx = x + w / 2; x += w + gap; if (e < 0) return;
    const p = Math.min(1, e / 280), pop = p < .6 ? .3 + p / .6 * .95 : 1.25 - (p - .6) / .4 * .25;
    const rise = Math.min(1, e / (f.dur - t0)) * 22, y = Math.round(Math.max(4, Math.min(sy - 28 * zz - 8, bt != null ? bt - 6 : 1e9) - H - (f.ln || 0) * 46 /* 牌子高 20、會往上飄 22 */ - rise)), x0 = Math.round(cx - w / 2);
    ctx.save(); ctx.globalAlpha = fade * Math.min(1, e / 120); ctx.translate(cx, y + H / 2); ctx.scale(pop, pop); ctx.translate(-cx, -(y + H / 2));
    // 沒有底：圖示描彩色邊（深色一圈在最外面），數字描粗邊
    let ix = x0 + 2; const I = it.src ? buySrc(it.src) : it.ic ? buyImg(it.ic) : null;
    if (I) { const [im, iw, ih] = I, spin = it.ic === '金幣' && e < 560 ? Math.max(.15, Math.abs(Math.cos(e / 560 * Math.PI * 2))) : 1, iy = Math.round(y + (H - ih) / 2), dk = buySil(im, '#3b2616'), cl = buySil(im, f.wk != null ? '#3b2616' /* §E1-2-1 v23.14（細跑第 10 條，方絢 12/23）：進倉庫的東西整圈深色粗邊，不描亮綠 */ : BUY_RING[it.bad ? 'bad' : 'good']);
      ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(ix + iw / 2, 0); ctx.scale(spin, 1); const ox = -iw / 2;
      if (f.wk == null) for (let dx = -3; dx <= 3; dx++) for (let dy = -3; dy <= 3; dy++) if (Math.max(Math.abs(dx), Math.abs(dy)) === 3 && Math.abs(dx) + Math.abs(dy) < 6) ctx.drawImage(dk, ox + dx, iy + dy, iw, ih);
      for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 2; dy++) if ((dx || dy) && Math.abs(dx) + Math.abs(dy) <= 3) ctx.drawImage(cl, ox + dx, iy + dy, iw, ih);
      ctx.drawImage(im, ox, iy, iw, ih); ctx.restore(); ix += iw + 2; }
    else if (it.nm) { fxText(it.nm, ix + ctx.measureText(it.nm).width / 2, y + H / 2 + 1, '#fff6d8', 12, 1); ix += ctx.measureText(it.nm).width; }
    fxText(it.t, ix + 3 + ctx.measureText(it.t).width / 2, y + H / 2 + 1, it.bad ? '#ff9a84' : '#9dff86', 12, 1);
    ctx.restore();
    // 藥水：右上角冒一下小星星
    if (!it.bad && e > 80 && e < 520 && Math.floor(e / 110) % 2 === 0) { ctx.save(); ctx.globalAlpha = fade; ctx.fillStyle = '#fff6a8'; const qx = x0 + (buySz(it) ? buySz(it)[0] + 3 : w - 1), qy = y - 3; ctx.fillRect(qx - 1, qy - 4, 2, 8); ctx.fillRect(qx - 4, qy - 1, 8, 2); ctx.restore(); }
    // 金幣：底下掉兩個小金幣，越掉越淡
    if (it.bad && e > 160 && e < 900) for (let k = 0; k < 2; k++) { const d = (e - 160 - k * 140) / 600; if (d < 0 || d > 1) continue;
      const qx = Math.round(x0 + 9 + k * 7 + d * (k ? 5 : -4)), qy = Math.round(y + H + 3 + d * d * 26); ctx.save(); ctx.globalAlpha = fade * (1 - d);
      ctx.fillStyle = '#3b2616'; ctx.fillRect(qx - 3, qy - 3, 6, 6); ctx.fillStyle = '#ffd34d'; ctx.fillRect(qx - 2, qy - 2, 4, 4); ctx.fillStyle = '#fff3a0'; ctx.fillRect(qx - 2, qy - 2, 2, 2); ctx.restore(); }
  }); }
function drawFx(now, h, hm, view){
  BUY_DRAW.length = 0; BUY_BT = null;
  if (!FXQ.length) return;
  let sx = 180, sy = SH * .5, vis = 0;
  try { if (hm === view && h.alpha > 0 && !heroHidden(h)) { vis = 1; const [hx1, hy1] = view === 'vil' ? arPos(h) : [h.x, h.y]; sx = 180 + (hx1 - cam.x) * cam.z; sy = SH / 2 + (hy1 - cam.y) * cam.z; }
    else if (view === 'vil' && typeof VRAID !== 'undefined' && VRAID && ['fight', 'win', 'down'].includes(VRAID.ph)) { vis = 1; sx = 180 + (rdX(VRAID) - cam.x) * cam.z; sy = SH / 2 + (V_WALK - cam.y) * cam.z; } } catch (e) {}   // §I4-7-1：守村時他是另外畫的，字冒在畫出來的他頭上
  if (V.look && vOff(sx, sy)) { for (let i = FXQ.length - 1; i >= 0; i--) { const f = FXQ[i]; if (f.kind === 'buy') { f.t0 = f.t0 || f.t; if (now - f.t0 < 90000) { f.t = now; continue; } } if (now - f.t >= f.dur) FXQ.splice(i, 1); } return; }   // v21.60：他不在畫面裡，升級、加錢的字不要冒在別棟房子上
  sx = clamp(sx, 50, 310); sy = clamp(sy, 70, SH - 20);
  ctx.save();
  for (let i = FXQ.length - 1; i >= 0; i--) {
    if (FXQ[i].kind === 'buy' && now < FXQ[i].t) FXQ[i].t = now;   // v22.21 試跑：畫面這一格的時間比 buyFx 記下的還早一點，不然算出負的就被當成過期丟掉
    if (FXQ[i].kind === 'buy' && !vis) { const f = FXQ[i]; f.t0 = f.t0 || f.t; if (now - f.t0 < 90000) { f.t = now; continue; } }   // 買東西的牌子：他在屋裡看不到就先留著，等他出來再彈（最多等一分半）
    if (FXQ[i].wk != null) { const f = FXQ[i]; if (f.wk !== dk() || hm !== 'vil') { FXQ.splice(i, 1); continue; }   // §E1-2-1：進倉庫的東西：「委託完成」大牌子還在、或他進屋了，先停在演到的地方，之後接著演（3 倍、10 倍他很快就進屋）
      if (V.inside || turnBag() /* §F4-序：看板、布條、說話都結束才輪到 */ || RES && now - RES.t < 4200) { if (f.hz == null) f.hz = Math.max(0, now - f.t); f.t0 = f.t0 || now; if (now - f.t0 < 90000) f.t = now - f.hz; else FXQ.splice(i, 1);   /* 等太久就不演了 */ continue; } f.hz = null; }
    const f = FXQ[i], a = (now - f.t) / f.dur;
    if (a >= 1 || a < 0) { FXQ.splice(i, 1); continue; }
    if (f.kind === 'lv') {
      // 腳下光圈（一格一格往外擴）
      const rr = 10 + Math.floor(a * 6) * 4; ctx.globalAlpha = Math.max(0, 1 - a * 1.2); ctx.strokeStyle = '#ffe14d'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(sx, sy + 2, rr * 1.6, rr * .5, 0, 0, Math.PI * 2); ctx.stroke();
      // 星星
      ctx.globalAlpha = 1; ctx.fillStyle = '#fff6a8';
      for (let k = 0; k < 6; k++) { const ang = k * 1.05 + 0.4, d = 22 + (k % 3) * 9, on = Math.floor(now / 140 + k) % 2;
        if (!on || a > .85) continue; const x = Math.round(sx + Math.cos(ang) * d * 1.3), y = Math.round(sy - 34 + Math.sin(ang) * d * .8);
        ctx.fillRect(x - 1, y - 4, 2, 8); ctx.fillRect(x - 4, y - 1, 8, 2); }
      // 橫幅：先彈一下，最後淡掉
      const pop = a < .08 ? 1.25 : a < .14 ? .95 : 1, y = sy - 76 - Math.min(a, .2) * 30, w = 78 * pop, hh = 22 * pop;
      ctx.globalAlpha = a > .8 ? (1 - a) / .2 : 1;
      ctx.fillStyle = 'rgba(255,214,90,.35)'; ctx.fillRect(sx - w / 2 - 6, y - hh / 2 - 6, w + 12, hh + 12);
      ctx.fillStyle = '#4a2f1b'; ctx.fillRect(sx - w / 2 - 2, y - hh / 2 - 2, w + 4, hh + 4);
      ctx.fillStyle = '#e0582a'; ctx.fillRect(sx - w / 2, y - hh / 2, w, hh); ctx.fillStyle = '#ff9d2e'; ctx.fillRect(sx - w / 2, y - hh / 2, w, hh / 2);
      ctx.fillStyle = '#ffe14d'; ctx.fillRect(sx - w / 2, y - hh / 2, w, 2);
      fxText('Lv UP!', sx, y + 1, '#fff', Math.round(15 * pop));
    } else if (f.kind === 'buy') { if (vis) BUY_DRAW.push([f, sx, sy - (f.items[0].src && view === 'vil' && hsMount(h) ? 10 * cam.z : 0) /* 騎馬時人比較高 */, a]);   /* 先記下來，等夜色、泡泡畫完再畫（drawBuyLayer）；他在屋裡、不在這張圖上就不畫 */
  } else {
      const col = f.kind === 'fame' ? '#9fd0ff' : f.kind === 'bad' ? '#ff7a6a' : '#ffe14d';
      const x = sx + 18 + (f.n - 1) * 14, y0 = sy - 40 - f.n * 14 - Math.min(a, .6) / .6 * 22, top = Math.max(...FXQ.filter(q => q.kind !== 'lv' && q.kind !== 'buy').map(q => q.n)), want = SKBOX && performance.now() - SKBOX_T < 60 ? Math.max(0, SKBOX[3] + 9 + (top - f.n) * 14 - y0) : 0;
      f.dn = f.dn == null ? want : f.dn + (want - f.dn) * .15; const y = y0 + f.dn;   /* §D2-畫 招式牌亮著時停在牌子下面，不蓋住招式名；慢慢讓、慢慢回，不會跳一下 */
      ctx.globalAlpha = a > .7 ? (1 - a) / .3 : 1;
      fxText(f.text, x, y, col, 12);
    }
  }
  ctx.restore();
}
