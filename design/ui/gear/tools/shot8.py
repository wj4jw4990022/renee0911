from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=b.new_page(viewport={'width':393,'height':852})
    errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto('file:///home/claude/renee0911/index.html'); pg.wait_for_timeout(900); pg.click("text=就是他 >> nth=0"); pg.wait_for_timeout(500)
    pg.add_script_tag(path='/tmp/sk/kic.js'); pg.add_script_tag(path='/tmp/sk/kic2.js'); pg.evaluate("async()=>{ window.ARMT=[]; for(let i=0;i<4;i++) ARMT.push(await thickURL(ART.equrl['armor'+i])); }")
    pass
    # icon sheet in game style
    pg.evaluate("""()=>{ S.q=null; renderReplies(); S.gift1130=1;
      const rows=[['頭盔','head',GEAR2.head.ln],['手套','hand',GEAR2.hand.ln],['鞋子','foot',GEAR2.foot.ln],['飾品','acc',GEAR2.acc.ln],['盾（戰士）','shield',SUB2.shield.ln],['箭袋（弓手）','quiver',SUB2.quiver.ln],['魔法書（法師）','book',SUB2.book.ln]];
      const zn=['草原・森林','荒地・雪山','火山・海底','魔王城'];
      const html = `<div class="pb ofc"><b class="f16">裝備圖示草圖（Kenney Tiny Dungeon 風格）</b><div class="f14 mu">16×16、深色外框、每色 2～3 層；左到右＝材質（寶箱的區域）</div>
        <div style="display:grid;grid-template-columns:70px repeat(4,1fr);gap:4px 4px;align-items:center;margin-top:4px">
        <span></span>${zn.map(z=>`<small class="mu" style="text-align:center">${z}</small>`).join('')}
        <small>衣服<br><span class="mu">（現有）</span></small>${[0,1,2,3].map(i=>`<div style="display:flex;flex-direction:column;align-items:center"><span class="pb ns cbx" style="width:46px;height:46px;display:flex;align-items:center;justify-content:center">${eqImg('armor'+i,32)}</span><small>${GEAR2.body.ln[i]}</small></div>`).join('')}
        ${rows.map(([n,k,ln])=>`<small>${n}</small>`+[0,1,2,3].map(i=>`<div style="display:flex;flex-direction:column;align-items:center"><span class="pb ns cbx" style="width:46px;height:46px;display:flex;align-items:center;justify-content:center">${kicImg(k,i,32)}</span><small style="white-space:nowrap">${ln[i]}</small></div>`).join('')).join('')}
        </div></div>`;
      let o=document.createElement('div'); o.id='icsheet'; o.style.cssText='position:fixed;left:0;top:0;width:393px;height:852px;background:var(--bg,#f0e2c4);z-index:9999;padding:10px;box-sizing:border-box;overflow:hidden'; o.innerHTML=html; document.body.appendChild(o); }""")
    pg.evaluate("document.getElementById('icsheet').remove()")
    pg.evaluate("""()=>{ const h=H(); h.lv=16; h.br='knight'; h.job=1; const g=gearOf(h);
      g.w={slot:'w',z:2,c:2,x:[['cri',5]],f:3}; g.body={slot:'body',z:1,c:1,x:[['eva',3]],f:1}; g.head={slot:'head',z:2,c:0,x:[],f:0}; g.hand={slot:'hand',z:1,c:2,x:[['reg',4]],f:2};
      g.foot={slot:'foot',z:2,c:1,x:[['reg',4]],f:0}; g.acc={slot:'acc',z:3,c:3,x:[['cri',5],['eva',4]],f:0}; g.sub={slot:'sub',z:1,c:1,x:[['df',3]],f:0}; S.gold=1820; S.keys=5; S.ware=[{id:1,t:2,z:2},{id:2,t:1,z:2},{id:3,t:0,z:1}]; renderAll(); }""")
    pg.add_script_tag(path='/tmp/sk/mock8.js')
    pg.click('nav button[data-t="gear"]'); pg.wait_for_timeout(600)
    pg.evaluate("closeMission&&closeMission(); SKLOOT(H())"); pg.wait_for_timeout(400)
    pg.screenshot(path='/tmp/sk/N0.png')
    pg.evaluate("closeMission&&closeMission(); window.scrollTo(0,0)"); pg.wait_for_timeout(300)
    pg.evaluate("PWANIM(9)")
    for i,t in enumerate([120,400,900]):
        pg.wait_for_timeout(t-([0,120,400][i])); pg.screenshot(path=f'/tmp/sk/N{i+1}.png', clip={'x':0,'y':300,'width':393,'height':150})
    print(errs); b.close()
from PIL import Image, ImageDraw, ImageFont
f=ImageFont.truetype('/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc',20)
o=Image.new('RGB',(393*2+12,330+40),'#f0e2c4'); d=ImageDraw.Draw(o)
o.paste(Image.open('/tmp/sk/N0.png').crop((0,560,393,852)),(0,40)); d.text((10,8),'開箱卡片',fill='#3f2631',font=f)
d.text((415,8),'按「換上」後（0.1秒／0.4秒／0.9秒）',fill='#3f2631',font=f)
for i in range(3):
    im=Image.open(f'/tmp/sk/N{i+1}.png').crop((0,0,393,100)); o.paste(im,(405,40+i*108))
o.save('/tmp/sk/cmp2.png')
