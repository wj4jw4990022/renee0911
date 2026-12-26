// §B7　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// 勇者經紀人 · family.js：家人紀錄（方絢 12/22「做」「可以，照這份做」）。說話、寫信、演畫面以前先看這一份，跟紀錄對不上的句子不說
//   h.fam = { home, mom, dad, mate }
//     home：'far' 爸媽住老家（外面來的勇者）／'village' 爸媽住在村子裡（前代的孩子、村民家的徒弟）
//     mom、dad：{ st:'ok' 健康｜'sick' 生病｜'dead' 過世｜'unk' 不知道, d:哪一個月, id:村子裡的哪一位, n:名字 }
//     mate：過世的另一半 { id, n, st:'dead', d, wed:結婚了沒 }。還在的另一半看 h.partner、孩子看 h.child，不重複記
//   只記「他已經知道的」：家裡來信的結果，揭曉那一刻才寫進來
'use strict';
const famSlot = x => x && x.sex === 'f' ? 'mom' : 'dad', famOther = k => k === 'mom' ? 'dad' : 'mom';
const famGone = p => !p || p.st === 'dead' || p.st === 'unk';

// ---------- 建紀錄 ----------
// 前代的孩子：爸媽就是前代和他的另一半。退休的前代住在村子裡（npc 代號是 elder＋第幾代），跳槽離開的不在村子
function famKid(old){ const F = { home:'village' }, k = famSlot(old), o = famOther(k), W = famOf(old).mate, m = old.partner && npc(old.partner);
  F[k] = old.act === 'dead' ? { st:'dead', d:S.day, n:old.name } : old.act === 'left' ? { st:'unk', n:old.name } : { st:'ok', id:'elder' + old.gen, n:old.name };
  F[o] = m ? { st:m.alive ? 'ok' : 'dead', d:m.alive ? null : m.diedAt, id:m.id, n:m.name } : W ? { st:'dead', d:W.d, id:W.id, n:W.n } : { st:'unk' };
  return F; }
// 照代號重查一次：還在、過世、搬走。隔一代才接班的孩子、換人接手的位子都靠這裡跟上
function famSync(F){ ['mom', 'dad'].forEach(k => { const p = F[k], n = p && p.id && npc(p.id); if (!n) return;
    if (n.alive || n.gone === 'retired') p.st = 'ok'; else if (n.gone === 'moved') p.st = 'unk'; else if (p.st !== 'dead') { p.st = 'dead'; p.d = n.diedAt ?? S.day; } }); return F; }
// 櫃台、記者、傭兵退休或過世後，位子換新人（sim.js succeed）：代號改成本人的新代號，名字和臉才不會變成接手的人
const famAll = () => [H() && H().fam, ...(S.wards || []).map(w => w.pa), ...(S.npcs || []).map(n => n.fam)].filter(Boolean);
function famMove(a, b){ famAll().forEach(F => ['mom', 'dad', 'mate'].forEach(k => { if (F[k] && F[k].id === a) F[k].id = b; })); }
// 不會搬去王都的人：勇者（和還在長大的孩子）的爸媽、退休前代的另一半
const famStay = n => { const m = n.mate && npc(n.mate); return !!(m && m.role === 'elder') || famAll().some(F => ['mom', 'dad'].some(k => F[k] && F[k].id === n.id)); };
// 村民家的孩子（徒弟）：爸媽是那一戶
function famNpc(id){ const a = npc(id); if (!a) return null; const b = a.mate && npc(a.mate), F = { home:'village' }, k = famSlot(a), P = x => x ? { st:'ok', id:x.id, n:x.name } : { st:'unk' };
  F[k] = P(a); F[famOther(k)] = P(b); return famSync(F); }
// 舊存檔、查不到爸媽資料的前代孩子：照名字找前代那一位
function famByName(name){ const e = (S.npcs || []).find(n => n.role === 'elder' && n.name === name); if (e) { const F = famNpc(e.id); return F; }
  const w = (S.wall || []).filter(x => x.name === name).pop(), F = { home:'village' }, k = famSlot(w); F[k] = { st:w && (w.died || /離世|死/.test(w.end || '')) ? 'dead' : 'unk', n:name }; F[famOther(k)] = { st:'unk' }; return F; }
// 簽約那一刻（sim.js nextGen）：這時前代的資料都還在
function famSign(n, old){ const w = n.ward && (S.wards || []).find(x => x.name === n.ward), P = S.pupil; let F = null;
  if (n.kid) F = famKid(old);
  else if (w) F = w.pa || (w.pupil ? null : famByName(w.parent));
  else if (n.master && P && P.from) F = famNpc(P.from);
  n.fam = F ? JSON.parse(JSON.stringify(F)) : { home:'far', mom:{ st:'ok' }, dad:{ st:'ok' } }; }
// 舊存檔第一次打開：從他的一生推
const FAM_LOG = /^(家人過世，趕上了最後一面|沒能見到家人最後一面|家人過世時，被經紀人留下來工作)/;
function famFromLog(h){ const m = String(h.rel || '').match(/^(前代)?(.+)的孩子$/), F = m ? famByName(m[2]) : { home:'far', dad:{ st:'ok' }, mom:{ st:'ok' } }, L = h.log || [];
  if (!m) { const x = L.find(e => FAM_LOG.test(e.t || '')); if (x) F.mom = { st:'dead', d:x.d }; }
  // 另一半：在一起過、沒有分開、後來過世的最後一位。已經有新對象的不拆散，只是記著
  const LV = []; L.forEach(e => { const t = e.t || ''; let k; if ((k = t.match(/^和(.+)在一起$/))) LV.push({ n:k[1], wed:0 }); else if ((k = t.match(/^和(.+)結婚$/))) { const x = LV.find(y => y.n === k[1]); if (x) x.wed = 1; else LV.push({ n:k[1], wed:1 }); } else if ((k = t.match(/^和(.+)分開$/))) { const x = LV.findIndex(y => y.n === k[1]); if (x >= 0) LV.splice(x, 1); } });
  for (const v of LV.reverse()) { const x = (S.npcs || []).find(p => p.name === v.n && !p.alive && p.diedAt != null && p.id !== h.partner); if (x) { F.mate = { id:x.id, n:v.n, st:'dead', d:x.diedAt, wed:v.wed }; break; } }
  if (!h.partner && h.married) { F.mate = Object.assign(F.mate || { id:null, n:LV.length ? LV[0].n : '', st:'dead', d:null }, { wed:1 }); h.married = 0; }
  if (!h.partner && F.mate && h.wish && ['partner', 'married'].includes(h.wish.hook)) h.wish = null;   // 做不到的舊心願收掉，不扣心情
  return F; }
// 舊存檔停在「該告白嗎」那一題的：另一半過世過，這題收掉
function famTidy(o){ if (!famNoLove(o.hero)) return; const no = q => q && ['love', 'meetcute', 'propose'].includes(q.key); if (no(o.q)) o.q = null; ['qq', 'bigQ'].forEach(k => { if (Array.isArray(o[k])) o[k] = o[k].filter(q => !no(q)); }); if (o.bq && no(o.bq.q)) o.bq = null; }
function famOf(h){ h = h || H(); if (!h) return { home:'far', mom:{ st:'ok' }, dad:{ st:'ok' } }; let F = h.fam;
  if (!F || !F.home) { const f0 = F || {}; F = famFromLog(h); ['mom', 'dad', 'mate'].forEach(k => { if (f0[k]) F[k] = Object.assign({}, F[k], f0[k]); }); h.fam = F; }
  if (!F.mom) F.mom = { st:'ok' }; if (!F.dad) F.dad = { st:'ok' };
  if (F.home === 'village') famSync(F);
  if (F.mom.st === 'dead' && !F.momFix) { F.momFix = 1; if (h.wish && h.wish.n) h.wish.n = famTxt(h.wish.n, F); }   // 已經許下的心願跟著改說法
  return F; }

// ---------- 查紀錄 ----------
const famFar = h => famOf(h).home !== 'village';           // 爸媽住老家：才會寫信、寄醃菜、回老家
const famMomGone = h => famGone(famOf(h).mom);
const famWid = h => { const m = famOf(h).mate; return m && m.st === 'dead' ? m : null; };   // 另一半過世了
const famWidQ = h => { const w = famWid(h); return !!w && (w.w != null ? dk() - w.w <= 1 : w.d === S.day); };   // 另一半剛過世那週＋下一週：記者、下戰帖的不找他
const famNoLove = h => !(h || H()).partner && !!famWid(h);   // 方絢 12/22「另一半過世後，一輩子都不會喜歡別人」
const famParent = (h, id) => { const F = h && h.fam; return !!F && !!id && ['mom', 'dad'].some(k => F[k] && F[k].id === id); };
const famRing = h => !!(h && (h.married || (h.fam && h.fam.mate && h.fam.mate.wed)));   // 戒指一直戴著
// 有人過世（sim.js npcDies）：另一半、住在村子裡的爸媽
function famDies(h, n){ if (!h) return; const F = famOf(h);
  if (n.id === h.partner) { F.mate = { id:n.id, n:n.name, st:'dead', d:S.day, w:dk(), wed:h.married ? 1 : 0 }; h.partner = null; h.married = 0; if (h.wish && ['partner', 'married'].includes(h.wish.hook)) h.wish = null; }
  ['mom', 'dad'].forEach(k => { if (F[k].id === n.id) { F[k].st = 'dead'; F[k].d = S.day; } }); }

// ---------- 這句話現在能不能說 ----------
// 回憶（小時候、以前、夢到……）和拿爸媽打比方的，過世了也能說
const FAM_MEM = /小時候|以前|夢到|抱著我數|我媽媽縫的|像我媽|像.{0,4}爸爸|不是我爸|當我媽|答應我媽|照我媽的|是我媽的|爺爺/, FAM_SELF = /\{爸媽\}|鳥媽媽|媽媽說不可以|媽媽還不知道|(當[^，。！？]{0,6}|是)爸媽|正義的爸媽/g;
const FAM_HOME = /老家|寄回家|寫信回|寫信給媽|寄給媽|家裡寄|寄(一大包)?醃菜|家裡來信|家裡[^，。]{0,3}寄信來|寫給家裡|家裡的(信|田)|回鄉下|(爸|媽)[^，。！？]{0,4}(信|寄)|帶爸媽來|回家找媽|回家陪爸媽/;
function famOk(t, F){ if (typeof t !== 'string' || !/爸|媽|家|信|鄉下/.test(t)) return true; F = F || famOf(); const x = t.replace(FAM_SELF, '');
  if (F.home === 'village' && FAM_HOME.test(x)) return false;
  if (FAM_MEM.test(x)) return true;
  if (/媽/.test(x) && (famGone(F.mom) || F.mom.st === 'sick')) return false;   /* 生病、還在等消息：也不說她好好的 */
  if (/爸/.test(x) && famGone(F.dad)) return false;
  return !(/家裡來信了，都好/.test(x) && F.mom.st !== 'ok'); }
const famTell = () => typeof FAM_IN === 'number' && FAM_IN > 0;   // 正在說家裡來信那幾句（home_letter.js）：不擋
const famPick = (arr, f) => { try { const A = arr.filter(x => famOk(f ? f(x) : x)); return A.length ? A : arr; } catch (e) { return arr; } };
// 短的名稱、說明：「爸媽」改成還在的那一位
function famTxt(t, F){ F = F || famOf(); if (H() && H().fam === F && famNoLove(H())) t = String(t).replace(/(想|容易)談戀愛[、，]/, ''); const m = famGone(F.mom), d = famGone(F.dad); if (F.home === 'village') t = String(t).replace('常寫信回家，', '').replace('寄三成回老家', '拿三成回家').replace(/(把錢|已經)寄回老家/, '$1拿回家'); if (m && d) t = String(t).replace('，常被爸媽的意見拉著走', '').replace('，爸媽一句話影響很大', ''); return m === d ? t : String(t).replace(/爸媽/g, m ? '爸爸' : '媽媽'); }
const famV = L => a6(L, H());   // 四種說話風格挑一句

// ---------- 媽媽過世以後用的句子（方絢 12/22 看過） ----------
const FAM_SAY = {
  job:'我爸寫信來，問我要不要回老家幫忙種田。……他一個人忙不過來。',
  marry:'我爸問我有沒有對象。……以前都是我媽在問。',
  back:['我回來了。爸爸的菜種得很好，我數過，一排十二棵。', '回來了。我爸還是不太說話。……多煮了一碗飯。', '我回來了！我爸學會煮湯了！有點鹹，我全部喝完了！', '……回來了。我跟我爸坐在門口，坐了一個下午。', '……回來了。爸變得好小聲，比我還小聲。', '回來了。我跟爸講了一個下午的話。……他只點頭。'],
  with:['謝謝{叫你}陪我回去。我爸今天笑了四次，我有數。', '我爸從來不留人吃飯的。……他留了{叫你}。', '{叫你}，多吃一點！以前這句都是我媽在說的！', '……家裡好久沒有三個人一起吃飯了。', '{叫你}在，家裡就沒那麼安靜了。謝謝你陪我。', '家裡的桌子好久沒這麼擠了。……{叫你}，下次再來。'],
  pickles:'我爸寄醃菜來了。他說是照我媽的做法。',
  house:'我爸搬進新房子了。他留了一個靠窗的位子，說是我媽的。' };
// 另一半過世那個月的月結卡
function famMonth(h, m){ const w = famWid(h); if (!w || w.d !== m) return null; if ((S.lfeQ || []).some(x => x.k === 'grave')) return ['這個月……家裡好安靜。'];   /* 墓園那段還沒演，先只說這句 */ return ['這個月……家裡好安靜。', '謝謝你這個月沒有催我。'].concat(kidHere(h) && !kidBaby(h) ? [`${h.child.name}昨天幫我煮了粥。……我們兩個會好好的。`] : []); }
