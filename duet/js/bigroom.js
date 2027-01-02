// 整頁大事的事務所（§K3-1 v23.21，方絢 12/23 看影片後選「可以，28 件都做」）
// 一格＝畫面寬的 1/98（393 寬約 4 點），外框兩格；白天、傍晚、晚上照現在的時間；每件大事放自己的東西（BR_EV）
// 對話怎麼走（標題卡 → 他走進門 → 開口 → 選項）在 drama.js；這裡只管畫，和「走路、寫字」的時鐘（brLoop）
(() => {
const OL = '#3f2631', mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const it = (n, w, h, f) => furn('bn_' + n, w, h, (s, r) => f(r, s));
const ART2 = {
  trophy:() => it('trophy', 12, 15, r => { r(1, 0, 10, 6, '#f7c94a'); r(2, 6, 8, 2, '#f7c94a'); r(4, 8, 4, 3, '#d29628'); r(2, 11, 8, 4, '#7a4a32'); r(2, 0, 2, 5, '#fff3a0'); r(9, 0, 2, 6, '#d29628'); }),
  letter:() => it('letter', 11, 8, r => { r(0, 0, 11, 8, '#fff6de'); r(0, 0, 11, 1, '#fff'); for (let i = 0; i < 5; i++) { r(i, i, 1, 1, '#c9b088'); r(10 - i, i, 1, 1, '#c9b088'); } r(4, 4, 3, 3, '#e84537'); }),
  paper:() => it('paper', 13, 9, r => { r(0, 0, 13, 9, '#f4eee0'); r(1, 1, 11, 2, '#5a5060'); r(1, 4, 5, 4, '#a89a8c'); [4, 6].forEach(y => r(7, y, 5, 1, '#8a7e78')); }),
  flower:() => it('flower', 7, 13, r => { r(3, 5, 1, 8, '#4aa04a'); r(1, 8, 2, 1, '#6cc06c'); r(4, 9, 2, 1, '#6cc06c'); r(2, 0, 3, 5, '#ff8fb0'); r(1, 1, 5, 3, '#ff8fb0'); r(3, 2, 1, 1, '#ffe070'); }),
  crutch:() => it('crutch', 7, 20, r => { r(0, 0, 7, 2, '#e8a468'); r(1, 2, 1, 6, '#a8703f'); r(5, 2, 1, 6, '#a8703f'); r(1, 7, 5, 1, '#e8a468'); r(3, 8, 1, 12, '#a8703f'); }),
  aid:() => it('aid', 16, 11, r => { r(0, 0, 16, 11, '#f4eee0'); r(0, 9, 16, 2, '#c0cbdc'); r(7, 2, 2, 6, '#e84537'); r(5, 4, 6, 2, '#e84537'); }),
  candle:() => it('candle', 6, 8, r => { r(1, 0, 4, 6, '#fff6de'); r(0, 6, 6, 2, '#f2c14e'); }),
  book:() => it('book', 11, 5, r => { r(0, 0, 11, 2, '#e84537'); r(1, 2, 10, 1, '#f4eee0'); r(0, 3, 11, 2, '#4a7aa8'); }),
  mug:() => it('mug', 6, 6, r => { r(0, 0, 5, 6, '#6eaadc'); r(0, 0, 5, 1, '#5a3428'); r(5, 2, 1, 2, '#6eaadc'); }),
  plant:() => it('plant', 12, 20, r => { r(2, 13, 8, 7, '#bd6c4a'); r(2, 13, 8, 2, '#e8a468'); r(5, 4, 2, 9, '#3a7a3a'); r(1, 5, 4, 4, '#5cb05c'); r(7, 3, 4, 4, '#5cb05c'); r(3, 0, 5, 5, '#6cc06c'); r(1, 5, 2, 1, '#9ae08a'); r(4, 0, 2, 1, '#9ae08a'); }),
};
// 手上拿的、桌上放的（格子圖）
Object.assign(ART2, {
  map:() => it('map', 13, 9, r => { r(0, 0, 13, 9, '#f0dca8'); r(1, 1, 5, 4, '#6fae5a'); r(7, 3, 5, 4, '#d8a858'); r(3, 6, 1, 1, '#e84537'); r(5, 6, 1, 1, '#e84537'); r(7, 7, 1, 1, '#e84537'); }),
  terms:() => it('terms', 9, 11, r => { r(0, 0, 9, 11, '#fff6de'); [2, 4, 6].forEach(y => r(1, y, y === 6 ? 5 : 7, 1, '#a89a8c')); r(5, 8, 3, 2, '#e84537'); }),
  quest:() => it('quest', 9, 11, r => { r(0, 0, 9, 11, '#f0dca8'); r(0, 0, 9, 1, '#fff3c8'); r(3, 2, 3, 3, '#5a3a3a'); r(3, 5, 1, 1, '#5a3a3a'); r(5, 5, 1, 1, '#5a3a3a'); r(1, 7, 7, 1, '#a8885a'); r(1, 9, 5, 1, '#a8885a'); }),
  offer:() => it('offer', 11, 8, r => { r(0, 0, 11, 8, '#d8c8f0'); r(0, 0, 11, 1, '#f0e8ff'); for (let i = 0; i < 5; i++) { r(i, i, 1, 1, '#9a80c0'); r(10 - i, i, 1, 1, '#9a80c0'); } r(4, 4, 3, 3, '#f2c14e'); }),
  black:() => it('black', 9, 11, r => { r(0, 0, 9, 11, '#4a3f58'); r(0, 0, 9, 1, '#75688a'); [3, 5, 7].forEach(y => r(1, y, y === 7 ? 4 : 7, 1, '#8a7ca0')); r(6, 8, 2, 2, '#c8303a'); }),
  note:() => it('note', 7, 7, r => { r(0, 0, 7, 7, '#fff6de'); r(3, 0, 1, 7, '#e2cfa8'); r(1, 2, 2, 1, '#b89a68'); r(4, 4, 2, 1, '#b89a68'); }),
  mirror:() => it('mirror', 7, 12, r => { r(1, 0, 5, 7, '#f2c14e'); r(0, 1, 7, 5, '#f2c14e'); r(1, 1, 5, 5, '#bfe6fa'); r(2, 2, 1, 2, '#ffffff'); r(3, 7, 1, 5, '#d29628'); }),
  ring:() => it('ring', 9, 8, r => { r(0, 0, 9, 3, '#8a2a3a'); r(0, 3, 9, 5, '#c8404a'); r(2, 3, 5, 2, '#fff6de'); r(3, 1, 3, 3, '#f2c14e'); r(4, 0, 1, 1, '#e0f6ff'); r(4, 2, 1, 1, '#fff6de'); }),
  hat:() => it('hat', 12, 7, r => { r(3, 0, 6, 5, '#c8b080'); r(3, 3, 6, 1, '#c8503f'); r(0, 5, 12, 2, '#e2cfa0'); r(4, 0, 2, 1, '#f0e0b8'); }),
  flyer:() => it('flyer', 10, 12, r => { r(0, 0, 10, 12, '#c8303a'); r(0, 0, 10, 2, '#f7c94a'); r(3, 3, 4, 4, '#ffd6aa'); r(3, 3, 4, 1, '#3f2631'); r(2, 7, 6, 3, '#5a6078'); r(1, 11, 8, 1, '#fff6de'); }),
  wsword:() => it('wsword', 5, 15, r => { r(1, 0, 3, 10, '#d8a868'); r(1, 0, 1, 10, '#f0cc90'); r(0, 10, 5, 2, '#8a5a36'); r(2, 12, 1, 3, '#6a4028'); }),
  photo:() => it('photo', 13, 10, r => { r(0, 0, 13, 10, '#e2cfa8'); r(1, 1, 11, 8, '#b8a078'); r(3, 3, 2, 2, '#f0dcb8'); r(2, 5, 4, 4, '#7a6048'); r(8, 3, 2, 2, '#f0dcb8'); r(7, 5, 4, 4, '#94785a'); }),
  loot:() => it('loot', 8, 8, r => { r(0, 5, 5, 3, '#f4eee0'); r(3, 3, 4, 3, '#f4eee0'); r(5, 0, 3, 4, '#f4eee0'); r(0, 7, 4, 1, '#c8b89a'); r(5, 4, 2, 1, '#c8b89a'); r(6, 0, 1, 2, '#ffffff'); r(0, 5, 2, 3, '#a8703f'); }),
  stone:() => it('stone', 9, 7, r => { r(1, 1, 7, 6, '#8a93a4'); r(0, 3, 9, 4, '#8a93a4'); r(2, 1, 4, 1, '#c0cbdc'); r(1, 3, 1, 2, '#c0cbdc'); r(4, 3, 2, 2, '#7dc06c'); r(0, 6, 9, 1, '#5a6078'); }),
  lamp:() => it('lamp', 7, 11, r => { r(2, 0, 3, 1, '#a88a4a'); r(1, 1, 1, 2, '#a88a4a'); r(5, 1, 1, 2, '#a88a4a'); r(0, 3, 7, 2, '#a88a4a'); r(1, 5, 5, 4, '#bcd0d8'); r(2, 5, 1, 3, '#ffffff'); r(3, 7, 1, 2, '#5a3a3a'); r(0, 9, 7, 2, '#8a6a34'); }),
  plate:() => it('plate', 10, 12, r => { r(0, 0, 10, 7, '#c98a5a'); r(0, 0, 10, 1, '#e8b080'); r(2, 2, 6, 1, '#5a3a2a'); r(2, 4, 4, 1, '#5a3a2a'); r(4, 7, 2, 5, '#8a5a36'); }),
  pack:() => it('pack', 10, 13, r => { r(0, 3, 10, 10, '#8a5a36'); r(0, 3, 10, 1, '#c98a5a'); r(2, 8, 6, 4, '#a8703f'); r(4, 9, 2, 1, '#f2c14e'); r(0, 0, 10, 3, '#5a7a9a'); r(0, 0, 10, 1, '#8aaac8'); }),
  sword:() => it('sword', 7, 24, r => { r(2, 6, 3, 18, '#8a93a4'); r(2, 6, 1, 18, '#b4bcc8'); r(3, 13, 1, 2, '#6a5040'); r(4, 18, 1, 2, '#6a5040'); r(0, 4, 7, 2, '#a88a4a'); r(2, 0, 3, 4, '#6a4028'); }),
  sack:() => it('sack', 14, 13, r => { r(2, 3, 10, 10, '#a88858'); r(0, 6, 14, 7, '#a88858'); r(1, 6, 2, 6, '#c8a878'); r(4, 1, 6, 2, '#c8a878'); r(4, 3, 6, 1, '#c8503f'); r(9, 0, 4, 2, '#f4eee0'); r(12, 0, 2, 4, '#f4eee0'); r(5, 8, 3, 3, '#f2c14e'); }),
  vials:() => it('vials', 16, 8, r => { [0, 6, 12].forEach((x, i) => { r(x + 1, 0, 2, 2, '#e2aa78'); r(x, 2, 4, 6, '#d8e8ee'); r(x, 7, 4, 1, i === 1 ? '#e84537' : '#a8bcc8'); r(x, 2, 1, 5, '#ffffff'); if (i < 2) r(x + 4, 3, 2, 5, '#5a3428'); }); }),
  books3:() => it('books3', 24, 6, r => { [['#e84537', 0], ['#4a7aa8', 8], ['#6fae5a', 16]].forEach(([k, x]) => { r(x, 1, 8, 5, k); r(x + 1, 0, 6, 5, '#fff6de'); r(x + 4, 0, 1, 5, '#d8c49a'); r(x + 1, 2, 2, 1, '#a89a8c'); r(x + 5, 2, 2, 1, '#a89a8c'); }); }),
  mugs2:() => it('mugs2', 16, 6, r => { r(0, 0, 5, 6, '#6eaadc'); r(0, 0, 5, 1, '#5a3428'); r(5, 2, 1, 2, '#6eaadc'); r(6, 0, 3, 6, '#5a3428'); r(9, 0, 5, 6, '#e87a5a'); r(9, 0, 5, 1, '#5a3428'); r(14, 2, 1, 2, '#e87a5a'); }) });
// 每件大事：hold 手上、desk 桌上、mood 他走進來的表情、me 你的表情、fx 走到了才開始的效果；其他欄位在 brDraw 裡看
const BR_EV = {
  1:{ side:'crutch', band:1, desk:'aid', mood:'ouch', me:'sad' }, 2:{ band:2, desk:'vials', mood:'sick', me:'sad', slow:1 }, 3:{ mood:'tired', bags:1, slow:1 }, 4:{ hold:'terms', mood:'serious' }, 5:{ lean:'sword', mood:'tired' },
  6:{ drop:'sack', mood:'happy' }, 7:{ desk:'books3', mood:'puzzled' }, 8:{ board:'map', mood:'happy' }, '8x':{ board:'map', mood:'nervous' }, 9:{ board:'arena', mood:'serious' }, 10:{ mood:'sad' }, '10w':{ prize:'trophy', mood:'happy', me:'happy', jump:1, fx:'conf' },
  11:{ board:'circle', mood:'serious' }, '11x':{ board:'circle', mood:'sad' }, 12:{ desk:'mugs2', steam:1, mood:'sad' }, 13:{ hold:'quest', mood:'nervous' }, 14:{ hold:'offer', mood:'nervous' }, 15:{ far:1, mood:'nervous' }, 16:{ hold:'black', mood:'serious' }, 17:{ win:1, mood:'nervous' },
  18:{ hold:'note' }, 19:{ hold:'mirror', mood:'puzzled' }, 20:{ hold:'flower', mood:'blush', fx:'petal' }, 21:{ hold:'ring', mood:'blush' }, 22:{ hold:'letter', mood:'sad', me:'sad' }, 23:{ hold:'hat', mood:'sad', me:'sad' },
  24:{ hold:'flyer', mood:'angry' }, 25:{ hold:'paper', floor:1, mood:'nervous' }, 26:{ hold:'wsword', mood:'happy' }, 27:{ back:'pack', mood:'sad', me:'sad' }, 28:{ hold:'photo', mood:'sad' }, 29:{ mood:'happy' } };
const brEv = () => { const no = DR.no === 'sc' ? 25 : +DR.no, fl = (DR.ctx && DR.ctx.flags) || []; return no === 10 && fl.includes('得獎') ? '10w' : no === 11 && fl.includes('過期了') ? '11x' : no === 8 && fl.includes('怕去') ? '8x' : no; };
let ROOM = null;   // 只留現在這一張
function room(w, h, F, mode, ev, wet){ const E = BR_EV[ev] || {}, key = [w, h, F, mode, ev, wet].join(); if (ROOM && ROOM.key === key) return ROOM.c; const c = mk(w, h), g = c.getContext('2d'), q = (x, y, a, b, k) => { g.fillStyle = k; g.fillRect(x, y, a, b); }, bx = (x, y, a, b, k) => { q(x - 2, y - 1, a + 4, b + 2, OL); q(x - 1, y - 2, a + 2, b + 4, OL); q(x, y, a, b, k); }, fd = (cv, x, yb) => g.drawImage(cv, x - 2, yb - cv.height + 2);
  // 牆：直條木板、上面橫樑、下面護牆板
  q(0, 0, w, F, '#ecdebe'); for (let x = 5; x < w; x += 12) { q(x, 0, 1, F, '#dcca9f'); q(x + 1, 0, 1, F, '#f6ecd2'); } [[13, 52], [59, 34], [30, 73], [92, 44]].forEach(([x, y]) => q(x, y - 88 + F, 3, 1, '#d2be92'));
  q(0, F - 15, w, 15, '#a8603f'); q(0, F - 17, w, 2, OL); q(0, F - 15, w, 1, '#e8a468'); q(0, F - 14, w, 1, '#c98058'); for (let x = 3; x < w; x += 11) { q(x, F - 13, 1, 11, '#7d4030'); q(x + 1, F - 13, 1, 11, '#c07850'); } q(0, F - 2, w, 2, OL);
  const B = F - 66; q(0, B - 2, w, 11, OL); q(0, B, w, 7, '#a8703f'); q(0, B, w, 1, '#e0a468'); q(0, B + 6, w, 1, '#7a4634'); for (let x = 4; x < w; x += 19) q(x, B + 3, 9, 1, '#8a5a36'); [20, 74].forEach(x => { q(x - 2, 0, 10, B - 2, OL); q(x, 0, 6, B - 2, '#94603c'); q(x, 0, 1, B - 2, '#c98a5a'); });
  // 窗：窗外天色、窗簾
  const wx = 63, wy = F - 48, SK = { day:['#8fd0f4', '#bfe6fa'], dusk:['#f0a070', '#ffd09a'], night:['#1c2350', '#2c3670'] }[mode]; if (wet && mode !== 'night') { SK[0] = '#8a9ab0'; SK[1] = '#a4b2c4'; } bx(wx, wy, 24, 23, '#a8703f'); q(wx + 2, wy + 2, 20, 19, SK[0]); q(wx + 2, wy + 12, 20, 9, SK[1]);
  if (mode === 'night') { if (!wet) { q(wx + 15, wy + 4, 4, 4, '#fff6c8'); q(wx + 14, wy + 5, 1, 2, '#fff6c8'); [[4, 5], [8, 9], [5, 14], [18, 13]].forEach(([a, b]) => q(wx + a, wy + b, 1, 1, '#fff')); } } else { q(wx + 4, wy + 6, 7, 2, '#fff'); q(wx + 6, wy + 5, 3, 1, '#fff'); }
  q(wx + 2, wy + 17, 20, 4, mode === 'night' ? '#1f3a3a' : '#6fae5a'); q(wx + 5, wy + 15, 5, 2, mode === 'night' ? '#1f3a3a' : '#6fae5a'); q(wx + 11, wy + 2, 2, 19, '#a8703f'); q(wx + 2, wy + 11, 20, 1, '#a8703f');
  bx(wx - 3, wy + 25, 30, 2, '#e8a468'); [[wx - 3, 1], [wx + 21, 0]].forEach(([x, l]) => { bx(x, wy - 2, 6, 22, '#c8503f'); q(x + (l ? 0 : 5), wy - 2, 1, 22, '#8a2a30'); q(x + 2, wy - 2, 1, 22, '#e87a5a'); }); bx(wx - 5, wy - 5, 34, 2, '#d29628');
  // 佈告欄（報名大會時換成大海報，想去下一區時釘上地圖）
  const px = 28, py = F - 46; bx(px, py, 18, 22, '#a8703f'); q(px + 2, py + 2, 14, 18, '#e2bd88');
  if (E.board === 'arena') { q(px + 3, py + 3, 12, 16, '#c8303a'); q(px + 3, py + 3, 12, 3, '#f7c94a'); for (let i = 0; i < 7; i++) { q(px + 5 + i, py + 8 + i, 2, 1, '#fff'); q(px + 11 - i, py + 8 + i, 2, 1, '#fff'); } }
  else if (E.board === 'map') { q(px + 3, py + 3, 12, 16, '#f0dca8'); q(px + 4, py + 4, 5, 5, '#6fae5a'); q(px + 10, py + 6, 5, 6, '#d8a858'); q(px + 5, py + 13, 6, 4, '#7a8aa8'); [[8, 9], [9, 11], [10, 12], [12, 13], [13, 14]].forEach(([a, b]) => q(px + a, py + b, 1, 1, '#e84537')); q(px + 12, py + 15, 2, 2, '#e84537'); }
  else [[3, 3, 5, 6], [10, 4, 5, 7], [4, 11, 6, 6], [11, 13, 4, 5]].forEach(([x, y, a, b], i) => { q(px + x, py + y, a, b, i % 2 ? '#fff6de' : '#f7e08a'); q(px + x + 1, py + y + 2, a - 2, 1, '#b89a68'); q(px + x + 1, py + y + 4, a - 3, 1, '#b89a68'); q(px + x + 2, py + y, 1, 1, '#e84537'); });
  if (E.board === 'circle') { q(px + 8, py + 3, 8, 1, '#e02a2a'); q(px + 8, py + 11, 8, 1, '#e02a2a'); q(px + 7, py + 4, 1, 7, '#e02a2a'); q(px + 16, py + 4, 1, 7, '#e02a2a'); }   // 約定那張圈起來
  // 書櫃（右邊露一半）
  bx(w - 13, F - 50, 20, 50, '#8a5a36'); q(w - 13, F - 50, 20, 1, '#c98a5a'); for (let i = 0; i < 4; i++) { const y = F - 47 + i * 12; q(w - 11, y, 20, 9, '#5a3428'); let x = w - 11; for (let j = 0; x < w; j++) { const a = 2 + (i + j) % 2, d = (i * 2 + j) % 3; q(x, y + d, a, 9 - d, ['#e84537', '#6eaadc', '#f2c14e', '#7d9a5a', '#a86ac0'][(i + j * 2) % 5]); q(x, y + d, 1, 9 - d, 'rgba(255,255,255,.25)'); x += a + 1; } }
  // 地板：木板接縫、亮邊、木紋
  q(0, F, w, h - F, '#c48654'); for (let y = F, r = 0; y < h; y += 8 + Math.min(4, r), r++) { q(0, y, w, 1, '#8e5838'); q(0, y + 1, w, 1, '#dba070'); for (let x = (r * 17) % 31; x < w; x += 31) { q(x, y, 1, 9 + Math.min(4, r), '#8e5838'); q(x + 6 + (r * 5) % 9, y + 4, 8, 1, '#b47646'); } }
  // 地毯：流蘇、花邊、中間的家徽
  const ry = F + 5, rh = 26; q(5, ry - 1, w - 10, rh + 2, OL); q(6, ry - 2, w - 12, rh + 4, OL); q(6, ry, w - 12, rh, '#9a2433'); q(6, ry, w - 12, 1, '#c8404a'); q(9, ry + 3, w - 18, 1, '#e8b84a'); q(9, ry + rh - 4, w - 18, 1, '#e8b84a'); q(9, ry + 3, 1, rh - 6, '#e8b84a'); q(w - 10, ry + 3, 1, rh - 6, '#e8b84a'); for (let x = 13; x < w - 13; x += 6) { q(x, ry + 5, 2, 1, '#c8505a'); q(x, ry + rh - 6, 2, 1, '#c8505a'); } for (let y = ry; y < ry + rh; y += 3) { q(3, y, 2, 1, '#f0dca8'); q(w - 5, y, 2, 1, '#f0dca8'); }
  // 桌子：抽屜、桌面上的東西
  const dx = 70, dy = F + 2; bx(dx + 2, dy - 13, 30, 13, '#a8603f'); q(dx + 2, dy - 13, 30, 2, '#7d4030'); bx(dx, dy - 17, 34, 3, '#e8a468'); q(dx, dy - 17, 34, 1, '#ffd09a'); bx(dx + 6, dy - 9, 12, 5, '#bd6c4a'); q(dx + 11, dy - 7, 3, 1, '#f2c14e');
  if (E.prize) fd(ART2.book(), dx + 3, dy - 19); else if (E.desk) fd(ART2[E.desk](), dx + (E.desk === 'books3' ? 2 : 3), dy - 19); else { fd(ART2.book(), dx + 3, dy - 19); fd(ART2.mug(), dx + 17, dy - 19); }
  fd(ART2.plant(), 50, F + 2);
  if (E.lean) fd(ART2[E.lean](), 26, F);
  if (E.floor) { [[12, F + 29], [73, F + 26], [44, F + 31]].forEach(([x, y]) => fd(ART2.paper(), x, y)); }
  ROOM = { key, c }; return c; }
function door(g, F, k, mode){ const q = (x, y, a, b, c) => { g.fillStyle = c; g.fillRect(x, y, a, b); }, X = 4, W2 = 18, T = F - 41; q(X - 5, T - 7, W2 + 10, 48, OL); q(X - 3, T - 5, W2 + 6, 46, '#8a5a36'); q(X - 3, T - 5, W2 + 6, 1, '#d09a5e'); q(X - 2, T - 2, W2 + 4, 43, OL); q(X, T, W2, 41, { day:'#bfe6fa', dusk:'#ffc08a', night:'#1c2350' }[mode]); q(X, F - 10, W2, 10, mode === 'night' ? '#1f3a3a' : '#7cbf68');
  const w = Math.max(3, Math.round(W2 * (1 - k * .84))); q(X, T, w, 41, '#a0683a'); for (let x = 5; x < w; x += 6) q(X + x, T, 1, 41, '#7a4c2c'); q(X, T, w, 1, '#d09a5e'); [6, 30].forEach(y => { q(X, T + y, w, 3, '#5a6078'); q(X, T + y, w, 1, '#8b9bb4'); }); q(X + w, T, 2, 41, OL); if (w > 9) { q(X + w - 5, T + 19, 4, 5, OL); q(X + w - 4, T + 20, 2, 3, '#f2c14e'); } }
// 小圖：一格一個字，自動描兩格粗外框（手、汗、音符……）
const PXC = {}; function pix(k, rows, C, bare){ if (PXC[k]) return PXC[k]; const w = rows[0].length, h = rows.length, c = mk(w + 4, h + 4), g = c.getContext('2d'), on = (x, y) => rows[y] && rows[y][x] && rows[y][x] !== '.'; if (!bare) { g.fillStyle = OL; for (let y = -2; y < h + 2; y++) for (let x = -2; x < w + 2; x++) { let n = 0; for (let j = -2; j <= 2 && !n; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) < 4 && on(x + i, y + j)) { n = 1; break; } if (n) g.fillRect(x + 2, y + 2, 1, 1); } }
  rows.forEach((r, y) => [...r].forEach((q, x) => { if (C[q]) { g.fillStyle = C[q]; g.fillRect(x + 2, y + 2, 1, 1); } })); return PXC[k] = c; }
// 手臂：跟小人原本垂著的手一樣長、一樣粗（袖子 2 格＋手 2 格，寬 2 格），肩膀不動，只換方向。數字＝右手，從腳底中間算；左手照鏡子
// 每一種：[袖子左上角], [手左上角], 在身體前面嗎
const ARMS = { up:[[5, -5], [7, -8], 0, [6, -6]], diag:[[5, -5], [7, -7]], out:[[5, -5], [7, -5]], low:[[4, -4], [5, -2]], chest:[[3, -4], [1, -4], 1], cheek:[[4, -5], [4, -7], 1], face:[[4, -5], [2, -7], 1] };   // 第 4 格＝舉高時手肘那一塊
const armPose = (o, u) => o <= 2 ? (u >= 6 ? 'face' : 'chest') : o <= 5 ? (u >= 9 ? 'up' : u >= 6 ? 'cheek' : u <= 1 ? 'low' : 'chest') : u >= 8 ? 'up' : u >= 5 ? 'diag' : 'out';
// 手勢多出來的手指（從手的左上角算）、手上的小東西
const FING = { V:[[0, -1], [0, -2], [2, -1], [2, -2]], point:[[2, 0]] }, HAVE = { pen:[[1, -1, '#f2c14e'], [2, -2, '#f2c14e']], cup:[[-1, -2, '#a8d4f4'], [0, -2, '#6eaadc'], [1, -2, '#6eaadc'], [-1, -1, '#6eaadc'], [0, -1, '#6eaadc'], [1, -1, '#4a8ac0']], bun:[[-1, -1, '#e8b060'], [0, -1, '#e8b060'], [1, -1, '#d89a50'], [0, -2, '#f0c880']] };
function armPx(h, d, A){ const k = armPose(A[1], A[2]), [sl, ha, front, el] = ARMS[k], j = k === 'up' && A[2] % 2 ? -1 : 0, sk = flSkin(h), cl = flCloth(h), P = [], sq = (x, y, c) => { for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) P.push([x + a, y + b, c]); };
  sq(sl[0], sl[1], cl); if (el) sq(el[0], el[1], cl); sq(ha[0], ha[1] + j, sk); (FING[A[0]] || []).forEach(([a, b]) => P.push([ha[0] + a, ha[1] + j + b, sk])); if (A[0] === 'V') P.push([ha[0] + 2, ha[1] + j, sk]); (HAVE[A[0]] || []).forEach(([a, b, c]) => P.push([ha[0] + a, ha[1] + j + b, c]));
  return { front, P:d > 0 ? P : P.map(([x, y, c]) => [-1 - x, y, c]) }; }   // 小人左右差一格：右手在 4、5，左手在 -6、-5
const armEdge = (g, L, n) => { g.fillStyle = OL; L.forEach(([x, y]) => { for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (Math.abs(i) + Math.abs(j) < n * 2) g.fillRect(x + i, y + j, 1, 1); }); }, armFill = (g, L) => L.forEach(([x, y, c]) => { g.fillStyle = c; g.fillRect(x, y, 1, 1); });
// 抬起來的那隻手，原本垂著的那隻要拿掉（不然會有三隻手）
const NOARM = new WeakMap(); function noArm(cv, R, L){ let m = NOARM.get(cv); if (!m) NOARM.set(cv, m = {}); const k = (R ? 'r' : '') + (L ? 'l' : ''); if (!k) return cv; if (m[k]) return m[k]; const c = mk(cv.width, cv.height), g = c.getContext('2d'); g.drawImage(cv, 0, 0); g.fillStyle = OL;
  if (R) { g.clearRect(30, KEN_FOOT - 3, 3, 3); g.fillRect(28, KEN_FOOT - 3, 2, 2); } if (L) { g.clearRect(15, KEN_FOOT - 3, 3, 3); g.fillRect(18, KEN_FOOT - 3, 2, 2); } return m[k] = c; }
const stool = (g, x, y) => { g.fillStyle = OL; g.fillRect(x - 9, y - 6, 18, 8); g.fillStyle = '#c98a5a'; g.fillRect(x - 7, y - 4, 14, 2); g.fillStyle = '#7a4a32'; g.fillRect(x - 7, y - 2, 3, 2); g.fillRect(x + 4, y - 2, 3, 2); };   // 矮凳：平常靠牆放，要坐的時候拉過來
// 畫一個人：P＝現在做的動作（bigact.js 的姿勢），沒有就站著呼吸
const man = (g, h, x, y, o) => { const P = o.P || {}, walk = o.walk || P.walk, sit = o.sit && !walk, cv = noArm(kenCanvas(h, walk ? 'walk' : 'idle', walk ? Math.floor(o.t / (o.run ? 75 : 130)) % 4 : 0, o.expr || 'normal'), !!P.arm || P.noHand, !!P.armB || P.noHand), hop = (o.jy || 0) + (P.hop || 0); x += (P.shiver ? Math.floor(o.t / 60) % 2 : 0);
  g.fillStyle = 'rgba(30,14,20,.35)'; g.fillRect(x - 7, y - 1, 14, 3); g.fillRect(x - 5, y + 2, 10, 1);
  g.save(); g.translate(x, y - hop - (sit ? 1 : 0)); if (P.left != null ? P.left : o.left) g.scale(-1, 1); const br = !walk && !P.stiff && Math.floor((o.t + (o.ph || 0)) / 620) % 2, sq = Math.max(P.sq || 0, sit ? 2 : 0, br ? 1 : 0), nod = P.nod != null ? P.nod : o.down ? 1 : 0, hdx = (P.lean || 0) + (P.head || 0), NK = 33, low = 39 - NK;
  const AR = [P.arm && armPx(h, 1, P.arm), P.armB && armPx(h, -1, P.armB)].filter(Boolean); AR.forEach(a => { a.P.forEach(q => { q[1] += sq; if (a.front) q[0] += hdx; }); if (!a.front) armEdge(g, a.P, 2); });   // 伸在外面的手：外框先畫在身體後面，才不會吃到臉
  g.drawImage(cv, 0, NK, 48, 48 - NK, -24, NK - KEN_FOOT, 48, 48 - NK); if (sq) g.drawImage(cv, 0, NK, 48, Math.max(1, low - 2 - sq), -24, NK - KEN_FOOT + sq, 48, Math.max(1, low - 2 - sq));
  g.drawImage(cv, 0, 0, 48, NK, -24 + hdx, -KEN_FOOT + sq + nod, 48, NK);
  if (o.band) { g.fillStyle = '#f4eee0'; g.fillRect(-5 + hdx, -10 + sq + nod, 10, 2); if (o.band > 1) { g.fillRect(-3, -3, 6, 1); g.fillRect(-3, -1, 6, 1); } g.fillStyle = '#e84537'; g.fillRect(1 + hdx, -10 + sq + nod, 2, 2); }
  if (o.deco) { const Y = -14 + sq + nod, c = o.deco === 'leaf' ? ['#5cb05c', '#9ae08a'] : ['#ff8fb0', '#ffd0e0']; [[-3, 0], [2, -1]].forEach(([a, b]) => { g.fillStyle = OL; g.fillRect(a - 1 + hdx, Y + b - 1, 4, 3); g.fillStyle = c[0]; g.fillRect(a + hdx, Y + b, 2, 1); g.fillStyle = c[1]; g.fillRect(a + 1 + hdx, Y + b, 1, 1); }); }   // 頭上黏的葉子、花瓣
  if (o.bags) { g.fillStyle = 'rgba(90,60,110,.55)'; g.fillRect(-2 + hdx, -4 + sq + nod, 2, 1); g.fillRect(2 + hdx, -4 + sq + nod, 2, 1); }
  if (P.fx === 'red') { g.fillStyle = 'rgba(240,90,90,.7)'; g.fillRect(-4 + hdx, -8 + sq, 2, 1); g.fillRect(2 + hdx, -8 + sq, 2, 1); }
  AR.forEach(a => { if (a.front) armEdge(g, a.P.slice(4), 1); armFill(g, a.P); }); g.restore(); };
// 動作的小效果：喘氣、汗、眼淚、亮光、灰塵、打瞌睡……
function actFx(g, k, x, y, t){ const D = pix('drop', ['.b.', 'bbb', 'bwb'], { b:'#6eaadc', w:'#d8f0ff' }), Q = (n, r, c) => pix(n, r, c), f = Math.floor(t / 90);
  if (k === 'pant' || k === 'puff') { const s = Math.floor(t / 170) % 4, c = Q('puff' + (s > 1 ? 2 : 1), s > 1 ? ['.ww.', 'wwww', '.ww.'] : ['ww', 'ww'], { w:'#ffffff' }); if (s < 3) g.drawImage(c, x + 9 + s * 2, y - 11 - s); }
  if (k === 'pant' || k === 'sweat') { const s = Math.floor(t / 110) % 7; g.drawImage(D, x - 16 - (s >> 1), y - 22 + s); if (k === 'pant') g.drawImage(D, x + 9 + (s >> 1), y - 24 + (s + 3) % 7); }
  if (k === 'spark') [[-15, -20], [15, -25], [-11, -30], [17, -8]].forEach(([a, b], i) => { const s = (f + i * 2) % 6; if (s < 4) g.drawImage(s % 3 ? Q('sp2', ['..y..', '..y..', 'yywyy', '..y..', '..y..'], { y:'#f7c94a', w:'#fff' }) : Q('sp1', ['.y.', 'ywy', '.y.'], { y:'#f7c94a', w:'#fff' }), x + a - 2, y + b); });
  if (k === 'ha' || k === 'ha1') { const c = Q('ha', ['y..', 'yy.', '.yy'], { y:'#fff3a0' }), c2 = Q('hb', ['..y', '.yy', 'yy.'], { y:'#fff3a0' }); if (f % 3 || k === 'ha1') { g.drawImage(c, x - 18, y - 21); g.drawImage(c2, x + 11, y - 21); if (k === 'ha') { g.drawImage(c, x - 17, y - 12); g.drawImage(c2, x + 10, y - 12); } } }
  if (k === 'tear' || k === 'tear1') [-5, 2].forEach((a, i) => { if (k === 'tear1' && i) return; const s = Math.floor(t / 90 + i * 4) % 9; g.fillStyle = '#6eaadc'; g.fillRect(x + a, y - 7 + s, 2, 2); g.fillStyle = '#d8f0ff'; g.fillRect(x + a, y - 7 + s, 1, 1); });
  if (k === 'zz') [0, 1].forEach(i => { const s = Math.floor(t / 160 + i * 5) % 10; g.drawImage(Q('z', ['wwww', '..w.', '.w..', 'wwww'], { w:'#ffffff' }), x + 7 + s, y - 20 - s); });
  if (k === 'dust') [-1, 1].forEach(d => { const s = Math.floor(t / 60) % 6; g.fillStyle = 'rgba(255,240,210,.8)'; g.fillRect(x + d * (8 + s) - 1, y - 1 - (s >> 1), 3, 2); });
  if (k === 'humph') { const s = Math.floor(t / 150) % 4; g.drawImage(Q('puff1', ['ww', 'ww'], { w:'#ffffff' }), x - 14 - s, y - 10 - s); }
  if (k === 'heart') heart(g, x + 13, y - 22 - Math.floor(t / 200) % 3); if (k === 'hit') g.drawImage(Q('sp2', ['..y..', '..y..', 'yywyy', '..y..', '..y..'], { y:'#f7c94a', w:'#fff' }), x + 8, y - 20); }
const heart = (g, x, y) => { const R = (a, b, w, h, k) => { g.fillStyle = k; g.fillRect(x + a, y + b, w, h); }; R(-2, -1, 9, 7, OL); R(-1, -2, 7, 9, OL); R(0, 0, 2, 3, '#e8506a'); R(3, 0, 2, 3, '#e8506a'); R(0, 1, 5, 2, '#e8506a'); R(1, 3, 3, 1, '#e8506a'); R(2, 4, 1, 1, '#e8506a'); R(0, 0, 1, 1, '#ffd0d8'); };
const vein = (g, x, y) => { g.fillStyle = OL; g.fillRect(x - 2, y - 1, 9, 7); g.fillRect(x - 1, y - 2, 7, 9); g.fillStyle = '#e83a3a'; [[0, 0], [3, 0], [0, 3], [3, 3]].forEach(([a, b]) => g.fillRect(x + a, y + b, 2, 2)); };
const BRL = document.createElement('canvas');   // 晚上的暗處
const disc = (g, x, y, r) => { for (let j = -r; j <= r; j++) { const a = Math.round(Math.sqrt(r * r - j * j)); g.fillRect(x - a, y + j, a * 2, 1); } };
// 他走進來要多久（毫秒）：受重傷、太累走得慢
// 進門的樣子（DR.way：他第一句的（）寫的，像「跑進來」「探頭」「站在門口」）
const wayOf = ev => Object.assign({}, BA_WAY[(DR && DR.way && DR.way.way) || ((BR_EV[ev] || {}).slow ? 'slow' : 'walk')], DR && DR.way ? { knock:DR.way.knock ? 750 : 0, slam:DR.way.slam } : { knock:0 }), brWalk = ev => { const W = wayOf(ev); return W.ms + W.knock - (W.slam ? 300 : 0); };
// 畫一格：t＝開始走進來以後過了多久；負的＝他還沒進來（標題卡那時）
function brDraw(t){ const c = $('thCv'); if (!c || !DR || !c.clientWidth) return; const ev = brEv(), E = BR_EV[ev] || {}, w = 98, h = Math.round(98 * c.clientHeight / c.clientWidth), F = Math.round(h * .347); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  const g = c.getContext('2d'), hh = H(), hr = hourOf() % 24, m = hr >= 19 || hr < 6 ? 'night' : hr >= 17 ? 'dusk' : 'day', wet = vcWet() ? 1 : 0, now = performance.now(), WK = brWalk(ev); g.imageSmoothingEnabled = false;
  g.drawImage(room(w, h, F, m, ev, wet), 0, 0);
  if (wet) { const sn = S.weather === 'snow'; g.fillStyle = sn ? '#fff' : '#c8dcf0'; for (let i = 0; i < 6; i++) { const x = 71 + (i * 5) % 12, y = F - 46 + Math.floor(i * 5 + now / (sn ? 260 : 70)) % 17; if (x !== 74 && x !== 75) g.fillRect(x, y, 1, sn ? 1 : 2); } }   // 窗外下雨、下雪
  else if (m !== 'night') { g.fillStyle = m === 'dusk' ? 'rgba(255,190,110,.28)' : E.win && t > WK ? 'rgba(255,255,220,.32)' : 'rgba(255,255,220,.2)'; for (let i = 0; i < 40; i++) g.fillRect(60 - i, F + 2 + i, 20, 1); }   // 窗外的光斜照在地上
  // 門開 0.5 秒 → 他走到地毯上 → 門關上
  const A = baPose(), P = A.P, bs = A.b, W = wayOf(ev), e = Math.max(0, t), e1 = Math.max(0, e - W.knock), DT = W.slam ? 140 : 500, D0 = W.slam ? 150 : 450, mv = W.ms; let k = e1 < DT ? e1 / DT : e1 < D0 + mv * .85 ? 1 : W.stop ? (DR.bsIn ? 0 : 1) : Math.max(0, 1 - (e1 - D0 - mv * .85) / 400); const u = Math.max(0, Math.min(1, (e1 - D0) / mv));
  const shake = W.slam && e1 > 110 && e1 < 330 ? (Math.floor(e1 / 45) % 2 ? 1 : -1) : 0; if (P.open) k = 1; if (DR.way && DR.way.shut && !bs.shut && e1 >= DT) k = A.a === 'shut' && A.at > 600 ? 0 : 1; if (e1 > D0 + mv) { const d = DR.dk == null ? k : DR.dk; k = DR.dk = d + Math.max(-.14, Math.min(.14, k - d)); } else DR.dk = null;   // 走到以後，門開門關都慢慢來
  if (shake) { g.drawImage(room(w, h, F, m, ev, wet), shake, 0); } door(g, F, k, m);
  if (W.knock && e > 0 && e < W.knock) { const n = Math.floor(e / 190); if (e % 190 < 110 && n < 3) [[-1, 0], [0, -4], [4, -6]].forEach(([a, b]) => { g.fillStyle = OL; g.fillRect(24 + a + 1, F - 24 + b - 1, 4, 4); g.fillStyle = '#fff3a0'; g.fillRect(24 + a + 2, F - 24 + b, 2, 2); }); }   // 敲門
  const xy = p => p === 'door' ? [17, 6] : p === 'mir' ? [31, 5] : p === 'win' ? [61, 6] : p === 'near' ? [49, 13] : [E.win ? 61 : E.far ? 27 : 38, E.win ? 6 : E.far ? 9 : 13], p0 = xy(bs.pos || (W.stop ? 'door' : 'mid')), p1 = A.to ? xy(A.to) : p0;
  let hx = p0[0], hy = F + p0[1], show = u > 0, wk = u > 0 && u < 1; const here = u >= 1;
  if (!here) { let v = u; if (W.peek) { if (u < .5) { v = 0; wk = false; show = u < .38; } else v = (u - .5) * 2; } if (W.twice) { v = u < .4 ? u / .4 * .6 : u < .65 ? (.65 - u) / .25 * .6 : (u - .65) / .35; } hx = Math.round((W.peek && u < .5 ? 9 + Math.min(4, u * 24) : 14) + (p0[0] - 14) * v); hy = Math.round(F + 2 + (p0[1] - 2) * Math.min(1, v * 1.3)); }
  else if (A.to) { hx = Math.round(p0[0] + (p1[0] - p0[0]) * A.k); hy = Math.round(F + p0[1] + (p1[1] - p0[1]) * A.k); }
  const wL = !here ? (W.twice && u > .4 && u < .65 ? 1 : 0) : A.to && P.walk && p1[0] !== p0[0] ? (p1[0] < p0[0] ? 1 : 0) : null, PH = wL == null ? (here && A.to && P.walk && p1[0] === p0[0] ? Object.assign({}, P, { walk:0 }) : P) : Object.assign({}, P, { left:wL }), onD = !!A.it && (bs.desk === A.it || A.it === 'mug' && !E.desk && !E.prize);   // 往哪邊走，臉就朝哪邊
  hx += (P.dx || 0) + (here ? bs.off || 0 : 0); if (W.limp && wk) hy -= Math.floor(e / 260) % 2;
  const em = P.emo ? { dots:'speechless', '!':'surprise' }[P.emo] || P.emo : DR.emo || E.mood || exprOf(hh), T2 = E.slow || W.slow ? .6 : 1;
  const wn = p => p === 'win' ? 1 : 0, mv2 = E.win ? 0 : wn(bs.pos) + (A.to ? (wn(A.to) - wn(bs.pos)) * A.k : 0), mX = E.win ? 36 : Math.round(63 - 25 * mv2);   // 他走到窗邊時，你往左讓開
  const mq = P.mq, mk = mq == null || bs.meSit ? 1 : Math.min(1, mq / 600), mSt = bs.meSit || mq != null; if (mSt && bs.meX == null) bs.meX = mX; const mR = !(bs.meX < 50), meX = mSt ? Math.round(bs.meX + (mR ? -6 : 6) * mk) : mX;   // §K3-1-1 朋友出事：你把椅子拉到他旁邊坐下（茶先放好）
  const me = () => { if (mSt) stool(g, bs.meSit ? meX : Math.round((mR ? 80 : 12) + (bs.meX + (mR ? -6 : 6) - (mR ? 80 : 12)) * mk), F + 13); man(g, ME_LOOK, meX, F + 13, { t:now, walk:!mSt && mv2 > 0 && mv2 < 1 || mq != null && mk < 1, sit:bs.meSit || mq > 1150, left:mSt ? mR : !E.win && mv2 < 1, ph:300, P:mq > 600 && mq < 1100 && DR.meTea ? { left:mR, arm:['hand', 8, 1] } : P.me && (P.me !== 'put' && !P.need || A.it && !onD) ? { left:P.me === 'put' ? 0 : 1, arm:['hand', 8, P.me === 'put' ? 7 : 6] } : undefined, expr:DR.emo === 'love' ? 'happy' : E.me && u > 0 ? E.me : undefined }); };
  const hid = bs.hid || P.noHand || DR.way && DR.way.hide && !DR.bsIn, wIt = DR.way && DR.way.it && baSame(DR.way.it), hold = bs.has === 0 || hid ? '' : bs.has === 1 && bs.it || (wIt && wIt !== E.hold && ART2[wIt] && !E.side && !E.back && !E.drop ? wIt : '') || E.hold || E.prize || (wIt && !E.side && !E.back && !E.drop && ART2[wIt] ? wIt : '');   // 手上一直拿著的：放下、收進口袋以後就沒有了
  const jy = E.jump && here && !P.arm ? Math.max(0, Math.round(Math.sin(now / 160) * 3)) : 0, pk = P.prop && (A.it || hold), hero = () => { if (!show || P.gone || bs.gone && !A.to) return;
    if (E.back) g.drawImage(ART2[E.back](), hx - 13, hy - 14); if (E.side) g.drawImage(ART2[E.side](), hx - 15, hy - 20);
    clwNoBack(() => man(g, hh, hx, hy, { t:now * T2, walk:wk, run:W.run && !here, expr:em, band:E.band, bags:E.bags, jy, P:PH, deco:DR.way && DR.way.deco, sit:bs.sit && !A.up || P.sq === 3 && A.sit, down:bs.down }), E.back || E.side);
    if (hold && ART2[hold] && !A.grab && !P.armB && !(P.arm && P.prop) && !(P.need && A.it) && !(E.prize && !here)) { const a = ART2[hold](); g.drawImage(a, P.arm && !(E.win || bs.pos === 'win') ? hx - 6 - a.width : hx + 6, hy - Math.max(11, a.height - 1)); }   // 右手在忙，東西換到左手
    if (pk && ART2[pk]) { const a = ART2[pk](), H = P.arm || ['', 6, 5], K = armPose(H[1], H[2]), hp = ARMS[K][1], fr = ARMS[K][2]; g.drawImage(a, fr ? hx - Math.floor(a.width / 2) : hx + hp[0], fr ? hy - 5 : hy + hp[1] + 1 - (a.height >> 1) - (P.hop || 0)); }   // 拿在手上：舉在胸前時不蓋到臉，伸出去時貼著手
    if (E.drop && !here) { const a = ART2[E.drop](); g.drawImage(a, hx - 15, hy - a.height - 1); }
    if (W.run && wk) actFx(g, 'dust', hx - 4, hy, now); if (W.limp && wk) actFx(g, 'sweat', hx, hy, now); if (here && P.fx) actFx(g, P.fx, hx, hy - (P.hop || 0), now); if (here && bs.wet && !P.fx) { g.fillStyle = '#6eaadc'; g.fillRect(hx - 4, hy - 6, 1, 2); } };
  if (bs.desk && bs.desk !== E.desk && ART2[bs.desk] && (A.grab !== bs.desk || P.need)) { const a = ART2[bs.desk](); g.drawImage(a, 86, F - 17 - a.height + 2); }
  { const T = A.sit && here ? Math.min(1, A.at / 300) : 0, home = [p0[0] + (bs.off || 0), F + p0[1]], to = bs.sit || T ? home : bs.stool ? [xy(bs.stool)[0], F + xy(bs.stool)[1]] : null, fr = bs.stool ? [xy(bs.stool)[0], F + xy(bs.stool)[1]] : [40, F + 2]; if (!to) stool(g, 40, F + 2); else if (T && !bs.sit) stool(g, Math.round(fr[0] + (to[0] - fr[0]) * T), Math.round(fr[1] + (to[1] - fr[1]) * T)); else stool(g, to[0], to[1]); }
  if (bs.wall && ART2[bs.wall]) { const a = ART2[bs.wall](); g.drawImage(a, 45, F - 34); }   // 貼在佈告欄上
  if (E.drop && here) { const a = ART2[E.drop](); g.drawImage(a, W.stop ? 24 : 17, F + 19 - a.height); }   // 戰利品袋放在地毯上，他走開了也還在
  if (E.win) { hero(); me(); } else { me(); hero(); }
  if (P.need && A.it && !onD && ART2[A.it]) { const a = ART2[A.it](), z = P.hand, sx = hx + 10, sy = hy - 7, two = !(E.win || bs.pos === 'win'), z1 = Math.min(1, z / .4), z2 = Math.max(0, (z - .4) / .6), mx = two ? mX - 9 : sx, my = two ? F + 6 : sy, cx = z < .4 ? sx + (mx - sx) * z1 : mx + (86 + (a.width >> 1) - mx) * z2, cy = z < .4 ? sy + (my - sy) * z1 : my + (F - 15 - (a.height >> 1) - my) * z2 - Math.sin(z2 * 3.14) * 10; g.drawImage(a, Math.round(cx - a.width / 2), Math.round(cy - a.height / 2)); }   // 交給你、你轉身放到桌上
  if ((bs.tea || mq > 850 && DR.meTea) && A.a !== 'drink') { const a = ART2.mug(); g.drawImage(a, mR ? 43 : 48, F + 23 - a.height); }   // 你倒給他的熱茶
  if (E.prize) { const T = ART2[E.prize](); if (!here && u > 0 && show && !hid) g.drawImage(T, hx + 5, hy - 18); }   // 獎盃他抱進來；走到了先交給你放桌上（drama.js thSay 加的動作）
  if (E.steam) for (let i = 0; i < 4; i++) { const s = Math.floor(now / 260 + i * 2) % 6; g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect((i < 2 ? 75 : 84) + i % 2 * 2 + (s % 2), F - 24 - s, 1, 2); }
  const lx = 52, ly = F - 54; g.fillStyle = OL; g.fillRect(lx, ly - 4, 2, 9); g.fillRect(lx - 5, ly + 4, 12, 9); g.fillRect(lx - 4, ly + 3, 10, 11); g.fillStyle = '#f2c14e'; g.fillRect(lx - 3, ly + 5, 8, 6); g.fillStyle = '#fff3a0'; g.fillRect(lx - 3, ly + 5, 8, 1); g.fillStyle = m === 'day' ? '#fff6de' : '#fffbe0'; g.fillRect(lx - 2, ly + 10, 6, 2);   // 吊燈
  if (m === 'dusk') { g.fillStyle = 'rgba(255,140,80,.15)'; g.fillRect(0, 0, w, h); }
  else if (m === 'night') { if (BRL.width !== w || BRL.height !== h) { BRL.width = w; BRL.height = h; } const l = BRL.getContext('2d'), fl = Math.floor(now / 400) % 2; l.globalCompositeOperation = 'source-over'; l.clearRect(0, 0, w, h); l.fillStyle = 'rgba(18,14,50,.6)'; l.fillRect(0, 0, w, h); l.globalCompositeOperation = 'destination-out'; l.fillStyle = 'rgba(0,0,0,.38)'; [62 + fl, 48, 34, 20].forEach(r => disc(l, lx + 1, ly + 14, r)); g.drawImage(BRL, 0, 0); g.fillStyle = 'rgba(255,190,90,.12)'; [44, 28].forEach(r => disc(g, lx + 1, ly + 14, r)); }
  else if (!wet) for (let i = 0; i < 9; i++) { const y = (i * 23 + now / 90) % (F - 30); g.fillStyle = 'rgba(255,250,220,.6)'; g.fillRect((i * 31 + Math.round(Math.sin(now / 900 + i) * 3)) % 60 + 25, F - y, 1, 1); }   // 灰塵
  if (E.fx === 'conf' && here) for (let i = 0; i < 26; i++) { g.fillStyle = ['#f7c94a', '#e84537', '#6eaadc', '#7dc06c', '#ff8fb0'][i % 5]; g.fillRect((i * 37 + Math.round(Math.sin(now / 300 + i) * 3)) % w, F - 52 + (i * 29 + now / 28) % 76, 2, i % 2 ? 1 : 2); }
  if (E.fx === 'petal' && here) for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#ffb0c8' : '#ff8fb0'; g.fillRect((i * 29 + Math.round(now / 70)) % w, F - 40 + (i * 23 + now / 45) % 64, 2, 1); }
  { const hs = here && hushAt(now); if (hs && !hs[0]) hushBub(g, meX, F - 7, hs[1]); else if (hs && !P.gone && !bs.gone) { hushBub(g, hx, hy - 20, hs[1]); return; } }
  if (!here || P.gone || bs.gone || P.emoOff || (P.fx && !P.emo) || (P.arm && P.arm[2] > 6)) return;   // 走到了頭上才冒表情；手舉起來或正在做動作時先收掉；說對冒愛心、說錯冒怒氣
  const nm = EMO_OF[em], s = nm && emoStrip(nm); if (s) { const fr = s.e.n > 1 ? Math.floor(now / 260) % s.e.n : 0; g.drawImage(s.cv, fr * s.e.w, 0, s.e.w, s.e.h, Math.round(hx + 3 - s.e.w / 2), Math.round(hy - 19 - s.e.h - jy - (P.hop || 0)), s.e.w, s.e.h); }
  const up = Math.floor(now / 350) % 2; if (DR.emo === 'love') [[-17, -26], [18, -30], [-12, -38]].forEach(([a, b], i) => heart(g, hx + a, hy + b - (i + up) % 2)); else if (DR.emo === 'angry') [[-15, -24], [18, -28]].forEach(([a, b]) => vein(g, hx + a, hy + b - up)); }
// 說法的小圖示（選項左邊）
const BRI = { 關心:['............','...w..w.....','..w..w......','............','.kkkkkkkk...','.kwwwwwwkkk.','.krrrrrrk.k.','.krrrrrrk.k.','.krrrrrrkkk.','..krrrrk....','.kkkkkkkk...','............'], 務實:['............','.kkkkkkkkk..','.kssssssssk.','.ksssssssskk','.kkkkbbkkkk.','....kbbk....','....kbbk....','....kbbk....','....kbbk....','....kbbk....','....kkkk....','............'],
  嚴格:['....kkkk....','....krrk....','....krrk....','....krrk....','....krrk....','....krrk....','....kkkk....','............','....kkkk....','....krrk....','....kkkk....','............'], 開玩笑:['...kkkkkk...','..kyyyyyyk..','.kyyyyyyyyk.','.kykyyyykyk.','.kykyyyykyk.','.kyyyyyyyyk.','.kykkkkkkyk.','.kykrrrrkyk.','.kyykrrkyyk.','..kyykkyyk..','...kkkkkk...','............'],
  追問:['...kkkkkk...','..kuuuuuuk..','.kuukkkkuuk.','.kkkk..kuuk.','.....kkuuk..','....kuukk...','....kuuk....','....kkkk....','....kkkk....','....kuuk....','....kkkk....','............'], 一起感受:['............','..kkk..kkk..','.kpppkkgggk.','.kpppkkgggk.','.kpppkkgggk.','..kkk..kkk..','.kkkkkkkkkk.','kppppkkggggk','kppppkkggggk','kppppkkggggk','kkkkkkkkkkkk','............'] };
const BRIC = { k:'#8a6656', w:'#fffaf0', r:'#f08a72', s:'#d0d0c4', b:'#d09a6a', y:'#f6d484', u:'#94bcd0', p:'#f0b48c', g:'#b4c884' }, BRIU = {};
const brIcon = a => { const M = BRI[a]; if (!M) return ''; if (!BRIU[a]) { const c = mk(12, 12), g = c.getContext('2d'); M.forEach((r, y) => [...r].forEach((k, x) => { if (BRIC[k]) { g.fillStyle = BRIC[k]; g.fillRect(x, y, 1, 1); } })); BRIU[a] = c.toDataURL(); } return `<i style="background-image:url(${BRIU[a]})"></i>`; };
// ---------- 時鐘：標題卡收掉以後才開始走；醜聞的報紙還蓋著時先等 ----------
let last = 0, lastD = 0;
function brLoop(now){ requestAnimationFrame(brLoop); const d = Math.min(100, Math.max(0, now - last)) * (typeof apOn === 'function' && apOn() && apCover() ? 0 : 1) /* §K3-1-4 在看紀錄、切到別的 App：停住 */; last = now; if (!DR || !$('thCv')) return;
  if (DR.wk && !$('thea').querySelector('.scOv')) { DR.en += d; if (DR.en >= 450 + brWalk(brEv()) + 450) brHere(); }
  if (DR && DR.ty) brType(d); else if (DR && DR.tap && !DR.stay && apStep(DR, d, $('thSub').querySelector('.thL')) && !(DR.hs && performance.now() - DR.hs < 3400) /* 兩人頭上的「……」演完 */) { const f = DR.tap; DR.tap = null; f(); }   // §K3-1-4 自己接下一句
  if (DR && now - lastD > 60) { lastD = now; brErr(DR.introDone ? (DR.wk ? DR.en : 1e9) : -1); } }
let bad = 0; const brErr = t => { try { brDraw(t); } catch (e) { if (!bad++) console.error(e); } };
requestAnimationFrame(brLoop);
// §K總-10-11 難過的話說完：你頭上「……」→ 他頭上「……」，一件大事最多一次；換下一句就收掉
const BR_SAD = [1, 2, 15, 16, 22, 23, 25];   // 受重傷、差點死掉、朋友出事……：正在談難過的事
function hushBub(g, x, y, n){ x = Math.round(x) - 8; y = Math.round(y) - 13; g.fillStyle = OL; g.fillRect(x, y + 1, 18, 9); g.fillRect(x + 1, y, 16, 11); g.fillRect(x + 6, y + 10, 5, 2); g.fillRect(x + 7, y + 12, 3, 1); g.fillStyle = '#fff'; g.fillRect(x + 2, y + 2, 14, 7); g.fillRect(x + 7, y + 9, 3, 1); g.fillRect(x + 8, y + 10, 1, 1); g.fillStyle = OL; for (let i = 0; i < n; i++) g.fillRect(x + 4 + i * 4, y + 5, 2, 2); }
const hushAt = now => { const t = DR.hs ? now - DR.hs - 350 : -1; if (t < 0) return null; const k = t < 1500 ? 0 : 1, q = t - k * 1500; return q > 1500 || t > 3000 ? null : [k, Math.min(3, Math.floor(q / TN.hush) + 1)]; };
// 他走到了（或你點一下跳過走路）
function brHere(){ if (!DR || !DR.wk) return; const f = DR.wk; DR.wk = null; const d = $('thea'); if (d) d.classList.remove('walk'); f(); }
// 一個字一個字寫：整句先排好位置（看不見），再一個一個亮；寫完才輪到選項或「點一下繼續」
// 一句話裡的動作和字照順序來（y.q：{a} 動作、{to} 寫到第幾個字）；全部做完才輪到選項或「點一下繼續」
function brType(d){ const y = DR.ty; let it = y.q[0]; if (!it) return brTyped(); if (it.a) { y.at += d; if (y.at >= BA[it.a].ms) { baDone(it); y.q.shift(); y.at = 0; if (!y.q.length) brTyped(); } return; }
  const P = y.P; y.t += d; while (y.i < it.to && y.t >= P.dl[y.i]) { y.t -= P.dl[y.i]; y.T.show(y.i++); } if (y.i && P.gd[y.i - 1]) y.T.dot(y.i - 1, Math.min(1, (Math.floor(y.t / P.gd[y.i - 1] * 3) + 1) / 3)); if (y.i >= it.to && y.t >= (y.i >= P.n ? P.dl[P.n] : y.i ? P.gd[y.i - 1] : 0)) { y.q.shift(); y.t = 0; if (!y.q.length) brTyped(); } }   // 快慢、大小照語氣（tone.js）
function brTyped(){ const y = DR && DR.ty; if (!y) return; DR.ty = null; y.q.forEach(it => { if (it.a) baDone(it); }); if (y.T) y.T.all(); if (y.P && y.P.sad && !y.auto && !DR.hsN) { DR.hsN = 1; DR.hs = performance.now(); } const p = $('thPan'), o = $('thOpts'); if (p) p.classList.remove('ty'); if (o) o.classList.remove('thHold'); DR.okAt = performance.now() + 600; if (y.auto) y.auto(); }
window.brEarly = () => !!DR && performance.now() < (DR.okAt || 0);   // 點、點、點看故事時，不會不小心替他選了第一個
window.brDrop = () => (BR_EV[brEv()] || {}).drop; window.brPrize = () => (BR_EV[brEv()] || {}).prize; window.brHold = () => (BR_EV[brEv()] || {}).hold; window.brDraw = brDraw; window.brIcon = brIcon; window.brHere = brHere; window.brTyped = brTyped;
// el＝字幕那格；list＝baSeg 拆好的一列；auto＝這句只有動作沒有話，做完自己往下
window.brWrite = (el, list, auto) => { let n = 0, sm = 0, tx = ''; const q = [], em = []; DR.hs = 0; list.forEach(x => { if (x.small) { sm = 1; return; } if (x.a) { q.push(x); return; } const t = [...x.say]; tx += x.say; t.forEach(() => em.push(sm ? .8 : 1)); n += t.length; q.push({ to:n }); }); const P = tonePlan(tx, H(), { hint:BR_SAD.includes(+DR.no) ? 'sad' : '', cap:DR.slow ? 9000 : 7000, tn:DR.slow ? { k:'sad', at:DR.slow } : undefined }), T = el ? toneDom(el, P, em) : null;
  DR.ty = { P, T, i:0, t:0, at:0, q, auto }; $('thPan').classList.add('ty'); };
// 字很多、螢幕很矮時：整塊縮一點，不蓋到兩個人的腳
window.brFit = () => { const p = $('thPan'), c = $('thea'); if (!p || !c) return; p.style.zoom = ''; const W = c.clientWidth, Hh = c.clientHeight, h = 98 * Hh / Math.max(1, W), room = Hh * (1 - (Math.round(h * .347) + 17) / h) + 34 * Hh / 852, ph = p.getBoundingClientRect().height; if (ph > room) p.style.zoom = Math.max(.7, room / ph) * (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--z')) || 1); };
window.BR_EV = BR_EV;
})();
