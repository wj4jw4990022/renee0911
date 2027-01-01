// §新-根 §D3 §F3-守　（規格樹代號；查法見 docs/勇者經紀人_程式地圖.md）
// v22.51（開發者 12/17）兩個一次性的提示——草圖 docs/草圖/草圖_藥水可以自己做提醒.png、草圖_守門可以自己叫他去打提示.png，都選甲
// ---------- 藥水可以自己做（S.potTip：1＝今晚要提醒、2＝提醒過了） ----------
// ① 他第一次拿自己的錢買血量藥水，而且倉庫有哪一區的草藥夠做一瓶小瓶：走出商店說一句（wallet.js errTick 呼叫）
// v22.66（12/18 決定 11）：看草藥（一瓶幾個照 ware.js POT_HB，跟 倉庫›藥水›做藥水 同一套；夠用的、最近的那一區）
function potTipN(){ const z = herbNear(0); return z < 0 ? 0 : Math.floor(herbHas(z) / POT_HB[0][z]); }
function potTipMark(h, P){ try { if (S.potTip || offline || (typeof t1On === 'function' && t1On()) /* v22.58：第一個月不提，第 2 個月再買才提 */ || !P || !P.L.some(x => x.k === 'pots') || potTipN() < 1) return; S.potTip = 1;
  say(`藥水好貴……又花了 ${fmt(P.g)} 金`); } catch (e) { console.error(e); } }
// ② 回家以後（晚上沒有別的小卡開著），診所的茵祭司探頭說話；整局一次（map.js lzTick 呼叫）
function potTipTick(h, hr){ try { if (S.potTip !== 1 || offline || hr < 18 || hr >= 23.5 || S.q || S.bq || (typeof popBusy === 'function' && popBusy()) /* 一次一件：前一樣收掉隔 6 秒 */ || BUB.cur || (typeof tNew === 'function' && tNew() && (!t1Free() || (S.tut && (S.tut.line || S.tut.fk)) || (typeof tutCur !== 'undefined' && tutCur))) /* v23.06（第一階段檢查第 20 條）：新手期跟教學排同一條隊，前一樣結束隔 2 小時才跳 */ || (typeof DR !== 'undefined' && DR) || document.querySelector('#mission.on, #end.on, #dying.on, #evp.on, #thea, #pop.on')) return;   // 跟 popWhenFree 一樣：別的整頁畫面開著就先不跳
  if (h.act === 'mission' || h.act === 'hunt' || h.bedDays > 0 || (typeof errOn === 'function' && errOn(h)) || (typeof errGot === 'function' && errGot(h) && !(errDay(h) || {}).done)) return;
  if (potTipN() < 1) { S.potTip = 2; return; }   // 素材已經拿去用掉了，就不提
  S.potTip = 2; if (typeof popMark === 'function') popMark(); potTipPop(h); if (typeof t1Gap === 'function') t1Gap(); } catch (e) { console.error(e); } }
function potTipPop(h){ const dr = typeof npc === 'function' ? npc('priest') : null, ok = dr && dr.alive, who = ok ? dr.name : '診所的醫生', fee = Math.round(PFEE[0] * potDisc()), z = herbNear(0);
  openPop(`<div class="fgak"><span class="prf">${ok ? pimg(dr) : IC('醫務室', 3)}</span><div class="fgbub"><b>神殿・${esc(who)}</b>藥水不用一直買啦！倉庫有 ${fmt(herbHas(z))} 個${GATH_N[z][1]}，${POT_HB[0][z]} 個加 ${fmt(fee)} 金工錢就能做一瓶，做好放進櫃子，${esc(h.name)}會自己來拿。</div></div>
    <div class="fgbt"><button class="smb" id="ptGo">去做藥水</button><button class="smb fgg" id="ptNo">知道了</button></div>`, '藥水・可以自己做', '醫務室', true, true);
  $('ptNo').onclick = closeMission; $('ptGo').onclick = () => { closeMission(); PBREW = 0; PSEL = 'h'; potMake(); }; }

// ---------- 守門可以自己叫他去打（S.gateTip：1＝手指掛著、2＝點過守門、3＝排進去了）；只在草原的守門 ----------
// ① 守門出現：他多說一句，守門身上掛一隻上下點的白手指（map.js 畫 gateTipDraw），點過守門才收
const gateTipOn = z => { if (z !== 0 || S.gateTip !== 1 || gateQ(0)) return false; const h = H(); return !(h && (h.gateGo === 0 || (h.target && h.target.gate))); };   // 已經排進排程、他自己走過去打、正在打，就不掛
let GT_HAND = null;   // 手指和「點牠」畫在哪（點這一塊也能打開守門小卡，map.js 點畫面）
function gateTipRise(z){ if (z !== 0 || S.gateTip) return false; S.gateTip = 1;
  ev('warn', '守門', `${CELL_N[z][3]}出現了${GATE_N[z]}。點牠可以叫${H().name}去打`);
  if (!offline) say(`老闆，出現一隻好大的${GATE_N[z]}！你點牠，就能叫我去打`); return true; }
const HAND_PX = ['...kk.....','..kwwk....','..kwwk....','..kwwkkk..','..kwwwwwkk','kkkwwwwwwk','kwkwwwwwwk','kwwwwwwwwk','.kwwwwwwk.','..kwwwwk..','...kkkk...'];
// 白手指先畫成一張小圖再貼上去：一格一格直接畫在地圖上，放大後格子中間會透出細線（外框 2 格粗）
const HAND_CV = [], handCv = bl => { let c = HAND_CV[bl]; if (!c) { c = HAND_CV[bl] = document.createElement('canvas'); c.width = 20; c.height = 22; const g = c.getContext('2d'); HAND_PX.forEach((row, j) => { for (let i = 0; i < row.length; i++) { if (row[i] === '.') continue; g.fillStyle = row[i] === 'k' ? '#3f2631' : bl ? '#fff4dc' : '#ffe08a'; g.fillRect(i * 2, j * 2, 2, 2); } }); } return c; };
// 位置（方絢 12/23「點他這個字跑掉了」）：「點牠」疊在「守門」牌子正上方、「!」在牌子左邊、手指的指尖點在守門身上；全部照守門的位置算，牠走到哪跟到哪
function gateTipDraw(ctx, z, gx0, ty, now){ if (!gateTipOn(z)) { GT_HAND = null; return; } const b = Math.round(Math.abs(Math.sin(now / 220)) * 4), bl = Math.floor(now / 450) % 2, gx = Math.round(gx0), gy = gateY(z);
  // 「!」
  const ex = gx - 24, ey = ty - 9 - b; ctx.fillStyle = '#3f2631'; ctx.fillRect(ex, ey, 6, 12); ctx.fillRect(ex, ey + 14, 6, 6); ctx.fillStyle = '#f3cf5a'; ctx.fillRect(ex + 1, ey + 1, 4, 10); ctx.fillRect(ex + 1, ey + 15, 4, 4);
  // 「點牠」：下緣跟「守門」牌子的上緣共用一條框
  const lx = gx - 13, ly = ty - 11; ctx.fillStyle = '#3f2631'; ctx.fillRect(lx - 2, ly - 2, 30, 14); ctx.fillStyle = '#fff3c8'; ctx.fillRect(lx, ly, 26, 10);
  ctx.fillStyle = '#3f2631'; ctx.font = '10px Cubic11, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('點牠', lx + 13, ly + 5.5); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  // 白手指：指尖落在守門胸口偏右，上下點
  const hx = gx + 2, hy = Math.round(gy) - 13 + b, sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(handCv(bl), hx, hy); ctx.imageSmoothingEnabled = sm;
  GT_HAND = { z, x0:gx - 26, y0:ly - 4, x1:gx + 26, y1:gy + 14 }; }   // 牌子、手指、守門整塊都點得到
// ② 第一次打開守門小卡：多一段說明、「排進排程」黃框閃（wild.js gatePop）
function gateTipNote(z, h){ if (z !== 0 || S.gateTip !== 1) return ''; S.gateTip = 2; GT_HAND = null;
  return `<div class="pb gttip f14">排進排程，${esc(h.name)}下週就去<span${TIPA('問號', '不排會怎樣', `你不排的話，守門出來滿 2 週、${esc(h.name)}${z >= 2 ? '想去試試' : '覺得打得過'}（戰力 ${pwN(gateD(z) * gateNeed(h))} 以上）時，${esc(pron(h))}會自己排到最前面。打輸過的話，會先練一陣子。帶幾瓶藥水更穩。`)}>${IC('問號', 2)}</span></div>`; }   // v22.66（12/18 討論決定 2、10）：說明收進問號
// ③ 排進去了：他回一句，排程那格閃一下（ui.js 排程格 qfl）
function gateTipDone(z, it){ if (z !== 0) return false; S.gateTip = 3; if (it) it.fl = Date.now();
  if (!offline) say(`好！我帶上藥水，輪到就去打${GATE_N[z]}`); return true; }
