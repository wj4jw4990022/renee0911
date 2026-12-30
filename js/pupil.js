// §H9-3 §J2-3 §徒-1　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · pupil.js：v21.49 徒弟（開發者 12/12，規格樹 H9 徒-1～徒-5；草圖 12/12「都可以」）
// 徒-1 同時只有一位；徒-2 他退休前兩年半左右自己開口（12/13 原本滿 3 年）、你決定（拒絕他會失望，一年後再提）；來源：挑戰輸了的新人、交情好的村民家的孩子、公會新人
// 徒-3 房間等級越高，徒弟接班時起點越好（沒房間先在外面教，看不到、學得慢）；徒-4 平常在村子裡看得到、不跟出門、不幫打
// 徒-5 接班沒選上就離開村莊去闖蕩；師父鬧翻離開、被挖走時跟著師父走；師父退休、倒下時照樣當候選人
'use strict';
const PUPIL_ASK_LEFT = 30;   // v21.49（開發者 12/13 重看選甲）：照他還剩多久退休算，剩 2 年半左右開口（原本先改第 6 年＝年資下限，做得短的全部收不到）；8～11 歲收的孩子接班時約 20 歲出頭
// v21.49（開發者 12/13 選丙）：收的時候年紀小（村民家的孩子 8～11 歲、公會的孩子 8～10 歲；挑戰輸了的新人 14 歲），跟著學幾年長成少年、青年；接班照實際年紀（少年 12 歲起、最多 22）
// 開發者 12/13：少年（12 歲）起就能接班（DEBUT_AGE）；換代時還是小時候（收了不到一年師父就換人）就先回家，不留下來（原本留給新勇者帶，要等一整代、年紀對不上）
// 沒有房間時徒弟不放進村民名單（看不到，也不會被村子裡的事件找上）；房間蓋好才變成村子裡的人
const pupilN = () => S.pupil && S.pupil.id ? npc(S.pupil.id) : null;
const pupilRoom = () => S.build && S.build.k === 'dorm' ? S.build.was : (S.office && S.office.dorm) || 0;   // 施工中照舊住原本那一級
const PUPIL_RATE = [.5, 2, 2, 3];   // 一年學幾級：沒房間、1、2、3 級（數字暫定）
const pupilLv = () => S.pupil ? Math.min(NEW_LV_MAX, 1 + Math.floor(S.pupil.xp || 0)) : 1;
const pupilSrc = { rookie:'來挑戰輸了的新人', kid:'村民家的孩子', guild:'公會那邊來的' };
const pupilAge = () => Math.floor((S.pupil && S.pupil.age) || DEBUT_AGE);
const pupilPerks = h => h.perks.filter(p => !PERKS[p].bad).slice(0, pupilRoom() >= 2 ? 2 : 1);
const pupilPerkTxt = h => { const n = pupilPerks(h).length; return n ? `，帶著師父${n === 2 ? '兩個' : '的一個'}特點` : ''; };
function pupilDoing(h){ if (!S.pupil) return '';
  if (!pupilRoom()) return '還沒有房間，在外面跟著學，學得慢';
  if (h && typeof inVil === 'function' && inVil(h) && !['bed', 'gone', 'visit'].includes(h.act)) return `跟著${h.name}練`;
  return `${h ? h.name : '師父'}不在，自己在村子裡練`; }
function pupilCard(){ const h = H(), P = S.pupil;
  if (!P) return `<div class="pb ns asr2 e"><small>還沒有徒弟<br>${esc(h.name)}跟你合作久了，可能會開口想收一個</small></div>`;
  const yrs = Math.max(0, Math.floor((S.day - P.since) / 12)), L = pupilRoom();
  return `<div class="pb ofc mtb"><div><span>名字</span><b>${esc(P.name)}</b></div><div><span>來歷</span><b>${esc(pupilSrc[P.src] || '')}</b></div><div><span>跟著學</span><b>${yrs ? `${yrs} 年` : '不到一年'}</b></div>
    <div><span>現在</span><b>${esc(pupilDoing(h))}</b></div><div><span>階段</span><b>${stageTxt(pupilAge())}</b></div><div><span>接班的話</span><b>${pupilAge() < DEBUT_AGE ? '還小，到了見習才能接班。這之前換人的話，他會先回家' : `${pupilLv()} 級起跳${pupilPerkTxt(h)}`}</b></div><div><span>房間</span><b>${L ? `${L} 級` : '還沒蓋，在事務所的設施蓋'}</b></div></div>`; }
function pupilIn(h){ const P = S.pupil; if (P.id) return;
  const n = mkNpc({ id:'pupil' + dk(), title:`${h.name}的徒弟`, name:P.name, sex:P.sex, role:'pupil', age:P.age || DEBUT_AGE, pw:0, nodate:1 }, 60);
  S.npcs.push(n); P.id = n.id; ev('good', '徒弟', `${P.name}搬進了事務所旁邊的徒弟房間`); }
// 每月：徒弟學一點、蓋好房間就住進來；沒有徒弟時看他要不要開口
function pupilTick(h){ const P = S.pupil;
  if (P) { if (P.id) { const n = pupilN(); if (!n || !n.alive) { if (n && n.gone !== 'hero') ev('bad', '徒弟', `${h.name}的徒弟${P.name}不在了`); S.pupil = null; return; } n.title = `${h.name}的徒弟`; P.age = n.age; }
    else P.age = (P.age || DEBUT_AGE) + LIFE_K / 12;
    P.xp = (P.xp || 0) + PUPIL_RATE[Math.min(3, pupilRoom())] / 12; if (pupilRoom() && !P.id) pupilIn(h); return; }
  if (typeof LW !== 'undefined' && LW.is('師', h)) return;   // §B8-3 走「差三下」的，第 5 段才問你能不能收徒弟
  if (offline || S.q || S.agOut || !['idle', 'home', 'train', 'rest'].includes(h.act) || [S.q, ...(S.qq || [])].some(q => q && q.key === 'pupil')) return;
  if (h.retHint || servedMo(h) < 12 || tenureMo(h) - servedMo(h) > PUPIL_ASK_LEFT || dk() < (S.pupilNext || 0) || !chance(.2)) return;
  const c = pupilPick(h); if (!c) return;
  ask('pupil', `${c.why}……老闆，我想收${c.name}當徒弟，可以嗎？${pupilRoom() ? '' : '事務所還沒有房間也沒關係，我先在外面教'}`, ['好，收他', '現在不要'], { c }, 3); }
// v22.02 命名：不分男女，挑戰者的徒弟男女隨機（原本 ROOK_F 照名字猜男女）
function pupilPick(h){ const used = new Set([h.name, h.child && h.child.name, ...S.npcs.map(n => n.name), ...Object.values(S.op || {}).map(n => n.name) /* §F3-發-據 */, ...(S.wards || []).map(w => w.name), ...(S.wall || []).map(w => w.name)].filter(Boolean)), sx = chance(.5) ? 'm' : 'f', nm = () => { const L = (sx === 'm' ? MALE : FEMALE).filter(x => !used.has(x) && !/^老/.test(x)); return L.length ? pick(L) : null; };
  if (S.pupilWant) { const r = String(S.pupilWant).replace(/^.*的/, ''), name = r.length > 2 ? r.slice(-2) : r; if (!used.has(name)) return { name, sex:chance(.5) ? 'm' : 'f', src:'rookie', age:14, why:`上次來挑戰輸給我的${S.pupilWant}，之後一直跟著我` }; }
  const fam = S.npcs.filter(n => n.alive && !n.gone && n.kids && !n.kidGrown && n.kidsAt != null && S.day - n.kidsAt >= 20 && S.day - n.kidsAt < 29 && n.aff >= 50 && n.role !== 'elder');
  if (fam.length && chance(.5)) { const f = pick(fam), name = nm(); if (name) return { name, sex:sx, src:'kid', from:f.id, age:Math.floor(LIFE_K * (S.day - f.kidsAt) / 12), why:`${f.name}家的${name}說長大要當勇者，每天跑來看我練` }; }
  const name = nm(); return name ? { name, sex:sx, src:'guild', age:ri(8, 10), why:`公會那邊有個小孩叫${name}，一直跑來問我怎麼打怪` } : null; }
Object.assign(QH, {
  pupil(i, d){ const h = H(), c = d && d.c; if (!c || S.pupil) return;
    if (i === 0) { S.pupil = { name:c.name, sex:c.sex, age:c.age || DEBUT_AGE, since:S.day, xp:0, src:c.src, from:c.from || null, id:null }; S.pupilWant = null;
      if (c.src === 'kid') { const f = npc(c.from); if (f) { f.kidGrown = 1; S.npcs.filter(x => x.mate === f.id).forEach(x => { x.kidGrown = 1; }); } }   // 那戶的孩子就是他，不會再另外長大一個
      adj('trust', 3); adj('mood', 5); ev('good', '徒弟', `${h.name}收了${c.name}當徒弟${pupilRoom() ? '' : '。還沒有房間，先在外面教'}`); if (pupilRoom()) pupilIn(h);
      say(pickS(['真的嗎？！我這就去跟他說', '好！我會好好教的', '謝啦，老闆。……我要開始練習嚴肅的表情了'])); return; }
    if (i === 1) { S.pupilNext = dk() + 48; S.pupilWant = null; adj('trust', -3); adj('mood', -4); say(pickS(['……好吧。我還以為你會答應', '我知道了。……可是他真的很努力', '嗯。那我跟他說一聲']));
      ev('', '徒弟', `你沒答應${c.name}的事，${h.name}有點失望（大約一年後可能再提）`); return; }
    S.pupilNext = dk() + 8; },   // 沒回答：過兩個月左右再問
});
// 接班時：選上的變成新勇者；沒選上的離開村莊；師父鬧翻、被挖走時跟著走（其他離開的方式徒弟留下、當候選人）
const pupilFollow = h => h.act === 'left' && /挖角|鬧翻|遣散費/.test(h.endWhy || '');
function pupilCand(h){ const P = S.pupil; if (!P || pupilFollow(h) || pupilAge() < DEBUT_AGE) return null; const lv = pupilLv();
  return { name:P.name, sex:P.sex, kidAge:pupilAge(), trait:pick([h.trait, h.trait2]), cls:h.cls, perks:pupilPerks(h), lv0:lv, trust:70, tag:`${h.name}的徒弟`, master:h.name,
    pro:`師父的真傳：同職業，${lv} 級起跳${pupilPerkTxt(h)}`, con:'只能是同職業' }; }
function pupilAfter(n, old){ const P = S.pupil, p = pupilN(), lv = pupilLv(); S.pupilWant = null; S.pupilNext = 0; if (!P) return;
  S.pupil = null; if (p) p.alive = false;
  if (!(n.master && !n.ward) && !pupilFollow(old) && (P.age || DEBUT_AGE) < DEBUT_AGE) {   // 還是小時候（收了不到一年師父就換人）：先回家，不留下來等一整代（12/13 開發者）
    if (p) p.gone = 'home'; news('', `${P.name}還太小，接不了班，先回家了`, true);
    if (P.src === 'kid' && P.from) { const f = npc(P.from); if (f) { f.kidGrown = 0; f.kidBack = { name:P.name, sex:P.sex }; S.npcs.filter(x => x.mate === f.id).forEach(x => { x.kidGrown = 0; }); } }   // 村民家的孩子回自己家，之後照村子的規則長大（同一個名字）
    return; }
  if (n.master && !n.ward) { if (p) p.gone = 'hero'; return; }
  if (pupilFollow(old)) { if (p) p.gone = 'left'; news('', `${P.name}跟著師父${old.name}一起離開了村子`, true); return; }
  if (p) p.gone = 'away'; news('', `${P.name}沒有接班，離開村莊去別的地方闖蕩了`, true); }
