// 勇者經紀人 · pupil.js：v21.49 徒弟（開發者 12/12，規格樹 H9 徒-1～徒-5；草圖 12/12「都可以」）
// 徒-1 同時只有一位；徒-2 他滿 3 年左右自己開口、你決定（拒絕他會失望，一年後再提）；來源：挑戰輸了的新人、交情好的村民家的孩子、公會新人
// 徒-3 房間等級越高，徒弟接班時起點越好（沒房間先在外面教，看不到、學得慢）；徒-4 平常在村子裡看得到、不跟出門、不幫打
// 徒-5 接班沒選上就離開村莊去闖蕩；師父鬧翻離開、被挖走時跟著師父走；師父退休、倒下時照樣當候選人
'use strict';
const PUPIL_ASK_MO = 36;
const pupilN = () => S.pupil ? npc(S.pupil.id) : null;
const pupilRoom = () => S.build && S.build.k === 'dorm' ? S.build.was : (S.office && S.office.dorm) || 0;   // 施工中照舊住原本那一級
const PUPIL_RATE = [.5, 2, 2, 3];   // 一年學幾級：沒房間、1、2、3 級（數字暫定）
const pupilLv = () => S.pupil ? Math.min(14, 1 + Math.floor(S.pupil.xp || 0)) : 1;
const pupilSrc = { rookie:'來挑戰輸了的新人', kid:'村民家的孩子', guild:'公會新人' };
function pupilDoing(h){ const n = pupilN(); if (!n) return '';
  if (!pupilRoom()) return '還沒有房間，在外面跟著學（學得慢）';
  if (h && typeof inVil === 'function' && inVil(h) && !['bed', 'gone', 'visit'].includes(h.act)) return `跟著${h.name}練`;
  return `${h ? h.name : '師父'}不在，自己在村子裡練`; }
function pupilCard(){ const h = H(), n = pupilN();
  if (!n) return `<div class="pb ns asr2 e"><small>還沒有徒弟<br>${esc(h.name)}跟你合作久了，可能會開口想收一個</small></div>`;
  const yrs = Math.max(0, Math.floor((S.day - S.pupil.since) / 12)), L = pupilRoom();
  return `<div class="pb ofc mtb"><div><span>名字</span><b>${esc(n.name)}（${esc(pupilSrc[S.pupil.src] || '')}）</b></div><div><span>跟著學</span><b>${yrs ? `${yrs} 年` : '不到一年'}</b></div>
    <div><span>現在</span><b>${esc(pupilDoing(h))}</b></div><div><span>接班的話</span><b>${pupilLv()} 級起跳${L >= 2 ? '，帶著師父兩個特點' : '，帶著師父的一個特點'}</b></div><div><span>房間</span><b>${L ? `${L} 級` : '還沒蓋（事務所 › 設施）'}</b></div></div>`; }
// 每月：徒弟學一點、蓋好房間就住進來；沒有徒弟時看他要不要開口
function pupilTick(h){ const P = S.pupil;
  if (P) { const n = pupilN(); if (!n || !n.alive) { S.pupil = null; return; } const L = pupilRoom();
    P.xp = (P.xp || 0) + PUPIL_RATE[Math.min(3, L)] / 12; n.dark = L ? 0 : 1; n.title = `${h.name}的徒弟`;
    if (L && P.out) { P.out = 0; ev('good', '徒弟', `${n.name}搬進了事務所旁邊的徒弟房間`); } return; }
  if (offline || S.q || S.agOut || ['dead', 'retired', 'left', 'dying', 'gone'].includes(h.act)) return;
  if (S.day - (h.joined ?? h.born ?? 0) < PUPIL_ASK_MO || dk() < (S.pupilNext || 0) || !chance(.2)) return;
  const c = pupilPick(h); if (!c) return; S.pupilC = c;
  ask('pupil', `${c.why}……老闆，我想收${c.name}當徒弟，可以嗎？${pupilRoom() ? '' : '事務所還沒有房間也沒關係，我先在外面教'}`, ['好，收他', '現在不要'], {}, 3); }
function pupilPick(h){ const used = new Set([h.name, ...S.npcs.map(n => n.name)]), sx = chance(.5) ? 'm' : 'f', nm = () => { const L = (sx === 'm' ? MALE : FEMALE).filter(x => !used.has(x)); return L.length ? pick(L) : null; };
  if (S.pupilWant && !used.has(S.pupilWant)) return { name:S.pupilWant, sex:S.pupilWantSx || sx, src:'rookie', why:`上次來挑戰輸給我的${S.pupilWant}，之後一直跟著我` };
  const fam = S.npcs.filter(n => n.alive && !n.gone && n.kids && n.aff >= 50 && n.role !== 'elder');
  if (fam.length && chance(.5)) { const f = pick(fam), name = nm(); if (name) return { name, sex:sx, src:'kid', from:f.name, why:`${f.name}家的${name}說長大要當勇者，每天跑來看我練` }; }
  const name = nm(); return name ? { name, sex:sx, src:'guild', why:`公會來了個新人叫${name}，一直跑來問我怎麼打怪` } : null; }
Object.assign(QH, {
  pupil(i){ const h = H(), c = S.pupilC; S.pupilC = null; if (!c) return;
    if (i === 0) { const n = mkNpc({ id:'pupil' + dk(), title:`${h.name}的徒弟`, name:c.name, sex:c.sex, role:'pupil', age:DEBUT_AGE, pw:0, nodate:1 }, 60);
      if (!pupilRoom()) n.dark = 1; S.npcs.push(n); S.pupil = { id:n.id, since:S.day, xp:0, src:c.src, out:pupilRoom() ? 0 : 1 }; S.pupilWant = null;
      adj('trust', 3); adj('mood', 5); ev('good', '徒弟', `${h.name}收了${c.name}當徒弟${pupilRoom() ? '，住進事務所旁邊的房間' : '。還沒有房間，先在外面教'}`);
      if (typeof bigQueue === 'function') bigQueue(26, { force:1, v:{ 徒弟:c.name } }); return; }
    if (i === 1) { S.pupilNext = dk() + 48; S.pupilWant = null; adj('trust', -3); adj('mood', -4); say(pickS(['……好吧。我還以為你會答應', '我知道了。……可是他真的很努力', '嗯。那我跟他說一聲']));
      ev('', '徒弟', `你沒答應${c.name}的事，${h.name}有點失望（大約一年後可能再提）`); return; }
    S.pupilNext = dk() + 8; },   // 沒回答：過兩個月左右再問
});
// 接班時：選上的變成新勇者；沒選上的離開村莊；師父鬧翻離開、被挖走時跟著走
function pupilCand(h){ const n = pupilN(); if (!n || !n.alive || h.act === 'left') return null; const L = pupilRoom(), good = h.perks.filter(p => !PERKS[p].bad), lv = pupilLv();
  return { name:n.name, sex:n.sex, kidAge:Math.floor(n.age || DEBUT_AGE), trait:pick([h.trait, h.trait2]), cls:h.cls, perks:good.slice(0, L >= 2 ? 2 : 1), lv0:lv, trust:70, tag:`${h.name}的徒弟`, master:h.name,
    pro:`師父的真傳：同職業，${lv} 級起跳，帶著師父${L >= 2 ? '兩個' : '的一個'}特點`, con:'只能是同職業' }; }
function pupilAfter(n, old){ const p = pupilN(); S.pupilWant = null; S.pupilNext = 0; if (!p) { S.pupil = null; return; } S.pupil = null; p.alive = false;
  if (n.master) { p.gone = 'hero'; return; }
  if (old.act === 'left') { p.gone = 'left'; news('', `${p.name}跟著師父${old.name}一起離開了村子`, true); return; }
  p.gone = 'away'; news('', `${p.name}沒有接班，離開村莊去別的地方闖蕩了`, true); }
