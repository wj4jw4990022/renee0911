# Kenney 風格藤蔓：塞滿 16 格、Q 版、外框 2 格、只用 Kenney 的顏色
from PIL import Image, ImageDraw
O=(63,38,49,255); G1=(120,190,96,255); G2=(60,140,70,255); GL=(170,220,130,255)
def vine_tile():
    # 16×16 一節：中間粗藤（4 格寬）彎一下，左右各一片胖葉子
    t=Image.new('RGBA',(16,16)); d=ImageDraw.Draw(t)
    # 藤（外框 2 格）
    for y in range(16):
        x=6+(1 if 4<=y<12 else 0)
        d.rectangle([x-2,y,x+5,y],fill=O); d.rectangle([x,y,x+3,y],fill=G2); d.point((x+1,y),fill=G1)
    # 左葉（y 2~7）、右葉（y 9~14）
    def leaf(x0,y0,flip):
        d.ellipse([x0,y0,x0+8,y0+6],fill=O)            # 外框 2 格
        d.ellipse([x0+2,y0+2,x0+6,y0+4],fill=G1); d.rectangle([x0+3,y0+2,x0+5,y0+4],fill=G1)
        d.point((x0+3 if not flip else x0+4,y0+2),fill=GL)
    leaf(0,1,False); leaf(7,9,True)
    # 藤再畫一次蓋在葉子接點上
    for y in range(16):
        x=6+(1 if 4<=y<12 else 0); d.rectangle([x,y,x+3,y],fill=G2); d.point((x+1,y),fill=G1)
    return t
if __name__=='__main__':
    t=vine_tile(); col=Image.new('RGBA',(16,64),(101,76,54,255))
    for k in range(4): col.alpha_composite(t,(0,k*16))
    col.resize((16*10,640),Image.NEAREST).save('/tmp/k3/vine.png')
