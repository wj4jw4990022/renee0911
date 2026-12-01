// ================= v18.6：寶箱、鑰匙、裝備等級（外框顏色）、鐵匠強化／回收、魔力（11/29 21:50～22:11 定案，docs/勇者經紀人_寶箱與魔力.md） =================
// 裝備只從寶箱開。勇者撿到寶箱背在身上（最多 5 個），回村睡覺時放進事務所倉庫（20 個）；鑰匙一種，開銀箱八成、金箱五成會成功，失敗鑰匙斷掉（鎖匠 30 金修好）。
// 裝備：{ slot, z:寶箱的區域 0～6, c:顏色 0 白 1 綠 2 藍 3 紫 4 金, x:[[能力, 數值]] 附帶, f:強化 0～10 }；勇者身上 h.gear = { w, body, head, hand, foot, acc, sub }

const ICOL = [{ n:'普通', c:'#e8e2d4', tx:'#8a8070' }, { n:'優良', c:'#6ccf6a', tx:'#3f9a3d' }, { n:'稀有', c:'#59a8ff', tx:'#2f7fd6' }, { n:'罕見', c:'#b77cff', tx:'#8a4fd6' }, { n:'傳說', c:'#f2c14e', tx:'#b8860b' }];
const COL_BASE = [1, 1.1, 1.2, 1.35, 1.5], COL_EXTRA = [0, 1, 1, 2, 3], COL_RANGE = [null, [2, 4], [4, 7], [4, 7], [6, 10]];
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
const BAG_MAX = 5, WARE_MAX = 20, KEY_FIX = 30, DROP_CHEST = .05, DROP_KEY = .08;   // v18.15（11/30 11:02 開發者選 A）：寶箱 3%→5%、鑰匙 6%→8%
const chestMul = h => h && h.cls === 'thief' ? 1.5 : 1;   // v18.15（選 C）：盜賊「眼尖」撿到寶箱的機率 ×1.5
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
function chestSvg(t, s = 3, open){ const z = Math.max(1, Math.round(s * 2 / 3)); return pxImg(CHEST_IMG[CHEST[t].ic][open ? 1 : 0], 16 * z, 16 * z); }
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
function itemMain(h, it){ if (!it) return []; const m = COL_BASE[it.c] * (1 + .1 * (it.f || 0));
  if (it.slot === 'w') return [['atkx', WATK_Z[it.z] * COL_BASE[it.c] * (1 + .06 * (it.f || 0))]];
  const B = it.slot === 'sub' ? SUB_BASE[subOf(h)] : SLOT_BASE[it.slot]; if (!B) return [];
  return [[B.k, B.v[it.z] * m], ...(B.k2 ? [[B.k2, B.v2[it.z] * m]] : [])]; }
function itemName(h, it){ if (!it) return '（沒有）'; const mt = ZMAT[it.z];
  const base = it.slot === 'w' ? ['木製', '鐵製', '鋼製', '秘銀'][mt] + WTYPE[wTypeOf(h)].n : it.slot === 'sub' ? (SUB2[subOf(h)] ? SUB2[subOf(h)].ln[mt] : '副手') : GEAR2[it.slot].ln[mt];
  return base + (it.f ? ` +${it.f}` : ''); }
const itemTxt = (h, it) => [...itemMain(h, it), ...(it.x || [])].map(([k, v]) => k === 'atkx' ? `威力 ×${v.toFixed(1)}` : statTxt(k, v)).join('・');
// 勇者身上的裝備；舊存檔（武器、衣服用錢買的、h.eq）照材質換成白色同等級
function gearOf(h){
  if (h.gear) return h.gear;
  const zOf = m => [0, 2, 4, 6][m || 0], eq = h.eq || {}, g = {};
  const cOf = r => [0, 2, 3, 4][r || 0];
  g.w = { slot:'w', z:zOf(h.wpn), c:0, x:(h.wx || []).slice(), f:h.wf || 0 };
  g.body = { slot:'body', z:zOf(eq.body ? eq.body.m : h.arm), c:cOf(eq.body && eq.body.r), x:(eq.body && eq.body.x) || [], f:h.af || 0 };
  ['head', 'hand', 'foot', 'acc', 'sub'].forEach(s => { const e = eq[s]; g[s] = e && e.m ? { slot:s, z:zOf(e.m), c:cOf(e.r), x:e.x || [], f:0 } : (e && e.r ? { slot:s, z:0, c:cOf(e.r), x:e.x || [], f:0 } : null); });
  h.gear = g; return g;
}
function equipItem(h, it, sl = slotFor(h, it)){ const g = gearOf(h), old = g[sl]; g[sl] = it; if (it.slot === 'w') { h.wpn = ZMAT[it.z]; h.wf = it.f || 0; } if (it.slot === 'body') { h.arm = ZMAT[it.z]; h.af = it.f || 0; } return old; }
const recycleP = it => it ? Math.round(20 * Math.pow(1 + it.z, 1.6) * [1, 2, 4, 8, 16][it.c] * (1 + (it.f || 0) * .2)) : 0;
const forgeP = it => Math.round((60 + 50 * (it.f || 0)) * (1 + it.z) * (1 + it.c * .3));
// 魔力
const MPC = { warrior:.8, archer:1, thief:1, mage:1.6 };
const maxMp = h => Math.round((20 + h.lv * 2) * (MPC[h.cls] || 1) + (hStats(h).mpx || 0));
// v18.44（12/1 19:30～19:50 開發者「有魔力就盡量用技能」「睡覺不補滿血量也是，跟體力一樣依照時間慢慢回」「魔力、血量、體力藥水放商店，勇者跟玩家都可以買；血量最便宜、再來體力、再來魔力」→「開工」）
const MP_SLEEP = .10, MP_AWAKE = .03, HP_SLEEP = .08, HP_REST = .04, HP_AWAKE = .01;   // 每遊戲小時回最大值的幾成
const STA_POT_PRICE = 50, MP_POT_PRICE = 80, STA_POT_V = 30, MP_POT_V = .5;   // 體力藥水 +30、魔力藥水回 5 成；血量藥水沿用 POT_PRICE 30、回 4 成；身上各最多 POT_MAX 瓶
const skMinCost = h => { const L = [...(SKILL[h.cls] || []), ...(h.br && SKILL[h.br] ? SKILL[h.br] : [])].map(x => SKCOST[x[0]]).filter(v => v > 0); return L.length ? Math.min(...L) : 0; };
// 打怪中：魔力不夠放技能就喝魔力藥水；體力少於 20 喝體力藥水（回傳 true＝這次喝了，畫面跳字用）
function mpDrink(h, MX){ const c = skMinCost(h); if (!c || (h.mpPots || 0) <= 0 || (h.mpv ?? MX) >= c) return false; h.mpPots--; h.mpv = Math.min(MX, (h.mpv || 0) + MX * MP_POT_V); return true; }
function staDrink(h){ if ((h.staPots || 0) <= 0 || h.sta >= 20) return false; h.staPots--; adj('sta', STA_POT_V); return true; }
// 每一格：血量、魔力照時間慢慢回（main.js simulate；離線補跑也一樣）
function hpMpTick(h, hr, dt){
  if (!h || ['dead', 'dying', 'retired', 'left'].includes(h.act)) return;
  const hrs = dt / DAY_SEC * 24, sl = typeof staSleep === 'function' && staSleep(h, hr), M = maxMp(h);
  h.mpv = Math.min(M, (h.mpv ?? M) + M * (sl ? MP_SLEEP : MP_AWAKE) * hrs);
  if (h.hp >= 1) return;
  const ph = h.act === 'mission' && typeof mPhase === 'function' ? mPhase(h) : null, fight = (h.act === 'hunt' && hr >= 7 && hr < 17.5) || ['work', 'nwork', 'slot'].includes(ph);
  if (fight) return;   // 打怪中不會自己回（靠回復、技能、藥水）
  const rest = ['rest', 'bed', 'slack', 'strike'].includes(h.act) || (!offline && typeof V !== 'undefined' && V.inside === 'home');
  h.hp = Math.min(1, h.hp + (sl ? HP_SLEEP : rest ? HP_REST : HP_AWAKE) * hrs); }
const SKCOST = { 重擊:5, 偷襲:5, 二連射:5, 火球:5, 鐵壁:8, 旋風斬:12, 突刺:8, 龍之咆哮:12, 犧牲:20, 箭雨:8, 暴風箭雨:20, 瞄準:8, 致命一箭:20, 爆炎:6, 隕石:10, 冰凍:8, 暴風雪:20,
  治癒:8, 淨化:12, 影分身:8, 背刺:12, 煙霧彈:8, 金錢鏢:20 };

// ---------- 掉落 ----------
const rollChestT = z => wpick(CHEST_Z[clamp(z, 0, 6)]);
function giveChest(h, t, z, src){ h.bag = h.bag || [];
  if (h.bag.length >= BAG_MAX) { if (!offline && h.bagFull !== S.day) { h.bagFull = S.day; ev('warn', '寶箱', `${h.name}${src}看到${CHEST[t].n}，但身上已經背了 ${BAG_MAX} 個，帶不走`); } return false; }
  h.bag.push({ id:Date.now() % 1e9 + Math.floor(Math.random() * 1e4), t, z:clamp(z, 0, 6) }); if (!offline || t >= 1) ev('good', '寶箱', `${h.name}${src}撿到${CHEST[t].n}（${ZONES[clamp(z, 0, 6)].n}）`); return true; }
function gainKey(n, src){ S.keys = (S.keys || 0) + n; if (src && !offline) ev('good', '鑰匙', `${src}拿到 ${n} 把鑰匙`); }
// 每天早上：背回來的寶箱放進倉庫（v18.44：魔力不再補滿，改照時間回 hpMpTick）
// v18.42（12/1 18:39 開發者「進家門就放」）：勇者一進家門就把身上的寶箱放進倉庫（任務中每天回家也算）；出遠門紮營（trip）帶不回來，回村那天才放
function bagHome(quiet){ const h = H(); S.ware = S.ware || []; h.bag = h.bag || []; if (!h.bag.length) return 0;
  const n = Math.min(WARE_MAX - S.ware.length, h.bag.length); if (n <= 0) return 0; S.ware.push(...h.bag.splice(0, n));
  if (!quiet && !offline) ev('good', '寶箱', `${h.name}把 ${n} 個寶箱放進事務所倉庫${h.bag.length ? `（倉庫滿了，還背著 ${h.bag.length} 個）` : ''}`); return n; }
function lootDay(){ const h = H(); S.ware = S.ware || []; h.bag = h.bag || [];
  const camp = h.act === 'mission' && h.mission && typeof mKind === 'function' && mKind(h.mission) === 'trip';   // 離線、或沒走進家門的：早上照舊補放（紮營的不放）
  if (!camp && h.bag.length) bagHome(true); }

// ---------- 開箱、鎖匠、鐵匠 ----------
function openChest(id){ const h = H(); S.ware = S.ware || []; const i = S.ware.findIndex(c => c.id === id); if (i < 0) return;
  if ((S.keys || 0) < 1) { toast('沒有鑰匙'); return; }
  const ch = S.ware[i]; S.keys--;
  if (!chance(CHEST[ch.t].p)) { S.keyBroken = (S.keyBroken || 0) + 1; renderAll(); openPop(`<div style="text-align:center">${chestSvg(ch.t, 6)}<div class="f16" style="margin-top:6px">鑰匙斷掉了……${CHEST[ch.t].n}還鎖著。</div><div class="f14 mu">斷掉的鑰匙可以請鎖匠修（${KEY_FIX} 金）。</div></div>`, '開箱', IC('寶物', 2), true); return; }
  S.ware.splice(i, 1);
  if (ch.t === 2 && chance(.1)) { const before = h.charms.length; findTreasure(clamp(ch.z, 0, 6)); renderAll(); openPop(`<div style="text-align:center">${chestSvg(ch.t, 6, true)}<div class="f16" style="margin-top:6px">${h.charms.length > before ? `開出了寶物「${TREASURES[h.charms[h.charms.length - 1]].n}」！` : '開出了寶物（帶不下，換成錢了）'}</div></div>`, '開箱', IC('寶物', 2), true); return; }
  const it = rollItem(h, Math.min(6, ch.z + (chance(CHEST_UP) ? 1 : 0)), wpick(CHEST_COL[ch.t])); showLoot(h, it, ch);   // v18.20：3 成開出下一區的裝備（戰力才跟得上去下一區）
}
// ---------- v18.17 裝備圖示（11/30 定案，design-wip design/ui/gear/tools/final.py 產生） ----------
// 邊框顏色＝等級；圖示顏色＝附帶能力裡數值最大的那項（血量、魔力先除 2 再比），沒有附帶＝原本的材質色。'1''2''3'＝換色的亮／中／暗
const GEARIC = /*GEARIC*/{"onehand":{"r":["......aaaa......",".....aaaaaa.....","....aaabcaaa....","....aabbccaa....","....aabbccaa....","....aabbccaa....","....aabbccaa....","....aabbccaa....","....aabbccaa....","....aabbccaa....","....aaa22aaa....","....aa1111aa....","....aaaddaaa....",".....aaddaa.....",".....aaaaaa.....","......aaaa......"],"p":{"a":"#3f2631","b":"#8b9bb4","c":"#c0cbdc","d":"#bd6c4a"},"d":["#c0cbdc","#8b9bb4","#52607c"]},"twohand":{"r":["......aaaa......",".....aaaaaa.....","....aaabcaaa....","....aabbccaa....","....aabbccaa....","....aabbccaa....","....aabbccaa....","....aabbccaa....","....aabbccaa....","...aaabbccaaa...","...aaaa11aaaa...","...aadd22ddaa...","...aaaabbaaaa...","....aaabbaaa....",".....aaaaaa.....","......aaaa......"],"p":{"a":"#3f2631","b":"#bd6c4a","c":"#eaa56c","d":"#c0cbdc"},"d":["#c0cbdc","#8b9bb4","#52607c"]},"lance":{"r":[".......aaa......","......aaaaa.....",".....aaabaa.....",".....aabbaa.....","....aaabbaaa....","....aa2bb2aa....","....aaaccaaa....",".....aaddaa.....",".....aaddaa.....",".....aaedaa.....",".....aadeaa.....",".....aaedaa.....",".....aadeaa.....",".....aaddaa.....",".....aaaaaa.....","......aaaa......"],"p":{"a":"#3f2631","b":"#c0cbdc","c":"#763b36","d":"#bd6c4a","e":"#eaa56c"},"d":["#c0cbdc","#8b9bb4","#52607c"]},"dagger":{"r":["................","................",".......aaa......","......aaaaa.....",".....aaabaa.....",".....aabbaa.....",".....aabbaa.....",".....aabbaa.....",".....aabbaa.....","....aaa22aaa....","....aa1111aa....","....aaaccaaa....",".....aaccaa.....",".....aaaaaa.....","......aaaa......","................"],"p":{"a":"#3f2631","b":"#c0cbdc","c":"#bd6c4a"},"d":["#c0cbdc","#8b9bb4","#52607c"]},"bow":{"r":["...aaaaaa.......","..aaaaaaaaa.....","..aabcbbaaaa....","..aabcbbbbaaa...","..aaadabbbbaa...","...aacaaaeeaaa..","...aacaaaa11aa..","...aaca.aa22aa..","...aaca.aa22aa..","...aacaaaa11aa..","...aacaaaeeaaa..","..aaadabbbbaa...","..aabcbbbbaaa...","..aabcbbaaaa....","..aaaaaaaaa.....","...aaaaaa......."],"p":{"a":"#3f2631","b":"#bd6c4a","c":"#c0cbdc","d":"#8b9bb4","e":"#763b36"},"d":["#c0cbdc","#8b9bb4","#52607c"]},"staff":{"r":["......aaaa......",".....aaaaaa.....",".....aa12aa.....","....aaa12aaa....","....aab12baa....","....aab12baa....","....aacbbcaa....","....aaaddaaa....",".....aabbaaa....",".....aaabbaa....","....aaabbbaa....","....aabbbaaa....","....aabbaaa.....","....aaabbaa.....",".....aaaaaa.....","......aaaa......"],"p":{"a":"#3f2631","b":"#bd6c4a","c":"#eaa56c","d":"#763b36"},"d":["#ffffff","#e6ecf5","#8b9bb4"]},"rod":{"r":["......aaaa......",".....aaaaaa.....",".....aa12aa.....","....aaa12aaa....","....aab12baa....","....aab12baa....","....aacbbcaa....","....aaaddaaa....",".....aabbaa.....",".....aabbaa.....",".....aabbaa.....",".....aaccaa.....",".....aabbaa.....",".....aabbaa.....",".....aaaaaa.....","......aaaa......"],"p":{"a":"#3f2631","b":"#bd6c4a","c":"#eaa56c","d":"#763b36"},"d":["#ffffff","#e6ecf5","#8b9bb4"]},"xbow":{"r":["................","................","..aaaaaaaaaaaa..",".aaaaaaaaaaaaaa.","aabccccccccccbaa",".aaaaaaddaaaaaa.","..aaaaaddaaaaa..","....aad11daa....","....aad22daa....",".....aaddaa.....",".....aaddaa.....",".....aaddaa.....",".....aaeeaa.....","......aaaa......",".......aa.......","................"],"p":{"a":"#3f2631","b":"#8b9bb4","c":"#c0cbdc","d":"#bd6c4a","e":"#eaa56c"},"d":["#c0cbdc","#8b9bb4","#52607c"]},"darts":{"r":[".......aa.......","......aaaa......",".....aabbaa.....",".....aabcaa.....","....aabbccaa....","....aabbccaa....",".....aabcaa.....","......aaaa......",".....aa12aa.....",".....aa21aa.....",".....aa12aa.....","......aaaa......",".....aaccaa.....","....aacaacaa....",".....aaccaa.....","......aaaa......"],"p":{"a":"#3f2631","b":"#c0cbdc","c":"#8b9bb4"},"d":["#d2884a","#a0522d","#763b36"]},"shield":{"r":["..aaaaaaaaaaaa..",".aaaaaaaaaaaaaa.","aa22bbbbbbbb22aa","aa22bbbbbbbb22aa","aabbbbbb2222bbaa","aabbbbbb2222bbaa","aabbbbbb2222bbaa","aabbbbbb2222bbaa","aabb2222bbbbbbaa","aabb2222bbbbbbaa","aabb2222bbbbbbaa","aabb2222bbbbbbaa",".aaabbbbbbbbaaa.","..aabbbbbbbbaa..","...aaaaaaaaaa...","....aaaaaaaa...."],"p":{"a":"#3f2631","b":"#c0cbdc"},"d":["#c0cbdc","#8b9bb4","#52607c"]},"quiver":{"r":["..........aaaaaa",".........aaaaaaa","........aaabbbaa","........aabbbbaa","........aaacbbaa",".......aaacabaaa","......aaacaaaaa.","...aaaaacaaaaa..",".aaaaaacaaa.....","aaaa22caaa......","aa222c2aa.......","aaa2a22aa.......",".aaa22aaa.......","..aaa2aa........","...aaaaa........","....aaa........."],"p":{"a":"#3f2631","b":"#c0cbdc","c":"#bd6c4a"},"d":["#c0cbdc","#8b9bb4","#52607c"]},"book":{"r":["..aaaaaaaaaaaa..",".aaaaaaaaaaaaaa.",".aa3111111111aa.",".aa3111111112aa.",".aa3111bb1112aa.",".aa311bccb112aa.",".aa31bccccb12aa.",".aa31bccccb12aa.",".aa311bccb112aa.",".aa3111bb1112aa.",".aa3111111112aa.",".aa3111111112aa.",".aa3aaaaaaaaaaa.",".aa3bbbbbbbbbaa.",".aaaaaaaaaaaaaa.","..aaaaaaaaaaaa.."],"p":{"a":"#3f2631","b":"#ffffff","c":"#fac846"},"d":["#d2884a","#a0522d","#763b36"]},"head":{"r":["................","................","................",".....aaaaaa.....",".aaaaaaaaaaaaaa.","aaaaabcddceaaaaa","a111adddddea111a","a111adddddea112a","a222adcddcea223a","a3333aeeecaaa3aa","aaaaaaaaaaaaa32a",".aaaaaaaaaaa2a3a",".........aa2aaa3","........aa2aa.aa","........aaaa...a",".........aa....."],"p":{"a":"#3f2631","b":"#e6ecf5","c":"#52607c","d":"#c0cbdc","e":"#8b9bb4"},"d":["#d2884a","#a0522d","#763b36"]},"body":{"r":["....aaa..aaa....","...aaaaaaaaaa...","..aabbbaabbbaa..",".aa222baab222aa.","aab2222cc2222baa","aab2a22aa22a2baa","aaaaa22cc22aaaaa",".aaaa22aa22aaaa.","...aa22cc22aa...","...aaddeeddaa...","...aa222222aa...","..aa22222222aa..","..aaf222222faa..","..aaaaaaaaaaaa..","...aaaaaaaaaa...","................"],"p":{"a":"#3f2631","b":"#e2d2aa","c":"#dcc896","d":"#50321c","e":"#f2c14e","f":"#704424"},"d":["#c0844e","#966036","#7a4a2a"]},"hand":{"r":[".....aa.aa.aa...","....aaaaaaaaaa..","...aa12a12a12aa.","...aa12a12a12aa.","...aa12a12a12aa.","..aaa12a12a12aa.",".aaaa111111112aa","aa12a111111112aa","aa111111111112aa",".aa11111111112aa","..aa111111112aa.","...aa33333333aa.","...aa33333333aa.","...aa33333333aa.","....aaaaaaaaaa..",".....aaaaaaaa..."],"p":{"a":"#3f2631"},"d":["#d2884a","#a0522d","#763b36"]},"foot":{"r":["................",".....aaaaa......","....aaaaaaa.....","....aa3333aa....","....aa3333aa....","....aa1b12aa....","....aa1112aaa...","....aa1112aaaa..","....aa1111122aa.","...aa111111222aa","...aa111111112aa","...aa333333333aa","....aaaaaaaaaaa.",".....aaaaaaaaa..","................","................"],"p":{"a":"#3f2631","b":"#ffffff"},"d":["#d2884a","#a0522d","#763b36"]},"acc":{"r":["................","......aaaa......",".....aaaaaa.....","....aa1223aa....","...aa212233aa...","...aaaa223aaa...","..aabbaaaabbaa..",".aabbaaaaaacbaa.",".aabaaa..aaacaa.",".aabaa....aacaa.",".aabaa....aacaa.",".aabbaaaaaaccaa.","..aabbaaaaccaa..","...aaabbccaaa...","....aaaaaaaa....","......aaaa......"],"p":{"a":"#3f2631","b":"#ffd75a","c":"#c8961e"},"d":["#ffffff","#e6ecf5","#8b9bb4"]}}/*END*/;
const GEAR_AB = { cri:['#ff8a7a', '#e84537', '#a8281f'], reg:['#8ee08a', '#3fae4a', '#25723a'], mp:['#8fc8ff', '#2f7fe0', '#1d4f9c'], hit:['#e0a8f0', '#a85cd0', '#6e3a96'],
  eva:['#a8f4ff', '#43c8e0', '#1e8aa0'], aspd:['#ffec96', '#fac846', '#c8961e'], cmb:['#ffc07a', '#f08a2a', '#b05a14'], df:['#7a8296', '#4a5068', '#2a2e40'], hpp:['#ffc4dc', '#f07aa8', '#b04a78'] };
const topAb = it => { let b = null, bv = -1; (it && it.x || []).forEach(([k, v]) => { const w = k === 'hpp' || k === 'mp' ? v / 2 : v; if (GEAR_AB[k] && w > bv) { bv = w; b = k; } }); return b; };
const icKey = (h, sl) => sl === 'w' ? wTypeOf(h) : sl === 'sub' ? subOf(h) : sl === 'acc2' ? 'acc' : sl;
const GIC_URL = {};
function gearGrid(key, ab){ const ic = GEARIC[key]; if (!ic) return null; const c3 = ab ? GEAR_AB[ab] : ic.d;
  return ic.r.map(r => [...r].map(ch => ch === '.' ? null : '123'.includes(ch) ? c3[+ch - 1] : ic.p[ch])); }
function gearURL(key, ab){ const k = key + '|' + ab; if (GIC_URL[k]) return GIC_URL[k]; const g = gearGrid(key, ab); if (!g) return '';
  const cv = document.createElement('canvas'); cv.width = 16; cv.height = 16; const x = cv.getContext('2d');
  g.forEach((r, y) => r.forEach((c, xx) => { if (c) { x.fillStyle = c; x.fillRect(xx, y, 1, 1); } })); return GIC_URL[k] = cv.toDataURL(); }
const gearImg = (h, sl, it, z = 48) => `<img src="${gearURL(icKey(h, sl), topAb(it))}" width="${z}" height="${z}" alt="" style="image-rendering:pixelated;display:block">`;
// 戒指兩格：有空格放空格；都戴著就換掉比較弱的那個
function slotFor(h, it){ if (it.slot !== 'acc') return it.slot; const g = gearOf(h); if (!g.acc) return 'acc'; if (!g.acc2) return 'acc2';
  const p = sl => { const o = g[sl]; g[sl] = it; const v = power2(h); g[sl] = o; return v; }; return p('acc2') >= p('acc') ? 'acc2' : 'acc'; }
// 裝備頁中間的勇者：只畫手上的武器（11/30 13:59）
function dollImg(h){   // 衣服照職業、頭部統一（不戴帽子）；武器拿在身體右邊、壓到手一點點像握著（11/30 16:13、16:16）
  const B = kenGrid(h, null), W = 44, HH = 26, o = document.createElement('canvas'); o.width = W; o.height = HH; const c = o.getContext('2d');   // v18.34：留空間給超出頭框的頭髮（包包頭、雙馬尾）
  const put = (G, ox, oy) => G.forEach((r, y) => r.forEach((col, x) => { if (col) { c.fillStyle = col; c.fillRect(ox + x, oy + y, 1, 1); } }));
  (B.ex || []).forEach(([x, y, col]) => { c.fillStyle = col; c.fillRect(4 + x, 5 + y, 1, 1); }); put(B, 4, 5); let br = 0; B.forEach(r => r.forEach((col, x) => { if (col) br = Math.max(br, x); }));
  const g = gearOf(h).w && gearGrid(wTypeOf(h), topAb(gearOf(h).w));
  if (g) { let lx = 16, wb = 0; g.forEach((r, y) => r.forEach((col, x) => { if (col) { lx = Math.min(lx, x); wb = Math.max(wb, y); } })); const bow = ['bow', 'xbow'].includes(wTypeOf(h)); put(g, 4 + br - lx - (bow ? 2 : 4), 5 + 15 - wb); }   // 往左壓 4 格（弓 2 格），像握在手上（16:16）
  const d = c.getImageData(0, 0, W, HH).data; let x0 = W, y0 = HH, x1 = 0, y1 = 0;
  for (let y = 0; y < HH; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 10) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const w = x1 - x0 + 1, hh = y1 - y0 + 1, t = document.createElement('canvas'); t.width = w; t.height = hh; t.getContext('2d').drawImage(o, x0, y0, w, hh, 0, 0, w, hh); return { u:t.toDataURL(), w, h:hh }; }

// ---------- 開箱 ----------
// 卡片上每項能力：同名的加總後跟另一件比，高＝綠字、低＝紅字（11/30 13:57）
const sumsOf = (h, it) => { const m = {}; if (it) [...itemMain(h, it), ...(it.x || [])].forEach(([k, v]) => { const n = k === 'atkx' ? '威力' : STAT_N[k] || k; m[n] = (m[n] || 0) + v; }); return m; };
function lootCard(h, t, it, sl, vs){ const col = it ? ICOL[it.c] : ICOL[0], me = sumsOf(h, it), ot = vs !== undefined ? sumsOf(h, vs) : null;
  const lines = it ? itemTxt(h, it).split('・').map(s => { const n = s.split(' ')[0]; if (!ot) return `<div class="f14">${s}</div>`; const a = me[n] || 0, b = ot[n] || 0;
    return `<div class="f14${a > b + 1e-6 ? ' cg' : a < b - 1e-6 ? ' cr' : ''}"${a !== b ? ' style="font-weight:bold"' : ''}>${s}</div>`; }).join('') : '<div class="f14 mu">（沒有）</div>';
  return `<div class="pb" style="flex:1;min-width:0;padding:8px;background:#fff8e8;box-shadow:inset 0 0 0 3px ${it ? col.c : '#c9b28a'};display:flex;flex-direction:column;gap:3px">
    <div class="f14 mu">${t}</div><div class="ofr" style="gap:6px"><span class="pb ns cbx" style="width:44px;height:44px;max-width:none;flex:none">${it ? gearImg(h, sl, it, 32) : ''}</span>
    <div style="min-width:0"><b class="f16" style="color:${col.tx}">${it ? esc(itemName(h, it)) : SLOT_N[sl]}</b><div class="f14 mu">${it ? col.n : ''}</div></div></div>${lines}</div>`; }
function showLoot(h, it, ch){
  const sl = slotFor(h, it), cur = gearOf(h)[sl], two = it.slot === 'acc' && gearOf(h).acc && gearOf(h).acc2;
  const html = `<div style="text-align:center;margin-bottom:6px">${chestSvg(ch.t, 6, true)}<div class="f14 mu">打開了${CHEST[ch.t].n}・${ZONES[ch.z].n}</div></div>
    <div class="ofr" style="gap:6px;align-items:stretch">${lootCard(h, two ? '身上（比較弱的戒指）' : '身上', cur, sl)}<b class="f22" style="align-self:center">→</b>${lootCard(h, '新的', it, sl, cur || null)}</div>
    <div style="height:8px"></div>
    <div class="ofr" style="gap:8px"><button class="pb au" id="lootEq" style="flex:1;min-height:52px;font-size:16px;padding:4px 6px">換上${cur ? `<div class="f14">舊的回收 +${fmt(recycleP(cur))} 金</div>` : ''}</button><button class="pb" id="lootRc" style="flex:1;min-height:52px;font-size:16px;padding:4px 6px">不換<div class="f14">新的回收 +${fmt(recycleP(it))} 金</div></button></div>`;
  openPop(html, '開箱', IC('寶物', 2), true);
  $('popOk').style.display = 'none';
  $('lootEq').onclick = () => { const p0 = Math.round(power(h)), pr = power(h), old = equipItem(h, it, sl); if (old) { S.gold += recycleP(old); finAdd('recycle', recycleP(old)); } const pa = power(h), dd = !old || pa > pr + .05 ? 1 : pa < pr - .05 ? -1 : 0, nm = itemName(h, it);   // 原本空著＝一定是變強   // v18.19：台詞看換上之後是變強、差不多、還是變弱
    if (dd > 0) { adj('mood', 4); say(pickS([`${nm}！謝謝老闆`, `${nm}好順手！`, '穿起來剛剛好，感覺變強了', '有這個，下次可以打更遠的地方了'])); }
    else if (dd === 0) say(pickS(['跟原本的差不多嘛', '嗯……好像沒什麼差', '換個新的，心情也好']));
    else { adj('mood', -2); say(pickS(['……老闆，這個其實比較弱耶', '換這個？好吧，聽你的', '原本那個比較順手說'])); }
    closeMission(); renderAll(); save();
    const d = Math.round(power(h)) - p0; if (d) pwAnim(p0, d); };
  $('lootRc').onclick = () => { S.gold += recycleP(it); finAdd('recycle', recycleP(it)); closeMission(); renderAll(); save(); };
}
// 按「換上」後：戰力旁邊跳「戰力 ▲N」往上飄、數字跳一下並滾到新值（減少＝紅色 ▼）
function pwAnim(p0, d){ const pw = document.getElementById('gpw'); if (!pw) return; const r = pw.getBoundingClientRect(), up = d > 0;
  const f = document.createElement('div'); f.className = 'pwfly ' + (up ? 'up' : 'dn'); f.textContent = `戰力 ${up ? '▲' : '▼'}${Math.abs(d)}`;
  f.style.right = (innerWidth - r.right) + 'px'; f.style.top = (r.top + 18) + 'px'; document.body.appendChild(f); setTimeout(() => f.remove(), 1500);
  pw.classList.remove('pwbump'); void pw.offsetWidth; pw.classList.add('pwbump'); pw.style.color = up ? '#2e9e4a' : '#d03c32';
  const t0 = performance.now(), tick = () => { if (!pw.isConnected) return; const k = Math.min(1, (performance.now() - t0) / 600); pw.textContent = fmt(Math.round(p0 + d * k)); if (k < 1) requestAnimationFrame(tick); else setTimeout(() => { pw.style.color = ''; }, 600); }; tick(); }

// ---------- 點格子：詳細、強化、回收 ----------
const FORGE_TXT = { w:'攻擊 +6%', body:'防禦 +10%', head:'血量 +10%', hand:'爆擊、命中 +10%', foot:'攻速、閃避 +10%', acc:'回復、魔力 +10%', acc2:'回復、魔力 +10%' };
function gearPop(sl){ const h = H(), it = gearOf(h)[sl]; if (!it) return; const col = ICOL[it.c], p = forgeP(it), top = (it.f || 0) >= 10;
  const sub = SUB_BASE[subOf(h)], ft = sl === 'sub' ? `${STAT_N[sub.k] || sub.k}${sub.k2 ? '、' + STAT_N[sub.k2] : ''} +10%` : FORGE_TXT[sl];
  openPop(`<div class="ofr" style="gap:10px"><span class="pb ns cbx" style="width:66px;height:66px;max-width:none;flex:none;box-shadow:inset 0 0 0 3px ${col.c}">${gearImg(h, sl, it, 48)}</span>
    <div style="min-width:0"><b class="f22" style="color:${col.tx}">${esc(itemName(h, it))}</b><div class="f14 mu">${col.n}・${ZONES[it.z].n}・${sl === 'sub' ? (SUB2[subOf(h)] || {}).n || '副手' : SLOT_N[sl]}</div></div></div>
    <div class="pb ofc" style="margin:10px 0 0;background:#fff8e8">${itemTxt(h, it).split('・').map(t => `<div class="f16">${t}</div>`).join('')}</div>
    <div class="f14 mu" style="margin:6px 0">${top ? '強化到頂了（+10）' : `強化一級：${ft}（最多 +10）`}</div>
    <div class="ofr" style="gap:8px">${top ? '' : priceBtn(`id="gpF" style="flex:1;min-height:48px"`, p, S.gold < p, '強化 +1')}${sl === 'w' ? '<span class="f14 mu" style="flex:1">武器不能回收（換上新的時舊的才回收）</span>' : `<button class="pb" id="gpR" style="flex:1;min-height:48px;font-size:16px">回收（+${fmt(recycleP(it))} 金）</button>`}</div>`, SLOT_N[sl], IC('鐵匠', 2), true);
  $('popOk').style.display = 'none';
  const f = $('gpF'); if (f) f.onclick = () => { const p0 = Math.round(power(h)); forgeItem(sl); gearPop(sl); const d = Math.round(power(h)) - p0; if (d) pwAnim(p0, d); };
  const r = $('gpR'); if (r) r.onclick = () => { const p0 = Math.round(power(h)); S.gold += recycleP(it); finAdd('recycle', recycleP(it)); gearOf(h)[sl] = null; closeMission(); renderAll(); save(); const d = Math.round(power(h)) - p0; if (d) pwAnim(p0, d); };
}
function fixKey(){ if (!(S.keyBroken > 0) || S.gold < KEY_FIX) return; S.gold -= KEY_FIX; finAdd('smith', -KEY_FIX); S.keyBroken--; S.keys = (S.keys || 0) + 1; renderAll(); }
function forgeItem(slot){ const h = H(), it = gearOf(h)[slot]; if (!it || (it.f || 0) >= 10) return; const p = forgeP(it); if (S.gold < p) return; S.gold -= p; finAdd('smith', -p); it.f = (it.f || 0) + 1;
  if (slot === 'w') h.wf = it.f; if (slot === 'body') h.af = it.f; affAdd('chen', 2); renderAll(); save(); }

// ---------- 花錢頁「裝備」：身上的裝備（勇者站中間）＋能力＋寶箱（11/30 12:31～13:59 定案，草圖 design-wip design/ui/gear/sketch/layout6.png） ----------
function lootView(h){
  S.ware = S.ware || []; h.bag = h.bag || []; const g = gearOf(h), dl = dollImg(h), sc = Math.max(2, Math.floor(130 / dl.h));
  const slot = s => { if (s === 'sub' && !subOf(h)) return '<span style="width:66px;height:66px;flex:none"></span>'; const it = g[s];
    if (!it) return `<span class="pb ns cbx gslot"><span class="f14 gem">${s === 'sub' ? (SUB2[subOf(h)] || {}).n || '副手' : SLOT_N[s]}</span></span>`;   // 空格：淡字寫部位
    return `<button class="pb ns cbx gslot" data-b="gs_${s}" style="box-shadow:inset 0 0 0 3px ${ICOL[it.c].c}" aria-label="${SLOT_N[s]}">${gearImg(h, s, it, 48)}${it.f ? `<b class="gplus">+${it.f}</b>` : ''}</button>`; };
  const doll = `<div class="pb ofc"><div class="ofr"><b class="f16">身上的裝備</b><span class="rsp"></span><span class="ofl">${IC('戰力', 1)}<b class="f16" id="gpw">${fmt(Math.round(power(h)))}</b></span></div>
    <div class="gdoll"><div class="gcol">${['head', 'body', 'foot'].map(slot).join('')}</div>
      <div class="gmid"><div class="gman"><i></i><img src="${dl.u}" width="${Math.round(dl.w * sc)}" height="${Math.round(dl.h * sc)}" alt=""></div>
        <b class="f16">${esc(h.name)}</b><span class="f14 mu">${esc(jobName2(h))} Lv${h.lv}</span>
        <div class="ofr" style="gap:10px;margin-top:4px">${['w', 'sub'].map(slot).join('')}</div></div>
      <div class="gcol">${['hand', 'acc', 'acc2'].map(slot).join('')}</div></div>
    <div class="f14 mu" style="margin-top:6px">點格子看詳細、強化。外框顏色＝等級：<b style="color:${ICOL[0].tx}">白</b>・<b style="color:${ICOL[1].tx}">綠</b>・<b style="color:${ICOL[2].tx}">藍</b>・<b style="color:${ICOL[3].tx}">紫</b>・<b style="color:${ICOL[4].tx}">金</b></div></div>`;
  const st = statPanel(h), stats = st.slice(0, st.indexOf('<div class="pb ofc"><b class="f16">技能</b>'));
  const chestRow = c => `<div class="ofr zr" style="gap:8px">${chestSvg(c.t, 3)}<div style="flex:1"><b class="f16">${CHEST[c.t].n}</b><div class="f14 mu">${ZONES[c.z].n}・成功率 ${Math.round(CHEST[c.t].p * 100)}%</div></div><button class="pb au" data-b="ck_${c.id}" ${(S.keys || 0) < 1 ? 'disabled' : ''} style="min-width:72px;min-height:40px;font-size:16px">開箱</button></div>`;
  const ware = [...S.ware].sort((a, b) => b.t - a.t || b.z - a.z);
  const box = `<div class="pb ofc"><div class="ofr" style="gap:8px"><b class="f16">寶箱</b><span class="f14 mu">${S.ware.length}／${WARE_MAX}</span><span class="rsp"></span>${keySvg(false)}<b class="f16">×${S.keys || 0}</b></div>
      ${S.keyBroken ? `<div class="ofr zr" style="gap:8px">${keySvg(true)}<span class="f14" style="flex:1">斷掉的鑰匙 ×${S.keyBroken}</span>${priceBtn('data-b="kfix"', KEY_FIX, S.gold < KEY_FIX, '鎖匠修')}</div>` : ''}
      ${ware.length ? ware.map(chestRow).join('') : '<div class="f14 mu">還沒有寶箱。打怪、做委託會撿到寶箱和鑰匙。</div>'}
      ${h.bag.length ? `<div class="f14 mu" style="margin-top:4px">${esc(h.name)}身上還背著 ${h.bag.length}／${BAG_MAX} 個（晚上回村會放進倉庫）</div>` : ''}
      <div class="f14 mu" style="margin-top:4px">銀箱、金箱不一定開得起來，失敗鑰匙會斷，箱子還在。</div></div>`;
  return doll + stats + box;
}
function lootBuy(k){
  if (k.startsWith('ck_')) { openChest(+k.slice(3)); return true; }
  if (k === 'kfix') { fixKey(); return true; }
  if (k.startsWith('gs_')) { gearPop(k.slice(3)); return true; }
  if (k.startsWith('fg_')) { forgeItem(k.slice(3)); return true; }
  return false;
}

// v18.16（11/30 11:28 開發者「先送 20 個寶箱給我跟 20 個鑰匙」）：只送一次（S.gift1130），直接放進倉庫。
// 寶箱 木 8、銀 8、金 4，區域＝勇者現在打得動的最好區域（裝備強度跟著這區）。
function gift1130(){
  if (!S || S.gift1130) return; const h = H(); if (!h || !h.name || ['dead', 'retired', 'left'].includes(h.act) || document.querySelector('.epick')) { setTimeout(gift1130, 3000); return; }   // 選勇者畫面先不送
  S.gift1130 = 1; S.ware = S.ware || [];
  const z = clamp(typeof bestSafeZone === 'function' ? bestSafeZone() : 0, 0, 6), ts = [...Array(8).fill(0), ...Array(8).fill(1), ...Array(4).fill(2)];
  ts.forEach((t, i) => S.ware.push({ id:Date.now() % 1e9 + i * 7 + Math.floor(Math.random() * 1e4), t, z }));
  S.keys = (S.keys || 0) + 20;
  ev('good', '禮物', `收到 20 個寶箱（木箱 8、銀箱 8、金箱 4，${ZONES[z].n}）和 20 把鑰匙，放在花錢頁的倉庫`);
  if (typeof save === 'function') save(); renderAll();
  openPop(`<div style="text-align:center">${chestSvg(2, 6)}<div class="f16" style="margin-top:6px">收到 20 個寶箱和 20 把鑰匙！</div><div class="f14 mu" style="margin-top:4px">木箱 8、銀箱 8、金箱 4（${ZONES[z].n}）<br>到「花錢」頁的倉庫打開</div></div>`);
}
setTimeout(gift1130, 2500);
