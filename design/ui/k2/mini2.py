# 小地圖第二版：甲＝跟換地方同一套（上面選路線，下面一層一層錯開＋藤蔓）／乙＝每條路線畫成小小的剖面圖
SRCA=open('/home/claude/k2down/aff.py',encoding='utf-8').read()
exec(SRCA[:SRCA.index("def s_mini():")])
ZC={'草原':P('#78be60'),'森林':P('#3c8c46'),'荒地':P('#e2aa78'),'礦坑':P('#9696a0'),'海岸':P('#5ca0e8'),'雪山':P('#dce2e8'),'魔王城':P('#8c6ec8')}
ROUTES=['草原','森林','荒地','礦坑','海岸','雪山','魔王城']; OPEN={'草原':4,'森林':2,'荒地':1}
def sheet_base(title):
    im=bgmap(); im.alpha_composite(Image.new('RGBA',(OW,OH),(0,0,0,90))); g=lay()
    top=G(120); pbox(g,G(6),top,G(LW-12),GH-top+20,CREAM,bevel=False,r=4)
    pbox(g,G(16),top+G(14),G(84),G(34),P('#7fa6c9')); pbox(g,G(LW-56),top+G(12),G(38),G(38),CREAM2)
    return im,g,top
def head_t(im,top):
    ctxt(im,(G(16)+G(42))*U,(top+G(14))*U+L(7),'小地圖',16,'white',stroke=L(1.5)); ctxt(im,(G(LW-56)+G(19))*U,(top+G(12))*U+L(6),'×',20,INKC)
def s_A():
    im,g,top=sheet_base('小地圖')
    # 路線小標籤：兩排
    chips=[]; x=G(16); y=top+G(62)
    for i,r in enumerate(ROUTES):
        w=G(44) if len(r)<3 else G(58)
        if i==4: x=G(16); y+=G(40)
        op=r in OPEN; sel=(r=='森林')
        pbox(g,x,y,w,G(32),ZC[r] if sel else (CREAM2 if op else P('#e2d2aa')),r=2,shadow=1)
        chips.append((x,y,w,r,op,sel)); x+=w+G(6)
    # 森林：四層錯開＋藤蔓（跟換地方同一套）
    layers=[('森林入口（地面）','安全・獵人小屋・採集',WHITE),('森林 ①','勇者在這・普通的怪',GOLD),('森林 ②','偏強的怪・再打倒 34 隻開放',P('#e2d2aa')),('森林深處','？',P('#c8b8a0'))]
    y0=top+G(160)
    for i,(a,b,c) in enumerate(layers):
        pbox(g,G(18)+i*G(12),y0+i*G(70),G(LW-36)-i*G(12),G(58),c,r=3,shadow=1)
        if i<3:
            vx=G(34)+i*G(12)
            for yy in range(y0+i*G(70)+G(58),y0+(i+1)*G(70),16):
                t=VT if yy+16<=y0+(i+1)*G(70)+2 else VT.crop((0,0,16,y0+(i+1)*G(70)+2-yy))
                g.alpha_composite(t,(vx-6,yy))
    pbox(g,G(16),y0+G(290),G(LW-32),G(90),WHITE,bevel=False)
    tabbar(im,g)
    def t(im):
        head_t(im,top)
        for (x,y,w,r,op,sel) in chips: ctxt(im,(x+w//2)*U,y*U+L(8),r if op else r+'🔒' if False else (r if op else r),13,'white' if sel else (INKC if op else SUBC),stroke=L(1.3) if sel else 0)
        for i,(a,b,c) in enumerate(layers):
            yy=(y0+i*G(70))*U; txt(im,L(56)+i*L(12),yy+L(10),a,15,INKC); txt(im,L(56)+i*L(12),yy+L(34),b,12,SUBC)
        txt(im,L(28),(y0+G(300))*U,'點一層看詳細：怪、素材、據點、安全點',13,INKC)
        txt(im,L(28),(y0+G(326))*U,'沒開的路線是灰的；開了的路線點了換到那條',12,SUBC)
    im=finish(im,g,[t,lambda i:tab_text(i)])
    # 勇者小頭放在 ① 那張右邊
    hb=HERO.resize((L(30),L(30)),Image.NEAREST); im.alpha_composite(hb,((G(LW-36)+G(18))*U-L(44),(y0+G(70))*U+L(12)))
    hint(im,150,128,'上面選路線，下面跟換地方同一套')
    return im
def mini_cut(route,op):
    # 一條路線的小剖面（畫素）：4 層，越下越暗，層間小藤蔓；沒開的層蓋黑霧
    w,h=44,120; im=Image.new('RGBA',(w,h)); d=ImageDraw.Draw(im)
    base=ZC[route]
    d.rectangle([0,0,w-1,h-1],fill=(178,214,240,255))
    for k in range(4):
        y=8+k*28; c=tuple(int(v*(1-0.16*k)) for v in base[:3])
        d.rectangle([0,y+14,w-1,y+28],fill=c+(255,)); d.line([0,y+14,w-1,y+14],fill=OUT)
        if k>0: d.rectangle([0,y-0,w-1,y+13],fill=tuple(int(v*(0.55-0.08*k)) for v in (150,112,76))+(255,))
        if k<3:
            vx=36 if k%2==0 else 6; d.rectangle([vx,y+14,vx+2,y+42],fill=(60,140,70,255)); d.line([vx-1,y+14,vx-1,y+42],fill=OUT); d.line([vx+3,y+14,vx+3,y+42],fill=OUT)
        if k>=op: d.rectangle([0,y-1 if k else 0,w-1,y+28],fill=(30,22,40,220))
    d.rectangle([0,0,w-1,h-1],outline=OUT,width=2)
    return im
def s_B():
    im,g,top=sheet_base('小地圖')
    cw=G(48); x0=G(14); y0=top+G(96)
    for i,r in enumerate(ROUTES):
        x=x0+i*(cw+2); op=OPEN.get(r,0)
        c=mini_cut(r,op).resize((cw,G(240)),Image.NEAREST); g.alpha_composite(c,(x,y0))
    pbox(g,G(16),y0+G(260),G(LW-32),G(90),WHITE,bevel=False)
    tabbar(im,g)
    def t(im):
        head_t(im,top)
        txt(im,L(22),(top+G(62))*U,'每條路線畫成一小張剖面：越下越深越暗，沒去過的蓋黑霧',12,SUBC)
        for i,r in enumerate(ROUTES):
            x=x0+i*(cw+2); ctxt(im,(x+cw//2)*U,(y0)*U-L(22),r,12,INKC)
        txt(im,L(28),(y0+G(272))*U,'森林 ①（勇者在這）',15,INKC); txt(im,L(28),(y0+G(298))*U,'點一層看詳細：怪、素材、往下還要打倒幾隻',12,SUBC)
    im=finish(im,g,[t,lambda i:tab_text(i)])
    x=x0+1*(cw+2); hb=HERO.resize((L(24),L(24)),Image.NEAREST); im.alpha_composite(hb,(x*U+L(12),(y0+G(240)*36//120)*U+L(4)))
    hint(im,150,128,'像一排小小的地層剖面圖')
    return im
pa=phone_frame(s_A()); pb_=phone_frame(s_B())
W=pa.width*2+L(60); H=pa.height+L(100)
sh=Image.new('RGBA',(W,H),(250,246,236,255)); D=ImageDraw.Draw(sh)
D.text((L(20),L(14)),'甲、跟換地方同一套（推薦）',font=F(L(20),True),fill=(63,38,49)); D.text((pa.width+L(40),L(14)),'乙、一排小剖面圖',font=F(L(20),True),fill=(63,38,49))
D.text((L(20),L(44)),'上面選路線，下面一層一層錯開、藤蔓連起來',font=F(L(14)),fill=(120,78,44)); D.text((pa.width+L(40),L(44)),'七條路線並排，各畫成一小張剖面',font=F(L(14)),fill=(120,78,44))
sh.alpha_composite(pa,(L(20),L(80))); sh.alpha_composite(pb_,(pa.width+L(40),L(80)))
sh.convert('RGB').save('/home/claude/k2down/草圖_K2-3_小地圖_第二版.png'); print(sh.size)
