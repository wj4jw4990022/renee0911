# 草圖：一開始選勇者（18:53 開發者：四種職業都能選、不給換一批、全部最基本數值）
# 用遊戲本身的 CSS（換代候選人卡片 .ecand）拼出畫面，只是草圖，遊戲沒改。
import asyncio, sys
from playwright.async_api import async_playwright
GAME = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/renee0911/index.html'
OUT = sys.argv[2] if len(sys.argv) > 2 else '/home/claude/sketch4/'
JS = r"""(() => {
  const info = {
    warrior:['血量、防禦', '速度', '劍士／騎士／槍兵'],
    archer:['速度、連擊', '防禦', '獵人／弩手'],
    mage:['攻擊、爆擊', '血量', '火毒／冰雷／僧侶'],
    thief:['閃避、打怪多拿錢', '攻擊略低', '刺客／俠盜'] };
  const pw = { warrior:13, archer:11, mage:12, thief:12 };
  const used = new Set(), cs = ['warrior', 'archer', 'mage', 'thief'].map(k => { let c; do { c = newHero({ cls:k }); } while (used.has(c.name)); used.add(c.name); c.perks = []; return c; });
  window.PICK = cs;
  $('end').innerHTML = `<div class="eh">${IC('歷代', 2)}<b>選一位勇者</b></div>
    <div class="ebd">
      <div class="f14 mu">公會介紹了四位新人，大家都是 Lv1、木製武器、布衣。選了就不能換。</div>
      ${cs.map((c, i) => { const f = info[c.cls];
        return `<div class="pb ecand"><span class="eav">${pimg(c)}</span><div class="ecm">
          <div class="enm"><b class="f22">${esc(c.name)}</b><span class="pb ns etag p">${CLS[c.cls].n}</span></div>
          <div class="etr"><span class="num s">${IC('戰力', 2)}<b>戰力 ${pw[c.cls]}</b></span>${[c.trait, c.trait2].filter(Boolean).map(t => `<span class="num s">${IC('個性', 2)}<b>${TRAITS[t].n}</b></span>`).join('')}</div>
          <div class="f14" style="margin-top:4px"><b class="cg">強項</b> ${f[0]}　<b class="cr">弱項</b> ${f[1]}</div>
          <div class="f14 mu" style="margin-top:4px">Lv15 可以轉：${f[2]}</div>
        </div><button class="pb au epick">就是他</button></div>`; }).join('')}
    </div>`;
  $('end').classList.add('on'); $('end').scrollTop = 0;
})()"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--allow-file-access-from-files'])
        pg = await b.new_page(viewport={'width': 393, 'height': 852}, device_scale_factor=3)
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + GAME); await pg.wait_for_timeout(2500)
        await pg.evaluate("S.paused = true")
        await pg.evaluate(JS); await pg.wait_for_timeout(800)
        await pg.screenshot(path=OUT + 'pick.png')
        h = await pg.evaluate("$('end').scrollHeight"); print('scrollH', h)
        print('errors', errs)
        await b.close()
asyncio.run(main())
