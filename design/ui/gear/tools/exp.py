from playwright.sync_api import sync_playwright
import base64
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=b.new_page()
    pg.goto('file:///home/claude/renee0911/index.html'); pg.wait_for_timeout(800)
    for n in ['sword1','armor0','armor1','armor2','armor3']:
        u=pg.evaluate(f"ART.equrl['{n}']"); open(f'/tmp/ic/{n}.png','wb').write(base64.b64decode(u.split(',')[1]))
    b.close()
