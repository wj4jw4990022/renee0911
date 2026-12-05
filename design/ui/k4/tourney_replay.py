from PIL import Image, ImageDraw, ImageFont
import random
F = lambda s: ImageFont.truetype('/tmp/full.ttf', s)
OL='#3f2631'; CREAM='#f4e4c1'; PAPER='#fff6e0'; BG='#2a1f2b'; GOLD='#d8a02e'; GREEN='#4f9a4f'; RED='#c0563f'; GREY='#8a7a80'; BLUE='#3f6ea0'
W,H = 420, 760; GAP=40; TOP=150
img = Image.new('RGB', (W*3+GAP*4, H+TOP+60), '#efe6d6'); d = ImageDraw.Draw(img)
hero = Image.open('/tmp/sk/hero.png').convert('RGBA').resize((48,48), Image.NEAREST)
def box(x0,y0,x1,y1,fill,ol=OL,w=4,r=10): d.rounded_rectangle((x0,y0,x1,y1), r, fill=fill, outline=ol, width=w)
def ctext(cx,y,t,s,fill=OL): f=F(s); w=d.textlength(t,font=f); d.text((cx-w/2,y),t,font=f,fill=fill)
def face(x,y,col):
    box(x,y,x+52,y+52,col,r=8); img.paste(hero,(x+2,y+2),hero)
d.text((GAP, 24), '草圖 K4-6a 補：武鬥大會重播（你不在時照樣比，回來一場一場看）', font=F(30), fill=OL)
d.text((GAP, 72), '回來時跳這張卡；可以一場一場翻開，或直接看結果。翻開時阿雷在旁邊說一句。', font=F(22), fill='#5a4650')
labs=['① 剛回來：三場都蓋著','② 一場一場翻：第一場勝，翻第二場','③ 全部翻完：揭曉名次']
rows=[('八強','銀月的','米拉',True),('四強','金獅的','雷恩',True),('決賽','','黑熊',False)]
for k in range(3):
    X = GAP + k*(W+GAP); Y = TOP
    ctext(X+W/2, Y-6-30, labs[k], 22)
    box(X, Y, X+W, Y+H, BG, r=18)
    # card
    cx0,cy0,cx1 = X+18, Y+40, X+W-18
    box(cx0, cy0, cx1, Y+H-40, CREAM)
    ctext(X+W/2, cy0+16, '第 3 年武鬥大會．重播', 26)
    # header
    if k<2:
        box(cx0+20, cy0+60, cx1-20, cy0+150, PAPER)
        ctext(X+W/2, cy0+78, '你不在的時候，阿雷照樣比完了', 22)
        ctext(X+W/2, cy0+110, '結果還沒看——要一場一場看嗎？' if k==0 else '第一場：贏了！要看下一場嗎？', 20, '#5a4650')
    else:
        box(cx0+20, cy0+60, cx1-20, cy0+150, '#fbe9b0')
        # medal
        d.ellipse((cx0+40, cy0+75, cx0+100, cy0+135), fill='#c9ccd6', outline=OL, width=4); ctext(cx0+70, cy0+90, '2', 26)
        ctext(X+W/2+30, cy0+82, '阿雷拿下亞軍', 30)
        ctext(X+W/2+30, cy0+120, '決賽輸給黑熊', 20, '#5a4650')
    # rows
    for i,(rn,ag,nm,win) in enumerate(rows):
        ry = cy0+170+i*100
        shown = (k==2) or (k==1 and i==0)
        cur = (k==1 and i==1)
        box(cx0+20, ry, cx1-20, ry+86, PAPER if (shown or cur) else '#d9c8a8', w=4 if not cur else 5, ol=OL if not cur else GOLD)
        ctext(cx0+56, ry+32, rn, 20)
        face(cx0+86, ry+17, '#e8d0a0')
        ctext(cx0+162, ry+30, 'VS', 22, RED)
        if shown or cur:
            face(cx0+192, ry+17, '#b8c8e0' if ag=='銀月的' else '#f0c080' if ag=='金獅的' else '#c8b8a0')
            d.text((cx0+252, ry+12), ag or '外地', font=F(16), fill='#5a4650'); d.text((cx0+252, ry+38), nm, font=F(22), fill=OL)
        else:
            box(cx0+192, ry+17, cx0+244, ry+69, '#a8977a', r=8); ctext(cx0+218, ry+24, '？', 30, PAPER)
            d.text((cx0+252, ry+28), '？？？', font=F(22), fill=GREY)
        if shown:
            col = GREEN if win else RED
            d.ellipse((cx1-72, ry+21, cx1-30, ry+63), fill=col, outline=OL, width=3); ctext(cx1-51, ry+27, '勝' if win else '敗', 24, '#ffffff')
    # bubble
    if k>=1:
        by = cy0+480
        box(cx0+20, by, cx1-20, by+70, '#ffffff', r=14)
        ctext(X+W/2, by+12, '阿雷：「米拉的劍好快……' if k==1 else '阿雷：「黑熊那一拳好重……', 20); ctext(X+W/2, by+40, '但我比較會躲！」' if k==1 else '明年一定贏回來。」', 20)
    # buttons
    by = Y+H-40-90
    if k==0:
        box(cx0+20, by, X+W/2-8, by+60, GOLD); ctext((cx0+20+X+W/2-8)/2, by+16, '一場一場看', 22)
        box(X+W/2+8, by, cx1-20, by+60, PAPER); ctext((X+W/2+8+cx1-20)/2, by+16, '直接看結果', 22)
    elif k==1:
        box(cx0+20, by, X+W/2-8, by+60, GOLD); ctext((cx0+20+X+W/2-8)/2, by+16, '翻開這場', 22)
        box(X+W/2+8, by, cx1-20, by+60, PAPER); ctext((X+W/2+8+cx1-20)/2, by+16, '直接看結果', 22)
    else:
        box(cx0+20, by, cx1-20, by+60, PAPER); ctext(X+W/2, by+16, '名聲 +35　獎金 +260　收起', 22)
img.save('/home/claude/sketch/草圖_K4-6a補_武鬥大會重播.png')
print(img.size)
