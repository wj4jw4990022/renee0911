// §E2 §E3 §D2　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// ================= v18.6：寶箱、鑰匙、裝備等級（外框顏色）、鐵匠強化／回收、魔力（11/29 21:50～22:11 定案，docs/勇者經紀人_寶箱與魔力.md） =================
// 裝備只從寶箱開。勇者撿到寶箱背在身上（最多 5 個），走進村口就放進倉庫（20 個）；鑰匙一種，開銀箱、金箱一次用掉 1 把，斷了就沒打開、箱子留著（ware.js openChest2、keyBreakP；下面的 openChest 是走不到的舊頁）。
// 裝備：{ slot, z:寶箱的區域 0～6, c:顏色 0 白 1 綠 2 藍 3 紫 4 金, x:[[能力, 數值]] 附帶, f:強化 0～10 }；勇者身上 h.gear = { w, body, head, hand, foot, acc, sub }

const ICOL = [{ n:'普通', c:'#e8e2d4', tx:'#8a8070' }, { n:'優良', c:'#6ccf6a', tx:'#3f9a3d' }, { n:'菁英', c:'#59a8ff', tx:'#2f7fd6' }, { n:'英雄', c:'#b77cff', tx:'#8a4fd6' }, { n:'傳說', c:'#f2c14e', tx:'#b8860b' }, { n:'神話', c:'#e8483c', tx:'#c0392b' },
  { n:'遠古', c:'#fff3a0', tx:'#b0307a', bg:'linear-gradient(90deg,#f05050 0 16.6%,#f09a30 0 33.3%,#f0d840 0 50%,#58c858 0 66.6%,#48a0f0 0 83.3%,#a868e8 0)' }, { n:'深淵', c:'#7a3cc8', tx:'#6a34b0', bg:'repeating-linear-gradient(90deg,#160d20 0 14px,#3b1a66 14px 28px)' }];   // v21.11（製-3b）：第 6 級神話，只能打造；§E3-9（方絢 12/22）：第 7 級遠古、第 8 級深淵，也只能打造（規則和外框在 gear8.js）
const icBg = i => ICOL[i].bg || ICOL[i].c;
const COL_BASE = [1, 1.1, 1.2, 1.35, 1.5, 1.7, 1.9, 2.15], COL_EXTRA = [0, 1, 2, 2, 3, 4, 5, 6], COL_RANGE = [null, [2, 4], [4, 7], [4, 7], [6, 10], [8, 12], [10, 14], [12, 16]];   // v22.53（開發者 12/17「普通不詞條，其他照建議」）：詞條行數 普通 0、優良 1、菁英 2、英雄 2、傳說 3、神話 4
const ZMAT = [0, 0, 1, 1, 2, 2, 3];
const WATK_Z = [1, 1.3, 1.6, 2.1, 2.6, 3.4, 4.2];
const SLOT_BASE = { body:{ k:'df', v:[4, 8, 12, 17, 22, 27, 32] }, head:{ k:'hpp', v:[4, 8, 12, 17, 22, 28, 35] }, hand:{ k:'cri', v:[2, 3, 4, 5.5, 7, 8.5, 10], k2:'hit', v2:[1, 1.5, 2, 3, 4, 5, 6] },   // v18.14：手套多一項命中
 
  foot:{ k:'aspd', v:[2, 3, 5, 6.5, 8, 10, 12], k2:'eva', v2:[1, 1.5, 2, 3, 4, 5, 6] }, acc:{ k:'reg', v:[1, 1.5, 3, 4, 5, 6.5, 8], k2:'mp', v2:[4, 6, 8, 11, 14, 17, 20] } };
const SUB_BASE = { shield:{ k:'blk', v:[4, 6, 8, 10, 12, 14, 16] }, quiver:{ k:'cmb', v:[3, 4.5, 6, 8, 10, 12, 14] }, book:{ k:'cri', v:[2, 3, 4, 5.5, 7, 8.5, 10], k2:'mp', v2:[6, 9, 12, 16, 20, 25, 30] } };
const SLOT_N = { w:'武器', body:'衣服', head:'護額', hand:'手套', foot:'鞋子', acc:'戒指', acc2:'戒指', sub:'副手' };   // v18.17：頭盔改護額、飾品＝戒指（可以戴兩個）
const SLOTS7 = ['w', 'body', 'head', 'hand', 'foot', 'acc', 'acc2', 'sub'];   // acc2＝第二個戒指（舊存檔沒有，原本的飾品在第一格）
const XPOOL = ['df', 'aspd', 'hit', 'cri', 'eva', 'cmb', 'reg', 'hpp', 'mp'];
const CHEST = [{ n:'木箱', p:1, ic:'wood' }, { n:'銀箱', p:.8, ic:'silver' }, { n:'金箱', p:.5, ic:'gold' }];
const CHEST_Z = [[.9, .1, 0], [.9, .1, 0], [.6, .35, .05], [.6, .35, .05], [.3, .5, .2], [.3, .5, .2], [0, .5, .5]];
const CHEST_COL = [[.6, .35, .05, 0, 0], [0, .4, .45, .15, 0], [0, 0, .4, .45, .15]];
const CHEST_UP = .3;   // v18.20
const BAG_MAX = 5, WARE_MAX = 20, KEY_FIX = 30, DROP_CHEST = .015, DROP_KEY = .02 /* §E1（方絢 12/26「寶箱鑰匙掉落率太高了」→ 選「少掉＋容易斷」）：5%→2% */;   // v18.15：寶箱 3%→5%、鑰匙 6%→8%；v18.47（12/1 掉落與素材）：寶箱改稀有獎勵，打怪 5%→1.5%、鑰匙 8%→5%（精英怪、魔王照舊給；完成委託不給，12/26）
const chestMul = h => (h && h.cls === 'thief' ? 1.5 : 1) * ((typeof t1On === 'function' && t1On()) && wkOf() >= 1 && !S.tut.chest && !((S.mt && S.mt.chests) || []).some(c => c.drop) ? 30 : 1);   // v22.58：新手第一個月第 2 週起固定撿到第一個寶箱   // v18.15（選 C）：盜賊「眼尖」撿到寶箱的機率 ×1.5
STAT_N.mp = '魔力';
// v18.39（12/1 17:49 開發者「寶箱與鑰匙的圖示改成kenney 的」→ 17:54「依推薦」：鑰匙維持銀色）：寶箱＝kenney-tiny-dungeon 07_05／07_07 改色（design/ui/chest/icons）；鑰匙＝kenney-tiny-town 09_09（產生：design/ui/chest/chest_key.py）
const CHEST_IMG = {
  wood:['data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAA4ElEQVR42mNgGGjAyMDAwGCvZvifHM0Hb51nZCRXMwywwBiZ3hIM/+RMGRgYGBiYHp3GqhhZfvrWF6gGMDAwMKhr6zMwMDAw8LE8xGrAJ3WI/G0kC5goDcSBNwAlDG5evQgNpFfYA/HPRQxbWXCZrOqZgsK/vX0Ofhcga1hz7TqDKgMDQ35JBQMDAwPDxJ4OhotfeBhCoLHEoK3PwLC1hcphsGb1Cob3z1Djf2JPB5z9/tlDhtkTOxkYGBgYBKXkMQ0ICY1A8SdMMQw4qAkjhU8Ew7GDLZiBiBwOqp7EeQEARfc8/QWS5jAAAAAASUVORK5CYII=', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAA8klEQVR42mNkYGBgsFcz/M9ABjh46zwjI7maYYAFxsj0lmD4J2fKwMDAwMD06DRWxcjy07e+QDWAgYGBQV1bn4GBgYGBj+UhVgM+qUPkbyNZgGLAzasXoTa8YlD1TEHRfHv7HIZ/f6Dy2LyArGHNtesMqgwMDPklFQwMDAwME3s6GC5+4WEIgbqQQVufgWFrC4ZhZAF4LGiqsjJcv/0bLtE3pQZFYVFOC5yNrJYFl8nIGvABir0AN8BBTZhoTchqKXYBShhkekuQb8DFLzwM7589JEqToJQ8pgEhoREMt7fPIcoAVc8IhmMHWzC9gJ58iQEA1NRB3TXLpusAAAAASUVORK5CYII='],
  silver:['data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAA2UlEQVR42mNgGGjAyMDAwGCvZvifHM0Hb51nZCRXMwywwBj++XkMyopyDAwMDAx37z/CqhhZfuPESagGMDAwMJib6DMwMDAw8PHyYDVAU10ZwwImSgNx4A1ACYOTZy7iDcRPn7/gNwAZRIX6ovCXrd6M3wXIGo6dPMfAwMDAEBAYysDAwMCwYf1qhpev3sDVmJvow6ORemHQP3U+w+NH91EkN6xfDWc/fnSfoai8joGBgYFBVk4RkRdgSXnlkd0o/jxz5jSKYSYmpijhE27jihmIyOGAHoi4AABL2kFTAqr7AgAAAABJRU5ErkJggg==', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAA5klEQVR42mNkYGBgsFcz/M9ABjh46zwjI7maYYAFxvDPz2NQVpRjYGBgYLh7/xFWxcjyGydOQjWAgYGBwdxEn4GBgYGBj5cHqwGa6soYFqAYcPLMRbiCqFBfFM3LVm9m+PT5C24vIGs4dvIcAwMDA0NAYCgDAwMDw4b1qxlevnoDV2Nuog/3AhMDhQAeC9LWlgxPjx6HS6w8shtFYbiNK5yNrJYFl8nIGvABir0AN8DExJRoTchqKXYBShj45+eRb8DLV28YHj+6T5QmWTlFzGhceWQ3w7LVm4kyICrUFx5LLOgSpAIAeWBGFqAS/0UAAAAASUVORK5CYII='],
  gold:['data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAA6ElEQVR42mNgGGjAyMDAwGCvZvifHM0Hb51nZCRXMwywwBiTOpQZvvF6MTAwMDBwfd6GVTGyfF7FXVQDGBgYGPj5uBgYGBgYVOX0sRpw+wNE/vdnhBgTpYE48AaghMHHT98YGBgYGK49vYgjEKUhgYjLAGTAKh2Cwv/9dA1+L7BKhzDw83Ex8PNxMZy9B7GjqrqOoaq6joGBgYHh7D0uuDyy4dQLgxOHtzG8f3EVScqLoa21Cc57/+Iqw/bVEHlBCW1MAyxsvRh+P/0Gl9i+uhvFJhcrRaTw8WJYOOsyZiAi+80zlDgvAAAUCToh8mfljQAAAABJRU5ErkJggg==', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAA/ElEQVR42mNkYGBgsFcz/M9ABjh46zwjI7maYYAFxpjUoczwjdeLgYGBgYHr8zasipHl8yruohrAwMDAwM/HxcDAwMCgKqeP1YDbHyDyvz9jcQEDAwPDx0/fGBgYGBiuPb3IwCodgqL599M1DN94pSEuQBJngjFYpUMY+Pm4GPj5uBjO3oMoqaquY6iqrmNgYGBgOHuPCy6PbDgTA4UAHgt+fkwMmzb9g0tMX1yOojAzthPORlbLgstkZA34AMVegBvgYqVItCZktRS7ACUMJnUok2/A2XtcDO9fXCVKk6CENqYBFrZeDL+ffiPKAFZpL4aFsy5jegE9+RIDAHIxPhUHOVaEAAAAAElFTkSuQmCC'],
};
const KEY_IMG = ['data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAMCAYAAABr5z2BAAAAoUlEQVR42mNkgAJ7NcP/DFjAwVvnGRnwACZ8mgnJMTAwMDAiK/ApbWYwNdBgYGBgYDh94QbDlu5agi6BG4CsGQbQDcHmPSYYB6a5PjqUoT46FEUMn/dYGAiAxqWrsYrDLGFioBAQdAHMJp/SZvwGnL5wg8HUQAPFyacv3GBADyMY2IKcDhgYGBi2dNeiaMAWA8gBDI9GYhILwZSIL7kSkgMAXyRB3HjlCBEAAAAASUVORK5CYII=', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABEAAAANCAYAAABPeYUaAAAAsUlEQVR42qWSMQ6DMAxFXxD3YImQN8SOxMAhuADH4gI9RAek7qibhVh6Ero0KKhpE8Sfovj72/624YO2rDcCmJbZEEH2TyAWc8h9UtUUiFgAVFeejxcpyEICACKWqimSRHI/CeA23gHohw4Re+gmNNq0zCbjItqy3vKzSf3Q7W/X9eVODp6orojYQyXV9Ssh9LeLOANjK/Y36OIm5aDc1fq8fuh2T8yZs//FMWfXGSryBhjAReU9BMf0AAAAAElFTkSuQmCC'];
const pxImg = (src, w, h) => `<img src="${src}" width="${w}" height="${h}" alt="" style="image-rendering:pixelated;vertical-align:middle;flex:none">`;
// s：沿用原本的大小參數（3＝清單一列、6＝視窗）；16×16 的圖照 s×2/3 倍放大
// v20.02（定案草圖 06-04「寶箱顏色」）：木頭顏色＝哪一區、鐵條＝木銀金；同一張 16×16 圖（kenney 07_05／07_07 的形狀），照區換顏色，畫一次存起來
const CH_T = [["................","................",".AAAAAAAAAAAAAA.","AAAAAAAAAAAAAAAA","AACEECCCCCCEECAA","AACBBDDDDDDBBCAA","AACBBDDDDDDBBCAA","AACBBDDDDDDBBCAA","AACBBDDDDDDBBCAA","AACEECCCCCCEECAA","AACEECBBBBCEECAA","AABBBGBHHBGBBBAA","AABBBGBHHBGBBBAA","AAGFFFBBBBFFFGAA","AABCCCFFFFCCCBAA","AABBBBBBBBBBBBAA"],
  [".AAAAAAAAAAAAAA.","AAAAAAAAAAAAAAAA","AACEECCCCCCEECAA","AACBBFFFFFFBBCAA","AACEECBBBBCEECAA","AABBBGBHHBGBBBAA","AABBBGBHHBGBBBAA","AADAAABBBBAAADAA","AADAAAAAAAAAADAA","AADAAAAAAAAAADAA","AACAAAAAAAAAACAA","AACAAAAAAAAAACAA","AACCCCCCCCCCCCAA","AAGDDDDDDDDDDGAA","AABCCCCCCCCCCBAA","AABBBBBBBBBBBBAA"]];
const CH_W = ['3e8948,63c74d,265c42', '265c42,3e8948,193c3e', 'e4a672,ead4aa,b86f50', '5a6988,8b9bb4,3a4466', '0099db,2ce8f5,124e89', 'c0cbdc,ffffff,8b9bb4', '68386c,b55088,3e2731'];   // 每區木頭：中、亮、暗
const CH_M = ['b86f50,743f39,3f2631', 'c0cbdc,8b9bb4,5a6988', 'fee761,feae34,f77622'];   // 鐵條：亮、暗、鎖旁
const CH_C = {};
function chestURL(t, z, open){ const key = t + '_' + z + (open ? 'o' : ''); if (CH_C[key]) return CH_C[key];
  try { const [mB, mE, mG] = CH_M[t].split(','), [wC, wD, wF] = CH_W[z].split(','), P = { A:'3f2631', B:mB, C:wC, D:wD, E:mE, F:wF, G:mG, H:'262b44' };
    const cv = document.createElement('canvas'); cv.width = cv.height = 16; const g = cv.getContext('2d');
    CH_T[open ? 1 : 0].forEach((r, y) => [...r].forEach((L, x) => { if (P[L]) { g.fillStyle = '#' + P[L]; g.fillRect(x, y, 1, 1); } }));
    return (CH_C[key] = cv.toDataURL()); } catch (e) { return CHEST_IMG[CHEST[t].ic][open ? 1 : 0]; } }
function chestSvg(t, s = 3, open, zn){ const z = Math.max(1, Math.round(s * 2 / 3)); return pxImg(zn != null && CH_W[zn] ? chestURL(t, zn, open) : CHEST_IMG[CHEST[t].ic][open ? 1 : 0], 16 * z, 16 * z); }
function keySvg(broken, s = 3){ const z = Math.max(1, Math.round(s * 2 / 3)); return pxImg(KEY_IMG[broken ? 1 : 0], (broken ? 17 : 16) * z, (broken ? 13 : 12) * z); }
const CHEST_MAP = (() => { if (typeof Image === 'undefined') return null; const im = new Image(); im.src = CHEST_IMG.wood[0]; return im; })();   // 大地圖上的寶箱記號

const wpick = ps => { let x = Math.random(), i = 0; for (; i < ps.length - 1; i++) { if (x < ps[i]) return i; x -= ps[i]; } return i; };
const mainKey = (h, it) => it.slot === 'w' ? 'atk' : it.slot === 'sub' ? (SUB_BASE[subOf(h)] || {}).k : SLOT_BASE[it.slot].k;
function rollItem(h, z, c){
  const slots = SLOTS7.filter(s => s !== 'acc2' && (s !== 'sub' || subOf(h))), slot = pick(slots), it = { slot, z, c, x:[], f:0 };
  const own = slot === 'w' ? 'atk' : slot === 'sub' ? SUB_BASE[subOf(h)].k : SLOT_BASE[slot].k;
  for (let i = 0; i < COL_EXTRA[c]; i++) { const k = pick(XPOOL.filter(k => k !== own && !it.x.some(e => e[0] === k))), [a, b] = COL_RANGE[c]; it.x.push([k, ri(a, b) * (k === 'hpp' || k === 'mp' ? 2 : 1)]); }
  return it;
}
// 這件裝備的主要能力（含顏色、強化）：[[能力, 數值]]
// v22.66（12/18 討論決定 3、4、7）：武器每級 +1.5%、每顆星再 ×1.02（+25 約 ×1.52）；防具、飾品的強化不加在那件身上，改加勇者全身（fgBody，combat.js hStats）：
//   衣服每級受到的傷害 −1.5%（另外算，不算進防禦、不受 60% 上限）；護額每級全部血量 +1.5%；手套、鞋子、戒指、副手每級攻擊和血量各 +0.5%（戰力約 +0.5%）
const FG_STEP = { w:.015 }, FG_BODY = { body:.015, head:.015, all:.005 }, fgStar = f => Math.min(5, Math.floor((f || 0) / 5)), fgTier = f => Math.pow(1.02, fgStar(f));
// §E3-1（方絢 12/26「換新的裝備的時候，那一個框還是維持原本的加級」）：＋幾記在勇者的部位 h.slotF，不記在裝備上。那一格空著時＋幾留著、沒有加成；兩個戒指各算各的
// 裝備上的 it.f 只剩兩種：上一位離開時套裝件帶著的（tset.js setReturn）、舊存檔套裝櫃裡的。穿上時跟那一格比，取高的，再從裝備上拿掉（equipItem）
const fgLv = (h, sl) => { gearOf(h); return (h.slotF || {})[sl] || 0; };
function fgSet(h, sl, n){ gearOf(h); h.slotF[sl] = clamp(Math.round(n) || 0, 0, FORGE_MAX); if (sl === 'w') h.wf = h.slotF[sl]; if (sl === 'body') h.af = h.slotF[sl]; return h.slotF[sl]; }
const fgWorn = (h, sl, it) => it && h && h.gear && h.gear[sl] === it ? fgLv(h, sl) : 0;   // 身上那件所在格子的＋幾；沒穿在身上的都是 0
const fgSlN = (h, sl) => sl === 'acc' && (gearOf(h).acc2 || fgLv(h, 'acc2')) ? '戒指一' : sl === 'acc2' ? '戒指二' : smSlN(h, sl);
const fgEff = (sl, f) => { const v = (x => x % 1 ? x.toFixed(1) : x)(f * (sl === 'body' || sl === 'head' ? 1.5 : .5)); return sl === 'w' ? `攻擊 ×${((1 + FG_STEP.w * f) * fgTier(f)).toFixed(2)}` : sl === 'body' ? `受到傷害 −${v}%` : sl === 'head' ? `全部血量 +${v}%` : `全身 +${v}%`; };
// 換成這件、那一格是＋lv 的話會怎樣（算完還原）
function fgTry(h, sl, it, fn, lv){ const g = gearOf(h), o = g[sl], f0 = h.slotF[sl]; g[sl] = it; h.slotF[sl] = lv ?? Math.max(f0 || 0, it && it.f || 0); try { return fn(); } finally { g[sl] = o; if (f0 == null) delete h.slotF[sl]; else h.slotF[sl] = f0; } }
function fgBody(h){ const g = gearOf(h), lv = sl => (g[sl] && (sl !== 'sub' || subOf(h)) && fgLv(h, sl)) || 0; return { take:Math.max(.2, 1 - FG_BODY.body * lv('body')), hp:1 + FG_BODY.head * lv('head'), all:1 + FG_BODY.all * ['hand', 'foot', 'acc', 'acc2', 'sub'].reduce((a, s) => a + lv(s), 0) }; }
function itemMain(h, it){ if (!it) return []; const f = it.slot === 'w' ? Math.max(fgLv(h, 'w'), it.f || 0) : 0 /* 武器那一格的＋幾，換哪一把都算 */, sc = 1 + (it.sc || 0), m = COL_BASE[it.c] * sc;   // v18.48：卷軸加的（it.sc）；v22.66：強化不再加在防具那件身上
  if (it.slot === 'w') return [['atkx', WATK_Z[it.z] * COL_BASE[it.c] * (1 + FG_STEP.w * f) * fgTier(f) * sc]];
  const B = it.slot === 'sub' ? SUB_BASE[subOf(h)] : SLOT_BASE[it.slot]; if (!B) return [];
  return [[B.k, B.v[it.z] * m], ...(B.k2 ? [[B.k2, B.v2[it.z] * m]] : []), ...(it.slot === 'body' && COL_HP[it.c] ? [['hpp', COL_HP[it.c]]] : [])]; }   // §E3-9：遠古、深淵的衣服多一行全部血量
const ZMAT7 = ['木製', '銅製', '鐵製', '鋼製', '銀製', '秘銀', '暗鋼'], ZLV = [1, 10, 20, 30, 40, 50, 60], ZBASE = [150, 450, 850, 1400, 2000, 2600, 3400];   // v19.6（E3、K6-1）：一區一種材質、需要等級照區、區域基本價
function itemName(h, it){ if (!it) return '（沒有）'; const mt = ZMAT[it.z];
  const base = it.slot === 'w' ? ZMAT7[clamp(it.z, 0, 6)] + WTYPE[wTypeOf(h)].n : it.slot === 'sub' ? (SUB2[subOf(h)] ? SUB2[subOf(h)].ln[mt] : '副手') : GEAR2[it.slot].ln[mt];
  const m7 = ZMAT7[clamp(it.z, 0, 6)].replace('製', '');
  return (it.slot === 'w' ? base : it.slot === 'sub' ? m7 + (SUB2[subOf(h)] ? SUB2[subOf(h)].ln[0].slice(1) : '副手') : m7 + SLOT_N[it.slot]); }   // §E3-1：名字不寫＋幾，＋幾是部位的
const itemTxt = (h, it) => [...itemMain(h, it), ...(it.x || [])].map(([k, v]) => k === 'atkx' ? `威力 ×${v.toFixed(1)}` : statTxt(k, v)).join('・');
// 勇者身上的裝備；舊存檔（武器、衣服用錢買的、h.eq）照材質換成白色同等級
function gearOf(h){
  if (h.gear) { if (!h.slotF) fgTake(h); return h.gear; }
  const zOf = m => [0, 2, 4, 6][m || 0], eq = h.eq || {}, g = {};
  const cOf = r => [0, 2, 3, 4][r || 0];
  g.w = { slot:'w', z:zOf(h.wpn), c:0, x:(h.wx || []).slice(), f:h.wf || 0 };
  g.body = { slot:'body', z:zOf(eq.body ? eq.body.m : h.arm), c:cOf(eq.body && eq.body.r), x:(eq.body && eq.body.x) || [], f:h.af || 0 };
  ['head', 'hand', 'foot', 'acc', 'sub'].forEach(s => { const e = eq[s]; g[s] = e && e.m ? { slot:s, z:zOf(e.m), c:cOf(e.r), x:e.x || [], f:0 } : (e && e.r ? { slot:s, z:0, c:cOf(e.r), x:e.x || [], f:0 } : null); });
  h.gear = g; fgTake(h); return g;
}
// 舊存檔：身上每件的＋幾搬到那一格，裝備上的拿掉（只做一次）
function fgTake(h){ h.slotF = {}; SLOTS7.forEach(s => { const it = h.gear[s]; if (!it) return; if (it.f) h.slotF[s] = it.f; delete it.f; }); }
// §E3-1：換上任何一件，那一格的＋幾都不變；裝備自己帶著比較高的＋幾（上一位留下的套裝件）才會變高
function equipItem(h, it, sl = slotFor(h, it)){ const g = gearOf(h), old = g[sl]; if ((it.f || 0) > fgLv(h, sl)) fgSet(h, sl, it.f); delete it.f; g[sl] = it; if (it.slot === 'w') h.wpn = ZMAT[it.z]; if (it.slot === 'body') h.arm = ZMAT[it.z]; return old; }
const recycleP = it => it ? Math.round(20 * Math.pow(1 + it.z, 1.6) * [1, 2, 4, 8, 16, 32, 64, 128][it.c]) : 0;   // §E3-1：＋幾留在部位，回收價不算
const FORGE_GX = 1;   /* v22.53：平常強化不用素材，金幣照原價（原本有素材打七折） */ const FORGE_GX0 = .7;   // v18.47：鐵匠改成要素材，金幣打七折
const FORGE_HILT = .9;   // §故 閉眼劍柄「平安收場」：強化便宜一成（方絢 12/26；原本寫成功率高一點，強化一定成功所以沒作用）
const forgeP0 = f => 100 + 100 * f, forgeP = (h, sl) => Math.round(forgeP0(fgLv(h, sl)) * FORGE_GX * (typeof stT === 'function' && stT('vil', 1) ? FORGE_HILT : 1));   // v22.66（12/18 討論決定 3）：價錢只看等級，每級 100＋100×級（+0→+1 是 100、到 +25 共 32,500 金），跟哪一區、什麼顏色無關
// 魔力
const MPC = { warrior:.8, archer:1, thief:1, mage:1.6 };
const maxMp = h => Math.round((20 + h.lv * 2) * (MPC[h.cls] || 1) + (hStats(h).mpx || 0));
// v18.44（12/1 19:30～19:50 開發者「有魔力就盡量用技能」「睡覺不補滿血量也是，跟體力一樣依照時間慢慢回」「魔力、血量、體力藥水放商店，勇者跟玩家都可以買；血量最便宜、再來體力、再來魔力」→「開工」）
const MP_SLEEP = .10, MP_AWAKE = .03, HP_SLEEP = .08, HP_REST = .04, HP_AWAKE = .01;   // 每遊戲小時回最大值的幾成
const STA_POT_PRICE = 30, MP_POT_PRICE = 30,   /* v21.99（開發者 12/15）：小瓶都 30 */ STA_POT_V = 30, MP_POT_V = 15, staPotP = () => Math.round(STA_POT_PRICE * potDisc()), mpPotP = () => Math.round(MP_POT_PRICE * potDisc());   // v18.55：診所折扣三種都算   // 體力藥水 +30、魔力藥水回 5 成；血量藥水沿用 POT_PRICE（v21.82 起三種都跟商店價一樣 20／20／25，開發者 12/13）、回 4 成；身上各最多 POT_MAX 瓶
const skMinCost = h => { const L = [...(SKILL[h.cls] || []), ...(h.br && SKILL[h.br] ? SKILL[h.br] : [])].map(x => SKCOST[x[0]]).filter(v => v > 0); return L.length ? Math.min(...L) : 0; };
// 打怪中：魔力不夠放技能就喝魔力藥水；體力少於 20 喝體力藥水（回傳 true＝這次喝了，畫面跳字用）
function mpDrink(h, MX){ const c = skMinCost(h), f = ['mpPots', 'mpM', 'mpL'].findIndex(k => (h[k] || 0) > 0); if (!c || f < 0 || (h.mpv ?? MX) >= c) return false; h[['mpPots', 'mpM', 'mpL'][f]]--; if (typeof statPot === 'function') statPot('puM'); const m0 = h.mpv || 0; h.mpv = Math.min(MX, m0 + PV.m[f]); if (typeof potNum === 'function' && h === H()) potNum('mp', Math.round(h.mpv - m0)); return true; }   /* v22.83：喝了跳藍字 */   // v21.96：固定數字（ware.js PV）   // v19.7：小中大
function staDrink(h){ const f = ['staPots', 'staM', 'staL'].findIndex(k => (h[k] || 0) > 0); if (f < 0 || h.sta >= (typeof otOn === 'function' && otOn(h) && otRash(h) ? 30 : 20)) return false; h[['staPots', 'staM', 'staL'][f]]--; if (typeof statPot === 'function') statPot('puS'); adj('sta', [30, 50, 80][f]); if (typeof potHurt === 'function') potHurt(h, [30, 50, 80][f]); return true; }   // v22.42：加班時拚命型 30 就喝；喝了傷身（ot.js potHurt）
// 每一格：血量、魔力照時間慢慢回（main.js simulate；離線補跑也一樣）
function hpMpTick(h, hr, dt){
  if (!h || ['dead', 'dying', 'retired', 'left'].includes(h.act)) return;
  const hrs = dt / DAY_SEC * 24, sl = typeof staSleep === 'function' && staSleep(h, hr), M = maxMp(h);
  h.mpv = Math.min(M, (h.mpv ?? M) + M * (sl ? MP_SLEEP : MP_AWAKE) * hrs);
  if (h.hp >= 1) return;
  const ph = h.act === 'mission' && typeof mPhase === 'function' ? mPhase(h) : null, fight = (h.act === 'hunt' && hr >= 7 && hr < 17.5) || ['work', 'nwork', 'slot'].includes(ph);
  if (fight) return;   // 打怪中不會自己回（靠回復、技能、藥水）
  const rest = ['rest', 'bed', 'slack', 'strike', 'post'].includes(h.act) || postIn(h) || (!offline && typeof V !== 'undefined' && V.inside === 'home');
  h.hp = Math.min(1, h.hp + (sl ? HP_SLEEP : rest ? HP_REST : HP_AWAKE) * hrs); }
const SKCOST = { 重擊:5, 偷襲:5, 三連射:5, 火球:5, 鐵壁:8, 旋風斬:12, 突刺:8, 龍之咆哮:12, 犧牲:20, 箭雨:8, 暴風箭雨:20, 瞄準:8, 致命一箭:20, 爆炎:6, 隕石:10, 冰凍:8, 暴風雪:20,
  治癒:8, 淨化:12, 影分身:8, 背刺:12, 煙霧彈:8, 金錢鏢:20, 逆守之刃:10 };   // v18.55：逆守之刃

// ---------- 掉落 ----------　§E1 §E2
const rollChestT = z => wpick(CHEST_Z[clamp(z, 0, 6)]);
function giveChest(h, t, z, src){ h.bag = h.bag || [];
  if (h.bag.length >= BAG_MAX) { if (!offline && h.bagFull !== dk()) { h.bagFull = dk(); ev('warn', '寶箱', `${h.name}${src}看到${CHEST[t].n}，但身上已經背了 ${BAG_MAX} 個，帶不走`); } return false; }
  h.bag.push({ id:Date.now() % 1e9 + Math.floor(Math.random() * 1e4), t, z:clamp(z, 0, 6) }); if (!offline || t >= 1) ev('good', '寶箱', `${h.name}${src}撿到${chestName(t, z)}`); return true; }
const chestName = (t, z) => ZONES[clamp(z, 0, 6)].n + CHEST[t].n;   // v20.41（開發者「撿到寶箱的名稱，譬如森林木箱、草原銀箱、荒地金箱，地區＋等級」）
function gainKey(n, src){ S.keys = (S.keys || 0) + n; if (src && !offline) ev('good', '鑰匙', `${src}拿到 ${n} 把鑰匙`); }
// §E1-2-1（方絢 12/22「勇者打到的東西，與寶箱改成一回到村莊就進倉庫」）：走進村口當下就放（bagVil，main.js 每一刻看）；出遠門的路上不放，走進村口那天才放
// out：放進去的東西記在這裡（[圖示網址, 幾個, 先跳哪個]），給頭上跳的牌子用
function bagHome(quiet, out){ const h = H(); S.ware = S.ware || []; h.bag = h.bag || []; matHome(h, quiet, out); if (!h.bag.length) return 0;   // v18.47：素材也一起放
  const n = Math.min(WARE_MAX - S.ware.length, h.bag.length);
  if (n <= 0) { if (!quiet && !offline && h.bagStay !== S.day) { h.bagStay = S.day; ev('warn', '寶箱', `倉庫的寶箱滿了，${h.name}身上還背著 ${h.bag.length} 個`); } return 0; }
  const got = h.bag.splice(0, n); S.ware.push(...got); if (h.bag.length && !quiet) h.bagStay = S.day;   /* 下面那句已經寫還背著幾個，不再多寫一句 */
  if (out) got.forEach(c => { const s = chestURL(c.t, c.z), o = out.find(x => x[0] === s); if (o) o[1]++; else out.push([s, 1, 10 + c.t]); });
  if (!quiet && !offline) ev('good', '寶箱', `${h.name}把 ${n} 個寶箱${typeof featOn === 'function' && !featOn('ware') ? '帶回事務所放著' /* v22.73：倉庫還沒開，先不提倉庫 */ : '放進倉庫' /* v22.77（新手試玩：「倉庫」「事務所倉庫」以為是兩個地方） */}${h.bag.length ? `（倉庫滿了，還背著 ${h.bag.length} 個）` : ''}`); return n; }
// 他人真的走進村子了（vilTick 已經把他放在村口）：放進倉庫。剛走進來的那一下，頭上跳出東西和數字；受傷走回來、被擡回來的只記一句，不打斷那段畫面
function bagVil(h){ if (offline || !((h.bag && h.bag.length) || matAny(h)) || typeof V === 'undefined' || V.lastRaw !== 'vil' || V.exiting || heroMapRaw(h) !== 'vil' || !inVil(h) || heroHidden(h) || typeof VRAID !== 'undefined' && VRAID /* 守村打完再放 */) return;
  const L = [], fx = V.inAt && performance.now() - V.inAt < 3000 && !h.hw && h.act !== 'bed' && !carryOn(); bagHome(false, L); if (!L.length) return;
  if (fx) bagFx(L); if (typeof popMark === 'function') popMark();   // 倉庫、打造的教學卡等東西跳完再出來（至少隔 6 秒）
  save(); renderAll(); }
// 進倉庫的東西還在他頭上跳：新功能卡、森林那些卡先等（他進屋、你在看別棟時不等）
const bagFxOn = () => turnBusy() || !V.inside && !V.look && FXQ.some(f => f.wk != null);
// 頭上最多 4 樣：寶箱、少見的先，其他合成一個數字
function bagFx(L){ L.sort((a, b) => b[2] - a[2] || b[1] - a[1]); const top = L.length > 4 ? L.slice(0, 3) : L, n = L.slice(top.length).reduce((s, x) => s + x[1], 0);
  buyFx(top.map(([src, c]) => ({ src, t:`+${fmt(c)}` })).concat(n ? [{ nm:'其他', t:`+${fmt(n)}` }] : [])); const f = FXQ[FXQ.length - 1]; if (f && f.kind === 'buy') { f.wk = dk(); turnNew('say'); } }   // wk：只在村子裡、當天演，隔天早上出門不再接著跳
function lootDay(){ const h = H(); S.ware = S.ware || []; h.bag = h.bag || [];
  const camp = h.act === 'mission' && h.mission && typeof mKind === 'function' && (mKind(h.mission) === 'trip' || !!h.mission.stay) || !offline && cbOpen() && h.postWake === dk() && !inVil(h) && Math.abs(h.x - cbDoorX()) >= 60;   // 離線、或還沒走進村口的：早上照舊補放（紮營的不放；有王都分部時，住遠方據點的也不放，睡滿兩晚回村那天才放。沒有分部的人會一直住據點，照舊每天早上放，不然背包會滿）
  if (!camp && (h.bag.length || matAny(h))) bagHome(true); }

// ---------- v21.10 開寶箱動畫（開發者 12/9「物品從寶箱裡飛掉出來」，草圖 J 甲）：抖 → 打開發光 → 東西轉圈飛出、掉在旁邊彈一下 → 下面才出現卡片；點一下跳過　§E2-3
// mode：''＝一般、'gold'＝開出寶物（金光、閃光多）、'fail'＝鑰匙斷掉（抖久一點、喀、不打開）
function chestStage(t, z, itemHtml, mode = ''){ const cm = { gold:'cxg', fail:'cxf' }[mode] || '', n = mode === 'gold' ? 10 : 6, sp = Array.from({ length:n }, (_, i) => { const a = -Math.PI * (.1 + .8 * i / (n - 1)), r = 70 + (i % 3) * 12; return `<i class="cxsp" style="--dx:${Math.round(Math.cos(a) * r)}px;--dy:${Math.round(Math.sin(a) * r)}px"></i>`; }).join('');
  return `<div class="cxs ${cm}" data-t="${t}" data-z="${z}"><div class="cxl"></div>${mode === 'fail' ? '' : sp}<span class="cxc">${chestSvg(t, 6, false, z)}</span>${(Array.isArray(itemHtml) ? itemHtml : itemHtml ? [itemHtml] : []).map((t, i, A) => { const one = A.length === 1, sd = i % 2 ? -1 : 1, j = Math.floor(i / 2), fx = one ? 88 : sd * (62 + 36 * (j % 2)), fy = one ? 6 : 6 - 36 * Math.floor(j / 2); return `<span class="cxi" style="--fx:${fx}px;--fy:${fy}px;animation-delay:${(i * .12).toFixed(2)}s">${t}</span>`; }).join('')}<b class="cxk">${mode === 'fail' ? '喀！' : '！'}</b></div>`; }
function chestPlay(){ const st = document.querySelector('#mBox .cxs'), rest = document.querySelector('#mBox .cxr'); if (!st) { if (rest) rest.classList.add('on'); return; }
  const fail = st.classList.contains('cxf'), T = [];
  const open = () => { if (st._open) return; st._open = 1; st.querySelector('.cxc').innerHTML = chestSvg(+st.dataset.t, 6, true, +st.dataset.z); st.classList.add('cxop'); };
  const end = () => { T.forEach(clearTimeout); if (!fail) open(); st.classList.add('cxdn'); if (rest) rest.classList.add('on'); $('mBox').removeEventListener('click', skip, true); };
  const skip = e => { if (st.classList.contains('cxdn')) return; if (e.target.closest('#popX')) return; e.stopPropagation(); e.preventDefault(); end(); };
  $('mBox').addEventListener('click', skip, true);
  st.classList.add('cxsh');
  if (fail) T.push(setTimeout(() => { st.classList.add('cxkk'); }, 900), setTimeout(end, 1300));
  else T.push(setTimeout(() => { st.classList.remove('cxsh'); open(); }, 500), setTimeout(end, 1400 + Math.max(0, st.querySelectorAll('.cxi').length - 1) * 120)); }   // v21.38：開到幾樣就一樣一樣飛出來，全部落地才出現下面的清單
// ---------- 開箱、鎖匠、鐵匠 ----------　§E2
function openChest(id){ const h = H(); S.ware = S.ware || []; const i = S.ware.findIndex(c => c.id === id); if (i < 0) return;
  if ((S.keys || 0) < 1) { toast('沒有鑰匙'); return; }
  const ch = S.ware[i]; S.keys--;
  if (!chance(CHEST[ch.t].p + (typeof stT === 'function' && stT('vil', 2) ? .15 : 0))) { S.keyBroken = (S.keyBroken || 0) + 1; renderAll(); openPop(`<div style="text-align:center">${chestStage(ch.t, ch.z, '', 'fail')}<div class="cxr"><div class="f16" style="margin-top:6px">鑰匙斷掉了……${CHEST[ch.t].n}還鎖著。</div><div class="f14 mu">斷掉的鑰匙可以請鎖匠修（${KEY_FIX} 金）。</div></div></div>`, '開箱', IC('寶物', 2), true, 1); chestPlay(); return; }
  S.ware.splice(i, 1);
  if (ch.t === 2 && chance(.1)) { const before = h.charms.length; findTreasure(clamp(ch.z, 0, 6)); renderAll(); const got = h.charms.length > before, tk = got && h.charms[h.charms.length - 1]; openPop(`<div style="text-align:center">${chestStage(ch.t, ch.z, got ? treIc(tk, 3) : IC('金幣', 3), 'gold')}<div class="cxr"><div class="f16" style="margin-top:6px">${got ? `開出了寶物「${TREASURES[tk].n}」！` : '開出了寶物（帶不下，換成錢了）'}</div></div></div>`, '開箱', IC('寶物', 2), true, 1); chestPlay(); return; }
  const it = rollItem(h, Math.min(6, ch.z + (chance(CHEST_UP) ? 1 : 0)), wpick(CHEST_COL[ch.t])); showLoot(h, it, ch);   // v18.20：3 成開出下一區的裝備（戰力才跟得上去下一區）
}
// ---------- v18.17 裝備圖示（11/30 定案，design-wip design/ui/gear/tools/final.py 產生） ----------　§K6 §E3
// 邊框顏色＝等級；圖示顏色＝附帶能力裡數值最大的那項（血量、魔力先除 2 再比），沒有附帶＝原本的材質色。'1''2''3'＝換色的亮／中／暗
const GEARIC = /*GEARIC*/{"onehand":{"r":["......aaaa......",".....aaaaaa.....","....aaabcaaa....","....aabbccaa....","....aabbccaa....","....aabbccaa....","....aabbccaa....","....aabbccaa....","....aabbccaa....","....aabbccaa....","....aaa22aaa....","....aa1111aa....","....aaaddaaa....",".....aaddaa.....",".....aaaaaa.....","......aaaa......"],"p":{"a":"#3f2631","b":"#8b9bb4","c":"#c0cbdc","d":"#bd6c4a"},"d":["#c0cbdc","#8b9bb4","#52607c"]},"twohand":{"r":["......aaaa......",".....aaaaaa.....","....aaabcaaa....","....aabbccaa....","....aabbccaa....","....aabbccaa....","....aabbccaa....","....aabbccaa....","....aabbccaa....","...aaabbccaaa...","...aaaa11aaaa...","...aadd22ddaa...","...aaaabbaaaa...","....aaabbaaa....",".....aaaaaa.....","......aaaa......"],"p":{"a":"#3f2631","b":"#bd6c4a","c":"#eaa56c","d":"#c0cbdc"},"d":["#c0cbdc","#8b9bb4","#52607c"]},"lance":{"r":["......aaaa......",".....aaaaaa.....","....aaaSSaaa....","...aaaWSSsaaa...","...aaWSSSssaa...","...aaSSSsssaa...","...aaa1112aaa...","....aa2223aa....","....aaahHaaa....",".....aahHaa.....",".....aahHaa.....",".....aahHaa.....",".....aahHaa.....",".....aa23aa.....",".....aaaaaa.....","......aaaa......"],"p":{"a":"#3f2631","H":"#95583f","S":"#e6edf5","W":"#ffffff","h":"#c98a62","s":"#a9b8cc"},"d":["#c0cbdc","#8b9bb4","#52607c"]},"dagger":{"r":["................","................",".......aaa......","......aaaaa.....",".....aaabaa.....",".....aabbaa.....",".....aabbaa.....",".....aabbaa.....",".....aabbaa.....","....aaa22aaa....","....aa1111aa....","....aaaccaaa....",".....aaccaa.....",".....aaaaaa.....","......aaaa......","................"],"p":{"a":"#3f2631","b":"#c0cbdc","c":"#bd6c4a"},"d":["#c0cbdc","#8b9bb4","#52607c"]},"bow":{"r":["...aaaaaa.......","..aaaaaaaaa.....","..aabcbbaaaa....","..aabcbbbbaaa...","..aaadabbbbaa...","...aacaaaeeaaa..","...aacaaaa11aa..","...aaca.aa22aa..","...aaca.aa22aa..","...aacaaaa11aa..","...aacaaaeeaaa..","..aaadabbbbaa...","..aabcbbbbaaa...","..aabcbbaaaa....","..aaaaaaaaa.....","...aaaaaa......."],"p":{"a":"#3f2631","b":"#bd6c4a","c":"#c0cbdc","d":"#8b9bb4","e":"#763b36"},"d":["#c0cbdc","#8b9bb4","#52607c"]},"staff":{"r":[".....aaaaaa.....","....aaaaaaaa....","...aaaoooOaaa...","..aaaoWooOOaaa..",".aaaaoWooOOaaaa.",".aakkoooOOOkkaa.",".aakkkoOOOkkKaa.",".aaakk1223KKaaa.","..aaaakkKKaaaa..","...aaaakKaaaa...",".....aakKaa.....",".....aakKaa.....",".....aakKaa.....",".....aaKKaa.....",".....aaaaaa.....","......aaaa......"],"p":{"a":"#3f2631","K":"#bd6c4a","O":"#4fa8ee","W":"#ffffff","k":"#eaa56c","o":"#9fe0ff"},"d":["#ffffff","#e6ecf5","#8b9bb4"]},"rod":{"r":["................","......aaaa......",".....aaaaaa.....","...aaaayyaaaa...","..aaaaayYaaaaa..","..aayyyWyyYYaa..","..aaayyyyYYaaa..","...aayyYYYYaa...","...aaa1112aaa...","....aa2223aa....","....aaakKaaa....",".....aakKaa.....",".....aakKaa.....",".....aa12aa.....",".....aaaaaa.....","......aaaa......"],"p":{"a":"#3f2631","K":"#763b36","W":"#ffffff","Y":"#f0a030","k":"#bd6c4a","y":"#ffd84a"},"d":["#ffffff","#e6ecf5","#8b9bb4"]},"xbow":{"r":["................","...aaaaaaaaaa...","..aaaaaaaaaaaa..",".aaaSSSSSSssaaa.","aaaSSSsssssssaaa","aaSSaaahHaaassaa","aaSaaaahHaaaasaa","aaaaaaahHaaaaaaa",".aaaaa1112aaaaa.","....aa2223aa....","....aaahHaaa....","....aaahHaaa....","....aahhHHaa....","....aaaaaaaa....",".....aaaaaa.....","................"],"p":{"a":"#3f2631","H":"#95583f","S":"#e6edf5","h":"#c98a62","s":"#a9b8cc"},"d":["#c0cbdc","#8b9bb4","#52607c"]},"darts":{"r":[".......aa.......","......aaaa......",".....aabbaa.....",".....aabcaa.....","....aabbccaa....","....aabbccaa....",".....aabcaa.....","......aaaa......",".....aa12aa.....",".....aa21aa.....",".....aa12aa.....","......aaaa......",".....aaccaa.....","....aacaacaa....",".....aaccaa.....","......aaaa......"],"p":{"a":"#3f2631","b":"#c0cbdc","c":"#8b9bb4"},"d":["#d2884a","#a0522d","#763b36"]},"shield":{"r":["................",".aaaaaaaaaaaaaa.","aaaaaaaaaaaaaaaa","aaSSSSSSSSSSssaa","aaSWSSS12SSSssaa","aaSWSSS12SSSssaa","aaSSS111122Sssaa","aaSSS222233Sssaa","aaSSSSS12SSsssaa","aaaSSSS23SSssaaa",".aaSSSSSSSsssaa.",".aaaSSSSSsssaaa.","..aaaSSSsssaaa..","...aaassssaaa...","....aaaaaaaa....",".....aaaaaa....."],"p":{"a":"#3f2631","S":"#e6edf5","W":"#ffffff","s":"#a9b8cc"},"d":["#c0cbdc","#8b9bb4","#52607c"]},"quiver":{"r":["..........aaaaaa",".........aaaaaaa","........aaabbbaa","........aabbbbaa","........aaacbbaa",".......aaacabaaa","......aaacaaaaa.","...aaaaacaaaaa..",".aaaaaacaaa.....","aaaa22caaa......","aa222c2aa.......","aaa2a22aa.......",".aaa22aaa.......","..aaa2aa........","...aaaaa........","....aaa........."],"p":{"a":"#3f2631","b":"#c0cbdc","c":"#bd6c4a"},"d":["#c0cbdc","#8b9bb4","#52607c"]},"book":{"r":["..aaaaaaaaaaaa..",".aaaaaaaaaaaaaa.",".aa3111111111aa.",".aa3111111112aa.",".aa3111bb1112aa.",".aa311bccb112aa.",".aa31bccccb12aa.",".aa31bccccb12aa.",".aa311bccb112aa.",".aa3111bb1112aa.",".aa3111111112aa.",".aa3111111112aa.",".aa3aaaaaaaaaaa.",".aa3bbbbbbbbbaa.",".aaaaaaaaaaaaaa.","..aaaaaaaaaaaa.."],"p":{"a":"#3f2631","b":"#ffffff","c":"#fac846"},"d":["#d2884a","#a0522d","#763b36"]},"head":{"r":["................","................","................",".....aaaaaa.....",".aaaaaaaaaaaaaa.","aaaaabcddceaaaaa","a111adddddea111a","a111adddddea112a","a222adcddcea223a","a3333aeeecaaa3aa","aaaaaaaaaaaaa32a",".aaaaaaaaaaa2a3a",".........aa2aaa3","........aa2aa.aa","........aaaa...a",".........aa....."],"p":{"a":"#3f2631","b":"#e6ecf5","c":"#52607c","d":"#c0cbdc","e":"#8b9bb4"},"d":["#d2884a","#a0522d","#763b36"]},"body":{"r":["....aaa..aaa....","...aaaaaaaaaa...","..aabbbaabbbaa..",".aa222baab222aa.","aab2222cc2222baa","aab2a22aa22a2baa","aaaaa22cc22aaaaa",".aaaa22aa22aaaa.","...aa22cc22aa...","...aaddeeddaa...","...aa222222aa...","..aa22222222aa..","..aaf222222faa..","..aaaaaaaaaaaa..","...aaaaaaaaaa...","................"],"p":{"a":"#3f2631","b":"#e2d2aa","c":"#dcc896","d":"#50321c","e":"#f2c14e","f":"#704424"},"d":["#c0844e","#966036","#7a4a2a"]},"hand":{"r":[".....aa.aa.aa...","....aaaaaaaaaa..","...aa12a12a12aa.","...aa12a12a12aa.","...aa12a12a12aa.","..aaa12a12a12aa.",".aaaa111111112aa","aa12a111111112aa","aa111111111112aa",".aa11111111112aa","..aa111111112aa.","...aa33333333aa.","...aa33333333aa.","...aa33333333aa.","....aaaaaaaaaa..",".....aaaaaaaa..."],"p":{"a":"#3f2631"},"d":["#d2884a","#a0522d","#763b36"]},"foot":{"r":["................","................","...aaaaaaaa.....","..aaaaaaaaaa....","..aawwwwvvaa....","..aawwwwvvaa....","..aa111122aa....","..aa1W1122aaaa..","..aa1111122aaaa.","..aa111111112aaa","..aa1W11111122aa","..aa1111111122aa","..aa3333333333aa","..aaaaaaaaaaaaaa","...aaaaaaaaaaaa.","................"],"p":{"a":"#3f2631","W":"#ffffff","v":"#dcc4a4","w":"#fff6e4"},"d":["#d2884a","#a0522d","#763b36"]},"acc":{"r":["................","......aaaa......",".....aaaaaa.....","....aa1223aa....","...aa212233aa...","...aaaa223aaa...","..aabbaaaabbaa..",".aabbaaaaaacbaa.",".aabaaa..aaacaa.",".aabaa....aacaa.",".aabaa....aacaa.",".aabbaaaaaaccaa.","..aabbaaaaccaa..","...aaabbccaaa...","....aaaaaaaa....","......aaaa......"],"p":{"a":"#3f2631","b":"#ffd75a","c":"#c8961e"},"d":["#ffffff","#e6ecf5","#8b9bb4"]}}/*END*/;
const GEAR_AB = { cri:['#ff8a7a', '#e84537', '#a8281f'], reg:['#8ee08a', '#3fae4a', '#25723a'], mp:['#8fc8ff', '#2f7fe0', '#1d4f9c'], hit:['#e0a8f0', '#a85cd0', '#6e3a96'],
  eva:['#a8f4ff', '#43c8e0', '#1e8aa0'], aspd:['#ffec96', '#fac846', '#c8961e'], cmb:['#ffc07a', '#f08a2a', '#b05a14'], df:['#7a8296', '#4a5068', '#2a2e40'], hpp:['#ffc4dc', '#f07aa8', '#b04a78'] };
const topAb = it => { let b = null, bv = -1; (it && it.x || []).forEach(([k, v]) => { const w = k === 'hpp' || k === 'mp' ? v / 2 : v; if (GEAR_AB[k] && w > bv) { bv = w; b = k; } }); return b; };
const icKey = (h, sl) => sl === 'w' ? wTypeOf(h) : sl === 'sub' ? subOf(h) : sl === 'acc2' ? 'acc' : sl;
const GIC_URL = {};
// v19.6（K6-1 定稿 design-wip design/ui/k4/草圖_K6-1_裝備地區材質_定稿.png）：本體顏色＝哪一區；弓身、杖身的木頭也換色
const ZRAMP = [['#bd6c4a', '#763b36', '#3f2631'], ['#e38628', '#ba662a', '#7a3123'], ['#5a6988', '#3e4e6e', '#262b44'], ['#79a7e8', '#4f749c', '#3d5782'], ['#ebf3f6', '#c0cbdc', '#8c9cb5'], ['#99d8f8', '#00c6f4', '#009adc'], ['#d176d0', '#9b4ca3', '#3d212d']];
const GWOOD = { '#eaa56c':0, '#bd6c4a':1, '#763b36':2 };
function gearGrid(key, ab, z){ const ic = GEARIC[key]; if (!ic) return null; const c3 = z != null && ZRAMP[z] ? ZRAMP[z] : ab ? GEAR_AB[ab] : ic.d, wood = z != null && (key === 'bow' || key === 'staff');
  return ic.r.map(r => [...r].map(ch => ch === '.' ? null : '123'.includes(ch) ? c3[+ch - 1] : wood && GWOOD[ic.p[ch]] != null ? c3[GWOOD[ic.p[ch]]] : ic.p[ch])); }
function gearURL(key, ab, z, c = 0){ const dk7 = c === 7, k = key + '|' + ab + '|' + z + (dk7 ? '|7' : ''); if (GIC_URL[k]) return GIC_URL[k]; const g = gearGrid(key, ab, z); if (!g) return '';
  const cv = document.createElement('canvas'); cv.width = 16; cv.height = 16; const x = cv.getContext('2d');
  g.forEach((r, y) => r.forEach((c, xx) => { if (c) { x.fillStyle = dk7 ? g8Dark(c) : c; x.fillRect(xx, y, 1, 1); } })); return GIC_URL[k] = cv.toDataURL(); }
// 地區的點點拿掉了（方絢 12/25「箭圖示右上角被擋住」）：哪一區看名字（木製、銅製、鐵製…）和圖示本體的顏色
// v22.53：星星（新畫，外框兩格粗）
let FG_STAR = null; const fgStarImg = () => FG_STAR || (FG_STAR = (() => { const S5 = ['....#....', '...###...', '#########', '.#######.', '..#####..', '.###.###.', '.##...##.']; return pxArt(13, 11, (x, y) => { const r = S5[y - 2], c = r && r[x - 2]; return c === '#' ? (y <= 4 ? '#fff3a0' : '#ffd23a') : null; }, 1); })());
const gearImg = (h, sl, it, z = 48) => `<span style="position:relative;display:block;width:${z}px;height:${z}px"><img src="${gearURL(icKey(h, sl), topAb(it), it ? clamp(it.z, 0, 6) : undefined, it ? it.c : 0)}" width="${z}" height="${z}" alt="" style="image-rendering:pixelated;display:block">${it && it.c === 6 ? g8Shine(icKey(h, sl), clamp(it.z, 0, 6)) : ''}${it && it.set != null && typeof setMark === 'function' ? setMark(it.set, z) : ''}${(n => n ? `<i class="gstar">${`<img src="${fgStarImg()}" alt="">`.repeat(n)}</i>` : '')(fgStar(fgWorn(h, sl, it)))}</span>`;   /* v22.53：跳階過幾次，左下排幾顆星（最多 5 顆）；§E3-1 星星是部位的，只畫在身上那件 */   // v22.04：套裝件左上盾牌、右下「所」
const turnG = G => G.map((row, y) => row.map((_, x) => G[15 - x][y]));
// 舉起來的手：從第 top 排畫到原本的手，膚色拿身體現在的（生氣、生病會變色）；put(x, y, 顏色)，座標是身體 16×16 的格子
function armUp(B, top, put){ const m = {}; for (let y = 6; y < 10; y++) for (let x = 5; x < 11; x++) { const c = B[y][x]; if (c && c !== '#3f2631') m[c] = (m[c] || 0) + 1; }
  const sk = Object.keys(m).sort((a, b) => m[b] - m[a])[0]; for (let y = top - 1; y < 13; y++) for (let x = 11; x < 15; x++) put(x, y, y < top || x < 12 || x > 13 ? '#3f2631' : sk); }
// 手握在哪：l、b＝握的那一邊的左緣和最下面一排：法杖、短杖、長槍、弩的頭比柄寬，只量最下面 4 排（柄），其他量整張圖
const GRIP_LOW = ['staff', 'rod', 'lance', 'xbow'], GRIP_UP = { staff:3, rod:3, lance:2 };   // GRIP_UP：往上提幾格，頭才不會蓋到臉
// §K6-5 量柄在哪（受傷回憶舉高武器也用）
function gripOf(G, t){ let b = 0, l = 16; const low = GRIP_LOW.includes(t); G.forEach((r, y) => { if (r.some(Boolean)) b = y; }); G.forEach((r, y) => { if (!low || y > b - 4) r.forEach((c, x) => { if (c) l = Math.min(l, x); }); }); return { l, b }; }
// §K6-5 拿在身體右邊時要畫的圖和位置（跟身體 16×16 的左上角差幾格，br＝身體最右邊）：走在外面、攻擊、裝備頁中間的小人都用這裡。弩轉成朝前，手抬起來握尾端（arm＝手抬到第幾排）
function holdOf(G, t, br = 15){ if (t === 'xbow') return { G:turnG(G), x:br - 3, y:1, arm:9 };
  const P = gripOf(G, t); return { G, x:br - P.l - (t === 'bow' ? 2 : GRIP_LOW.includes(t) ? 3 : 4), y:15 - P.b - (GRIP_UP[t] || 0) }; }
// 戒指兩格：有空格放空格；都戴著就換掉比較弱的那個
function slotFor(h, it){ if (it.slot !== 'acc') return it.slot; const g = gearOf(h); if (!g.acc) return 'acc'; if (!g.acc2) return 'acc2';
  const p = sl => { const o = g[sl]; g[sl] = it; const v = power2(h); g[sl] = o; return v; }; /* 兩格的＋幾各自留著，比的是換掉哪一只比較好 */ return p('acc2') >= p('acc') ? 'acc2' : 'acc'; }
// 裝備頁中間的勇者：只畫手上的武器（11/30 13:59）
function dollImg(h){   // 衣服照職業、頭部統一（不戴帽子）；武器拿在身體右邊、壓到手一點點像握著（11/30 16:13、16:16）
  const B = kenGrid(h, null), W = 44, HH = 26, o = document.createElement('canvas'); o.width = W; o.height = HH; const c = o.getContext('2d');   // v18.34：留空間給超出頭框的頭髮（包包頭、雙馬尾）
  const put = (G, ox, oy) => G.forEach((r, y) => r.forEach((col, x) => { if (col) { c.fillStyle = col; c.fillRect(ox + x, oy + y, 1, 1); } }));
  (B.ex || []).forEach(([x, y, col]) => { c.fillStyle = col; c.fillRect(4 + x, 5 + y, 1, 1); }); put(B, 4, 5); clwBackCells(B, h).forEach(([x, y, col]) => { c.fillStyle = col; c.fillRect(4 + x, 5 + y, 1, 1); });   /* §B6-1 */ let br = 0; B.forEach(r => r.forEach((col, x) => { if (col) br = Math.max(br, x); }));
  const g = gearOf(h).w && gearGrid(wTypeOf(h), topAb(gearOf(h).w));
  if (g) { const P = holdOf(g, wTypeOf(h), br); put(P.G, 4 + P.x, 5 + P.y); if (P.arm) armUp(B, P.arm, (x, y, col) => { c.fillStyle = col; c.fillRect(4 + x, 5 + y, 1, 1); }); }   // 往左壓 4 格（弓 2 格），像握在手上（16:16）
  const d = c.getImageData(0, 0, W, HH).data; let x0 = W, y0 = HH, x1 = 0, y1 = 0;
  for (let y = 0; y < HH; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 10) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const w = x1 - x0 + 1, hh = y1 - y0 + 1, t = document.createElement('canvas'); t.width = w; t.height = hh; t.getContext('2d').drawImage(o, x0, y0, w, hh, 0, 0, w, hh); return { u:t.toDataURL(), w, h:hh }; }

// ---------- 開箱 ----------　§E2-3
// 卡片上每項能力：同名的加總後跟另一件比，高＝綠字、低＝紅字（11/30 13:57）
const sumsOf = (h, it) => { const m = {}; if (it) [...itemMain(h, it), ...(it.x || [])].forEach(([k, v]) => { const n = k === 'atkx' ? '威力' : STAT_N[k] || k; m[n] = (m[n] || 0) + v; }); return m; };
function lootCard(h, t, it, sl, vs){ const col = it ? ICOL[it.c] : ICOL[0], me = sumsOf(h, it), ot = vs !== undefined ? sumsOf(h, vs) : null;
  const lines = it ? itemTxt(h, it).split('・').map(s => { const n = s.split(' ')[0]; if (!ot) return `<div class="f14">${s}</div>`; const a = me[n] || 0, b = ot[n] || 0;
    return `<div class="f14${a > b + 1e-6 ? ' cg' : a < b - 1e-6 ? ' cr' : ''}"${a !== b ? ' style="font-weight:bold"' : ''}>${s}</div>`; }).join('') + (vs ? itemTxt(h, vs).split('・').filter(s => me[s.split(' ')[0]] == null).map(s => `<div class="f14 cr">少 ${s}</div>`).join('') : '') /* 身上那件有、這件沒有的能力也要看得到（v23.44 試跑：只看到變好的） */ : '<div class="f14 mu">（沒有）</div>';
  return `<div class="pb" style="flex:1;min-width:0;padding:8px;background:#fff8e8;box-shadow:inset 0 0 0 3px ${it ? col.c : '#c9b28a'};display:flex;flex-direction:column;gap:3px"${it && it.c >= 6 ? ` data-g8c="${it.c}"` : ''}>
    <div class="f14 mu">${t}</div><div class="ofr" style="gap:6px"><span class="pb ns cbx" ${it && it.c >= 6 ? `data-g8="${it.c}" ` : ''}style="width:44px;height:44px;max-width:none;flex:none">${it ? gearImg(h, sl, Object.assign({}, it), 32) /* 兩張卡都不畫星星：＋幾是部位的 */ : ''}</span>
    <div style="min-width:0"><b class="f16" style="color:${col.tx}">${it ? esc(itemName(h, it)) : SLOT_N[sl]}</b><div class="f14 mu">${it ? col.n : ''}</div></div></div>${lines}</div>`; }
function showLoot(h, it, ch){
  const sl = slotFor(h, it), cur = gearOf(h)[sl], two = it.slot === 'acc' && gearOf(h).acc && gearOf(h).acc2;
  const anim = ch.t != null;   // v21.10：開寶箱才有動畫（打造好了照舊）
  const isSet = it.set != null, oldSet = cur && cur.set != null, lv0 = fgLv(h, sl), lv1 = Math.max(lv0, it.f || 0);   // v22.04（套-7）：套裝件是事務所的：換下來、不換都收進事務所的套裝櫃，不回收
  // §E3-9（12/25 試玩要修的 8 件）：換上去戰力會變低的，黃色按鈕改放在「不換」
  const pw2 = [powerN(h), fgTry(h, sl, it, () => powerN(h))], weak = !!cur && Math.round(pw2[1] * 100) < Math.round(pw2[0] * 100);
  const html = `<div style="text-align:center;margin-bottom:6px">${anim ? `${chestStage(ch.t, ch.z, gearImg(h, sl, it, 48))}<div class="f14 mu">打開了${CHEST[ch.t].n}・${ZONES[ch.z].n}</div>` : `<div class="f16">${ch.title}</div>`}</div>${anim ? '<div class="cxr">' : ''}
    ${isSet && typeof setBarHtml === 'function' ? (() => { const g2 = Object.assign({}, gearOf(h), { [sl]:it }); return `<div class="tslt">${setBarHtml(it.set, setCount(h, it.set, g2), { g:g2, noTip:1 })}<div class="f14 mu">套裝件是事務所的，借他穿；他離開時會還回來</div></div>`; })() : ''}
    <div class="ofr" style="gap:6px;align-items:stretch">${lootCard(h, two ? '身上（比較弱的戒指）' : '身上', cur, sl)}<b class="f22" style="align-self:center">→</b>${lootCard(h, '新的', it, sl, cur || null)}</div>${lv1 ? `<div class="f14 cg" style="text-align:center;margin-top:4px">${lv1 > lv0 ? `換上後，${fgSlN(h, sl)}這格 +${lv0} → +${lv1}` : `${fgSlN(h, sl)}這格的 +${lv0} 不變`}</div>` : ''}
    <div class="f16" style="text-align:center;margin:6px 0 8px">換上後戰力 ${pwN(pw2[0], 1)} → <b class="${weak ? 'cr' : Math.round(pw2[1] * 100) > Math.round(pw2[0] * 100) ? 'cg' : ''}">${pwN(pw2[1], 1)}</b></div>
    <div class="ofr" style="gap:8px"><button class="pb${weak ? '' : ' au'}" id="lootEq" style="flex:1;min-height:52px;font-size:16px;padding:4px 6px">換上${cur ? (oldSet ? '<div class="f14">舊的收回事務所</div>' : `<div class="f14">舊的回收 +${gIC(fmt(recycleP(cur)))}</div>`) : ''}</button><button class="pb${weak ? ' au' : ''}" id="lootRc" style="flex:1;min-height:52px;font-size:16px;padding:4px 6px">不換<div class="f14">${isSet ? (ch.box ? '留在事務所' : '收進事務所') : `新的回收 +${gIC(fmt(recycleP(it)))}`}</div></button></div>${anim ? '</div>' : ''}`;
  openPop(html, ch.t != null ? '開箱' : (ch.head || '打造好了'), IC('寶物', 2), true);
  $('popOk').style.display = 'none'; if (anim) chestPlay();
  if (ch.made) { $('popX').style.display = 'none'; $('mission').onclick = null; }   // §E3-9：打造好的東西一定要選換上或不換，不能按到旁邊就不見
  if (ch.fresh) { const shut = () => { closeMission(); toast(isSet ? '先收著，放在事務所的套裝櫃' : gearPg() ? '先收著，放在「勇者 › 裝備」' : '先幫你收著'); renderAll(); }; $('popX').onclick = shut; $('mission').onclick = e => { if (e.target.id === 'mission') shut(); }; }   // 剛掉的：按 ✕、按到旁邊＝先收著，說一句放在哪
  // §E1-5b：要換掉的那件貼過卷軸，先問要不要用轉移石搬過去（stones.js keepAsk）。「先不換」的新裝備先收著，不回收
  const later = () => { if (ch.made) fgDone(it); if (isSet) { if (!ch.box && typeof setBoxAdd === 'function') setBoxAdd(it); } else if (!ch.gbx) { S.gearBox = (S.gearBox || []).concat([it]), S.gearBoxT = (S.gearBoxT || 0) + 1; } closeMission(); if (ch.done) ch.done(); renderAll(); save(); };
  $('lootEq').onclick = () => { if (typeof scrN === 'function' && (scrN(cur) || cur && cur.wp)) { keepAsk(h, sl, cur, it, doEq, later); return; } if (cur && cur.c >= 6 && !oldSet && !g8Sure('lootEq', cur, '舊的會回收')) return; doEq(); };
  function doEq(q){ if (ch.made) fgDone(it); const pr = q ?? powerN(h) /* q＝用轉移石搬走之前的戰力 */, p0 = Math.round(pr * 100); const old = equipItem(h, it, sl); if (ch.box && S.setBox) S.setBox = S.setBox.filter(x => x !== it); if (ch.gbx) S.gearBox = (S.gearBox || []).filter(x => x !== it); if (old) { if (old.set != null && typeof setBoxAdd === 'function') setBoxAdd(old); else { S.gold += recycleP(old); finAdd('recycle', recycleP(old)); } } const pa = powerN(h), dd = !old || pa > pr + .05 ? 1 : pa < pr - .05 ? -1 : 0, nm = itemName(h, it);   // 原本空著＝一定是變強   // v18.19：台詞看換上之後是變強、差不多、還是變弱
    if (dd > 0) { adj('mood', 4); say(pickS([`${nm}！謝謝老闆`, `${nm}好順手！`, '穿起來剛剛好，感覺變強了', '有這個，下次可以打更遠的地方了'])); }
    else if (dd === 0) say(pickS(['跟原本的差不多嘛', '嗯……好像沒什麼差', '換個新的，心情也好']));
    else { adj('mood', -2); say(pickS(['……老闆，這個其實比較弱耶', '換這個？好吧，聽你的', '原本那個比較順手說'])); }
    closeMission(); if (ch.done) ch.done(); renderAll(); save();
    const d = Math.round(powerN(h) * 100) - p0; if (d) pwAnim(p0, d); if (typeof setAfterEquip === 'function') setAfterEquip(h, it); }
  if (!anim && $('lootEq') && !(typeof mbFind === 'function' && typeof featOn === 'function' && (k => k && !featOn(k))(mbFind('hero', 'gear')))) {   /* v23.04（Duet v23.03 第 1 局 教學 5/9）：裝備頁還沒開時不放這顆，只留「換上」 */ const r = document.createElement('div'); r.className = 'ofr'; r.style.marginTop = '6px'; r.innerHTML = '<button class="pb" id="lootEqGo" style="flex:1;min-height:48px;font-size:16px;padding:4px 6px">換上，去看他的裝備 ›</button>';   /* v22.66（12/18 決定 12）：跟「換上」「不換」同一種按鈕 */ $('lootEq').parentNode.after(r);   // v22.11（快速跳轉 ④）：打造好了
    $('lootEqGo').onclick = () => { $('lootEq').onclick(); if ($('mission').classList.contains('on')) return;   /* §E3-9：還在問要不要回收舊的 */ openSheet('hero', 'gear'); }; }
  $('lootRc').onclick = () => { if (!isSet && it.c >= 6 && !g8Sure('lootRc', it, '真的要回收？')) return;   /* §E3-9：最上面兩級再問一次 */ if (ch.made) fgDone(it); if (ch.gbx) S.gearBox = (S.gearBox || []).filter(x => x !== it); if (isSet) { if (!ch.box && typeof setBoxAdd === 'function') setBoxAdd(it); } else { S.gold += recycleP(it); finAdd('recycle', recycleP(it)); } closeMission(); if (ch.done) ch.done(); renderAll(); save(); };
}
// 按「換上」後：戰力旁邊跳「戰力 ▲N」往上飄、數字跳一下並滾到新值（減少＝紅色 ▼）
function pwAnim(p0, d){ const pw = document.getElementById('gpw'); if (!pw) return; const r = pw.getBoundingClientRect(), up = d > 0;
  const f = document.createElement('div'); f.className = 'pwfly ' + (up ? 'up' : 'dn'); f.textContent = `戰力 ${up ? '▲' : '▼'}${Math.abs(d)}`;
  f.style.right = (innerWidth - r.right) + 'px'; f.style.top = (r.top + 18) + 'px'; document.body.appendChild(f); setTimeout(() => f.remove(), 1500);
  pw.classList.remove('pwbump'); void pw.offsetWidth; pw.classList.add('pwbump'); pw.style.color = up ? '#2e9e4a' : '#d03c32';
  const t0 = performance.now(), tick = () => { if (!pw.isConnected) return; const k = Math.min(1, (performance.now() - t0) / 600); pw.textContent = fmt(Math.round(p0 + d * k)); if (k < 1) requestAnimationFrame(tick); else setTimeout(() => { pw.style.color = ''; }, 600); }; tick(); }

// ---------- 點格子：詳細、強化、回收 ----------　§E3-1 §E3-5
const FORGE_TXT = { w:'攻擊 +1.5%', body:'他受到的傷害 −1.5%', head:'他全部血量 +1.5%', hand:'他全身 +0.5%', foot:'他全身 +0.5%', acc:'他全身 +0.5%', acc2:'他全身 +0.5%', sub:'他全身 +0.5%' };   // v22.53；v22.66（12/18 討論決定 3、4）
function gearPop(sl){ const h = H(), it = gearOf(h)[sl]; if (!it) return; if (it.wp && typeof washPick === 'function') { washPick(sl); return; }   /* §E1-5b：洗鍊抽完還沒選 */ const col = ICOL[it.c], lv = fgLv(h, sl), top = lv >= FORGE_MAX;
  const ft = FORGE_TXT[sl];
  openPop(`<div class="ofr" style="gap:10px"><span class="pb ns cbx" ${gBox(it, 'width:66px;height:66px;max-width:none;flex:none;')}>${gearImg(h, sl, it, 48)}</span>
    <div style="min-width:0"><b class="f22" style="color:${col.tx}">${esc(itemName(h, it))}</b><div class="f14 mu">${col.n}・${ZONES[it.z].n}・${sl === 'sub' ? (SUB2[subOf(h)] || {}).n || '副手' : SLOT_N[sl]}</div></div></div>${typeof gearDesc === 'function' && gearDesc(sl, it) ? `<div class="pb ofc gdsc">${esc(gearDesc(sl, it))}</div>` /* v22.81：裝備介紹（js/gear_more.js） */ : ''}${it.set != null && typeof SET_D !== 'undefined' ? `<div class="tsln">${setMark(it.set, 24).replace(/<b class="tsown".*<\/b>/, '')}<b>${SET_D[it.set].n} ${setCount(h, it.set)}/4</b><small>事務所的，借他穿</small></div>` : ''}
    ${lv || typeof featOn !== 'function' || featOn('up') ? `<div class="pb ofc gpsl"><div><b>${fgSlN(h, sl)}這格 +${lv}</b><small>換裝備、回收都留著</small></div>${lv ? `<span>${fgEff(sl, lv)}</span>` : ''}</div>` : ''}
    <div class="pb ofc" style="margin:10px 0 0;background:#fff8e8">${lv ? '<small class="gpit">這件裝備的能力，換掉就跟著走</small>' : ''}${itemTxt(h, it).split('・').map(t => `<div class="f16">${t}</div>`).join('')}</div>
    <div style="height:8px"></div>
    ${typeof gpX === 'function' ? gpX(it) : ''}
    <div class="ofr" style="gap:8px">${sl === 'w' ? '' : (it.set != null ? '<button class="pb" id="gpB" style="flex:1;min-height:48px;font-size:16px">脫下來，收回事務所</button>' : `<button class="pb" id="gpR" style="flex:1;min-height:48px;font-size:16px">回收（+${gIC(fmt(recycleP(it)))}）</button>`)}</div>`, SLOT_N[sl], IC('鐵匠', 2), true);
  $('popOk').style.display = 'none';
  { const x = typeof featOn === 'function' && !featOn('up') ? null /* §E3-2：強化還沒開先不講 */ : $('popX'); if (x) x.insertAdjacentHTML('beforebegin', `<button class="pb gdq" type="button"${TIPA('鐵匠', '強化', (top ? `強化到頂了（+${FORGE_MAX}）。` : `強化一級：${ft}（最多 +${FORGE_MAX}；每 5 級跳一階要素材，多一顆星）。`) + `強化到「打造 › 鐵匠 › 強化」。` + (sl === 'w' ? '武器不能回收（換上新的時舊的才回收）。' : ''))} aria-label="強化說明"><b>？</b></button>`); }   // v22.81（開發者 12/19「強化一級那一段放進問號裡」「問號在叉叉的左邊，小一點」）：強化的說明收進叉叉左邊的「？」
  if (typeof gpXBind === 'function') gpXBind(sl);   // §E1-5b：貼卷軸、洗鍊
  const f = null; if (f) f.onclick = () => { const p0 = Math.round(powerN(h) * 100); forgeItem(sl); gearPop(sl); const d = Math.round(powerN(h) * 100) - p0; if (d) pwAnim(p0, d); };
  { const b = $('gpB'); if (b) b.onclick = () => { const p0 = Math.round(powerN(h) * 100); setBoxAdd(it); gearOf(h)[sl] = null; closeMission(); renderAll(); save(); const d = Math.round(powerN(h) * 100) - p0; if (d) pwAnim(p0, d); }; }   // v22.04：套裝件不能回收，脫下來放回套裝櫃
  const r = $('gpR'); if (r) r.onclick = () => { if (typeof scrN === 'function' && scrN(it) ? !scrSure('gpR', it) : it.c >= 6 && !g8Sure('gpR', it, '真的要回收？')) return; const p0 = Math.round(powerN(h) * 100); S.gold += recycleP(it); finAdd('recycle', recycleP(it)); gearOf(h)[sl] = null; closeMission(); renderAll(); save(); const d = Math.round(powerN(h) * 100) - p0; if (d) pwAnim(p0, d); };
}
function fixKey(){ if (!(S.keyBroken > 0) || S.gold < KEY_FIX) return; S.gold -= KEY_FIX; finAdd('smith', -KEY_FIX, '修鑰匙'); S.keyBroken--; S.keys = (S.keys || 0) + 1; renderAll(); }
function forgeItem(slot){ const h = H(), it = gearOf(h)[slot]; if (!it || fgLv(h, slot) >= FORGE_MAX) return; const p = forgeP(h, slot), need = forgeNeed(h, slot); if (S.gold < p || forgeLack(need)) return; S.gold -= p; finAdd('smith', -p, `強化${SLOT_N[slot] || '裝備'}`);   /* §錢-2 12/20：你叫他強化＝事務所全出 */ need.forEach(x => matTake(x.k, x.n)); fgSet(h, slot, fgLv(h, slot) + 1); affAdd('chen', 2); renderAll(); save(); }

// v18.54：勇者自己強化（不用卷軸）。武器優先，再挑強化最少的；錢要夠多才捨得（看人生目標），素材從倉庫拿
function heroForge(h, spare, off){ if (typeof featOn === 'function' && !featOn('up')) return;   /* §E3-2：強化還沒開，他自己也不去強化 */
  const g = gearOf(h), sm = typeof npc === 'function' ? npc('chen') : null; if (sm && !sm.alive) return;
  const m = { cert:1.5, slash:1.5, health:2, filial:2.5, seiko:3, etf:4, shop:3 }[h.goal] || 2;
  const L = ['w', 'body', 'head', 'hand', 'foot', 'acc', 'acc2', 'sub'].filter(sl => g[sl] && g[sl].set == null && fgLv(h, sl) < FORGE_MAX)   /* v22.04：套裝件他不出錢強化 */
    .sort((a, b) => fgLv(h, a) + (a === 'w' ? -.5 : 0) - (fgLv(h, b) + (b === 'w' ? -.5 : 0)));
  for (const sl of L) { const p = forgeP(h, sl), need = forgeNeed(h, sl); if (fgJump(fgLv(h, sl)) || forgeLack(need) || spare() < p * m) continue;   /* v22.53：跳階要用倉庫的精英素材，留給你決定，他不自己跳 */
    const nm0 = fgSlN(h, sl); h.wallet -= p; need.forEach(x => matTake(x.k, x.n)); const f1 = fgSet(h, sl, fgLv(h, sl) + 1); affAdd('chen', 1);
    ev('good', '自己強化', `${h.name}用自己的錢把${nm0} 強化到 +${f1}（${fmt(p)} 金）`);
    if (!off && chance(.5)) say(pickS(['去老葛那邊強化了一下，手感更好了', `${nm0} +${f1}！自己出的錢`, '存了一點錢，先拿去強化裝備']));
    return; } }
// ---------- 花錢頁「裝備」：身上的裝備（勇者站中間）＋能力＋寶箱（11/30 12:31～13:59 定案，草圖 design-wip design/ui/gear/sketch/layout6.png） ----------　§K4-4 §E3
function lootView(h){
  S.ware = S.ware || []; h.bag = h.bag || []; const g = gearOf(h), dl = dollImg(h), sc = Math.max(2, Math.floor(130 / dl.h));
  const slot = s => { if (s === 'sub' && !subOf(h)) return '<span style="width:66px;height:66px;flex:none"></span>'; const it = g[s];
    if (!it) return `<span class="pb ns cbx gslot"><span class="f14 gem">${s === 'sub' ? (SUB2[subOf(h)] || {}).n || '副手' : SLOT_N[s]}</span></span>`;   // 空格：淡字寫部位
    return `<button class="pb ns cbx gslot" data-b="gs_${s}" ${gBox(it)} aria-label="${SLOT_N[s]}">${gearImg(h, s, it, 48)}${fgLv(h, s) ? `<b class="gplus">+${fgLv(h, s)}</b>` : ''}</button>`; };
  const doll = `<div class="pb ofc"><div class="ofr"><b class="f16">身上的裝備</b><span class="rsp"></span><span class="ofl">${IC('戰力', 1)}<b class="f16" id="gpw">${pwN(powerN(h), 1)}</b></span></div>
    <div class="gdoll"><div class="gcol">${['head', 'body', 'foot'].map(slot).join('')}</div>
      <div class="gmid"><div class="gman"><i></i><img src="${dl.u}" width="${Math.round(dl.w * sc)}" height="${Math.round(dl.h * sc)}" alt=""></div>
        <b class="f16">${esc(h.name)}</b><span class="f14 mu">${esc(jobName2(h))} Lv${h.lv}</span>
        <div class="ofr" style="gap:10px;margin-top:4px">${['w', 'sub'].map(slot).join('')}</div></div>
      <div class="gcol">${['hand', 'acc', 'acc2'].map(slot).join('')}</div></div>
    <div class="f14 mu" style="margin-top:6px">點格子看詳細、強化。外框顏色＝等級：<b style="color:${ICOL[0].tx}">白</b>・<b style="color:${ICOL[1].tx}">綠</b>・<b style="color:${ICOL[2].tx}">藍</b>・<b style="color:${ICOL[3].tx}">紫</b>・<b style="color:${ICOL[4].tx}">金</b>・<b style="color:${ICOL[5].tx}">紅</b>${topZ() >= ANC.z ? `・<b style="color:${ICOL[6].tx}">彩虹</b>・<b style="color:${ICOL[7].tx}">黑紫</b>` : ''}</div></div>`;
  const st = statPanel(h), stats = st.slice(0, st.indexOf('<div class="pb ofc"><b class="f16">技能</b>'));
  const chestRow = c => `<div class="ofr zr" style="gap:8px">${chestSvg(c.t, 3, false, c.z)}<div style="flex:1"><b class="f16">${CHEST[c.t].n}</b><div class="f14 mu">${ZONES[c.z].n}・成功率 ${Math.round(CHEST[c.t].p * 100)}%</div></div><button class="pb au" data-b="ck_${c.id}" ${(S.keys || 0) < 1 ? 'disabled' : ''} style="min-width:72px;min-height:40px;font-size:16px">開箱</button></div>`;
  const ware = [...S.ware].sort((a, b) => b.t - a.t || b.z - a.z);
  const box = `<div class="pb ofc"><div class="ofr" style="gap:8px"><b class="f16">寶箱</b><span class="f14 mu">${S.ware.length}／${WARE_MAX}</span><span class="rsp"></span>${keySvg(false)}<b class="f16">×${S.keys || 0}</b></div>
      ${S.keyBroken ? `<div class="ofr zr" style="gap:8px">${keySvg(true)}<span class="f14" style="flex:1">斷掉的鑰匙 ×${S.keyBroken}</span>${priceBtn('data-b="kfix"', KEY_FIX, S.gold < KEY_FIX, '鎖匠修')}</div>` : ''}
      ${ware.length ? ware.map(chestRow).join('') : '<div class="f14 mu">還沒有寶箱。打怪、做委託會撿到寶箱和鑰匙。</div>'}
      ${h.bag.length ? `<div class="f14 mu" style="margin-top:4px">${esc(h.name)}身上還背著 ${h.bag.length}／${BAG_MAX} 個（${h.mission && h.mission.stay ? '打完回村' : cbOpen() && postZ(h) ? '回村那天' : '回村'}會放進倉庫）</div>` : ''}
      <div class="f14 mu" style="margin-top:4px">銀箱、金箱不一定開得起來，失敗鑰匙會斷，箱子還在。</div></div>`;
  return doll + (typeof setPanel === 'function' ? setPanel(h) : '') + stats + box;   // v22.04：套裝條、事務所的套裝櫃
}
function lootBuy(k){
  if (k.startsWith('ck_')) { openChest(+k.slice(3)); return true; }
  if (k === 'kfix') { fixKey(); return true; }
  if (k.startsWith('gs_')) { gearPop(k.slice(3)); return true; }
  if (k.startsWith('gbx_') && typeof gearBoxOpen === 'function') { gearBoxOpen(+k.slice(4)); return true; }   // v23.09：離線時掉的裝備
  if (k === 'gsh') { dunMakePop(); return true; }   // §F3-洞：碎片拼一件
  if (k.startsWith('gsb_') && typeof setBoxWear === 'function') { setBoxWear(+k.slice(4)); return true; }   // v22.04：事務所的套裝櫃
  if (k.startsWith('fg_')) { forgeItem(k.slice(3)); return true; }
  if (k.startsWith('mt_')) { matBuy(k.slice(3)); return true; }
  if (k.startsWith('po_')) { potBtn(k.slice(3)); return true; }   // v19.7 藥水
  if (k.startsWith('ck3_')) { chestTap(+k.slice(4)); return true; }   // v21.79 寶箱三格
  if (k.startsWith('ck2_')) { openChest2(+k.slice(4)); return true; }   // v19.7 寶箱
  if (k.startsWith('sh_')) { shopBuy(k.slice(3)); return true; }   // v19.7 商店
  if (k.startsWith('sm_')) { smithBtn(k.slice(3)); return true; }   // v19.6 鐵匠
  if (k.startsWith('pr_')) { procBtn(k.slice(3)); return true; }   // v19.6 加工   // v18.47：素材頁
  return false;
}

// v20.42（開發者 12/7「刪除開局送 20 個寶箱跟鑰匙」）：v18.16 的開局禮物拿掉了

const MAT_IMG = {"0_0":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAq0lEQVR4nGNgoBAw4pO0VzP8j8w/eOs8hnomYjXjEsNqALJCh22WDA7bLHEagmKAvZrhf3TN2NhYDUA3GV3D8bOvsbqCEZuTcYHjZ18z/Ky9A+cfvHWekRGb5gblqRD6bjZBQ+BeQNeMC1gaizKwN6tgGoAOsNkOcwEyYCFWIy6A0wUkG3DA6zhBxTDnIwciRjQiBxA2gBGNMA62dI4PwDIWE7oAKZoZGBgYAJSNTeDDTWJeAAAAAElFTkSuQmCC","0_1":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAA0klEQVR4nGNgoBAwInPs1Qz/E6Pp4K3zcH1MpGpGV8uILnBglSRezQ5hz1FcwoQseWCVJAOD/lYIxgG21f9F4bNgqLjojVPzt6tPMMRQXOAQ9pzh1g42OP/WDjY4/9YONobNW3kYvBqZUQ1A9v+sJHmctjMwMDAY6okxZJpwwvn2aob/4S7ApxnZVQwMDCiGYIYBFg34ABNhJfQyIG3eQ4KKz196xcDAwMAw/cx3uBhGSkQOIGwAWfPBW+cZ4ZmClLwA08zAgOQF5BxGrGYGBgYGACpMQqE7KxAOAAAAAElFTkSuQmCC","0_2":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAj0lEQVR4XmNgoBAwEtJvr2b4H5uag7fOg/ViNQCXJnQAMoQFXRCb5gM3z6Eoc1A3gvNRDEDWjK4JF4AbQIxmZJthgAndZFw2o2uGBSLYBYQCDVkzTCNWF2CzHZ9meDQScgEIoNsMAyixsLreGj1IGEIbj2KIIQOMQCQVUGwAihcIORcbALsAVwDBACF5igAAXqwyLHHuLJAAAAAASUVORK5CYII=","0_3":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAyUlEQVR4nKWTLRLCMBCFv3QwIBnOUAucgJ4AwYEQKE6D4ATkBEntKmZQmFgkqIT8lCltV2WS/d5s3ktgYimAXb19j4G1GKXGwr5mfnG7rgFwVlhu6s5mf+ascDi+AKj8YbNvAULDPzBApcWoPpFfsBajAhx74a+TT5DDiQdaTDD0eV4UAva+Ah4JnHgwJI24t3gH8fhxIt6TwoMuOI8yNjEXqfpg+Kbi9y+neSkwtoKAsxKi8mtnhWbfhtHzKAEm/4XkJQ4tLUZ9AJZxhxK4ltj4AAAAAElFTkSuQmCC","1_0":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAwUlEQVR4XmNgGGjACHOAvZrhf2yOOXjrPFwNNsAEEsSlmZAcCDAia14pz4ZiSfjDX3A+LpeAXQACB7xs4IrFd53AEMMF4C5Atx0GkF2BDGAugrsAZCvMZhBAZmMDMK/DDUAHL90sMMRArkR2KcgQuAEgDdg0oYcRyGXI4cWC7tc6N0mwUNOu5ygueHn1FJiPbgkTevToWiqBMbEA7AV0Q7ABUGxcVRcGY+SYwZtMYQAW4qvrrcFCoY1HwTQxFtMeAACpvEfafN6OBQAAAABJRU5ErkJggg==","1_1":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAmUlEQVR4XmNgGGjAiO4AezXD/8hiB2+dx1CDDOCS6BoJAZjBTCCF6JrNRVnBGB+A6WFE1lznJgnWs/P8GzDtbigCpnUtlVDMCm08CufDDYBpRgcgzZeP30MRBonBDAF7gRgA0oTuEhAg2gBcgIUY20EA3RswgDUQsYUDMkAJRGzRCAOwqDz5+jdWh4LSAsUJCWcyJTVJDxwAANPiMiY22GdPAAAAAElFTkSuQmCC","1_2":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAA6ElEQVR4nKWTrw9BURTHP8xmIyiqSqYpnqDLkrfpOn8AXbeRZNFm40lvik2wodjUV16USO/t3eNcY06659zzPd/vzg/401K2D6dcfSZ973JQc9PfgG2xNwUyabbzAHAbjgFKqokfErwcVgxQe3RWi6QkOAIWugsAwnknBvn7G+P1wyhi9CDJGs47NCu1mNnf3wAYtLKGkgyKSbmRL8FgmcIvphaQDbSxw4cmAhQ2OQBW+VMck020jnFbr8JsCm6P4zWgH9wN5miMaRkwzO2pstVF0pRMiiUAg10SqQdi23tNpToFLdF2jS+Nflyi7QoN5AAAAABJRU5ErkJggg==","1_3":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAjElEQVR4XmNkgAJ7NcP/MDYx4OCt84wgdUwgglTNyHpYkG2rc5MkxnKGpl3P4erALqAEoLgAZvKBm+ewmumgboQhDnYBLEBIATA9cBeABGCBefDMXbxmIVuI4gV4lJooE+0Y6gYiDBDyAjKAewE5MRHyAkgt1VIiOD3DbCc1JYJcQd1ARE7jxAKKUyIAbIw3c/Zkk+EAAAAASUVORK5CYII=","2_0":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAp0lEQVR4XmNkwALs1Qz/YxM/eOs8I7o4E7oALs0ggE0Ow0SYIrV6VRSzbzXexnAUyEUsuEyGgUe/vmDzDdxFTLicLK8ojFUjyGXIroOHAboEsQAjEGHg4f23RJkBDgNiAHqgwgCGAbgU4gJEuwBbNIIA3AB0BcS4BJwOQAS+1IcO0JMz2AXIgqQYhuIFXECOjQcsdQuHApyBiCvQ0AFGQsKWZWEAmxwAZlA3yLqgz18AAAAASUVORK5CYII=","2_1":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAlklEQVR4XmNgGGjAiM0B9mqG/7GJH7x1HkM9E7pCXJpBAJscionICnbMCUQx2yNlPZyP7BK4C/DZjM+VYAPw2YwMkF0F08OErpnDthZvxKIbAvcCSAKk+cfhZrwGgACyISixQIxmdMACE7hx4BKKHDofBLCJYaQDEJgQo4xhEzYxEMBqACmAkZT4xwaYsKVvYgEleuEAAJdZN2fnw4JJAAAAAElFTkSuQmCC","2_2":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAr0lEQVR4nGNgoBAwogvYqxn+x6fh4K3zKHqYSNGMTQ0jNonth6Zj1expl4nhEiZsmjnFzRk4xc0xDOhs8cVwCYoXYDZ/f3mS4fvLk1hdgWwIAwMDAws2RZcObUPh69l5YTUMwwXomvBpJGgANpdgA1i9gOwKsgzQs/NCsR1mEMLAzQwMDJCYYIQxYIpxpQF0AEsTWBMSelRhA+U1m1ENQDeEWIASC+gZhRAgVT1WAAAnWzv7+Y5vtgAAAABJRU5ErkJggg==","2_3":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAxklEQVR4nKWQMQ6CMBSGvxpmz8Dk5CADs3oATwA3YTCsJpxCPYEJqzI7YIwTk2fwArpIUx4tNvimpun3/18f/DnK59FyFr3lXdXU6meADZQhzgAJX24nfV4tNvrcCxgCAfI0IY5Cdvs7ABNfOE8TAOIo7ARqAxM2wbLIuNZPtocjZZEB6PaegU1ZwuZUTa0Cm7qp7Wq2Gsg/u5rbdoBgTHMLw3eJ5hfW86k3DKAkDHB+vJzKcvQOxsBg7ECCQ1DHwPbQFwb4AIeebTgk2yqrAAAAAElFTkSuQmCC","3_0":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAzUlEQVR4nKVSOw6DMAx9RD0LGxJsiA45AIeo1IG9Q0/Rgb0DUg/RA2QAsYHUjcvQpY7ysVOp9eQ8+704zwH+jIwDdV7tIWa2he2NQI6cEvIOLvl6f1j81p1EEZuE5FYXAICneQEApnnFOPSRwCEckchE5ELn1U4iimuQyMfzJcJUOD4X07yyUwBAljLOvbGpS6/mTUDkVhfWPFesqUuv5gpHHqTM42pKagjfLQmzW+BMk2qeidyaxqGPcPpQwOcnflujFGZbMkXJL2QAeAO/XF3TBXkAPwAAAABJRU5ErkJggg==","3_1":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAA7klEQVR4nI1TIRKDMBDcZFD8AgGmqi+oyVTgeUAdMzyhmjdU9gF1FRUMotgaFAJKTB9R26pjkktCuzMMd8ft3l24CDDssu2H7G7qBf/OIUNkn/9TgHB/nC0Reny5wkwkO04LAMD7efFWNUdzBIjMwcVIRPLqAFBVJZTKAWB5x2lhiRPHOoNQdRLx5TiHWFUlxvG1KmJ24Qj4yFzE7EKu/WulcrTtbfG1npEkmZUTkRGa38TQ1G4Hvha1nh3y9XTwikY8oPWMoakxANjsjwBgjQHYOyH4AvGFWdvKbuqF+OfCcJLpS9+V7aZehOI89gUpc2HFHdz9jAAAAABJRU5ErkJggg==","3_2":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAmklEQVR4XmNkwAHs1Qz/I0sdvHWeEZtSuCC6BkIAZiATSCEuzXVukmCMDcD0MCJr9i1rgas9duQ4QzbPOTB/6hcjBisbS7jc5q4aOBvsAhBA1kwIIKtlQVeMbLpuvTVY+m3jVobNx7ZitQjFC+gA5v+mXc9xOgruBXIBC7b4xRUr2NRS7IJRAxgwExIywBf/MIA1ELFFF67sDAByxzRb+E94yAAAAABJRU5ErkJggg==","3_3":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAApUlEQVR4XmNgoBAwYtNvr2b4H5v4wVvnMdQzoSvEpRkEsMmhmIiswKe0GcXsLd21cD6yS+AuQNZ84OY5DB8gG4isFmwAuuaeOVuxBi02Q8BegBmArOCVhzdD9/a7cIO6GW/A2TDvgLyCEYgwgKwZH8BpALGAYgNQwgAEpJ3D8Vr+dO9KlOgEuwBbCiMEYHpY0BXCbMCXkJABzpSIDyC7mOLMRDEAAE6pRQocHknPAAAAAElFTkSuQmCC","4_0":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAmUlEQVR4XmNkwALs1Qz/YxM/eOs8I7o4E7oALs0ggE2OBZtNIFDnJoki1bTrOValKC7AZzsMoKuBG0CMZmyGYHihcelqrE5tjIcI10eHoshjBCI4sEyUsRqCDWA14OCZu0QbgOGFtIQMvJpR44YBuwtuXtlNtAuwekFdx5UyA0gBWF1ACqDYAIxYkPz9lhQHIFyALaviAshqASPtIqTTgqADAAAAAElFTkSuQmCC","4_1":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAqklEQVR4XmNkwAHs1Qz/o0sdvHWeEV2MCZt+bJpBAJs4Cy4XgMDmOEO4tO+i81iVYnUBKQDuAmzO47LQZfh24jKKecjqQGECDhRsmpGdDwPYvIFiADZNuADMMIJhAPIGPoDTAJhGWBjgMgjFAGQ/wjRePA4JROTARFYHT1nIAYkvLJA1g2KBYBgQAhgGoNuOHnXo8nhdANOMbggywBoGxAKUMMCWVUGAkDgAZVpE79TnDgMAAAAASUVORK5CYII=","4_2":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAA+ElEQVR4nGNgoBAwogvYqxn+x6fh4K3zKHqYSNGMTQ0jNonXYckMqTkecEUHzjxguH3iBoPoqrkYLmFC1xxwaDVcUYG4MortyHIwPYy4NM+esoMhNccDbjvMRQfOPGD4UFQKVwcPg9dhySi2puZ4MMyesgOuGdk1MLUoBsDAhJd30YXwisMNgNmI7gVkcXTvMDAwMLAgm4asGObsCS/vYogfOPMAuxcKxJVRTIc5G6YBPSxQXLDBLpSBASkWcIGArXtRYwE5aW6wC2VgYGBgULXQwOpv9Cg8eOs8I86UiA1gS4koGYOYvICsmYEBLRDRcxohzQwMDAwAsw+J1PnbEg4AAAAASUVORK5CYII=","4_3":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAoElEQVR4XmNgoBAwgvTbqxn+Rzbn4K3zYHF0gE0dI7ogDKAbgksd3ICV8mxgveEPf+H1FLo6JpBqmCA6Gx1gU8eCyzpkxfhcBnYBsrNBbHTNMJehqwMBjECEaRbXNgMreHn1FIoj0cOICVeUgTSia0YHIL1gL8AANqfjC0gQQAnE22z/8EYhNoDiAnIAigtqbv8h2QywC3AFJD5Ajh7aAACgxUICZGTsSQAAAABJRU5ErkJggg==","5_0":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAArUlEQVR4XmNgoBAw4tNvr2b4H5v8wVvn4fqYcBmASzMIIMthdQGyggM3z6HY4aBuBOeDXIJiALqt6JphANkQuBfwaS57gupRZINZ0P209PgJjGDpksEd1EzINmPTTAjAvUCOZhDAGY1P3/3CaTnWQMQGsBmCHo3gQEQGd+49RuOjyjcuXc1QHx0KF4R7IdrSglB4YQXghIQvJvAZjJIS8aV9fBkKb1KGAeTchw4AWZRFX7+G6YsAAAAASUVORK5CYII=","5_1":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAA20lEQVR4nI2TMQ6DMAxFf1CvwBXK0qUSG0NHjsDOUImRkzAiMbDnCIwIRWJjQQxcgUO0Q5vUTUzAk/l+/nEsIvCNx/X+0nm/TgJMcExgF7hvHxNQsWg7toHmlHEMOBNfM2sQRyELFm2HOAodXRydwEWdp+4EZ5tt1rlClrhj+mrGYBgXL0g1yl5sUKoNWRKyJlJt+xPMTWmcOVBrw7hgbsqfAf1taYGa0Jwy/TqJvyXenpU5pc5TSLVBqg11nprpNKPD2QEdkS7ro1U2DgHwj+dMmCvsPd+jZgB4AykbcDAVvCUoAAAAAElFTkSuQmCC","5_2":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAz0lEQVR4nI1TOxbCIBAceF6CCySNTXjpQ88R7O0tcgoLe/scgV57nzY2egGPEavwFhjyMhXsZ3aWXRQIhqabmf3+fancprcm13yqFnD7PJNA11qqpFDAkgFgnAJVtWNG11rsj5fE9r6eKEGUwuSHxw++N/F8PviYuLShtyb73iRtLDnJG7DeJXISANBsNLL6Goamm6OCWnVGJlUUY1yrznyRQC6KPMu7700xDS23KnfKu2stHaUC+I6PU0iCcyyF6SKxYOmXqovvmZOxLyzxB6rUcdp2XlQ1AAAAAElFTkSuQmCC","5_3":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAvElEQVR4nGNgoBAw4pKwVzP8j8w/eOs8VrVMxGjGJYbVAGSFmfvOMWTuO4fXEKwugGkOl4awBarWoxiCbBATLglCAKaWCZfT8LkM2RAmdD8T0hwujaqOCZ8kLrB8z0NMA7BJEgNwxgIDAwPDyqeYBgYsROUzoWvAB6Y7GTEwMDAwfGgLhIsxIgeiQNV6FMnMfecYlu95iCKGDA7eOs/IyMCAOxrRDUTXzMCAlJkIpQVcmYmo3IhLMwMDAwMAGQdVzs2LpCMAAAAASUVORK5CYII=","6_0":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAo0lEQVR4XmNkIAHYqxn+hyk/eOs8I4gNJggBZI3IAGQIE6maW1RZULSg8pAAuq3oGmEAqwvwaa65/Qe/C5A147IVBGCBiOICdM02qhaEggi7F0A2gzQfuX0CxQB054MA3AXo/kbXjB59OAMRl7+x2Q53Aa6Egg3AAg8GMNIBLptwARQDzEVZcSo8+fo3VjmCSZkQQHEBLlvwAbAL0AMGF8CmDgB/yzkJEQ/d9wAAAABJRU5ErkJggg==","6_1":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAA50lEQVR4nGNgoBAwogvYqxn+x6fh4K3zKHrgHEIacRnEiE3zgQv7sWpyMHDEMISFGI3o8sgGsWBz+sGqHxia7ds4MMXUDP8zwgyAmX6w6geDfb84xCZ1IwYGBgaGRq/tGIbAXMGEy7kwzQwMDAz12zxR5B4eugFnYzXgYOFLXOZiAJwuINsAmD9h/kZnIzufgYGBgRE5FpCjET0mYAY/PHSDIT4vE2EAAwMiIa1UkWQQX7MMq1NhNnNMamIIv/McYgl6Qgq/85xhZUgUw4+8OqyGIGtGcQGyK4gFsLzAhC5AimYGBgYGABTxWhuCZgMAAAAAAElFTkSuQmCC","6_2":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAqUlEQVR4XmNgoBAwkqLfXs3wP0z9wVvnwXoxDEBWRAiADGFCVkSMZp/SZhRzWbDZgq4IGRw/egKFj+ICGAApMjXQwDAbXTMIwA1Ad/6kqQuw2vz22Fb8LhC28kZxCQhgsxkWC1i9gM/P6ICgAYQA2ABiog8E0P0PAijRiOx/ZICuEeZ/lFjABfBpBgFwUsbmBZBrkDUj24oM4HkBXzjg0gx3ATrAlutwAQASdUMWhgBaAAAAAABJRU5ErkJggg==","6_3":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAh0lEQVR4XmNkgAJ7NcP/MDYx4OCt84wgdUwgglTNyHpYkG2LUSvCa7mZli7DqWuXGZbc6oOrA7uAWADSDDIEGZBkAAiADEEGKF6AAWQnEvIiVgMIhQVFXkAHRHsBl6uGkBdAQOvmYgYj3/OEoxFnLKBphucFSgBKIOJKQPgAOCnDsiYpAKYHAAKRKKcBe7gUAAAAAElFTkSuQmCC","e0":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAA1UlEQVR4nLWTOwrCQBRFzwSr4A7shaQT0iiIYiO4BffhFlyJhZsIST8QqwRSCX5qq7SxEOJLZsYP4qvmfe7lvs/Aj6ZcidlwVEs/LTNrrfcJ2BVrFLiSSRwAMF8UVpVpmSn1DgxQ6ZzVxt6tJwESBMBgZyWWdcYMWiSXtTVX6dwkkH0mcdAq6oJlO55cjyTxo9CQ3wWnZaYaTw7TmIUDDJ1DkiT7ybiJH45ntteTAQbHIX1jPVvw0cKNSuf4UciSPlNdW2/hPwqe21CAfJvWUuD6ca9q7jorWqJ6DxkrAAAAAElFTkSuQmCC","e1":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAxUlEQVR4nGNkgAJ7NcP/DHjAwVvnGbGJMxGjGZ8aRmSJTK/lWDVP3xaJ0yVMhDQzMDAwmKpk45RjQbYFn0JcgJGBAeG/Axc2Y1V069QehrS0iXA+sjeYMFRzSmMIqZm5MMyalQ/nI4cbigEOBr4MDN+fYjWEgYEBxRAUA5CdBDeESAB3AYYhpBqAzRBiDMIIRPSE4mDgy7DyVw/DeYMLxBkAMwTZoOlmBxkYGBgYmn9sIM4AXK7BBlgIKUB3BUkuwOUKZDEA3QdJxbA6AZ0AAAAASUVORK5CYII=","e2":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAqElEQVR4XmNkwALs1Qz/YxM/eOs8I7o4E7oAsuZ9M5TAGAawGYxiALpmGMBnCIYLQACmwSnjHhgjixH0AqkA7gJcAYcNIKsFhyo2zcj+BgGYV5ABKFZYkAXQNeGSQzYMayDCAPOdTjDGB/AaQAwgGAbPTlwFmxOzgBPDPFAYgF2ALYkSAjA98ECECRCKTnTLKA4DlGhEBoiowvQ7MsBwAboT0RMOetgAAJO0QnIfLx9zAAAAAElFTkSuQmCC","e3":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAA2klEQVR4nKWTIRKDMBBFPwwH4BToohEcAVkT2craCg6AqK1sZUwlR0DgYOhEcgpuQAWTzCZZoJ1+lSzz31+yCfCnAreQJ+m8ZWjGwfKYzZ5xDRRw5tPtzpqe14sHsQDaKIoMACDr1oN0vcL79TCAyE0XRQZZtxBxBREvNTmVbEd5ks6h27ZOpSYRV5bxcDybdYgNrSVTRW7BTaN1DugB5FQayDcdsL+gjctB8h15AHfG3CF2vQIAM0YAiJpxCNZuoYYsRuV99y6SFh0TFU22ABxkT9ZboPr1NX4ACMZf8RaC3VgAAAAASUVORK5CYII=","e4":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAt0lEQVR4nGNkQAP2aob/0cWQwcFb5xmR+UykaMamhgmbxIFVkgwHVkky4OIjq2XCphkXwGYIE4YC/a0MDAwMDA5hz+HiyGx0C1AMIAa8PPKAgAEXvUkyEKcL0AMRF2DBZzo+jVhdgBxY2MDLIw8Ywiexo4jBUxW+qIQFHLJmWIpESZYohriooBjisOcOhmYGBhxhAHHBVxTbGfawY2jGaQCKRjSnowOcXsAG0G1nYECLBWwKCMkBANm1T0mB1/GFAAAAAElFTkSuQmCC","e5":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAv0lEQVR4nJ2ToQ7CMBRFz8g+AI8kwSCAL8CjZkDzH2j+Aw0GNc8XsIkaksl5/gDUW9rX1y3pNU2bnvtumtuChPar3c/fvz7vwroXHWpQSxsNGwuc3x8AfE/HpFFhwQI+N0uqtgPA1Q2L2zUyKVMgMMAA68MWxwUgMJrpaBY8psjAMpPVUqkPZLIPj6UxE+iJYwlMAz0xK4FAVdvlJ/BXVzemQfCI0jjpAxCAukgwUeX+HBdHFFTZV/ZnmjJKfec/F9VXruajyaEAAAAASUVORK5CYII=","e6":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAA50lEQVR4nKVToQ7CMBB9XfgI5BR2YFAkVJElkyi+okHsA9ATSzWSEARBYsB0FrMxOVXDX5CAgJZu6xYGT9299l3e3bXAnyAqmA5Gjy7CpEgJADi/iE0NMZPAi78SH69LHTvVw9l82CrOZQZx2em8V71wOmQAgJDLEh8xF7nMagVrDmziJg4AnKYBUspbcwXdwmq7N2gJIVjpohAMyW3yzu6aJ6YDcwshl6CUQwgGSjkCL9Yz2Jx90PHi1YJ6EDYoF1U31haqiJjbKDJh3YINthXWHITrfksJ38qWnvIvcIDPz+qKpEjJE7GZSlyIlFFCAAAAAElFTkSuQmCC","b0":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAmElEQVR4XmNkwALs1Qz/YxM/eOs8I7o4igAujcgA3RC4Aeialx4/gaIx2tICzkc2hAndSQdungNjdIBsILJlYAOQBZ6++wXG2AA2Q1BcAFMAci6yk5H56F7D8AKpgGIDwLGAHAboTkQH6LEBdgFytCArIKQZJA/3ArZUhgvgTQfIAD02sAGKA5FiA0jOTOiBjuICYgISXQ0AzrhG9cRvHAgAAAAASUVORK5CYII=","b1":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAA6klEQVR4nKWTrxMBQRiGn9sgnKCJfhQBM+ZmFMoRBMm/QtNUzd+iKk6RGGfGCFcYURNkgrm11i5nvO2793u/fb7ZPfhTjs3wS95NrRfRxtgrkoRt34wEauOgOQdgsmy/BWMioQb1cGuYAaDijqyU4hOeSUGj+1ILkxmjq6q4I4JGl+l6bx8AMEjlAWgNMwTjy1ci8Qu+Lr/k3SSBvptJMX5MCdoK6n5J8AEcdYVqvSeNTqoPwCwMHo3lUHq71fQ5AF6vMZ2tUcwVjKcdTkeu562sF9HGkS9RH2KSHpYEpiGfpP5YwmYkCQPcAU1LUZg03Xw5AAAAAElFTkSuQmCC","s0":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAnklEQVR4nGNkYGBgsFcz/M+ABA7eOs/IgAVgU8eILkgqYIIxZpWYM8wqMSeoAV0dC7KkmlsIw77AGLwG3Fm/hOH8meuYLmBgYGBY2dZM0AXogImwEgoM2NPTxrCnp408A/b0tDG4lFQxuJRU4TWEYi+w4JJAttmlpIp0AwhphAHqe+H+2SPkGQBLXcl5K/FqyHTgQ+FTnJkYGRgoy84ADV029hfyYdgAAAAASUVORK5CYII=","s1":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAqElEQVR4nGNkYGBgsFcz/M+ABA7eOs/IgAVgU8eILkgqYIIxlh8/wrD8+BGCGtDVsSBLSgpxMQh0ETZk77HLmC5gYGBgWLLlJEHN6ICJsBIKDNjgz8WwwZ+LPAM2+HMxMNz0ZmC46Y3XENp5IWDjNwYG9a0MDOpbIWwcgAWnDMwQcl1ALMBwwYPzt/HrsFXFbgAsdQksT8Srf6/JdBQ+xZmJkYGBsuwMALEXOAy43he0AAAAAElFTkSuQmCC","s2":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAp0lEQVR4nGNkYGBgsFcz/M+ABA7eOs/IgAVgU8eILkgqYIIxDmxTZziwTZ2gBnR1LCiyyssZDlgmEzDiG8PHIzcYGBgYUV3AwMDA8HGhIUEXoAMmvLKdHBBMtgFEABYMEWw2Iot9+UbABeU/cFuHRY5iL+A3oPwHfhcxYAsDmEZ8fHwGnLz9Cq+N5gw82A2ApC4GhvI3T/EasPEIatahODMxMjBQlp0BUsk4FP3YlpQAAAAASUVORK5CYII="};   // v18.49：第三版圖示（外框 2 格粗，design-wip design/ui/material/icons_v3，mat_icons3.py）

// ================= v18.47：怪物掉素材、倉庫素材頁、鐵匠要素材（12/1 20:35～20:45 開發者，docs/舊討論/勇者經紀人_掉落與素材_討論.md「數字表」「第一批草圖」） =================　§E1 §E1-1
// 每種怪一種素材（MON2 的順序 a、c、b、d）；精英素材每區一種；魔王素材兩種。勇者身上 h.mats、事務所倉庫 S.mat（{ 'z_i' / 'e區' / 'b0' 'b1': 個數 }）。
// 圖示：design-wip design/ui/material/icons（mat_icons.py 產生；Kenney 風格）
const MAT_N = [['史萊姆黏液', '蜂蜜', '野豬皮', '稻草'], ['蘑菇孢子', '樹皮', '哥布林耳環', '蜘蛛絲'], ['仙人掌刺', '沙蟲殼', '古老繃帶', '禿鷹羽毛'], ['碎石塊', '蝙蝠翅膀', '白骨', '魔像石板'],   // v19.5（E1-1a）：野豬、骷髏礦工、石魔像的常見和少見對調
  ['章魚墨汁', '海星碎片', '魚鱗', '蟹殼'], ['萬年雪', '冰狼毛皮', '雪怪的毛', '冰晶碎片'], ['小惡魔角', '魔眼', '黑鐵碎片', '暗黑魔法書頁']];
const MAT_TIER = ['弱', '普通', '偏強', '強敵'];
// v19.5（E1-1 素材 79 種）：少見部位 r（每隻怪 5%）、採集 g（材料 _0、草藥 _1）、加工品 p（金屬錠、木材）、l（皮革、布料，裁縫做）
const MATR_N = [['史萊姆核', '蜂針', '野豬牙', '粗麻布'], ['毒菇傘', '古木心', '哥布林皮帶', '毒囊'], ['仙人掌花', '沙蟲牙', '古代金飾', '禿鷹利爪'], ['原石結晶', '蝠翼膜', '生鏽礦鎬', '魔像核心'], ['章魚吸盤', '海星核', '魚叉頭', '巨鉗'], ['雪精結晶', '冰狼牙', '雪怪的角', '冰晶核心'], ['惡魔翅膀', '魔眼淚', '斷劍', '暗黑水晶']];
const MATR_C = ['CBBP', 'CCPB', 'CBCB', 'CPBC', 'PCBB', 'CBBC', 'PCBC'], RCAT_N = { C:'晶核', B:'牙骨', P:'皮布' }, MAT_RARE = .05;
const GATH_N = [['硬木', '止血草'], ['銅礦', '月光菇'], ['鐵礦', '沙漠薄荷'], ['精鋼礦', '夜光苔'], ['銀礦', '海鹽結晶'], ['秘銀礦', '雪蓮'], ['暗鐵礦', '魔血花']];
const PROC_N = ['草原木材', '銅錠', '鐵錠', '鋼錠', '銀錠', '秘銀錠', '暗鐵錠'], LEA_N = ['野豬皮革', '樹皮布', '羽毛布', '蝠皮', '魚鱗皮', '狼皮'];
const MISC_N = { cube:'洗鍊石', xadd:'加格石', xmove:'轉移石', xlock:'鎖定石', gift_cake:'甜點禮盒', gift_wine:'好酒', gift_flower:'花束', gift_bento:'便當' }, MISC_P = { gift_cake:45, gift_wine:90, gift_flower:20, gift_bento:30 };   // v21.99（開發者 12/15）：禮物漲三倍（原本 15／30／7／10）
const isStone = k => ['cube', 'xadd', 'xmove', 'xlock'].includes(k), matNoSell = k => isStone(k) || /^s\d$/.test(k);   // §E1-5：卷軸和四種石頭都不能賣回金幣（方絢 12/24）
const matKind = k => isStone(k) ? 'stone' : MISC_N[k] ? 'misc' : k[0] === 'r' ? 'rare' : k[0] === 'g' ? 'gath' : k[0] === 'p' || k[0] === 'l' ? 'proc' : k[0] === 'e' || k[0] === 'b' ? 'elite' : k[0] === 's' ? 'scroll' : 'common';
const mZI = k => (/^[rgpl]/.test(k) ? k.slice(1) : k).split('_').map(Number);
const MAT_TP = [[3, 5, 7, 12], [8, 14, 20, 30], [22, 37, 52, 80], [40, 65, 90, 145], [65, 110, 155, 240], [90, 150, 210, 330], [95, 155, 220, 345]];   // 賣價（照強弱），約那隻怪金幣的四成
const MAT_EN = ['金穗稻草', '蛛后的毒牙', '法老護符', '符文核心', '螃蟹王的金鉗', '永凍冰晶', '禁忌魔導書'], MAT_EP = [60, 150, 400, 700, 1200, 1600, 1700];
const MAT_BN = ['魔王的骸骨', '深淵結晶'], MAT_BP = [3000, 8000];
const MAT_DROP = [.15, .15, .2, .2], MAT_ELITE = .01, POT_DROP = .02;   // 自己的素材（弱、普通 15%，偏強、強敵 20%）；強敵另外 1% 精英素材；所有怪 2% 血量藥水
const MAT_CAP0 = 30, MAT_UP = [500, 1500, 3000, 5000, 8000];   // 倉庫一開始 30 格（同種一格），每次擴充 +10 格
const matTier = (z, i) => Math.max(0, MAT_TIER.indexOf(((MON2[z] || MON2[0])[i] || [])[1]));   // v22.47（試跑 v22.46）：在村子裡（區域 −1）查素材時不要出錯
const matIdx = (z, t) => Math.max(0, (MON2[z] || MON2[0]).findIndex(r => r[1] === MAT_TIER[t]));
const matKey = (z, t) => { z = z >= 0 ? Math.min(6, z) : 0; return z + '_' + matIdx(z, t); };   // v22.47：區域 −1（村子）當草原   // 這一區某個強弱的素材
const matZI = k => k.split('_').map(Number);
// v22.53：卷軸改成加詞條（scrAff）。v18.48（12/1 20:53 開發者「全部都執行」）：卷軸（楓之谷式）：100%／60%／10%，成功率越低加越多；失敗只用掉一次，裝備不會壞
// §E1-5 v23.09（方絢 12/22）：名字改成初階、中階、高階，畫面上不直接寫加多少；點「？」或倉庫小卡才看得到（scrTip、matUse）
// §E1-5a（方絢 12/24、12/25）：分成五種。初階、中階用金幣買；高階、特階用鑽石買或打魔王；傳說不賣，只有魔王掉。失敗只用掉卷軸，不扣能貼的次數，裝備不會壞
const SCR_N = ['初階強化卷軸', '中階強化卷軸', '高階強化卷軸', '特階強化卷軸', '傳說強化卷軸'], SCR_P = [1, .7, .5, .3, .1], SCR_V = [.01, .02, .03, .04, .06];   // 方絢 12/26 定成減半（原本 .02／.04／.06／.09／.12、次數 5／6／7／8／10／12／14／16）
const SCR_SLOTS = [3, 3, 4, 4, 5, 6, 7, 8];   // 能貼成功幾次：照裝備等級（白、綠、藍、紫、金、紅、遠古、深淵）；加格石每顆多 1（it.sx，最多 2）
const SCR_DROP0 = .01;   // 一般怪每隻掉初階的機會（中階以上不再從一般怪、精英怪、任務頭目掉）
const scrOdds = t => ['100%', '70%', '50%', '30%', '10%'][t], scrPlus = t => `+${Math.round(SCR_V[t] * 100)}%`;
const scrTxt = t => `${t ? `成功率 ${scrOdds(t)}` : '一定成功'}。成功時隨機一行詞條 ${scrPlus(t)}（血量、魔力加倍），用掉 1 次能貼的次數${t ? '。失敗只用掉這張卷軸，次數不會少，裝備不會壞' : ''}`;
const scrTip = (t, up) => ` <span class="scq"${up ? ' data-tipup="1"' : ''}${TIPA('問號', SCR_N[t], scrTxt(t))}>${IC('問號', 2)}</span>`;
const scrSlots = it => SCR_SLOTS[it.c || 0] + (it.sx || 0);
const matName0 = k => MISC_N[k] ? MISC_N[k] : k[0] === 'r' ? MATR_N[mZI(k)[0]][mZI(k)[1]] : k[0] === 'g' ? GATH_N[mZI(k)[0]][mZI(k)[1]] : k[0] === 'p' ? PROC_N[+k.slice(1)] : k[0] === 'l' ? LEA_N[+k.slice(1)] : k[0] === 's' ? SCR_N[+k.slice(1)] : k[0] === 'e' ? MAT_EN[+k.slice(1)] : k[0] === 'b' ? MAT_BN[+k.slice(1)] : MAT_N[matZI(k)[0]][matZI(k)[1]];
const matPrice0 = k => isStone(k) ? 0 : MISC_P[k] ? MISC_P[k] : k[0] === 'r' ? MAT_TP[mZI(k)[0]][matTier(...mZI(k))] * 3 : k[0] === 'g' ? MAT_TP[+k[1]][+k[3] ? 1 : 2] : k[0] === 'p' ? MAT_TP[+k.slice(1)][2] * 3 + 4 : k[0] === 'l' ? MAT_TP[+k.slice(1)][0] * 3 + 4 : matNoSell(k) ? 0 : k[0] === 'e' ? MAT_EP[+k.slice(1)] : k[0] === 'b' ? MAT_BP[+k.slice(1)] : MAT_TP[matZI(k)[0]][matTier(...matZI(k))];
const matName = k => { try { return matName0(k) || ''; } catch (e) { return ''; } }, matPrice = k => { try { const v = matPrice0(k); return isFinite(v) ? v : 0; } catch (e) { return 0; } };   // v21.10：認不得的素材（舊存檔、資料對不上）不讓整頁壞掉：名字空白、價錢 0
const matRare = k => k[0] === 'e' || k[0] === 'b' || /^s[1-4]$/.test(k) || isStone(k) || k[0] === 'r';
const matSrc = k => MISC_N[k] ? (isStone(k) ? '商隊那裡用鑽石買，打倒魔王很少才會掉' : '商店買的') : k[0] === 'r' ? `${ZONES[mZI(k)[0]].n}・${MON2[mZI(k)[0]][mZI(k)[1]][0]}偶爾掉的（少見，${RCAT_N[MATR_C[mZI(k)[0]][mZI(k)[1]]]}）` : k[0] === 'g' ? `${ZONES[mZI(k)[0]].n}路邊採的（${mZI(k)[1] ? '草藥' : '材料'}）` : k[0] === 'p' ? `鐵匠老葛用${GATH_N[+k.slice(1)][0]}做的` : k[0] === 'l' ? '裁縫店做的' : k[0] === 's' ? ['商店用金幣買，木箱、打怪偶爾也有', '商店用金幣買，銀箱、金箱偶爾開得到', '商店用鑽石買，打倒魔王很少才會掉', '商店用鑽石買，打倒魔王很少才會掉', '不賣，只有打倒魔王很少才會掉'][+k[1]] : k[0] === 'e' ? `${ZONES[+k.slice(1)].n}・${ELITE_N[+k.slice(1)]}（強敵偶爾也會掉）` : k[0] === 'b' ? (k === 'b0' ? '骸骨魔王' : '深淵魔王；之後復活的魔王也會掉') : `${ZONES[matZI(k)[0]].n}・${MON2[matZI(k)[0]][matZI(k)[1]][0]}掉的`;
const STONE_U = { cube:'點身上的裝備「洗鍊」：附帶能力重抽一次，新的舊的選一個留', xadd:'裝備貼滿卷軸以後，多貼 1 次，一件最多用 2 顆', xmove:'換裝備時，把舊的那件卷軸加的能力搬到新的', xlock:'洗鍊時鎖住一行，那一行不會變' };   // §E1-5b
const matUse = k => { if (isStone(k)) return STONE_U[k]; if (MISC_N[k]) return '舊的禮物，現在沒有用處，可以拿去賣'; const [z1, i1] = mZI(k); if (k[0] === 'r') return `打造時的好料（${RCAT_N[MATR_C[z1][i1]]}：${{ C:'戒指、法杖', B:'武器、副手', P:'衣服、護額、手套、鞋子' }[MATR_C[z1][i1]]}），做出好東西的機會變高`; if (k[0] === 'g') return i1 ? '請診所做藥水' : `熔成${PROC_N[z1]}（加工），打造${ZONES[z1].n}裝備的本體`; if (k[0] === 'p') return `打造${ZONES[+k.slice(1)].n}裝備的本體`; if (k[0] === 'l') return `打造${ZONES[+k.slice(1)].n}防具的本體`; if (k[0] === 's') return `貼在裝備上，隨機一行詞條 ${scrPlus(+k[1])}。成功率 ${scrOdds(+k[1])}`; if (k === 'b1') return '打造魔王城裝備時放，一定做出最高級的「深淵」'; if (k[0] === 'b') return '打造的好料，也可以代替魔王城的精英素材跳階'; if (k[0] === 'e') return `鐵匠（${ZONES[+k.slice(1)].n}裝備跳階加星）`;
  const [z, i] = matZI(k), t = matTier(z, i); return t === 3 ? `鐵匠（${ZONES[z].n}裝備跳階加星）${typeof featOn !== 'function' || featOn('up') ? typeof topZ === 'function' && z > topZ() ? `，${ZONES[z].n}開了才用得到` : '' : '，強化開了才用得到'}` : `打造${ZONES[z].n}裝備的零件${t === 2 ? '，跳階第一顆星也要用' : ''}`; };   // v22.53：平常強化不用素材，只有跳階要
const MAT_IMGEL = {};
const matSrcURL = k => k === 'pot' ? (typeof ART !== 'undefined' && ART.ui['照顧'] ? ART.ui['照顧'][2] : '') : MAT_IMG[k] || '';
const matImgTag = (k, z = 48) => `<img src="${matSrcURL(k)}" width="${z}" height="${z}" alt="" style="image-rendering:pixelated;vertical-align:middle;flex:none">`;
const matCap = () => MAT_CAP0 + 10 * (S.matUp || 0);
const matUsed = () => Object.keys(S.mat || {}).filter(k => S.mat[k] > 0).length;
const matAny = h => !!h.mats && Object.keys(h.mats).some(k => h.mats[k] > 0);
const matHave = k => { const M = S.mat || {}; return (M[k] || 0) + (k === 'e6' ? (M.b0 || 0) : 0); };   // 骸骨魔王的素材可以代替魔王城的精英素材；§E3-9（方絢 12/22）：深淵結晶不拿去抵，留給深淵裝備
function matTake(k, n){ const M = S.mat = S.mat || {}; const L = k === 'e6' ? ['e6', 'b0'] : [k];
  L.forEach(x => { const t = Math.min(n, M[x] || 0); M[x] = (M[x] || 0) - t; n -= t; if (!(M[x] > 0)) delete M[x]; }); }

// ---------- 掉落 ----------　§E1 §E1-1
// 打倒一隻怪：m＝{ i:第幾種, head:任務頭目, el:精英怪（升格考核）, boss:魔王 }；pos＝倒下的地方（畫面上的世界座標）
function matKill(h, z, m, pos, bossK, rv){
  if (!h || z == null || z < 0 || !m) return; z = clamp(z, 0, 6);
  if (m.boss) { gainMat(h, 'b' + (bossK || 0), 1, pos, '魔王'); if (rv && S.boss2Done) gainMat(h, 'b1', 1, pos, '復活的魔王');   /* §E3-9（方絢 12/22「可以」）：打倒過深淵魔王以後，每次打倒復活的魔王也掉 1 個深淵結晶 */ if (typeof bossDrop === 'function') bossDrop(h, 1, pos);   /* §E1-5c：卷軸和石頭改成很少才掉，一次最多一樣 */ return; }
  const gm = (k, n) => { if (typeof gemMat === 'function') gemMat(h, k, n, pos); };   // §K4-券：掉寶券多掉的（只能打造、不能賣）
  if (m.el) { gainMat(h, 'e' + z, 1, pos, m.from || ELITE_N[z]); gainMat(h, matKey(z, 3), 2, pos); gm('e' + z, 1); gm(matKey(z, 3), 2); return; }   /* §E1-5c：精英怪不再掉中階卷軸 */
  const i = clamp(m.i || 0, 0, 3), t = matTier(z, i), k = z + '_' + i;
  if (m.head) { gainMat(h, k, 2, pos); gm(k, 2); }
  else if (chance(MAT_DROP[t])) { gainMat(h, k, 1, pos); gm(k, 1); }
  if (chance(MAT_RARE)) { gainMat(h, 'r' + k, 1, pos); gm('r' + k, 1); }   // v19.5：少見部位 5%
  if (t === 3 && !m.head && chance(MAT_ELITE)) { gainMat(h, 'e' + z, 1, pos, MON2[z][i][0]); gm('e' + z, 1); }
  if (m.head && chance(.1)) gainMat(h, 's0', 1, pos);
  if (chance(SCR_DROP0)) gainMat(h, 's0', 1, pos, MON2[z][i][0]);   // §E1-5c：一般怪只掉初階卷軸
  if (chance(POT_DROP) && potRoom(h, 'pots') > 0) { h.pots = (h.pots || 0) + 1; matFx('pot', pos, '血量藥水'); }
}
// 撿到：放進勇者身上（走進村口自動放進倉庫）；稀有的寫一句動態
function gainMat(h, k, n, pos, from){ h.mats = h.mats || {}; h.mats[k] = (h.mats[k] || 0) + n;
  matFx(k, pos, matName(k) + (n > 1 ? ` ×${n}` : ''));
  if (matRare(k) && k[0] !== 'r') ev('good', '素材', `${h.name}${from ? `打倒${from}，` : ''}撿到${matName(k)}！`); }
// 精英怪（地圖上的）打倒：1 個精英素材＋2 個那一區強敵的素材
function matElite(h, z, nm){ matKill(h, z, { el:1, from:nm }, null); }   // v22.47：nm＝打倒的是誰（守門傳自己的名字，不要寫成遊蕩精英的名字）
// 任務離線一次算完時，打倒的那幾隻也照樣掉
function lvDrops(h, o0, list, k0 = 0){ (list || []).forEach((m, i) => { const o = wqAt(o0, m); if (wqOn(o0)) wqExp(h, o, m, k0 + i + 1);   /* §演-7：離線算完的，多打的一樣給經驗 */ misDrop(h, o, m); matKill(h, misMZ(o), m, null, o.boss2 ? 1 : 0, o.rv); misMat2(h, o, m, null); misGold(h, o, m); }); }   // §F4-錢：錢也照給
// 回到村子：身上的素材放進倉庫（同種疊一格；新的種類要有空格）
function matHome(h, quiet, out){ const B = h.mats; if (!B) return 0; S.mat = S.mat || {}; let n = 0, left = 0; const kinds = [];
  Object.keys(B).forEach(k => { const c = B[k]; if (!(c > 0)) { delete B[k]; return; }
    if (!(S.mat[k] > 0) && matUsed() >= matCap()) { left += c; return; }
    S.mat[k] = (S.mat[k] || 0) + c; n += c; kinds.push(k); if (out) out.push([matSrcURL(k), c, matRare(k) ? 5 : 0]); delete B[k]; });
  if (!quiet && !offline) { if (n && left) h.matFull = S.day;   /* 同上：這句已經寫了還剩幾個 */
    if (n) ev('good', '素材', `${h.name}把 ${n} 個素材${typeof featOn === 'function' && !featOn('ware') ? '帶回事務所放著' : '放進倉庫'}${left ? `；倉庫格子滿了，還有 ${left} 個帶在身上` : ''}`);
    else if (left && h.matFull !== S.day) { h.matFull = S.day; ev('warn', '素材', `倉庫的素材格子滿了，${h.name}身上還帶著 ${left} 個素材（可以到倉庫的「素材」擴充）`); } }
  return n; }

// ---------- 畫面：東西從怪物身上跳出來、閃一下，再飛進勇者身上（草圖 design-wip design/ui/material/草圖_打怪掉素材.png） ----------　§E1
const MATFX = [];
function matFx(k, pos, txt){ if (offline || !pos || (typeof pref !== 'undefined' && !pref.fx)) return; if (MATFX.length > 12) MATFX.shift();
  const now = performance.now(), near = MATFX.filter(f => f.t0 > now).length;
  MATFX.push({ k, x:pos.x, y:pos.y, t0:now + Math.max(450, HFX && now - HFX.t < 50 ? fxEnd(HFX) + 200 : 0) + near * 150 /* §D1-5：連打好幾下時，等怪倒下才掉出來 */, rare:matRare(k), txt, dir:MATFX.length % 2 ? 1 : -1 }); }
function matImgEl(k){ if (MAT_IMGEL[k]) return MAT_IMGEL[k]; const im = new Image(); im.src = matSrcURL(k); return MAT_IMGEL[k] = im; }
function matStar(x, y, r, col, a){ ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = col; ctx.beginPath();
  for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4, rr = i % 2 ? r * .45 : r; ctx.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } ctx.fill(); ctx.restore(); }
function drawMatFx(now){
  if (!MATFX.length) return; const h = H();
  if (!h || heroHidden(h) || heroMap(h) === 'vil') { MATFX.length = 0; return; }   // 在村子裡不演（東西照樣拿到）
  if ((S.speed || 1) >= 3 && !defLive()) { for (let i = MATFX.length; i--;) if (!MATFX[i].on) MATFX.splice(i, 1); if (!MATFX.length) return; } else MATFX.forEach(f => f.on = 1);   // 3 倍速不演；§D6-3 守村最後一隻掉的，打完變回加速也讓它演完
  const z = cam.z, S2 = (x, y) => [180 + (x - cam.x) * z, SH / 2 + (y - cam.y) * z], [hx, hy] = S2(h.x, h.y);
  let tx = 0;
  for (let j = 0; j < MATFX.length; j++) { const f = MATFX[j], a = now - f.t0, hold = f.rare ? 1200 : 400, fly = 450, txtT = 1000;
    if (a > hold + fly + txtT) { MATFX.splice(j--, 1); continue; } if (a < 0) continue;
    const im = matImgEl(f.k), sz = (f.rare ? 14 : 10) * z, [mx, my] = S2(f.x, f.y), lx = mx + f.dir * 7 * z, ly = my - 5 * z;
    ctx.save(); ctx.imageSmoothingEnabled = false;
    if (a < hold) {   // 彈出來、落地、閃一下
      const p = Math.min(1, a / 300), x = mx + (lx - mx) * p, y = my + (ly - my) * p - Math.sin(Math.PI * p) * 12 * z;
      if (f.rare) { matStar(x, y, sz * 1.1 * (1 + .08 * Math.sin(a / 90)), '#ffe14d', .55); matStar(x, y, sz * .7, '#ffffff', .6); }
      else if (a < 400) matStar(x, y, sz * .8, '#ffffff', .55 * (1 - a / 400));
      if (im.complete) ctx.drawImage(im, Math.round(x - sz / 2), Math.round(y - sz / 2), sz, sz);
      if (f.rare && typeof critText === 'function') critText(f.txt + '！', mx, my - 26 * z, 26, Math.min(1, a / 150));
    } else if (a < hold + fly) {   // 畫弧線飛進勇者身上、越飛越小
      const p = (a - hold) / fly, x = lx + (hx - lx) * p, y = ly + (hy - 8 * z - ly) * p - Math.sin(Math.PI * p) * 10 * z, s = sz * (1 - .5 * p);
      if (im.complete) ctx.drawImage(im, Math.round(x - s / 2), Math.round(y - s / 2), s, s);
    } else if (typeof dmgText === 'function') {   // 勇者頭上跳一下小字
      const k = (a - hold - fly) / txtT; dmgText('+' + f.txt, hx, hy - 44 * z - tx * 16 - k * 18,   /* v20.48（試跑）：原本跟技能黃框、傷害數字疊在一起，往上移到黃框上面 */ '#ffffff', 16, k < .7 ? 1 : (1 - k) / .3); tx++; }
    ctx.restore(); }
}

// ---------- 鐵匠：每一級要的素材（裝備那一區的） ----------　§E3-6 §製-1
// v22.53：平常只花金幣；跳階（到 +5、+10、+15、+20、+25，多一顆星）才要素材，放了一定成功；越後面的星要越多那一區的精英素材
const fgJump = f => (f + 1) % 5 === 0 && f + 1 <= FORGE_MAX;
const FG_JMAT = [[[2, 2], [3, 2]], [[3, 3], ['e', 1]], [[3, 5], ['e', 2]], [[3, 6], ['e', 3]], [[3, 8], ['e', 5]]];   // 第幾顆星：[素材強弱或精英, 幾個]
function forgeNeed(h, sl){ const it = gearOf(h)[sl], f = fgLv(h, sl); if (!it) return []; if (f >= FORGE_MAX || !fgJump(f)) return []; const z = clamp(it.z, 0, 6);
  return FG_JMAT[(f + 1) / 5 - 1].map(([t, n]) => ({ k:t === 'e' ? 'e' + z : matKey(z, t), n })); }
const forgeLack = need => need.find(x => matHave(x.k) < x.n) || null;

// ---------- 花錢頁「素材」（草圖 design-wip design/ui/material/草圖_倉庫素材頁.png） ----------　§K4-4 §E1-1
let MAT_SEL = null;
function matOrder(){ const L = []; for (let z = 0; z < 7; z++) { for (let t = 0; t < 4; t++) L.push(matKey(z, t)); for (let t = 0; t < 4; t++) L.push('r' + matKey(z, t)); L.push('g' + z + '_0', 'g' + z + '_1', 'e' + z); } L.push('b0', 'b1', 's0', 's1', 's2', 's3', 's4', 'cube', 'xadd', 'xmove', 'xlock', 'gift_cake', 'gift_wine', 'gift_flower', 'gift_bento'); return L; }   // v19.5：79 種
// v19.5（K4-4a 甲，草圖 design-wip design/ui/k4/草圖_K4-4a_素材.png）：格子一頁放完；上面格子用了多少、分類小鈕；一格一種、數量在右下、金幣小圖＝可以賣；點一格跳小卡
let MAT_CAT = 'all';
const MCATS = [['all', '全部'], ['common', '常見'], ['rare', '少見'], ['gath', '採集'], ['elite', '精英魔王'], ['scroll', '卷軸石頭']];
function matView(h){ S.mat = S.mat || {}; const all = matOrder().filter(k => S.mat[k] > 0), ks = all.filter(k => MAT_CAT === 'all' || (matKind(k) === 'stone' ? 'scroll' : matKind(k)) === MAT_CAT), cap = matCap(), up = MAT_UP[S.matUp || 0];
  const cell = k => `<button class="pb ns mcl mcl2" data-b="mt_s_${k}" aria-label="${matName(k)}">${matImgTag(k, 32)}<b class="mcn">×${fmt(S.mat[k])}</b></button>`;   /* v22.84（開發者「道具與數量 不用名稱」＋參考圖）：格子只放圖示，×幾白字黑邊壓在左下角；名字點進去看 */   // v22.83（AI 試跑 v22.80 第 96、107 步：數量像紅點、圖示沒名字）：格子裡寫名字，數量改成「×5」不加框
  const nEmpty = Math.max(0, Math.max(12, Math.ceil(ks.length / 4) * 4) - ks.length);   // v22.83：一排 4 格（寫得下名字）
  const onBody = h.mats ? Object.values(h.mats).reduce((a, b) => a + (b > 0 ? b : 0), 0) : 0;
  return `<div class="pb ns ofc mrow2 wk"><span class="f14">倉庫格子</span><span class="pbar mbar"><i style="width:${Math.min(100, all.length / cap * 100)}%;background:var(--ok)"></i><b>${all.length}／${cap}</b></span>${up ? `<button class="pb ns mexp" data-b="mt_up" ${S.gold < up ? 'disabled' : ''}>擴充<small>${gIC(fmt(up))}</small></button>` : ''}</div>
    <div class="mcats">${MCATS.map(([k, n]) => `<button class="pb ns${MAT_CAT === k ? ' g' : ''}" data-b="mt_c_${k}">${n}</button>`).join('')}</div>
    <div class="pb ns ofc wk mgw"><div class="mgrid mgrid4">${(ks.length > 24 ? pager('mat', ks, 24)[0] : ks).map(cell).join('')}${ks.length > 24 ? '' : '<span class="pb ns mcl e"></span>'.repeat(nEmpty)}</div>${ks.length > 24 ? pager('mat', ks, 24)[1] : ''}${!ks.length ? `<div class="f14 mu" style="text-align:center;margin-top:6px">${all.length ? '這一類還沒有' : '還沒有素材。打怪會掉、路邊會採，勇者回到村子就會放進來'}</div>` : ''}</div>
    <div class="pb ns ofc mnote wk">點一格看賣價、能做什麼${shFull() ? '，也能直接賣' : ''}${onBody ? `<br>${esc(h.name)}身上還帶著 ${onBody} 個，回到村子就會放進來` : ''}</div>`; }
// v22.11（開發者 12/15 快速跳轉草圖 ②「可以」）：素材小卡「拿去打造 ›」：跳到用得到它的地方，打造會先選好用得到這個素材的那件
function matGo(k){ if (k === 'cube' || k === 'xlock') return ['去他的裝備', () => openSheet('hero', 'gear')]; if (k === 'xmove') return null;   /* 換裝備時才用 */ if (matNoSell(k) && !smUpOn() && !scrTabOn()) return null;   /* 貼卷軸那一頁還沒開 */ if (matNoSell(k)) return ['拿去給鐵匠貼', () => scrGo(k === 'xadd' ? null : +k[1])]; if (typeof MISC_N !== 'undefined' && MISC_N[k]) return null;
  const sm = (tab, fn) => () => { if (typeof SM !== 'undefined') SM.tab = tab; openSheet('gear', 'smith'); if (fn) fn(); };
  if (k[0] === 'g') return mZI(k)[1] ? (typeof potCraftPop === 'function' ? ['拿去做藥水', () => { openSheet('gear', 'pot'); potCraftPop(); }] : null) : ['拿去加工', () => openSheet('gear', 'proc')];
  if (k === 'b1') return zoneOpen(ABY.z) ? ['拿去打造', sm('make', () => { SM.z = ABY.z; renderAll(); })] : null;   // §E3-9
  if (k[0] === 'e' || k[0] === 'b') return typeof featOn !== 'function' || featOn('up') ? ['拿去強化', sm('up')] : ['拿去打造', sm('make')];   // §E3-2：強化還沒開
  if (k[0] === 'r') return ['拿去打造', sm('make')];
  const h = H(), top = Math.min(6, typeof topZ === 'function' ? topZ() : 0);
  if (matTier(...mZI(k)) === 3) return mZI(k)[0] <= top && (typeof featOn !== 'function' || featOn('up')) ? ['拿去強化', sm('up')] : null;   // 第 4 層強敵的素材只拿來強化（方絢 12/26）
  for (let z = 0; z <= top; z++) for (const sl of CRAFT_SLOTS) { if (sl === 'sub' && !subOf(h)) continue; if (rcpOf(sl, z).list.some(x => x.k === k)) return ['拿去打造', sm('make', () => { SM.z = z; SM.sl = sl; smReset(); smithMakePop(); })]; }
  if (mZI(k)[0] > top) return null;   // 下一區的材料（商隊買的）：那一區還沒開，打造頁沒有用得到的，不出這顆
  return ['拿去打造', sm('make')]; }
{ const g0 = matGo; matGo = function(k){ const r = g0(k); if (!r || typeof sheetOk !== 'function') return r; const need = r[0] === '去他的裝備' ? ['hero', 'gear'] : r[0] === '拿去做藥水' ? ['gear', 'pot'] : r[0] === '拿去加工' ? ['gear', 'proc'] : ['gear', 'smith']; return sheetOk(...need) ? r : null; }; }   // §K0 v22.84（Duet 五局第 4 局：「拿去打造」按了是還沒開放）：要去的地方還沒開，就不出這顆
function matCard(k){ if (matNoSell(k)) return matCardNs(k); const n = (S.mat || {})[k] || 0, req = (S.mreq || []).find(q => q.until > S.day && q.k === k), sp = typeof sellP8 === 'function' ? sellP8 : x => Math.round(matPrice(x) * scaleK());
  const ns = n - matFree(k), fr = n - ns; let q = req ? Math.max(0, fr - (req.n || 0)) : fr;   // v22.83（AI 試跑 v22.80 第 97 步）：委託要用的先留著，預設只賣多出來的   // v22.10（開發者 12/15「只出現要賣幾個，可以自己選擇」）：拿掉助理留下的三行設定（可以賣、能拿去交委託、至少留幾個），改成自己選賣幾個，預設全部
  openPop(`<div class="mcd"><span class="pb ns mci">${matImgTag(k, 64)}</span><div><b class="f16">有 ${fmt(n)} 個・${{ common:'常見', rare:'少見', gath:'採集', elite:'精英魔王', scroll:'卷軸', stone:'石頭', misc:'禮物', proc:'加工品' }[matKind(k)]}</b><div class="f14 mu">${matSrc(k)}</div></div></div>${typeof matDesc === 'function' && matDesc(k) ? `<div class="pb ofc gdsc">${esc(matDesc(k))}</div>` /* v22.81：素材介紹（js/gear_more.js） */ : ''}
    <div class="pb ofc mtb"><div><span>賣價</span><b>一個 ${gIC(fmt(sp(k)))}</b></div>${ns ? `<div><span>不能賣的</span><b>${ns} 個（掉寶券多掉的，只能自己用）</b></div>` : ''}<div><span>能做什麼</span><b>${matUse(k)}</b></div>${req ? `<div><span>委託要</span><b>${esc(req.who || req.w || '')}「交${matName(k)} ${req.n} 個」</b></div>` : ''}</div>
    ${shFull() ? '' : '<div class="f14 mu bzc">先留著，做好第一件裝備以後就能賣</div>'}<div class="pb ofc mtb msq"${shFull() ? '' : ' hidden style="display:none"'}><div><span>賣幾個</span><span class="mkp"><button class="pb" id="mcK0" aria-label="少一個">－</button><b id="mcQ">${q}</b><button class="pb" id="mcK1" aria-label="多一個">＋</button><button class="pb mqa" id="mcAll">全部</button></span></div>
      <div><span>可以拿到</span><b id="mcG">${gIC(fmt(sp(k) * q))}</b></div></div>
    ${(() => { const g = matGo(k); return `<div class="mgo">${g ? `<button class="pb ns" id="mcGo">${g[0]} ›</button>` : ''}${shFull() ? '<button class="pb ns" id="mcSell">看賣東西 ›</button>' : ''}</div>`; })()}
    <div class="mcb"><button class="pb au" id="mcNow"${shFull() ? '' : ' hidden style="display:none"'} ${q ? '' : 'disabled'}>賣 ${q} 個</button><button class="pb" id="mcNo">先不要</button></div>`, matName(k), '照顧', true);
  $('popOk').style.display = 'none';
  const upd = d => { q = Math.max(0, Math.min(fr, d)); const e = $('mcQ'); e.textContent = q; e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump');
    $('mcG').innerHTML = gIC(fmt(sp(k) * q)); $('mcNow').textContent = `賣 ${q} 個`; $('mcNow').disabled = !q; $('mcK0').disabled = q <= 0; $('mcK1').disabled = q >= fr; $('mcAll').disabled = q >= fr; };
  upd(q);
  $('mcK0').onclick = () => upd(q - 1); $('mcK1').onclick = () => upd(q + 1); $('mcAll').onclick = () => upd(fr);
  $('mcNo').onclick = closeMission;
  { const g = matGo(k), go = $('mcGo'); if (go && g) go.onclick = () => { closeMission(); g[1](); }; if ($('mcSell')) $('mcSell').onclick = () => { closeMission(); openSheet('gear', 'sell'); }; }   // v22.11（快速跳轉 ②）
  $('mcNow').onclick = () => { const have = S.mat[k] || 0, m = Math.min(q, matFree(k)); if (!m) return; S.mat[k] = have - m; if (!(S.mat[k] > 0)) delete S.mat[k]; const g = sp(k) * m; S.gold += g; finAdd('mat', g); toast(`賣了 ${m} 個${matName(k)}，+${fmt(g)} 金`); closeMission(); renderAll(); }; }
// §E1-5a（方絢 12/24）：卷軸和石頭不能賣，小卡只留「能做什麼」和「拿去用」
function matCardNs(k){ const n = (S.mat || {})[k] || 0, g = matGo(k);
  openPop(`<div class="mcd"><span class="pb ns mci">${matImgTag(k, 64)}</span><div><b class="f16">有 ${fmt(n)} ${isStone(k) ? '顆・石頭' : '張・卷軸'}</b><div class="f14 mu">${matSrc(k)}</div></div></div>${typeof matDesc === 'function' && matDesc(k) ? `<div class="pb ofc gdsc">${esc(matDesc(k))}</div>` : ''}
    <div class="pb ofc mtb"><div><span>能做什麼</span><b>${matUse(k)}</b></div><div><span>賣掉</span><b>不能賣，放多久都不會壞</b></div></div>
    <div class="mcb">${g ? `<button class="pb au" id="mcGo">${g[0]} ›</button>` : ''}<button class="pb" id="mcNo">${g ? '先不要' : '好'}</button></div>`, matName(k), '照顧', true);
  $('popOk').style.display = 'none'; $('mcNo').onclick = closeMission; if (g) $('mcGo').onclick = () => { closeMission(); g[1](); }; }
function matBuy(c){ S.mat = S.mat || {};
  if (c === 'up') { const p = MAT_UP[S.matUp || 0]; if (!p || S.gold < p) return;   // §E1-2 v22.84（Duet 五局第 4 局：擴建一按就扣 500，沒先問、沒紀錄）：先問一次，扣了記一筆
    openPop(`<div class="f14" style="text-align:center;margin:6px 0 10px">要花 <b>${fmt(p)} 金</b>，把倉庫擴充到 ${matCap() + 10} 格嗎？</div><button class="pb au mgo" id="muYes"><b>擴充（${fmt(p)} 金）</b></button><button class="pb ns" id="muNo" style="margin-top:6px;width:100%">先不要</button>`, '倉庫擴充', '寶物', false, true);
    $('muNo').onclick = () => closeMission();
    $('muYes').onclick = () => { if (S.gold < p) { toast('事務所的錢不夠'); return; } S.gold -= p; finAdd('office', -p); S.matUp = (S.matUp || 0) + 1; ev('', '倉庫', `花了 ${fmt(p)} 金，倉庫擴充到 ${matCap()} 格`); toast(`素材倉庫擴充到 ${matCap()} 格`); closeMission(); renderAll(); };
    return; }
  else if (c.startsWith('s_')) { matCard(c.slice(2)); return; }
  else if (c.startsWith('c_')) MAT_CAT = c.slice(2);
  else if (c.startsWith('q_')) matReqGive(+c.slice(2));   // v18.48 素材委託
  else if (c.startsWith('pa_')) potCraft(+c.slice(3), 1);   // v22.53：一次做到能做的最多瓶
  else if (c.startsWith('p_')) potCraft(+c.slice(2));   // v18.48 做藥水
  else if (c.startsWith('1_') || c.startsWith('a_')) { const k = c.slice(2), have = S.mat[k] || 0, fr = matFree(k); if (!fr || matNoSell(k)) return; const n = c[0] === '1' ? 1 : fr, g = Math.round(matPrice(k) * n * scaleK());
    S.mat[k] = have - n; if (!(S.mat[k] > 0)) delete S.mat[k]; S.gold += g; finAdd('mat', g); }
  renderAll(); if (typeof save === 'function') save(); }

// §E1-5 貼卷軸的規則（哪一行、成功加多少、能貼幾次）、鑽石、每天能買幾張、魔王掉落在 scroll5.js

// ---------- v18.48 素材委託：倉庫有就直接交，不用出門（任務頁最下面） ----------　§F1 §E1-3
const MREQ_WHO = ['藥師', '裁縫', '鐵匠學徒', '雜貨店老闆', '魔法學者', '收藏家'];
function matReqRefresh(){ S.mreq = (S.mreq || []).filter(q => q.until > S.day); const top = Math.min(topZ(), bestSafeZone() + (chance(.3) ? 1 : 0));
  for (let n = ri(1, 2); n > 0 && S.mreq.length < 3; n--) { const z = ri(0, Math.max(0, top)), t = wpick([.4, .35, .2, .05]), k = matKey(z, t), c = [ri(5, 10), ri(4, 8), ri(3, 5), ri(2, 3)][t];
    if (S.mreq.some(q => q.k === k)) continue;
    S.mreq.push({ id:S.day * 100 + n + Math.floor(Math.random() * 50), k, n:c, who:pick(MREQ_WHO), reward:Math.max(10, Math.round(matPrice(k) * c * 2.5 / 5) * 5), until:S.day + 3 }); } }
function matReqView(h){ const L = (S.mreq || []).filter(q => q.until > S.day); if (!L.length) return '';
  if (arguments[1]) return `<div class="pb ofc mrq2">${L.map(q => { const hv = matFree(q.k), ok = hv >= q.n, n = q.until - S.day;   // v21.10（開發者 12/9 草圖 I「可以，甲」）：圖示、名稱、有幾個/要幾個、交出＋報酬；快到期才寫紅字
    return `<div class="mrqr">${matImgTag(q.k, 32)}<span class="nm">${matName(q.k)}${n <= 1 ? '<b class="cr mrqd">快到期</b>' : ''}</span><span class="ct ${ok ? 'cg' : 'cr'}">${hv}/${q.n}</span><button class="pb au" data-b="mt_q_${q.id}" ${ok ? '' : 'disabled'}>交出 +${gIC(fmt(q.reward))}</button></div>`; }).join('')}</div>`;
  return `<div class="pb ofc"><div class="ofr" style="gap:6px">${IC('素材', 2)}<b class="f16">素材委託</b><span class="rsp"></span><span class="f14 mu">倉庫有就直接交，不用出門</span></div>
    ${L.map(q => { const hv = matFree(q.k), ok = hv >= q.n; return `<div class="ofr zr" style="gap:8px">${matImgTag(q.k, 40)}<div style="flex:1;min-width:0"><b class="f16">${esc(q.who)}想要${matName(q.k)} ×${q.n}</b>
      <div class="f14"><b class="${ok ? 'cg' : 'cr'}">倉庫 ${hv}／${q.n}</b><span class="mu">・報酬 ${fmt(q.reward)} 金、名聲 +2・${dueTxt(q.until)}</span></div></div>
      <button class="pb au" data-b="mt_q_${q.id}" ${ok ? '' : 'disabled'} style="min-width:64px;min-height:44px;font-size:16px">交出</button></div>`; }).join('')}</div>`; }
function matReqGive(id){ const q = (S.mreq || []).find(x => x.id === id); if (!q || matFree(q.k) < q.n) return;
  { const x = matNs(q.k); matTake(q.k, q.n); if (x) S.mns[q.k] = x; }   /* 交出去的是可以賣的那幾個 */ S.mreq = S.mreq.filter(x => x !== q); S.gold += q.reward; finAdd('cut', q.reward); /* §A5-月 v23.04（方絢 12/21 選「併進委託報酬」，Duet v23.03 第 3 局：委託頁叫交出、月結卡叫賣素材）：素材委託算委託報酬 */ addFame(2); if (typeof affAdd === 'function') affAdd('guild', 1);
  ev('good', '素材委託', `把${matName(q.k)} ×${q.n}交給${q.who}，拿到 ${fmt(q.reward)} 金`); toast(`交出了！+${fmt(q.reward)} 金`); }

// ---------- v18.48 診所做藥水：素材＋一點金幣，比直接買便宜（花錢頁「照顧」，三種藥水下面） ----------　§D3 §E1
const POT_RCP = [{ n:'血量藥水', f:'pots', m:[['0_0', 2]], g:10 }, { n:'體力藥水', f:'staPots', m:[['0_1', 2], ['1_1', 1]], g:10 }, { n:'魔力藥水', f:'mpPots', m:[['1_0', 2], ['2_0', 1]], g:15 }];
const potIc = i => IC(['照顧', '體力藥水', '魔力藥水'][i], 2), rcpG = r => Math.round(r.g * potDisc());   // v18.55：做藥水的工錢也打折
// v22.53（開發者 12/17「也能一次做多瓶」）：最多能做幾瓶＝身上還能帶的、錢、每種素材夠做的，取最少
const potCan = (h, r) => { const M = S.mat || {}, g = rcpG(r); return Math.max(0, Math.min(potRoom(h, r.f), g > 0 ? Math.floor(S.gold / g) : 99, ...r.m.map(([k, n]) => Math.floor((M[k] || 0) / n)))); };
function potCraftView(h){ const M = S.mat || {};
  return `<div class="pb ofc"><div class="ofr" style="gap:6px">${IC('醫務室', 2)}<b class="f16">診所做藥水</b><span class="rsp"></span><span class="f14 mu">用素材做，比買便宜</span></div>
    ${POT_RCP.map((r, i) => { const full = !potRoom(h, r.f), lack = r.m.find(([k, n]) => (M[k] || 0) < n), dis = full || !!lack || S.gold < rcpG(r);
      return `<div class="ofr zr" style="gap:6px;flex-wrap:wrap">${potIc(i)}<b class="f16" style="min-width:72px">${r.n}</b>
        <span class="f14" style="flex:1;display:flex;flex-wrap:wrap;gap:2px 8px;align-items:center">${r.m.map(([k, n]) => `<span style="white-space:nowrap">${matImgTag(k, 24)}<b class="${(M[k] || 0) >= n ? 'cg' : 'cr'}">${M[k] || 0}/${n}</b></span>`).join('')}<span style="white-space:nowrap">＋${gIC(rcpG(r))}</span></span>
        <span style="display:flex;flex-direction:column;gap:4px"><button class="pb au${!i && S.potHL && !dis ? ' pthl' : ''}" data-b="mt_p_${i}" ${dis ? 'disabled' : ''} style="min-width:64px;min-height:44px;font-size:16px">${full ? '帶滿了' : '做一瓶'}</button>${potCan(h, r) >= 2 ? `<button class="pb au" data-b="mt_pa_${i}" style="min-width:64px;min-height:40px;font-size:15px">做 ${potCan(h, r)} 瓶</button>` : ''}</span></div>`; }).join('')}
    <div class="f14 mu" style="margin-top:4px">做好直接放到${esc(h.name)}身上</div></div>`; }
function potCraftPop(){ openPop(potCraftView(H()), '藥水・診所做藥水', '醫務室', true);
  $('mBox').querySelectorAll('[data-b]').forEach(b => b.onclick = e => { e.stopPropagation(); buy(b.dataset.b); renderAll(); if (!CFX) potCraftPop(); }); }   // v22.53：做好了在演動畫，演完按「好」才回這張
function potCraft(i, all){ const h = H(), r = POT_RCP[i]; if (!r) return; const n = all ? potCan(h, r) : Math.min(1, potCan(h, r)), g = rcpG(r) * n; if (n < 1) return;
  r.m.forEach(([k, q]) => matTake(k, q * n)); S.gold -= g; finAdd('svc', -g, '診所做藥水'); h[r.f] = (h[r.f] || 0) + n; if (!i) S.potHL = 0;
  if (!offline && typeof potAnim === 'function') potAnim(h, i, 'pop', n); else toast(`做好 ${n} 瓶${r.n}`); }   // v22.53：做藥水動畫（craftfx.js）；只有診所做藥水小窗會叫到這裡   // v22.51：做好一瓶，黃框收掉
