# （已改用 tools/item_icons.py，這支留作舊圖紀錄）三階強化卷軸圖示（E1-5，方絢 12/22）：16×16、外框 2 格。用法：python3 tools/scroll_icons.py <輸出資料夾>，再把 png 轉成 base64 放進 js/loot.js MAT_IMG 的 s0、s1、s2
import sys
from PIL import Image
O='3f2631'
def tidy(cells):  # 內容格 -> 自動描 2 格外框
    im=Image.new('RGBA',(16,16),(0,0,0,0)); 
    h=lambda c:tuple(int(c[i:i+2],16) for i in(0,2,4))+(255,)
    for (x,y) in cells:
        for dx in range(-2,3):
            for dy in range(-2,3):
                if abs(dx)+abs(dy)<=3 and 0<=x+dx<16 and 0<=y+dy<16 : im.putpixel((x+dx,y+dy),h(O))
    for (x,y),c in cells.items(): im.putpixel((x,y),h(c))
    return im
def art(rows,pal):
    return tidy({(x+2,y+2):pal[c] for y,r in enumerate(rows) for x,c in enumerate(r) if c!='.'})
P={'p':'f7c282','q':'eaa56c','w':'ffffff','o':O,'b':'bd6c4a','B':'8a4a34',
   's':'c0cbdc','S':'8b9bb4','c':'0098dc','C':'00cdf9','g':'ffc825','G':'ed8a2a','r':'e84537','R':'a32638','y':'ffeb57','D':'124e89','k':'fff6e8','K':'e6d3b0'}
# 初階：小小一捲，咖啡色木軸、一條麻繩
A=['............','............','.bb......bb.','.bBppppppbB.','.bBpwppbpbB.','.bBpwppbpbB.','.bBppppbpbB.','.bBppppbpbB.','.bBqqqqqqbB.','.bb......bb.','............','............']
A[3]='.bBppppbpbB.';A[8]='.bBqqqqbqbB.'
# 中階：滿格、銀軸、藍紙、中間白菱形
B=['ss........ss','sSccccccccsS','sScwccccccsS','sSccckkcccsS','sScckkkkccsS','sSckkkkkkcsS','sSckkkkkkcsS','sScckkkkccsS','sSccckkcccsS','sSccccccccsS','sSDDDDDDDDsS','ss........ss']
# 高階：金軸、紅紙、中間大金星
C=['gg........gg','gGrrrrrrrrgG','gGrwrrrrrrgG','gGrrryyrrrgG','gGrrryyrrrgG','gGryyyyyyrgG','gGrryyyyrrgG','gGrryyyyrrgG','gGryyrryyrgG','gGrrrrrrrrgG','gGRRRRRRRRgG','gg........gg']
if __name__=='__main__':
    for i,x in enumerate((A,B,C)): art(x,P).save(f'{sys.argv[1]}/s{i}.png')
