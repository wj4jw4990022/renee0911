// §K總-10-11　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · tone.js：台詞的字有語氣（方絢 12/25「第一個哈比其他字體都還要大，可能帶一點點微顫抖」「很難過的事情，會放慢說的速度」「點點點表示沉默」）
//   tonePlan(句子, 誰說的, 選項) 把一句話拆成一段一段，每段自己判斷語氣，算好每個字幾毫秒後出來、多大、怎麼動；只在畫面上用，不存檔、不改台詞
//   語氣：norm 平常、laugh 大笑、shout 大喊、sad 難過、fear 害怕、angry 生氣、glad 開心（嘿嘿嘿嘿一個一個跳）、tired 累、low 小聲（括號裡的話）、shy 害羞心虛（越說越小）；「——」＝話說到一半吞回去，停一下才改口
//   選項 o：nar 旁白（不自動判斷）、tn 指定語氣（'sad'，或 { k:'sad', at:'從這幾個字開始' }，'norm'＝不要自動判斷）、hint:'sad' 正在談難過的事、cap 最多幾毫秒跑完
//   大小、快慢全部集中在 TN（數值暫定，等方絢看過）
'use strict';
const TN = {
  cps:62,                                                                     // 平常一個字幾毫秒（跟原本一秒 16 個字一樣）
  sp:{ norm:62, laugh:105, shout:48, sad:140, fear:85, angry:150, shy:115, glad:56, tired:110, low:80 },   // 每種語氣一個字幾毫秒
  comma:90, stop:200, sComma:300, sStop:500,                                  // 平常、難過：「，」「。」後面多停多久
  dot:90, sDot:250, sDotEnd:500, hush:280, hushEnd:1100,                      // 「……」每一點：平常、難過；沉默那一幕
  laugh:{ big:[1.7, 1.4, 1.22, 1.12], npc:[1.45, 1.25, 1.12], just:[1.12, 1.05, 1], vain:[1.12], lazy:[.92, .92, .92, .92], timid:[.9, .9, .9, .9], sunny:[1.3, 1.18, 1.08] },   // 第幾個「哈」放多大
  shout:{ big:1.22, npc:1.14, just:1.06, vain:1.14, lazy:1, timid:1.04, sunny:1.14 }, quiet:.9, angry:1.12, fear:.95, low:.86, shy:.7,                                       // shy：最後一個字縮到多小
  cut:650,                                                                    // 吞回去停多久
  slow:{ lazy:1.2, just:1.08, big:.9 },                                                  // 懶散的講得慢、正經的一字一字講清楚、大嗓門的講得快
  shakeWho:{ big:1.3, npc:.9, sunny:.8 },                          // 誰大笑時會抖（沒寫＝不抖：正經、傲嬌、懶散、膽小）
  shock:700,                                                                  // 「？！」之後愣多久
  shake:{ laugh:1, shout:.6, angry:.9, fear:.55 }, still:1000,                // 抖幾格；整句說完多久以後停下來
};
const TN_SAD = /回不來了|過世|不在了|再也(見|沒|回|不會|不能|不是)|沒救|來不及了|最後一面|沒能|好?想他|想念|沒趕上|對不起(?=…)|……對不起|走了以後|都怪我|是我害|撐不下去|好難過|只剩(我|下)(?!在)|沒有人了/;
const TN_SAD2 = /走了|難過|害怕|一個人|沒事|空空|以前|最後|睡不著|痛|不要走|忘不|找不到|失敗|輸了|涼了|回家|墓|眼淚|哭|埋|對不起|晚了一天/;   // 正在談難過的事時才算
const TN_NOSAD = /差點|^哼|不是沒|不是眼淚|哈|！|嘻|史萊姆|怪物|醃菜|麵包屑/;
const TN_FEAR = /(^|[^不別哪恐])怕|發抖|在抖|救命|不要過來/, TN_NOFEAR = /怕癢|怕你|可怕的不是|只怕|不可怕|不用怕|不要怕|別怕|不怕/;
const TN_ANGRY = /可惡|混帳|氣死|憑什麼|太過分|給我滾|(?<!不會|是不是)騙我/;
const TN_GLAD = /太好了|好開心|好高興|成功了|贏了|做到了|謝謝|耶/;
const TN_TIRED = /好累|累死|好睏|想睡|呵欠|累了|沒力/;
const TN_PUN = /[\s，。！？、…「」『』（）～—,.!?~()：；]/;
const tnCalm = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
// 誰在說：勇者照六種個性（正經 just、傲嬌 vain、豪邁 big、懶散 lazy、膽小 timid、開朗 sunny；跟 crook.js voc 同一套），其他人用 npc
const tnVoice = w => w && typeof w === 'object' && w.trait && typeof voiceOf === 'function' ? { timid:'timid', cheery:'sunny' }[w.trait] || voiceOf(w) : 'npc';
const TN_C = new Map();
function tonePlan(t, who, o = {}){ t = String(t); const vo = tnVoice(who), key = [t, vo, o.nar ? 1 : 0, typeof o.tn === 'object' && o.tn ? o.tn.k + '@' + o.tn.at : o.tn || '', o.hint || '', o.cap || 0, o.hush ? 1 : 0].join('|'); let P = TN_C.get(key); if (P) return P;
  P = toneMake(t, vo, o); if (TN_C.size > 80) TN_C.clear(); TN_C.set(key, P); return P; }
function toneMake(t, vo, o){ const ch = [...t], n = ch.length, kd = Array(n).fill('norm'), sz = Array(n).fill(1), dl = Array(n + 1).fill(0), gd = Array(n).fill(0);
  if (!o.nar || o.tn) { let i = 0, pre = 'norm';
    while (i < n) { let j = i; while (j < n && ch[j] === '…') j++; while (j < n && !/[。！？!?～]/.test(ch[j]) && !(ch[j] === '…' && j > i && ch[j - 1] !== '…' && ch.slice(j).some(c => c !== '…'))) j++; while (j < n && /[。！？!?～」』）]/.test(ch[j])) j++; if (j === i) j++;
      const s = ch.slice(i, j).join(''), k = o.nar ? 'norm' : toneSeg(s, vo, o, pre); for (let q = i; q < j; q++) kd[q] = k; pre = k; i = j; }
    if (o.tn) { const A = typeof o.tn === 'object' ? o.tn : { k:o.tn }, at = A.at ? t.indexOf(A.at) : 0; if (at >= 0) for (let q = [...t.slice(0, at)].length; q < n; q++) kd[q] = A.k; }
    // 笑聲只算笑出來的那幾個字
    if (!o.nar && !(o.tn === 'norm')) for (let q = 0; q < n; q++) if (/[哈嘿呵嘻]/.test(ch[q])) { let e = q; while (e < n && ch[e] === ch[q]) e++; if (e - q >= 2 || ch[q] === '哈' && /[！。～，…]/.test(ch[e] || '！')) { const L = ch[q] === '哈' ? TN.laugh[vo] || TN.laugh.npc : [1.16, 1]; const lk = ch[q] === '哈' ? 'laugh' : 'glad'; /* 嘿嘿嘿嘿：一個一個跳，不抖 */ for (let x = q; x < e; x++) { kd[x] = lk; sz[x] = L[lk === 'glad' ? (x - q) % 2 : Math.min(x - q, L.length - 1)] * (lk === 'laugh' && x - q >= L.length && L[L.length - 1] > 1 ? .95 : 1); } } q = e - 1; }
    let par = 0; for (let q = 0; q < n; q++) { if (ch[q] === '（') par = 1; if (par && !o.tn) kd[q] = 'low'; if (ch[q] === '）') par = 0; } }
  if (vo === 'timid' && !o.nar && !o.tn && /…+[？。]?$/.test(t)) { let e = n; while (e > 0 && /[…？。]/.test(ch[e - 1])) e--; let s = e; while (s > 0 && !/[。！？…]/.test(ch[s - 1])) s--; if (e - s >= 4) for (let x = s; x < e; x++) if (kd[x] !== 'laugh') kd[x] = 'shy'; }   // 膽小的話尾越說越小
  if (vo === 'vain' && !o.nar && !o.tn && !kd.includes('sad')) { let e = n; while (e > 0 && /[…。！？～]/.test(ch[e - 1])) e--; let s = e; while (s > 0 && ch[s - 1] !== '…') s--; if (s > 0 && e - s >= 3) for (let x = s; x < n; x++) if (kd[x] === 'norm') kd[x] = 'shy'; }   // 傲嬌的說到「……」後面的真心話，越說越小聲（方絢 12/25「傲嬌改為傲嬌」）
  for (let q = 0; q < n; q++) if (kd[q] === 'shy') { let e = q; while (e < n && kd[e] === 'shy') e++; for (let x = q; x < e; x++) sz[x] = 1 - (1 - TN.shy) * (x - q) / Math.max(1, e - q - 1); q = e - 1; }
  if (vo === 'big' && !o.nar) for (let q = 0; q < n; q++) if (kd[q] === 'sad') sz[q] = TN.quiet;   // 平常最吵的人，難過時反而小聲
  const big = n > 60 ? .5 : 1; let any = 0;
  for (let q = 0; q < n; q++) { const k = kd[q]; if (k === 'shout') sz[q] = 1 + ((TN.shout[vo] || TN.shout.npc) - 1) * big; else if (k !== 'shy' && TN[k] > 0) sz[q] = TN[k]; if (k !== 'norm') any = 1; }
  // 每個字出來前等多久
  const V = TN.slow[vo] || 1, hush0 = !!o.hush, stun = Array(n).fill(0);
  for (let q = 1; q < n - 1; q++) if (/[？?]/.test(ch[q - 1] + ch[q]) && /[！!]/.test(ch[q - 1] + ch[q]) && !/[！？!?」』）]/.test(ch[q + 1])) { dl[q + 1] += TN.shock; for (let e = q + 1; ch[e] === '…'; e++) stun[e] = 1; }   // 嚇到愣住：「？！」後面空一拍，接著的「……」慢慢出來
  for (let q = 0; q < n; q++) { const k = kd[q], c = ch[q], hush = hush0 || stun[q], sad = k === 'sad'; let d = c === '…' ? 0 : (TN.sp[k] || TN.sp.norm) * V; if (k === 'fear') d *= [.6, 1.7, .8, 1.2][q % 4];
    dl[q] += d; if (c === '…') { gd[q] = (hush ? TN.hush : sad ? TN.sDot : TN.dot) * 3; dl[q + 1] += gd[q]; if (ch[q + 1] !== '…') dl[q + 1] += hush ? TN.hushEnd : sad ? TN.sDotEnd : 120; }
    else if (q < n - 1) { if (c === '—' && ch[q + 1] !== '—') dl[q + 1] += TN.cut; else if (/[，、,：；]/.test(c)) dl[q + 1] += sad ? TN.sComma : TN.comma; else if (/[。！？!?～]/.test(c) && !TN_PUN.test(ch[q + 1])) dl[q + 1] += sad ? TN.sStop : TN.stop; } }
  let ms = dl.reduce((a, b) => a + b, 0); const cap = o.cap || 9000; if (ms > cap) { const r = cap / ms; for (let q = 0; q <= n; q++) { dl[q] *= r; if (q < n) gd[q] *= r; } ms = cap; }
  const at = []; let s = 0; for (let q = 0; q < n; q++) { s += dl[q]; at.push(s); }
  const dots = !/[^…。\s]/.test(t); return { t, ch, n, k:kd, sz, dl, gd, at, ms, any, dots, shk:TN.shakeWho[vo] || 0, sad:!dots && kd.includes('sad') && !kd.some(k => k === 'laugh' || k === 'shout') }; }
// 一小段是什麼語氣：先看喊的，再看難過（前一段很難過，接著沒有喊的那段跟著慢）
function toneSeg(s, vo, o, pre){ const ex = (s.match(/[！!]/g) || []).length;
  if (!/[^…。！？!?，\s]/.test(s)) return pre === 'sad' || o.hint === 'sad' ? 'sad' : 'norm';
  if (TN_ANGRY.test(s) && ex) return 'angry'; if (/！！/.test(s) || vo === 'big' && ex) return 'shout';
  if (!TN_NOSAD.test(s)) { if (TN_SAD.test(s) && !(vo === 'lazy' && /對不起/.test(s) && o.hint !== 'sad')) return 'sad'; if (o.hint === 'sad' && (/…/.test(s) || TN_SAD2.test(s))) return 'sad'; if (pre === 'sad' && /^…|…$/.test(s)) return 'sad'; }
  if (vo === 'vain' && /(^|[，…「。])([\u4e00-\u9fff])、\2/.test(s)) return 'shout';   // 傲嬌的結巴是急著否認，不是害怕：放大，不發抖
  if (/(^|[，…「。])([\u4e00-\u9fff])、\2/.test(s) || TN_FEAR.test(s) && !TN_NOFEAR.test(s) && !/[？?]/.test(s) && (ex || /…/.test(s))) return 'fear';
  if (TN_TIRED.test(s) && !ex) return 'tired'; if (ex && TN_GLAD.test(s)) return 'glad'; return 'norm'; }
// 過了 ms 毫秒：露出幾個字、最後一個「…」露出幾成
function toneAt(P, ms){ let k = 0; while (k < P.n && P.at[k] <= ms) k++; return k; }
const toneDot = (P, i, ms) => P.gd[i] ? Math.min(1, (Math.floor(Math.max(0, ms - P.at[i]) / P.gd[i] * 3) + 1) / 3) : 1;
// 這個字現在偏多少、多透明（格子裡的單位）；大笑整串抖到說完，害怕輕輕抖，開心跳一下，難過慢慢浮出來
function toneMove(P, i, ms){ const k = P.k[i], a = ms - P.at[i]; let x = 0, y = 0, o = 1; if (k === 'sad') { const r = Math.min(1, a / 350); o = .15 + .85 * r; y = tnCalm ? 0 : (1 - r) * 1.5; } if (tnCalm) return [0, 0, o];
  const A = TN.shake[k] * (k === 'laugh' ? P.shk : 1), end = P.ms + TN.still; if (A && ms < end) { const f = Math.floor(ms / 55), d = k === 'angry' || k === 'shout' ? Math.max(0, 1 - a / 320) : Math.min(1, (end - ms) / 400), r = q => { const v = Math.sin(f * 12.9898 + i * 78.233 + q * 37.7) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; }; x += r(1) * A * d; y += r(2) * A * d; }
  if (k === 'glad' && a < 240) y -= Math.sin(a / 240 * Math.PI) * 3; if (k === 'laugh' && a < 200) y -= Math.sin(a / 200 * Math.PI) * 3; return [x, y, o]; }
// 講話聲：難過低一點小聲一點，大喊大聲一點；標點、「……」不響
function toneTalk(P, i, who){ if (typeof sfxTalk !== 'function' || i < 0 || TN_PUN.test(P.ch[i])) return; const k = P.k[i]; sfxTalk(who, k === 'sad' ? { r:.9, v:.65 } : k === 'low' ? { v:.6 } : k === 'fear' ? { r:1.08, v:.8 } : k === 'laugh' || k === 'shout' || k === 'angry' ? { r:1.05, v:1.25 } : undefined); }

// ---------- 畫在畫布上的泡泡 ----------
const tnFont = z => (13 * z).toFixed(1) + 'px GenSen, Cubic11, sans-serif';
// 排成幾行：照放大後的寬度；標點不放在一行開頭
// 每個字前面能不能換行：2＝前一個字是標點（小句的結尾）、1＝詞和詞之間、0＝不行（詞的中間、標點前面、開頭括號後面、數字和單位之間）
const TN_SEG = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('zh-Hant', { granularity:'word' }) : null;
function toneBk(ch){ const N = ch.length, bk = new Array(N).fill(TN_SEG ? 0 : 1), at = []; let p = 0; ch.forEach((c, i) => { at[p] = i; p += c.length; });
  if (TN_SEG) for (const s of TN_SEG.segment(ch.join(''))) { const k = at[s.index]; if (k != null) bk[k] = 1; }
  for (let i = 1; i < N; i++) { const c = ch[i], q = ch[i - 1]; if (/^[\u3000-\u303f\uff00-\uffef」』）\s…—～]/.test(c) && !/^[「『（]/.test(c)) bk[i] = 0; else if (/[，。！？；：、…—～」』）]$/.test(q)) bk[i] = 2; else if (/[「『（(\d０-９]$/.test(q) || (i > 1 && /^\s+$/.test(q) && /[\d０-９]$/.test(ch[i - 2]))) bk[i] = 0; }
  { const s = ch.join(''), re = /（[^（）]{1,8}）/g; let m; while ((m = re.exec(s))) { let p0 = 0; ch.forEach((c, i) => { if (p0 > m.index && p0 < m.index + m[0].length) bk[i] = 0; p0 += c.length; }); } }   // 短的括號整組不拆（方絢 12/28）
  bk[0] = 0; return bk; }
function toneLay(g, P, MW){ if (P.lay && P.layW === MW) return P.lay; g.save(); g.textAlign = 'left'; const w = P.ch.map((c, i) => { g.font = tnFont(P.sz[i]); return g.measureText(c).width; }); g.restore(); const T = w.reduce((a, b) => a + b, 0), M = T <= MW ? 1e9 : Math.max(MW, Math.min(MW * 1.35, T / 2 + 14)), L = []; let l = { i:0, n:0, w:0, z:1 };
  // §K總-斷行（方絢 12/28「地圖上的泡泡也要」）：跟 ui.js wb 同一套。塞不下要換行時，先退到這一行裡最後一個標點後面；沒有標點就退到詞和詞之間，不把一個詞拆開（原本塞滿就換，會斷成「再下／去看看」）
  const bk = toneBk(P.ch); let i = 0; const N = P.ch.length, put = k => { l.n++; l.w += w[k]; l.z = Math.max(l.z, P.sz[k]); };
  while (i < N) { if (l.n && l.w + w[i] > M && !'，。！？、…）」～』'.includes(P.ch[i])) { let j = i, soft = -1; let ww = l.w; for (let k = i; k > l.i; k--) { if (k < i) ww -= w[k]; if (bk[k] === 2 && ww >= M * .4 /* 標點前面太短（「老闆！」）就不在那裡換，免得多出一行 */) { j = k; soft = -2; break; } if (bk[k] === 1 && soft < 0) soft = k; } if (soft >= 0) j = soft; else if (soft === -1 && !bk[i]) { j = i; }
      if (j < i) { l = { i:l.i, n:0, w:0, z:1 }; for (let k = l.i; k < j; k++) put(k); i = j; } L.push(l); l = { i, n:0, w:0, z:1 }; }
    put(i); i++; } L.push(l);
  let y = 0; L.forEach(q => { q.h = Math.round(17 * Math.max(1, q.z * .94)); y += q.h; q.y = y; }); P.lay = { L, w:Math.max(...L.map(q => q.w)), h:y, cw:w }; P.layW = MW; return P.lay; }
// 把字畫出來：x、y＝第一行左上角
function tonePaint(g, P, ms, x, y, MW){ const Y = toneLay(g, P, MW), a0 = g.globalAlpha, n = toneAt(P, ms); let li = 0, X = x; for (let i = 0; i < n; i++) { if (li + 1 < Y.L.length && i >= Y.L[li + 1].i) { li++; X = x; } const [dx, dy, o] = toneMove(P, i, ms), yy = y + Y.L[li].y - 4; g.globalAlpha = a0 * o; g.font = tnFont(P.sz[i]); const d = i >= n - 1 || P.gd[i] ? toneDot(P, i, ms) : 1;
    if (d < 1) { g.save(); g.beginPath(); g.rect(X, yy - 14, Y.cw[i] * d, 20); g.clip(); g.pxClip = [X, yy - 14, Y.cw[i] * d, 20]; /* 字另外疊一層時（map.js pxText）裁切帶不過去，告訴它只露這一塊 */ try { g.fillText(P.ch[i], X + dx, yy + dy); } finally { g.pxClip = null; } g.restore(); } else g.fillText(P.ch[i], X + dx, yy + dy); X += Y.cw[i]; } g.globalAlpha = a0; return n; }

// ---------- 寫在頁面上的字（大事、隱藏事件、故事整頁、小遊戲） ----------
// 整句先排好位置（看不見），再一個一個亮；upd(毫秒) 每一格叫，回傳露出幾個字；all()＝整句馬上出來
function toneDom(el, P, em){ el.innerHTML = P.ch.map((c, i) => `<span class="tnc${P.k[i] === 'norm' ? '' : ' tn-' + P.k[i] + (P.k[i] === 'laugh' && !P.shk ? ' tn-calm' : '')}" style="${P.sz[i] * (em ? em[i] || 1 : 1) !== 1 ? `font-size:${(P.sz[i] * (em ? em[i] || 1 : 1)).toFixed(2)}em;line-height:1;` : ''}animation-delay:-${(i * 37) % 240}ms">${typeof esc === 'function' ? esc(c) : c}</span>`).join(''); el.classList.remove('tnend'); const run = el.tnRun = (el.tnRun || 0) + 1;   // 同一格換下一句時，上一句的「說完就停」不要停到下一句
  const E = [...el.children], D = { P, E, i:0, t0:0, upd(ms){ const n = toneAt(P, ms); while (D.i < n) D.show(D.i++); for (let q = Math.max(0, n - 2); q < n; q++) if (P.gd[q]) D.dot(q, toneDot(P, q, ms)); return n; },
    show(q){ E[q].classList.add('on'); if (P.gd[q]) D.dot(q, 1 / 3); }, dot(q, f){ const m = f >= 1 ? '' : `linear-gradient(90deg,#000 ${(f * 100).toFixed(0)}%,transparent ${(f * 100).toFixed(0)}%)`; if (E[q].tnM !== m) { E[q].tnM = m; E[q].style.webkitMaskImage = E[q].style.maskImage = m; } },
    all(){ E.forEach((e, q) => { e.classList.add('on'); if (P.gd[q]) D.dot(q, 1); }); D.i = P.n; D.end(); }, end(){ setTimeout(() => { if (el.isConnected && el.tnRun === run) el.classList.add('tnend'); }, TN.still); } }; return D; }
// 長故事裡勇者的一句話，六種個性各說各的：SIX(正經, 傲嬌, 豪邁, 懶散, 膽小, 開朗)（方絢 12/25）；只換說法，前後的事不變
const SIX_V = ['just', 'vain', 'big', 'lazy', 'timid', 'sunny'];
function SIX(...v){ const i = SIX_V.indexOf(tnVoice(H())); return v[i < 0 ? 0 : i]; }
