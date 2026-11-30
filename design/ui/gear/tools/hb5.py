exec(open('/tmp/ic/hb2.py').read().split('render([')[0])
def C(plate):
    top=["................","................","................","................",".....kkkkkk.....",]
    rows=[
    ".kkkkw"+plate[0]+"qkkkk.",
    "kaaakp"+plate[1]+"qkaaak",
    "kaaakp"+plate[2]+"qkaabk",
    "kbbbkp"+plate[3]+"qkbbck",
    "kcccckqqqrkkkckk",
    ".kkkkkkkkkkkkcbk",
    "...........kbkck",
    "..........kbk.kck",
    ".........kbk...kk",
    ".........kk......",
    "................"]
    return [r[:16].ljust(16,'.') for r in top+rows]
C1=C(["oppo","pppp","pppp","oppo"])   # 四角鉚釘，沒刻紋
C2=C(["ppop","pokp","pkop","popp"])   # 斜紋
C3=C(["oppo","pkkp","pkkp","oppo"])   # 鉚釘+中間方印
render([('C1 原色',mk(C1)),('C1 紅',mk(C1,AB['cri'])),('C2 原色',mk(C2)),('C2 紅',mk(C2,AB['cri'])),('C3 原色',mk(C3)),('C3 紅',mk(C3,AB['cri']))],'/tmp/sk/headband5.png')
