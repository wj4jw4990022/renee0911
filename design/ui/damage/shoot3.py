# 草圖：勇者名字放腳下。GAME＝改過名牌位置的遊戲複本（map.js：nameTag 改到腳下、說話泡泡改貼頭頂）
import asyncio, sys
from playwright.async_api import async_playwright
GAME = sys.argv[1] if len(sys.argv) > 1 else '/tmp/game/index.html'
OUT = sys.argv[2] if len(sys.argv) > 2 else '/home/claude/sketch3/'
HERE = __file__.rsplit('/', 1)[0]
POS = "(()=>{const h=H(), r=cv.getBoundingClientRect(), k=r.width/360; const [x,y]=(typeof villagePos==='function'&&!h.target&&h.act!=='hunt')?villagePos(h):[h.x,h.y]; return [r.left+(180+(x-cam.x)*cam.z)*k, r.top+(SH/2+(y-cam.y)*cam.z)*k]})()"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--allow-file-access-from-files'])
        pg = await b.new_page(viewport={'width': 393, 'height': 852}, device_scale_factor=3)
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + GAME); await pg.wait_for_timeout(2500)
        try: await pg.click('[data-a="1"]', timeout=3000)
        except: pass
        await pg.evaluate("H().cls = 'warrior'")
        await pg.wait_for_timeout(1500)
        await pg.evaluate("S.paused = true; BUB.q=[]; BUB.cur=null; FXQ.length=0")
        await pg.wait_for_timeout(400)
        await pg.screenshot(path=OUT + 'vil.png'); open(OUT + 'vil.txt', 'w').write('%f %f' % tuple(await pg.evaluate(POS)))
        await pg.evaluate("S.paused = false; S.speed = 3")
        for i in range(90):
            await pg.wait_for_timeout(1000)
            st = await pg.evaluate("(()=>{const h=H(); return [h.act, !!h.target]})()")
            if st[0] == 'hunt' and st[1]: break
        await pg.wait_for_timeout(2500)
        await pg.evaluate("""(()=>{ const h=H(); S.paused = true; BUB.q=[]; BUB.cur=null; HFX=null; FXQ.length=0; S.weather='sun';
          const ms = mons.filter(m=>m.z===h.zone).sort((a,b)=>Math.abs(a.x-h.x)-Math.abs(b.x-h.x));
          const m = ms[0]; m.x = h.x + 26; m.y = h.y; window.SKM = m; h.target = m; ms.slice(1).forEach(o => { o.x = h.x + 160 + Math.random() * 60; }); })()""")
        await pg.add_script_tag(path=HERE + '/overlay3.js')
        await pg.wait_for_timeout(500)
        for v in (9, 10, 11, 12, 13):
            await pg.evaluate(f"SKV = {v}; FXQ.length = 0"); await pg.wait_for_timeout(400)
            await pg.screenshot(path=OUT + f'v{v}.png')
        await pg.evaluate("SKV = 0; BUB.h = H(); BUB.cur = { t:'今天狀態不錯！', until: performance.now() + 3000 }")
        await pg.wait_for_timeout(300); await pg.screenshot(path=OUT + 'bub.png')
        open(OUT + 'pos.txt', 'w').write('%f %f' % tuple(await pg.evaluate(POS)))
        print('errors', errs)
        await b.close()
asyncio.run(main())
