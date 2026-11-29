import asyncio
from playwright.async_api import async_playwright
OUT='/home/claude/sketch/'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--allow-file-access-from-files'])
        pg = await b.new_page(viewport={'width':393,'height':852}, device_scale_factor=3)
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/renee0911/index.html'); await pg.wait_for_timeout(2500)
        try: await pg.click('[data-a="1"]', timeout=3000)
        except: pass
        await pg.evaluate("S.speed = 3")
        for i in range(60):
            await pg.wait_for_timeout(1000)
            st = await pg.evaluate("(()=>{const h=H(); return [h.act, !!h.target]})()")
            if st[0]=='hunt' and st[1]: break
        await pg.wait_for_timeout(2500)
        await pg.evaluate("""(()=>{ const h=H(); S.paused = true; BUB.q=[]; BUB.cur=null; HFX=null;
          const ms = mons.filter(m=>m.z===h.zone).sort((a,b)=>Math.abs(a.x-h.x)-Math.abs(b.x-h.x));
          const m = ms[0]; m.x = h.x + 26; m.y = h.y; window.SKM = m; h.target = m; })()""")
        await pg.add_script_tag(path=OUT+'overlay.js')
        await pg.wait_for_timeout(500)
        for v in [0,1,2,5,3,4,6]:
            await pg.evaluate(f"SKV = {v}"); await pg.wait_for_timeout(400)
            await pg.screenshot(path=OUT+f'v{v}.png')
        print('errors', errs)
        await b.close()
asyncio.run(main())
