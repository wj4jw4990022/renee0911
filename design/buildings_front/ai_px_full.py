import sys, os, numpy as np
SRANGE=tuple(map(int,os.environ.get('SRANGE','140,340').split(',')))
from PIL import Image
from collections import deque
def load(p):
    im=Image.open(p).convert('RGBA'); a=np.array(im).astype(np.int32)
    # 背景：從四邊 flood fill 接近白色（或透明）的區域
    H,W=a.shape[:2]
    rgb=a[...,:3]; alpha=a[...,3]
    near=((rgb.min(axis=2)>225)&(np.abs(rgb.max(axis=2)-rgb.min(axis=2))<25))|(alpha<20)
    bg=np.zeros((H,W),bool); q=deque()
    for x in range(W):
        for y in (0,H-1):
            if near[y,x] and not bg[y,x]: bg[y,x]=1; q.append((y,x))
    for y in range(H):
        for x in (0,W-1):
            if near[y,x] and not bg[y,x]: bg[y,x]=1; q.append((y,x))
    while q:
        y,x=q.popleft()
        for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
            ny,nx=y+dy,x+dx
            if 0<=ny<H and 0<=nx<W and near[ny,nx] and not bg[ny,nx]: bg[ny,nx]=1; q.append((ny,nx))
    bg|=(alpha<20)
    return rgb, bg
def cell(rgb,bg):
    ys,xs=np.where(~bg); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    sub=rgb[y0:y1,x0:x1].astype(float); m=~bg[y0:y1,x0:x1]
    best=None
    # 找格子大小：讓每格內部顏色最一致
    g=sub.mean(axis=2)
    for s10 in range(SRANGE[0],SRANGE[1],2):
        s=s10/10
        for off in np.arange(0,s,s/6):
            xs_=np.arange(off+s/2,sub.shape[1],s).astype(int); ys_=np.arange(off+s/2,sub.shape[0],s).astype(int)
            xs_=xs_[xs_<sub.shape[1]]; ys_=ys_[ys_<sub.shape[0]]
            if len(xs_)<8: continue
            # 抽樣：格中心和格內偏 1/4 處顏色差
            d1=np.abs(g[np.ix_(ys_,xs_)]-g[np.ix_(np.clip(ys_+int(s/4),0,sub.shape[0]-1),np.clip(xs_+int(s/4),0,sub.shape[1]-1))]).mean()
            d2=np.abs(g[np.ix_(ys_,xs_)]-g[np.ix_(np.clip(ys_-int(s/4),0,sub.shape[0]-1),np.clip(xs_-int(s/4),0,sub.shape[1]-1))]).mean()
            sc=d1+d2
            if best is None or sc<best[0]: best=(sc,s,off)
    return best,(y0,y1,x0,x1)
SCALE=1.0
def native(path,out):
    rgb,bg=load(path); best,(y0,y1,x0,x1)=cell(rgb,bg); _,s,off=best
    s=s/SCALE
    sub=rgb[y0:y1,x0:x1]; m=~bg[y0:y1,x0:x1]
    nx=int(np.ceil((sub.shape[1]-off)/s)); ny=int(np.ceil((sub.shape[0]-off)/s))
    outa=np.zeros((ny,nx,4),np.uint8)
    for j in range(ny):
        for i in range(nx):
            ya=int(off+j*s+s*.3); yb=int(off+j*s+s*.7); xa=int(off+i*s+s*.3); xb=int(off+i*s+s*.7)
            ya=max(0,ya); xa=max(0,xa); yb=min(sub.shape[0],max(yb,ya+1)); xb=min(sub.shape[1],max(xb,xa+1))
            mm=m[ya:yb,xa:xb]
            if mm.size==0 or mm.mean()<.5: continue
            px=sub[ya:yb,xa:xb][mm]; outa[j,i,:3]=np.median(px,axis=0); outa[j,i,3]=255
    im=Image.fromarray(outa,'RGBA')
    # 顏色整理：量化成 ≤16 色，深色外框統一成 #3f2631
    rgbim=im.convert('RGB').quantize(colors=48,method=Image.Quantize.MAXCOVERAGE).convert('RGB')
    arr=np.array(rgbim); a=outa[...,3]
    dark=arr.sum(axis=2)<190; arr[dark]=(63,38,49)
    # 外圍補一圈 1 格外框
    if SCALE!=1.0:
        A_=a>0; edge=np.zeros_like(A_)
        edge[1:,:]|=A_[1:,:]&~A_[:-1,:]; edge[:-1,:]|=A_[:-1,:]&~A_[1:,:]; edge[:,1:]|=A_[:,1:]&~A_[:,:-1]; edge[:,:-1]|=A_[:,:-1]&~A_[:,1:]
        arr[edge]=(63,38,49)
    res=np.dstack([arr,a]).astype(np.uint8); Image.fromarray(res,'RGBA').save(out)
    print(path.split('/')[-1],'cell',round(s,2),'native',nx,ny)
import os
SCALE=float(os.environ.get('PX_SCALE','1'))
for p,o in zip(sys.argv[1::2],sys.argv[2::2]): native(p,o)
