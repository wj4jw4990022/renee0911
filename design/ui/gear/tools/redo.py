import json
exec(open('/tmp/ic/v4.py').read().split("def top2")[0])
N={
'gloveA':["................","................","....kk.kk.kk....","...kabkabkabk...","...kabkabkabk...","...kabkabkabk...",".kkkaaaaaaaabk..","kabkaaaaaaaabk..","kaaaaaaaaaaabk..",".kaaaaaaaaaabk..","..kaaaaaaaabk...","...kddddddddk...","...kddddddddk...","....kkkkkkkk....","................","................"],
'gloveB':["................","................","................","....kkkkkkk.....","...kaaaaaaabk...","...kakakakabk...","...kaaaaaaabk...",".kkkaaaaaaabk...","kaabkaaaaaabk...","kaaaaaaaaaabk...",".kaaaaaaaabk....","..kddddddddk....","..kddddddddk....","...kkkkkkkk.....","................","................"],
'quiverC':["....kk.kk.kk....","...kwwkwwkwwk...","...kkrkkrkkrk...","...kkkkkkkkkk...","...kddddddddk...","....kaaaaabk....","....kawaaabk....","....kaaaaabk....","....kddddddk....","....kaaaaabk....","....kaaaaabk....","....kaaaaabk....",".....kaaabk.....","......kkk.......","................","................"],
'quiverD':["...........kk...","..........kwwk..",".........kwwkkk.","........kkkkwwk.",".......kkaabkk..","......kaaabk....",".....kdaabk.....","....kaddbk......","...kaaadk.......","..kaaabk........",".kaaabk.........",".kbbbk..........","..kkk...........","................","................","................"],
'quiverA':["................",".....k.k.k......","....kwkwkwk.....","....kwkwkwk.....",".....krkrk......","...kkkkkkkkk....","...kbaaaaabk....","...kdddddddk....","...kaaaaaabk....","...kawaaaabk....","...kaaaaaabk....","...kaaaaaabk....","...kdddddddk....","....kaaaabk.....",".....kkkkk......","................"],
'quiverB':["............kk..","...........kwwk.","..........kwwkk.",".........kkrkwk.","........kaabkk..",".......kaabk....","......kddbk.....",".....kaddk......","....kaabk.......","...kaabk........","..kaabk.........",".kbbk...........",".kkk............","................","................","................"],
}
for n,g in N.items():
    for r in g: assert len(r)==16,(n,r,len(r))
pal=lambda c:{'k':K,'a':c[0],'b':c[1],'c':c[2],'d':c[2],'w':'#ffffff','r':'#763b36'}
out=[{'n':n,'g':[thick(fromT(g,pal(LEA))), thick(fromT(g,pal(AB['cri']))), thick(fromT(g,pal(AB['eva'])))]} for n,g in N.items()]
json.dump(out,open('/tmp/ic/redo.json','w'))
from PIL import Image, ImageDraw
S=8; o=Image.new('RGB',(3*150+20,6*150+10),'#f0e2c4'); dr=ImageDraw.Draw(o)
for i,it in enumerate(out):
    for j,g in enumerate(it['g']):
        x0=20+j*150; y0=10+i*150; dr.rectangle([x0-6,y0-6,x0+16*S+6,y0+16*S+6],outline='#3f2631',width=4,fill='#fff8e8')
        for y,r in enumerate(g):
            for x,c in enumerate(r):
                if c: dr.rectangle([x0+x*S,y0+y*S,x0+x*S+S-1,y0+y*S+S-1],fill=c)
o.save('/tmp/sk/redo.png')
