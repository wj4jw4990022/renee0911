# 草圖：限時／不限時任務（12/2 05:41 開發者）。用遊戲本身的畫面、只改 DOM 拼出來，遊戲沒改
# 1 任務卡兩種　2 任務頁「正在做」＋叫回來　3 狀態列兩種＋勇者要求放棄
import asyncio, sys, subprocess, time
from playwright.async_api import async_playwright
GAME, OUT = sys.argv[1], sys.argv[2]
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8769', '--directory', GAME], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)

CARDS = r"""() => { const cs = [...document.querySelectorAll('.qc2')]; if (cs.length < 2) return 'cards ' + cs.length;
  const set = (c, timed) => { const hd = c.querySelector('.qch'); const n = c.querySelector('.qcn');
    if (timed) { n.textContent = '護送商隊到森林'; hd.lastElementChild.outerHTML = '<b style="color:#c0302a">限時 2 月</b>';
      const g = c.querySelectorAll('.qcr b')[c.querySelectorAll('.qcr b').length > 2 ? 1 : 0]; }
    else { n.textContent = '討伐野豬群'; hd.lastElementChild.outerHTML = '<b style="color:#2f7a3a">不限時</b>'; }
    const rows = c.querySelectorAll('.qcr'); const last = rows[rows.length - 1];
    last.innerHTML = timed ? '<b style="color:#c0302a">⏱ 2 個月內做完，報酬多三成</b>' : '<span class="mu">預計 2 個月・做到完為止</span>'; };
  set(cs[0], true); set(cs[1], false);
  const gold = cs[0].querySelector('.qcr .num b'); if (gold) gold.innerHTML = gold.textContent + ' <small style="color:#c0302a">×1.3</small>';
  for (let i = 2; i < cs.length; i++) cs[i].style.opacity = .35;
  cs[0].scrollIntoView({ block:'center' }); return 'ok'; }"""

DUTY = r"""() => { const top = document.querySelector('.qsch'); if (!top) return 'no qsch';
  const d = document.createElement('div'); d.className = 'duty'; d.style.cssText = 'margin:8px 0';
  d.innerHTML = `<div class="row"><b>正在做：討伐野豬群</b><span class="dg g" style="font-size:12px">不限時</span></div>
    <div class="row" style="font-size:12.5px;margin-top:4px"><span>第 3 個月（預計 2 個月）・打倒 6／9</span><button class="pb" style="min-height:40px;font-size:15px;padding:0 12px">叫回來</button></div>
    <div style="font-size:12px;color:#8a7560;margin-top:4px">叫回來＝放棄這個任務，沒有報酬、不算配額</div>`;
  top.after(d);
  const d2 = document.createElement('div'); d2.className = 'duty risk'; d2.style.cssText = 'margin:8px 0';
  d2.innerHTML = `<div class="row"><b>（另一種）正在做：護送商隊到森林</b><span class="dg r" style="font-size:12px">限時・剩 1 個月</span></div>
    <div class="row" style="font-size:12.5px;margin-top:4px"><span>走了 60%・時間到沒送到就失敗</span></div>`;
  d.after(d2); top.scrollIntoView({ block:'start' }); return 'ok'; }"""

ASK = r"""() => { $('act').textContent = '出任務：討伐野豬群（不限時・第 3 個月，預計 2）・打倒 6/9';
  ask('giveup', '「老闆，『討伐野豬群』比想的難……已經第 3 個月了，我想放棄。」', ['好，回來吧（放棄，沒報酬）', '再撐一下（心情 −5）']);
  if (typeof renderAll === 'function') renderAll(); return 'ok'; }"""

async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg = await b.new_page(viewport={'width': 393, 'height': 852}, device_scale_factor=2)
    await pg.goto('http://localhost:8769/index.html'); await pg.wait_for_timeout(2500)
    await pg.evaluate("()=>{ if(S.pick) pickHero(0); }"); await pg.wait_for_timeout(800)
    try: await pg.get_by_text('當然，慢慢來').first.click(timeout=2000)
    except Exception: pass
    await pg.evaluate("()=>{ S.paused=true; if (!S.offers || S.offers.length < 3) refreshOffers(); }")
    await pg.click('nav button[data-t="quest"]'); await pg.wait_for_timeout(700)
    print('cards', await pg.evaluate(CARDS)); await pg.wait_for_timeout(300)
    await pg.screenshot(path=f'{OUT}/草圖_限時任務卡.png')
    await pg.click('nav button[data-t="quest"]'); await pg.wait_for_timeout(300); await pg.click('nav button[data-t="quest"]'); await pg.wait_for_timeout(700)
    print('duty', await pg.evaluate(DUTY)); await pg.wait_for_timeout(300)
    await pg.screenshot(path=f'{OUT}/草圖_叫回來.png')
    await pg.click('nav button[data-t="quest"]'); await pg.wait_for_timeout(500)
    print('ask', await pg.evaluate(ASK)); await pg.wait_for_timeout(800)
    await pg.screenshot(path=f'{OUT}/草圖_勇者要求放棄.png')
    await b.close()
  srv.terminate()
asyncio.run(main())
