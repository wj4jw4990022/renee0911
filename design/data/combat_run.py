import asyncio, json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--allow-file-access-from-files'])
        pg = await b.new_page(viewport={'width':393,'height':852})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/renee0911/index.html'); await pg.wait_for_timeout(2500)
        await pg.evaluate("S.paused = true")
        js = open('/home/claude/data/calc.js').read()
        res = await pg.evaluate(js)
        open('/home/claude/data/out.json','w').write(res); print('errors', errs)
        await b.close()
asyncio.run(main())
