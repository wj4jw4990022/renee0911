# 新版傷害數字草圖：開遊戲 → 等勇者在草原打怪 → 疊上 overlay2.js 每一格截圖
import asyncio, sys
from playwright.async_api import async_playwright
GAME = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/renee0911/index.html'
OUT = sys.argv[2] if len(sys.argv) > 2 else '/home/claude/sketch2/'
HERE = __file__.rsplit('/', 1)[0]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--allow-file-access-from-files'])
        pg = await b.new_page(viewport={'width': 393, 'height': 852}, device_scale_factor=3)
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + GAME); await pg.wait_for_timeout(2500)
        try: await pg.click('[data-a="1"]', timeout=3000)
        except: pass
        await pg.evaluate("H().cls = 'warrior'; S.speed = 3")
        for i in range(90):
            await pg.wait_for_timeout(1000)
            st = await pg.evaluate("(()=>{const h=H(); return [h.act, !!h.target]})()")
            if st[0] == 'hunt' and st[1]: break
        await pg.wait_for_timeout(2500)
        await pg.evaluate("""(()=>{ const h=H(); S.paused = true; BUB.q=[]; BUB.cur=null; HFX=null; FXQ.length=0; S.weather='sun';
          const ms = mons.filter(m=>m.z===h.zone).sort((a,b)=>Math.abs(a.x-h.x)-Math.abs(b.x-h.x));
          const m = ms[0]; m.x = h.x + 26; m.y = h.y; window.SKM = m; h.target = m; ms.slice(1).forEach(o => { o.x = h.x + 160 + Math.random() * 60; }); })()""")
        await pg.add_script_tag(path=HERE + '/overlay2.js')
        await pg.wait_for_timeout(500)
        for v in list(range(1, 10)) + [10, 11, 12]:
            await pg.evaluate(f"SKV = {v}; FXQ.length = 0"); await pg.wait_for_timeout(400)
            if v == 11: await pg.evaluate("(()=>{const e=document.getElementById('act'); window.SKEL=e; e.dataset.o=e.textContent; e.textContent='重擊！'; e.style.color='#b07800'; e.style.fontWeight='bold'; const w=document.getElementById('actw'); w.dataset.o=w.style.background; w.style.background='#ffe14d';})()")
            await pg.screenshot(path=OUT + f'v{v}.png')
            if v == 11: await pg.evaluate("(()=>{const e=SKEL; e.textContent=e.dataset.o; e.style.color=''; e.style.fontWeight=''; document.getElementById('actw').style.background='';})()")
        pos = await pg.evaluate("(()=>{const h=H(), r=cv.getBoundingClientRect(), k=r.width/360; return [r.left+(180+(h.x-cam.x)*cam.z)*k, r.top+(SH/2+(h.y-cam.y)*cam.z)*k]})()")
        open(OUT + 'pos.txt', 'w').write('%f %f' % tuple(pos))
        print('errors', errs, pos)
        await b.close()
asyncio.run(main())
