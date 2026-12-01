# 草圖：花錢→照顧，三種藥水（12/1 19:48 開發者：魔力、血量、體力藥水放商店，勇者跟玩家都能買；血量最便宜、再來體力、再來魔力）
import asyncio, sys, subprocess, time, base64
from playwright.async_api import async_playwright
GAME, OUT = sys.argv[1], sys.argv[2]
srv = subprocess.Popen([sys.executable,'-m','http.server','8767','--directory',GAME],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
b64 = lambda n: 'data:image/png;base64,' + base64.b64encode(open(f'{OUT}/{n}.png','rb').read()).decode()
P = { k:b64(k) for k in ['hp','sta','mp'] }
JS = """(P) => {
  const rows = [...document.querySelectorAll('.pb.care')]; const pot = rows.find(r => r.textContent.includes('小藥水')); if (!pot) return 'no row';
  const ic = src => `<img src="${src}" width="48" height="48" style="image-rendering:pixelated">`;
  const mk = (src, t, d, have, price) => { const r = pot.cloneNode(true); r.querySelector('.cbi').innerHTML = ic(src); r.querySelector('b.f22').textContent = t;
    r.querySelector('.cbe').innerHTML = `<span class="num s"><b class="cg f16">${have}</b></span>`; const pb = r.querySelector('[data-b]'); pb.querySelectorAll('b').forEach(b => { if (/\\d/.test(b.textContent)) b.textContent = price; }); r.title = d; return r; };
  const a = mk(P.hp, '血量藥水', '', '身上 2/5', '30'), b = mk(P.sta, '體力藥水', '', '身上 0/5', '50'), c = mk(P.mp, '魔力藥水', '', '身上 1/5', '80');
  pot.replaceWith(a); a.after(b); b.after(c);
  const note = document.createElement('div'); note.className = 'f14 mu'; note.style.margin = '4px 2px 8px';
  note.innerHTML = '血量藥水：打怪時血少於 35% 自動喝，回 4 成血<br>體力藥水：體力少於 20 自動喝，回 30 體力<br>魔力藥水：魔力不夠放技能時自動喝，回 5 成魔力<br>身上各最多 5 瓶；勇者也會用自己的錢買';
  c.after(note); return 'ok'; }"""
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg = await b.new_page(viewport={'width':393,'height':852}, device_scale_factor=2)
    await pg.goto('http://localhost:8767/index.html'); await pg.wait_for_timeout(2500)
    await pg.evaluate("()=>{ if(S.pick) pickHero(0); }"); await pg.wait_for_timeout(800)
    try: await pg.get_by_text('當然，慢慢來').first.click(timeout=2000)
    except Exception: pass
    await pg.evaluate("()=>{S.paused=true}")
    await pg.click('nav button[data-t="gear"]'); await pg.wait_for_timeout(600)
    await pg.evaluate("()=>{ const b=[...document.querySelectorAll('#shS button')].find(x=>x.textContent.includes('照顧')||x.getAttribute('data-s')==='care'); if(b) b.click(); }"); await pg.wait_for_timeout(600)
    print(await pg.evaluate(JS, P)); await pg.wait_for_timeout(400)
    await pg.screenshot(path=f'{OUT}/草圖_商店藥水.png')
    await b.close()
  srv.terminate()
asyncio.run(main())
