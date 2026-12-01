# 草圖：掉落與素材第一批（12/1 開發者「繼續」）——用遊戲本身的畫法、CSS 拼畫面，遊戲沒改
# 1 打倒怪物東西跳出來、飛進勇者身上、稀有掉落　2 倉庫素材頁　3 鐵匠強化要素材
import asyncio, sys, subprocess, time, base64, glob, os
from playwright.async_api import async_playwright
GAME, ICO, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8768', '--directory', GAME], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
P = {os.path.basename(f)[:-4]: 'data:image/png;base64,' + base64.b64encode(open(f, 'rb').read()).decode() for f in glob.glob(ICO + '/*.png') if '_all' not in f}

DROP = r"""(P) => {
  const ld = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = s; });
  return Promise.all(Object.entries(P).map(([k, s]) => ld(s).then(i => [k, i]))).then(L => { const I = Object.fromEntries(L);
  const FF = getComputedStyle(document.body).fontFamily, h = H();
  const wrap = document.createElement('div'); wrap.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#f3ead6;overflow:hidden;padding:10px 0';
  document.body.appendChild(wrap);
  const panel = (title, note, draw) => { const t = document.createElement('div'); t.style.cssText = `font:bold 17px ${FF};color:#3b2616;margin:4px 12px`; t.textContent = title; wrap.appendChild(t);
    const c = document.createElement('canvas'); c.width = 393 * 2; c.height = 190 * 2; c.style.cssText = 'width:393px;height:190px;display:block'; wrap.appendChild(c);
    const n = document.createElement('div'); n.style.cssText = `font:14px ${FF};color:#6b5a48;margin:2px 12px 8px`; n.innerHTML = note; wrap.appendChild(n);
    const g = c.getContext('2d'); g.scale(2, 2); g.imageSmoothingEnabled = false;
    g.fillStyle = '#7bb85a'; g.fillRect(0, 0, 393, 190); g.fillStyle = '#5c8f47';
    for (let i = 0; i < 40; i++) { const x = (i * 97) % 393, y = (i * 53) % 190; g.fillRect(x, y, 4, 2); g.fillRect(x + 2, y - 2, 2, 2); }
    draw(g); };
  const S4 = 4, hero = (g, x, y, kind, f) => { const cv = kenCanvas(h, kind, f, null, true); g.drawImage(cv, x - cv.width * S4 / 2, y - cv.height * S4, cv.width * S4, cv.height * S4); };
  const mon = (g, key, x, y, kind) => { const cv = monCanvas(key, kind, 0); g.drawImage(cv, x - cv.width * S4 / 2, y - cv.height * S4, cv.width * S4, cv.height * S4); };
  const ic = (g, k, x, y, s = 2.5, a = 1) => { g.globalAlpha = a; g.drawImage(I[k], x - 8 * s, y - 8 * s, 16 * s, 16 * s); g.globalAlpha = 1; };
  const txt = (g, t, x, y, sz, fill, stroke, lw = 3) => { g.font = `bold ${sz}px ${FF}`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = lw; g.strokeStyle = stroke; g.strokeText(t, x, y); g.fillStyle = fill; g.fillText(t, x, y); };
  const dash = (g, pts) => { g.save(); g.setLineDash([4, 4]); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2; g.beginPath(); g.moveTo(...pts[0]); g.quadraticCurveTo(...pts[1], ...pts[2]); g.stroke(); g.restore(); };
  const flash = (g, x, y, r, col) => { g.save(); g.fillStyle = col; g.globalAlpha = .55; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); g.restore(); };

  panel('① 打倒的瞬間：東西從怪物身上跳出來、閃一下', '金幣照舊跳「+8 金」；素材、藥水往上彈一下再落地，閃一下白光（約 0.4 秒）', g => {
    hero(g, 110, 150, 'idle', 0); mon(g, 'z0a', 270, 150, 'down');
    dash(g, [[270, 130], [250, 60], [228, 112]]); dash(g, [[270, 130], [300, 55], [318, 110]]);
    flash(g, 232, 104, 22, '#ffffff'); ic(g, 'jelly', 232, 104); flash(g, 318, 102, 18, '#ffffff'); ic(g, 'honey', 318, 102, 2.2);
    txt(g, '+8 金', 270, 72, 18, '#ffe14d', '#3b2616');
    txt(g, '史萊姆黏液', 232, 140, 13, '#ffffff', '#3b2616'); });
  panel('② 0.5 秒後：飛進勇者身上', '東西畫一條弧線飛向勇者、越飛越小；勇者頭上跳一下小字。勇者不用走過去撿', g => {
    hero(g, 110, 150, 'idle', 0); mon(g, 'z0a', 270, 150, 'down');
    ic(g, 'jelly', 190, 78, 2, .35); ic(g, 'jelly', 160, 72, 1.7, .6); ic(g, 'jelly', 132, 80, 1.4);
    ic(g, 'honey', 240, 70, 1.8, .35); ic(g, 'honey', 200, 60, 1.5, .6); ic(g, 'honey', 150, 66, 1.2);
    txt(g, '+史萊姆黏液', 110, 46, 14, '#ffffff', '#3b2616'); txt(g, '+蜂蜜', 110, 28, 14, '#ffffff', '#3b2616'); });
  panel('③ 稀有掉落（精英素材、以後的卷軸、怪物卡）', '金色閃光大一點、停久一點（約 1.2 秒），字用爆擊那種黃字紅框；動態寫一句「○○打倒稻草人，撿到金色野豬牙！」', g => {
    hero(g, 110, 150, 'idle', 0); mon(g, 'z0d', 270, 150, 'down');
    flash(g, 270, 92, 46, '#ffe14d'); flash(g, 270, 92, 30, '#ffffff'); ic(g, 'gtusk', 270, 92, 3.5);
    txt(g, '金色野豬牙！', 270, 42, 22, '#ffe14d', '#c0302a', 5); ic(g, 'straw', 330, 120, 2); });
  return 'ok'; }); }"""

TAB = r"""(P) => { const b = [...document.querySelectorAll('#shS button')]; const g = b.find(x => x.dataset.s === 'gear');
  if (g) { const m = g.cloneNode(true); m.dataset.s = 'mat'; m.classList.add('on'); g.classList.remove('on'); const sp = m.querySelector('span'); if (sp) sp.textContent = '素材'; const im = m.querySelector('img,svg,canvas,i'); if (im) im.outerHTML = `<img src="${P.jelly}" width="48" height="48" style="image-rendering:pixelated">`; g.after(m); } return b.length; }"""

WARE = r"""(P) => { const ic = (k, s = 48) => `<img src="${P[k]}" width="${s}" height="${s}" style="image-rendering:pixelated">`;
  const cell = (k, n, gold) => `<span class="pb ns cbx" style="width:66px;height:66px;max-width:none;flex:none;position:relative;${gold ? 'box-shadow:inset 0 0 0 3px #f2c14e' : ''}">${ic(k)}<b class="f14" style="position:absolute;right:3px;bottom:1px;text-shadow:0 0 2px #fff,0 0 2px #fff">${n}</b></span>`;
  const empty = '<span class="pb ns cbx" style="width:66px;height:66px;max-width:none;flex:none;opacity:.35"></span>';
  const items = [['jelly', 14], ['honey', 9], ['tusk', 4], ['straw', 2], ['gtusk', 1, 1], ['spore', 6], ['bark', 3], ['earring', 1], ['silk', 1]];
  $('shB').innerHTML = `<div class="pb ofc"><div class="ofr" style="gap:8px"><b class="f16">素材</b><span class="f14 mu">9／30 格</span><span class="rsp"></span><button class="pb" style="min-height:40px;font-size:15px">擴充 +10 格（500 金）</button></div>
    <div class="f14 mu" style="margin:2px 0 6px">打怪自動撿，勇者回家放進來；同一種疊成一格</div>
    <div style="display:grid;grid-template-columns:repeat(5,66px);gap:6px;justify-content:center">${items.map(i => cell(...i)).join('')}${empty}</div></div>
   <div class="pb ofc" style="background:#fff8e8;box-shadow:inset 0 0 0 3px #3b2616"><div class="ofr" style="gap:10px">${ic('jelly', 56)}<div><b class="f22">史萊姆黏液 ×14</b><div class="f14 mu">草原・史萊姆掉的</div></div></div>
    <div class="f16" style="margin-top:6px">用在：鐵匠（草原裝備 +1、+2）・做血量藥水</div>
    <div class="ofr" style="gap:8px;margin-top:8px"><button class="pb" style="flex:1;min-height:46px;font-size:16px">賣 1 個（+3 金）</button><button class="pb" style="flex:1;min-height:46px;font-size:16px">全部賣（+42 金）</button></div></div>
   <div class="f14 mu" style="margin:4px 4px 10px">點一格看詳細；下面這塊是點了「史萊姆黏液」的樣子</div>`;
  return 'ok'; }"""

SMITH = r"""(P) => { const h = H(); let it = rollItem(h, 0, 1); for (let i = 0; i < 200 && it.slot !== 'w'; i++) it = rollItem(h, 0, 1); equipItem(h, it, 'w'); it.f = 2; S.gold = 260; gearPop('w');
  const ic = (k, s = 36) => `<img src="${P[k]}" width="${s}" height="${s}" style="image-rendering:pixelated;vertical-align:middle">`;
  const btn = document.getElementById('gpF'); if (!btn) return 'no btn'; const coin = (btn.querySelector('img,svg,canvas') || {}).outerHTML || ''; const p7 = Math.round(forgeP(it) * .7); btn.querySelectorAll('b').forEach(b => { if (/\d/.test(b.textContent)) b.textContent = p7; }); const box = btn.closest('.ofr');
  const row = document.createElement('div'); row.className = 'pb ofc'; row.style.cssText = 'margin:0 0 8px;background:#fff8e8';
  row.innerHTML = `<div class="f14 mu">+3 要的東西</div>
    <div class="ofr" style="gap:8px;margin-top:4px">${ic('honey')}<b class="f16" style="flex:1">蜂蜜</b><span class="f16"><b class="cg">倉庫 9</b>／要 1</span></div>
    <div class="ofr" style="gap:8px;margin-top:4px"><span style="width:36px;display:inline-flex;justify-content:center">${coin}</span><b class="f16" style="flex:1">金幣</b><span class="f16">要 <b>${p7}</b>（原本 ${forgeP(it)}）</span></div>`;
  box.before(row);
  const row2 = document.createElement('div'); row2.className = 'f14 mu'; row2.style.margin = '0 0 6px';
  row2.innerHTML = `素材不夠時：那一行變紅字「倉庫 0／要 1」，按鈕變灰寫「缺蜂蜜」。<br>+7 起要${ic('straw', 24)}稻草，+10 再加${ic('gtusk', 24)}金色野豬牙`;
  box.after(row2);
  return 'ok'; }"""

async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg = await b.new_page(viewport={'width': 393, 'height': 852}, device_scale_factor=2)
    await pg.goto('http://localhost:8768/index.html'); await pg.wait_for_timeout(2500)
    await pg.evaluate("()=>{ if(S.pick) pickHero(0); }"); await pg.wait_for_timeout(800)
    try: await pg.get_by_text('當然，慢慢來').first.click(timeout=2000)
    except Exception: pass
    await pg.evaluate("()=>{S.paused=true}")
    # 2 倉庫素材頁
    await pg.click('nav button[data-t="gear"]'); await pg.wait_for_timeout(600)
    print('tab', await pg.evaluate(TAB, P)); print(await pg.evaluate(WARE, P)); await pg.wait_for_timeout(400)
    await pg.screenshot(path=f'{OUT}/草圖_倉庫素材頁.png')
    # 3 鐵匠
    await pg.click('nav button[data-t="gear"]'); await pg.wait_for_timeout(300)
    await pg.click('nav button[data-t="gear"]'); await pg.wait_for_timeout(600)
    print(await pg.evaluate(SMITH, P)); await pg.wait_for_timeout(400)
    await pg.screenshot(path=f'{OUT}/草圖_鐵匠要素材.png')
    # 1 掉落
    print(await pg.evaluate(DROP, P)); await pg.wait_for_timeout(400)
    await pg.screenshot(path=f'{OUT}/草圖_打怪掉素材.png')
    await b.close()
  srv.terminate()
asyncio.run(main())
