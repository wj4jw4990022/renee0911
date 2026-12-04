# 把外框補到 2 格粗（跟旅館一樣）：外框不到 2 格的地方往外加一圈，沒外框的地方加兩圈
import sys, numpy as np
from PIL import Image
O=np.array([63,38,49,255])
def thicken(src,dst):
    a=np.array(Image.open(src).convert('RGBA')).astype(int)
    a=np.pad(a,((2,2),(2,2),(0,0)))
    op=a[...,3]>0
    dk=op&(np.abs(a[...,:3]-O[:3]).sum(-1)<10)
    H,W=op.shape; add=np.zeros_like(op)
    for dy,dx in [(0,1),(0,-1),(1,0),(-1,0)]:
        for y in range(H):
            for x in range(W):
                if op[y,x]: continue
                y1,x1=y+dy,x+dx
                if not(0<=y1<H and 0<=x1<W) or not op[y1,x1]: continue
                n=0;yy,xx=y1,x1
                while 0<=yy<H and 0<=xx<W and dk[yy,xx] and n<2: n+=1;yy+=dy;xx+=dx
                if n<2:
                    add[y,x]=True
                    if n==0 and 0<=y-dy<H and 0<=x-dx<W and not op[y-dy,x-dx]: add[y-dy,x-dx]=True
    a[add]=O
    im=Image.fromarray(a.astype('uint8'),'RGBA'); im=im.crop(im.getbbox()); im.save(dst); return im.size
for i in range(1,len(sys.argv),2): print(sys.argv[i],thicken(sys.argv[i],sys.argv[i+1]))
