import json
from PIL import Image, ImageDraw, ImageFont, ImageFilter
s=open('/home/claude/renee0911/js/art.js',encoding='utf-8').read(); A=json.loads(s[s.index('{'):s.rindex('}')+1])
def hx(c): c=c.lstrip('#'); return tuple(int(c[i:i+2],16) for i in (0,2,4))+(255,)
def room(name):
    R=A['room'][name]; im=Image.new('RGBA',(R['w'],R['h'])); px=im.load()
    for i,ch in enumerate(R['px']):
        if ch!=' ': px[i%R['w'],i//R['w']]=hx(R['pal'][A['mch'].index(ch)])
    return im
def emo(name,frame=-1):
    R=A['emo'][name]; w,h,n=R['w'],R['h'],R['n']; im=Image.new('RGBA',(w*n,h)); px=im.load()
    for i,ch in enumerate(R['px']):
        if ch!=' ': px[i%(w*n),i//(w*n)]=hx(A['pal'][A['ch'].index(ch)])
    k=n-1 if frame<0 else frame; return im.crop((k*w,0,(k+1)*w,h))
HERO=Image.open('/home/claude/k3new/t_08_02.png').convert('RGBA'); AG=Image.open('/tmp/k3/agent.png').convert('RGBA')
FP='/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'; FB='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
_fc={}
def F(n,b=False):
    k=(n,b)
    if k not in _fc: _fc[k]=ImageFont.truetype(FB if b else FP,n,index=3)
    return _fc[k]
