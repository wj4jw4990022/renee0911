# 草圖：寶箱、鑰匙、裝備外框顏色、魔力條（11/29 21:59 開發者「依建議」）——用遊戲本身的 CSS 拼畫面，遊戲沒改
import asyncio, sys
from playwright.async_api import async_playwright
GAME = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/renee0911/index.html'
OUT = sys.argv[2] if len(sys.argv) > 2 else '/home/claude/sketch5/'
COMMON = r"""
const RC = { 白:'#e8e2d4', 綠:'#6ccf6a', 藍:'#59a8ff', 紫:'#b77cff', 金:'#f2c14e' };
const px = (rows, pal, s=3) => { const h = rows.length, w = rows[0].length; let r = ''; rows.forEach((row, y) => [...row].forEach((c, x) => { if (c !== '.') r += `<rect x="${x}" y="${y}" width="1" height="1" fill="${pal[c]}"/>`; })); return `<svg width="${w*s}" height="${h*s}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" style="vertical-align:middle">${r}</svg>`; };
const CHEST = ['..kkkkkkkk..','.kbbbbbbbbk.','kbbbbbbbbbbk','kssssssssssk','kbbbbggbbbbk','kbbbbggbbbbk','kbbbbbbbbbbk','kkkkkkkkkkkk'];
const chest = (b, s, g) => px(CHEST, { k:'#3b2616', b, s, g });
const WOOD = chest('#9a6332', '#c99a4a', '#f2c14e'), SILV = chest('#9aa3ad', '#e4e8ec', '#59a8ff'), GOLD = chest('#d19a2a', '#ffe14d', '#e8402f');
const KEY = px(['.kkk......','kyyyk.....','kyky kkkkk'.replace(' ','k'),'kyyykyyyyk','.kkk.kykyk','.....k.k.k'.replace(/ /g,'.')], { k:'#3b2616', y:'#f2c14e' });
const BKEY = px(['.kkk...','kyyyk..','kyky k.'.replace(' ','k'),'kyyyk..','.kkk.kk','.....ky','......k'], { k:'#3b2616', y:'#b08a3a' });
const card = (c, inner) => `<div class="pb" style="border:3px solid ${RC[c]};box-shadow:0 0 0 2px #3b2616 inset;padding:8px;background:#fff8e8">${inner}</div>`;
"""
WARE = COMMON + r"""
(() => { $('shT').textContent = '倉庫'; $('shS').innerHTML = ['倉庫','裝備'].map((t,i)=>`<button class="pb${i?'':' on'}">${t}</button>`).join('');
  const row = (ic, n, z, keys, p) => `<div class="ofr zr" style="gap:8px">${ic}<div style="flex:1"><b class="f16">${n}</b><div class="f14 mu">${z}・要 1 把鑰匙・成功率 ${p}</div></div><button class="pb au" style="min-width:64px">開箱</button></div>`;
  $('shB').innerHTML = `
  <div class="pb ofc"><div class="ofr" style="gap:10px">${KEY}<b class="f16">鑰匙 ×3</b><span class="rsp"></span>${BKEY}<span class="f14">斷掉的 ×1</span><button class="pb" style="margin-left:6px">鎖匠修好（30 金）</button></div>
    <div class="f14 mu" style="margin-top:4px">鑰匙打怪、做任務會撿到。銀箱、金箱開不一定成功，失敗鑰匙會斷掉，箱子還在。</div></div>
  <div class="pb ofc"><div class="ofr"><b class="f16">寶箱</b><span class="rsp"></span><span class="f14 mu">事務所 4／20・勇者身上 1／5</span></div>
    ${row(GOLD, '金箱', '魔王城的精英怪', 3, '50%')}
    ${row(SILV, '銀箱', '海岸', 2, '80%')}
    ${row(WOOD, '木箱', '礦坑', 1, '100%')}
    ${row(WOOD, '木箱', '礦坑', 1, '100%')}
    <div class="f14 mu" style="margin-top:4px">${H().name}身上還背著 1 個（回村會放進倉庫）</div></div>`;
  $('sheet').style.bottom = $('nav').offsetHeight + 'px'; $('sheet').classList.add('on'); })()
"""
OPEN = COMMON + r"""
(() => { const st = (n, v, d) => `<div class="ofr" style="justify-content:space-between"><span class="f14">${n}</span><span class="f16"><b>${v}</b> <b class="${d[0]==='+'?'cg':'cr'}" style="margin-left:6px">${d}</b></span></div>`;
  openPop(`<div style="text-align:center;margin-bottom:6px">${GOLD.replace(/width="36" height="24"/, 'width="72" height="48"')}<div class="f14 mu">打開了金箱（鑰匙沒斷）</div></div>
   ${card('金', `<div class="ofr" style="gap:8px"><b class="f22" style="color:#b8860b">傳說 秘銀短刀</b><span class="pb ns etag" style="background:#f2c14e;color:#3b2616">金</span></div>
     <div class="f14 mu">魔王城・武器（盜賊）</div>
     ${st('攻擊', '412', '+96')}${st('閃避', '8%', '+8%')}${st('爆擊', '6%', '+6%')}${st('速度', '5%', '+5%')}`)}
   <div class="f14 mu" style="margin:6px 0">跟身上的「藍 精鋼短刀」比</div>
   <div class="ofr" style="gap:8px"><button class="pb au" style="flex:1">換上</button><button class="pb" style="flex:1">回收（+380 金）</button></div>`, '開箱', IC('寶物', 2), true); })()
"""
GEAR = COMMON + r"""
(() => { $('shT').textContent = '倉庫'; $('shS').innerHTML = ['倉庫','裝備'].map((t,i)=>`<button class="pb${i?' on':''}">${t}</button>`).join('');
  const it = (slot, n, c, s) => `<div class="pb" style="border:3px solid ${RC[c]};padding:6px;background:#fff8e8;min-height:64px"><div class="f14 mu">${slot}</div><b class="f16">${n}</b><div class="f14">${s}</div></div>`;
  $('shB').innerHTML = `<div class="pb ofc"><b class="f16">身上的裝備</b>
   <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px">
    ${it('武器', '精鋼短刀 +3', '藍', '攻擊 316・閃避 +8%')}${it('衣服', '鎖子甲', '綠', '防禦 +22%')}
    ${it('頭盔', '皮帽', '白', '血量 +10%')}${it('手套', '暗影手套', '紫', '爆擊 +7%・速度 +4%')}
    ${it('鞋子', '皮靴', '白', '速度 +5%・閃避 +2%')}${it('飾品', '銀項鍊', '綠', '回復 +5%・魔力 +10')}
   </div>
   <div class="f14 mu" style="margin-top:6px">外框顏色＝等級：<b style="color:#8a8070">白</b>・<b style="color:#3f9a3d">綠</b>・<b style="color:#2f7fd6">藍</b>・<b style="color:#8a4fd6">紫</b>・<b style="color:#b8860b">金</b>。強化在鐵匠，用不到的可以回收換錢。</div></div>`;
  $('sheet').style.bottom = $('nav').offsetHeight + 'px'; $('sheet').classList.add('on'); })()
"""
MPBAR = r"""
(() => { window._ow = window._ow || drawWeather; window.drawWeather = function(now){ window._ow(now); const h = H(); if (h.act !== 'hunt') return; const z = cam.z, x = 180 + (h.x - cam.x) * z, y = SH / 2 + (h.y - cam.y) * z;
  const w = 24 * z, bx = x - 12 * z, by = y + 7.5 * z; ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(bx, by, w, 2 * z); ctx.fillStyle = '#59a8ff'; ctx.fillRect(bx, by, w * .62, 2 * z); };
  if (!window._oht) { window._oht = heroTag; window.heroTag = (c, t, x, top) => window._oht(c, t, x, top + 2.5); } })()
"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--allow-file-access-from-files'])
        pg = await b.new_page(viewport={'width': 393, 'height': 852}, device_scale_factor=3)
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + GAME); await pg.wait_for_timeout(2000)
        await pg.click('[data-pk="3"]'); await pg.wait_for_timeout(500)
        await pg.evaluate("document.querySelector('#popOk') && document.querySelector('#popOk').click()")
        await pg.evaluate("S.speed = 3")
        for i in range(80):
            await pg.wait_for_timeout(1000)
            if await pg.evaluate("H().act === 'hunt' && !!H().target"): break
        await pg.evaluate("S.paused = true"); await pg.evaluate(MPBAR); await pg.wait_for_timeout(600)
        await pg.screenshot(path=OUT + 'mp.png')
        pos = await pg.evaluate("(()=>{const h=H(), r=cv.getBoundingClientRect(), k=r.width/360; return [r.left+(180+(h.x-cam.x)*cam.z)*k, r.top+(SH/2+(h.y-cam.y)*cam.z)*k]})()")
        open(OUT + 'pos.txt', 'w').write('%f %f' % tuple(pos))
        await pg.evaluate(WARE); await pg.wait_for_timeout(500); await pg.screenshot(path=OUT + 'ware.png')
        await pg.evaluate(GEAR); await pg.wait_for_timeout(500); await pg.screenshot(path=OUT + 'gear.png')
        await pg.evaluate("$('sheet').classList.remove('on')"); await pg.evaluate(OPEN); await pg.wait_for_timeout(600); await pg.screenshot(path=OUT + 'open.png')
        print('errors', errs)
        await b.close()
asyncio.run(main())
