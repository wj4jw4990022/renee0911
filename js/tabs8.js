// §K4-2 §K1　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · tabs8.js：v20.25 選單補的「新」分支（草圖 ~/Desktop/勇者草圖_選單）
// 做完的委託紀錄（S.qDone，map.js 的 resolveMission 收工時記）
function qDoneAdd(h, o, ok, g, f){ S.qDone = S.qDone || []; S.qDone.push({ d:S.day, n:(o.n || '').replace(/^[^：]*：/, ''), ok:ok ? 1 : 0, g:Math.round(g), f:Math.round(f), who:h.name, bz:o.biz ? (o.bizK || 'guild') : null, ug:o.ug ? 1 : 0 }); if (S.qDone.length > 60) S.qDone.shift(); }
function rvLog(t){ S.rvLog = S.rvLog || []; S.rvLog.push({ d:S.day, t }); if (S.rvLog.length > 20) S.rvLog.shift(); }
const t8Row = (ic, main, sub, right) => `<div class="pb ns ofc t8r">${IC(ic, 2)}<div class="t8m"><b class="f16">${main}</b>${sub ? `<small class="f14 mu">${sub}</small>` : ''}</div>${right || ''}</div>`;
const t8Empty = t => `<div class="pb ofc f14 mu t8e">${t}</div>`;
const t8Sec = t => `<div class="sec2 f16 mu">${t}</div>`;
const t8Done = x => t8Row(x.ok ? '打勾' : '打叉', esc(x.n), `${ym(x.d)}・${esc(x.who || '')}${x.ok ? '' : '・沒成功'}`, `<span class="t8v">${x.g ? `<b class="${x.g > 0 ? 'cg' : 'cr'}">${x.g > 0 ? '+' : ''}${gIC(fmt(x.g))}</b>` : ''}${x.f ? `<small class="${x.f > 0 ? 'cg' : 'cr'}">名聲 ${x.f > 0 ? '+' : ''}${fmt(x.f)}</small>` : ''}</span>`);
// §K4-1-紀、§K4-2b、§K4-3（方絢 1/1）：已完成、方針、對手、結案都搬進新選單（menu10.js），這裡只留紀錄和列的畫法；capnew.js 會包這一支（拍賣預告）
function tabs8(h){ return ''; }
