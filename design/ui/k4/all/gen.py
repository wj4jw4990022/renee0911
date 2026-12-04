# K4 全部介面草圖：一頁看完所有畫面（照遊戲畫風：粗外框、Q 版、胖短）
import json, re, base64, io
from PIL import Image
R='/home/claude/renee0911/'
s=open(R+'js/art.js',encoding='utf-8').read(); ART=json.loads(s[s.index('{'):s.rindex('}')+1])
ls=open(R+'js/loot.js',encoding='utf-8').read(); MAT=json.loads(re.search(r'const MAT_IMG = (\{.*?\});',ls).group(1))
def b64(p,mime): return f'data:{mime};base64,'+base64.b64encode(open(p,'rb').read()).decode()
D='/home/claude/k4all/'
MAP=b64(D+'map.jpg','image/jpeg'); OFFICE=b64(D+'office.jpg','image/jpeg')
HERO=b64(D+'hero.png','image/png'); AGENT=b64(D+'agent.png','image/png')
MON={k:b64(D+f'm_{k}.png','image/png') for k in ['z0a','z0b','z1a']}
def IC(n,sz=26):
    u=ART['ui'].get(n)
    return f'<img class="pi" src="{u[2]}" style="width:{sz}px;height:{sz}px">' if u else ''
def EQ(n,sz=40): return f'<img class="pi" src="{ART["equrl"][n]}" style="width:{sz}px;height:{sz}px">'
def M(k,sz=30): return f'<img class="pi" src="{MAT[k]}" style="width:{sz}px;height:{sz}px">'
def SP(src,sz=40,bg='#ffd6aa'): return f'<span class="face" style="width:{sz}px;height:{sz}px;background:{bg}"><img class="pi" src="{src}" style="width:{sz-8}px;height:{sz-8}px"></span>'

# 書籤圖示（畫素 SVG）
ICONS={
'he':["...####....","..#yyyy#...","..#ysys#...","..#yyyy#...","...####....","..#rrrr#...",".#rrrrrr#..",".#rrrrrr#..",".########.."],
'case':[".########.",".#wwwwww#.",".#w####w#.",".#wwwwww#.",".#w###ww#.",".#wwwwww#.",".#w####w#.",".#wwwwww#.",".########."],
'office':["....##....","...#rr#...","..#rrrr#..",".#rrrrrr#.","##########",".#wwwwww#.",".#ww##ww#.",".#ww#bw#..",".########."],
'store':["##########","#bbbbbbbb#","##########","#bbb##bbb#","#bbb##bbb#","#bbbbbbbb#","#bbbbbbbb#","##########"],
}
def svgicon(name,col,bg,k=2):
    rows=ICONS[name]; w=max(len(r) for r in rows); h=len(rows); out=[]
    cm={'#':'#3f2631','s':'#3f2631'}
    for j,r in enumerate(rows):
        for i,ch in enumerate(r):
            if ch=='.': continue
            c=cm.get(ch, col if ch in 'yrb' else bg)
            out.append(f'<rect x="{i}" y="{j}" width="1" height="1" fill="{c}"/>')
    return f'<svg viewBox="0 0 {w} {h}" width="{w*k}" height="{h*k}" shape-rendering="crispEdges">{"".join(out)}</svg>'
TABS=[('勇者','he','#b0704a'),('案子','case','#4a6a8a'),('事務所','office','#c98a1c'),('倉庫','store','#3c8c46')]
def tabbar(active=None):
    t=''
    for n,ic,c in TABS:
        on=n==active
        t+=f'<div class="tab{" on" if on else ""}" style="{"background:"+c if on else ""}">{svgicon(ic,"#e2d2aa" if on else c,"#e2d2aa" if on else "#fff6e8")}<b>{n}</b></div>'
    return f'<div class="tabbar">{t}</div>'
def hud(dim=False):
    return f'''<div class="hud">
  <div class="pb plate">{SP(AGENT,40,"#ffec96")}<div><b>春 3 月 12 日</b><br><span class="gold">{IC("金幣",14)} 1,240</span>　<span class="mu">晴・下午</span></div></div>
  <div class="hbtn pb">{IC("設定",24)}</div><div class="hbtn pb y">{IC("鈴鐺",24)}<i class="badge">3</i></div>
  <div class="pb sub"><i class="dot"></i>勇者：森林 ①・打蘑菇怪</div></div>'''
def strip():
    return f'<div class="pb strip">{SP(HERO,32)}<span><span class="gold2">阿雷：</span>老闆，今天蘑菇怪特別多耶！</span><i class="rdot"></i>▲</div>'
def nav(): return '<div class="nav"><div class="pb nb">◀ 回村子</div><div class="pb nb">小地圖 ▶</div></div>'
def sheet(tab,color,subtabs,act,body,top=170,title_extra=''):
    st=''.join(f'<span class="st{" on" if s==act else ""}" style="{"background:"+color if s==act else ""}">{s}</span>' for s in subtabs)
    return f'''<div class="dim"></div><div class="sheet" style="top:{top}px"><div class="grab"></div>
<div class="shead"><span class="pb tag" style="background:{color}">{tab}</span>{title_extra}<span class="pb x">×</span></div>
<div class="subs">{st}</div><div class="sbody">{body}</div></div>'''
def phone(inner,bg=MAP,cls=''):
    return f'<div class="phone {cls}" style="background-image:url({bg})"><div class="island"></div>{inner}</div>'
def card(html,cls=''): return f'<div class="pb card {cls}">{html}</div>'
def rows(items):
    return '<div class="rows">'+''.join(f'<div class="r"><span class="k">{k}</span><span class="v">{v}</span></div>' for k,v in items)+'</div>'
def bar(n,tot=10,col='#78be60'):
    return '<span class="bar">'+''.join(f'<i style="background:{col if i<n else "#e2d2aa"}"></i>' for i in range(tot))+'</span>'
def btn(t,kind='',extra=''): return f'<span class="pb btn {kind}" {extra}>{t}</span>'
def chip(t,c='#e2d2aa',fg='#3f2631'): return f'<span class="chip" style="background:{c};color:{fg}">{t}</span>'
def note(t): return f'<div class="note">{t}</div>'

SCREENS=[]   # (群組, 名稱, 說明, html)
def add(g,n,d,h): SCREENS.append((g,n,d,h))

# ================= 常駐與地圖 =================
add('一、地圖上（常駐）','平常','地圖滿版、鏡頭跟著他；上面資訊列、下面對話條＋書籤',
 phone(hud()+'<div class="tagred" style="top:420px;left:150px">點他 → 選單</div>'+nav()+strip()+tabbar()))
menu=f'''<div class="pop pb" style="left:58px;top:250px;width:276px">
<div class="pophead">{SP(HERO,34)}<b>阿雷</b><span class="mu sm">　森林 ①・打怪中</span></div>
<div class="g2">{btn(IC("往上",18)+" 撤退回村")}{btn(IC("快轉",18)+" 換一格")}{btn(IC("休息",18)+" 休息一下")}{btn(IC("說話",18)+" 加油！")}</div>
<div class="lab">戰術方針</div><div class="seg">{chip("保守一點")}{chip("照你的習慣","#fac846")}{chip("拚一點")}</div>
<div class="lab">明天</div><div class="g2">{btn("去哪一格 ▾")}{btn("採集日")}</div>
<div class="lab">一起</div><div class="g2">{btn(IC("互動",18)+" 陪他去…")}{btn(IC("心願",18)+" 聊心事")}{btn("拍拍肩")}{btn("看檔案 ›")}</div>
<div class="mu sm" style="margin-top:6px">交情解鎖的動作會慢慢多（拍拍肩、一起散步、慶功宴…）</div></div>'''
add('一、地圖上（常駐）','點勇者的選單','給指示、戰術方針、去哪一格、採集日、陪他、聊心事、交情動作',
 phone(hud()+menu+nav()+strip()+tabbar()))
cells=''
zones=[('草原',['草原入口','草原平地','茂林草原','草原深處'],4),('森林',['森林入口','①','②','深處'],2),('荒地',['荒地入口','①','②','深處'],1),('王都→',['礦坑','海岸','雪山','魔王城'],0)]
for z,cs,op in zones:
    cells+=f'<div class="zrow"><b class="zn">{z}</b>'+''.join(f'<span class="pb cell{" lock" if i>=op else ""}">{c if i<op else "？"}</span>' for i,c in enumerate(cs))+'</div>'
mini=sheet('小地圖','#7fa6c9',['地圖','怪物圖鑑'],'地圖',
 card(cells+'<div class="mu sm">點一格：出什麼怪、素材、據點、安全點；鎖住的寫還要打倒幾隻</div>')+
 card(f'<b>茂林草原</b>　{chip("勇者在這裡","#78be60","#fff")}<div class="mono">{IC("危險",16)} 建議戰力 120　｜　往下一格：再打倒 34 隻</div><div class="mono">怪：{"".join(f"<img class=pi src={MON[k]} style=width:28px>" for k in MON)}　素材：{M("0_0",22)}{M("0_2",22)}{M("0_3",22)}</div>'),top=120)
add('一、地圖上（常駐）','小地圖','28 格、開放進度、每格的怪和素材；怪物圖鑑也在這',phone(mini+tabbar()))
todo=f'''<div class="dim"></div><div class="pop pb" style="left:16px;right:16px;top:118px">
<div class="pophead">{IC("鈴鐺",22)}<b>等你處理的事</b></div>
{card(f"{chip('等你','#de4646','#fff')} 阿雷在事務所等你：想談出勤獎金 ›")}
{card(f"{chip('案子','#4a6a8a','#fff')} 跑業務帶回：商會「護送商隊到礁岩灘」，3 天內決定 ›")}
{card(f"{chip('約定','#c98a1c','#fff')} 「陪他去看星星」還剩 2 天 ›")}
{card(f"{chip('助理','#3c8c46','#fff')} 下個月是武鬥大會報名，要報嗎？ ›")}
{card(f"{chip('施工','#9696a0','#fff')} 訓練室 2 級蓋好了 ›")}</div>'''
add('一、地圖上（常駐）','待辦（右上鈴鐺）','點一件直接跳到那件事',phone(hud()+todo+tabbar()))
log=sheet('紀錄','#9696a0',['對話','動態','信'],'動態',
 '<div class="dayh">— 春 3 月 12 日 —</div>'+card('下午　阿雷在茂林草原打倒精英稻草人王！撿到金穗稻草')+card('上午　經過上次差點回不來，阿雷變得謹慎多了')+card('早上　助理把 9 個野豬皮搬去裁縫店')+'<div class="dayh">— 春 3 月 11 日 —</div>'+card('晚上　阿雷跟鐵匠老陳在酒館喝了一杯（交情：朋友）')+
 note('分三類：對話（他說的、你回的；大事收成一張卡）／動態（發生了什麼）／信（前代勇者、老家寄來的）'),top=150)
add('一、地圖上（常駐）','紀錄（點對話條）','對話、動態、信都在這',phone(hud()+log+tabbar()))
away=f'''<div class="dim" style="background:rgba(30,18,12,.55)"></div><div class="pop pb" style="left:14px;right:14px;top:96px;bottom:110px">
<div class="pophead"><b style="font-size:19px">你不在的這 4 天</b></div>
{card(f"{SP(HERO,34)} 阿雷：「老闆你終於回來了！這幾天我都乖乖休息喔。」")}
<div class="lab">他的生活</div>{card("放假 2 天、跟鐵匠老陳喝酒、照顧馬　｜　看起來很有精神")}
<div class="lab">帶回的案子（挑一件）</div>{card("商會：護送商隊到礁岩灘　5 天・危險中・報酬 900　"+btn("看看","y"))}
<div class="lab">他想接的任務（你決定，過期作廢）</div>{card("公會：茂林草原 討伐野豬 20 隻　"+btn("讓他接")+btn("不要"))}
<div class="lab">其他</div>{card("收支 +320　｜　相簿多 1 張　｜　武鬥大會重播 "+btn("▶ 看"))}</div>'''
add('一、地圖上（常駐）','你不在的這段時間','回來時先打招呼，再看這張卡片',phone(away))
setting=sheet('設定','#9696a0',['遊戲','畫面','聲音','存檔'],'遊戲',
 card(rows([('關掉時照樣過日子','<span class="sw on">開</span>　（單機版才有，線上版一定照走）'),('遊戲速度','一天約 130 秒'),('助理提醒','武鬥大會、拍賣會、生日… 逐項勾'),('文字大小','跟著螢幕寬度放大（已定）')]))+card(rows([('存檔','自動存　｜　匯出、匯入'),('版本','v18.57')])),top=150)
add('一、地圖上（常駐）','設定（右上齒輪）','不常用，放齒輪裡',phone(hud()+setting+tabbar()))
agentp=sheet('你','#c85a8c',['資料','出身與種族','你的紀錄'],'資料',
 card(f'<div class="hero">{SP(AGENT,84,"#ffec96")}<div><b class="big">莉亞</b><br><span class="mu">精靈・經紀人・經營第 6 年</span><br><span class="mu">出身：商人之家（談報酬較容易）</span></div></div>')+
 card(rows([('事務所','地方名經紀（第 4 級）'),('送走的勇者','1 位'),('最久的搭檔','鐵牛（7 年）'),('你常說的話','「先問你有沒有受傷」')])),top=150)
add('一、地圖上（常駐）','經紀人資料（點左上頭像）','你自己：種族、出身、紀錄',phone(hud()+agentp+tabbar()))

# ================= 勇者 =================
C1='#b0704a'; ST1=['檔案','裝備與寶物','人際','相簿','約定本']
def p1(act,body): return phone(hud()+sheet('勇者',C1,ST1,act,body,title_extra='<span class="mu" style="margin-left:8px">阿雷</span>')+tabbar('勇者'))
add('二、勇者','檔案','身體看得到、心裡只寫一句；稱號、錢包也在這',p1('檔案',
 card(f'<div class="hero">{SP(HERO,72)}<div><b class="big">阿雷</b>　{chip("精英獵人","#fac846")}<br><span class="mu">人類・劍士・Lv 12・24 歲・簽約第 2 年</span><br>{IC("金幣",14)} 他的錢包 <b>2,310</b></div></div>')+
 card(rows([('體力',bar(7)),('健康',bar(9,10,'#5ca0e8')),('傷病','沒事')]))+
 card(rows([('最近','看起來很開心'),('他怎麼看你','他覺得你還算可靠'),('個性','認真（主）・好勝（副）'),('內在','比較外向・？・？'),('特點','天生好運'),('人生目標','他說：置產家'),('在乎的事','美食・？')]))))
slots=''.join(f'<div class="pb slot">{EQ(n,38)}<span class="sm">{t}</span></div>' for n,t in [('sword1','武器 +3'),('armor1','衣服'),('armor0','護額'),('armor2','手套'),('armor3','鞋子'),('staff0','副手'),('dagger0','戒指')])
add('二、勇者','裝備與寶物','裝備是他的；寶物從寶物庫借 3 個',p1('裝備與寶物',
 card('<div class="lab">裝備（7 格，點一格看詳細、強化、換）</div><div class="slots">'+slots+'</div>')+
 card(f'<div class="lab">帶著的寶物（3 格，在村子裡才能換）</div><div class="slots">{"".join(f"<div class=\'pb slot\'>{IC(n,30)}<span class=sm>{t}</span></div>" for n,t in [("寶物","四葉幸運草 2 級"),("寶物","旅人的指南針"),("加號","空")])}</div><div class="mu sm">他說：「想帶那個月光項鍊…」</div>')+
 card(rows([('戰力','128'),('能力','點開看九種能力')]))))
add('二、勇者','人際','村民交情、戀人、戰鬥夥伴、馬',p1('人際',
 card(rows([('鐵匠老陳',chip('好朋友','#78be60','#fff')+' 矮人'),('酒館的米娜',chip('朋友','#badaf6')+' 有點在意'),('銀月的凱',chip('朋友','#badaf6')+' 戰鬥夥伴'),('金獅的雷恩',chip('勁敵','#de4646','#fff'))]))+
 card('<div class="lab">戰鬥夥伴（一起出任務）</div>'+rows([('銀月的凱','弓手・冷卻中 2 天'),('獵人塔克','可以叫')]))+
 card(f'<div class="lab">馬</div>{IC("照顧",20)} 栗子　{chip("默契")}　送給他的，飼料事務所付')))
add('二、勇者','相簿','只記重要時刻（你也入鏡）',p1('相簿',
 '<div class="album">'+''.join(f'<div class="pb photo"><div class="ph" style="background-image:url({MAP})"></div><span class="sm">{t}</span></div>' for t in ['第一次打倒精英怪','簽約那天','武鬥大會四強','他回憶的那場雨'])+'</div>'))
add('二、勇者','約定本','你答應過的事、剩多久、做到沒',p1('約定本',
 card(rows([('陪他去看星星',chip('剩 2 天','#fac846')),('這季不排雪山',chip('剩 1 季','#badaf6')),('出勤獎金四成',chip('一直有效','#e2d2aa')),('幫他存到買房的錢',chip('進行中','#e2d2aa')),('上個月放三天假',chip('做到了','#78be60','#fff'))]))+note('他心裡怎麼想不顯示；快到期他會用小事提醒你')))

# ================= 案子 =================
C2='#4a6a8a'; ST2=['委託','排程','跑業務','案件簿']
def p2(act,body): return phone(hud()+sheet('案子',C2,ST2,act,body)+tabbar('案子'))
def qcard(src,title,meta,act=''): return card(f'{chip(src,"#badaf6")} <b>{title}</b><div class="mu sm">{meta}</div>{act}')
add('三、案子','委託','公會板＋各據點的板子；幫他接',p2('委託',
 '<div class="seg">'+chip('公會','#4a6a8a','#fff')+chip('獵人小屋')+chip('綠洲營地')+'</div>'+
 qcard('公會','茂林草原：討伐野豬 20 隻','限時 3 天・危險低・報酬 260（五五分）',btn('幫他接','y'))+
 qcard('公會','草原深處：採集止血草 15','不限時・危險低・報酬 180',btn('幫他接','y'))+
 qcard('困難','森林深處：精英毒蜘蛛女王','限時 5 天・危險高・報酬 1,400',btn('幫他接','y'))))
cal=''.join(f'<div class="pb mon{" now" if m==5 else ""}"><b>{m} 月</b><span class="sm">{e}</span></div>' for m,e in [(1,''),(2,'商會案完成'),(3,''),(4,'他的生日'),(5,'賽馬・拜訪商會'),(6,'約定：看星星'),(7,'武鬥大會報名'),(8,'護送商隊'),(9,'武鬥大會'),(10,'簽約紀念日'),(11,'拍賣會・大賞'),(12,'合約到期')])
add('三、案子','排程','最上面選三種模式；下面一年 12 格',p2('排程',
 '<div class="seg">'+chip('由我安排')+chip('先問我','#4a6a8a','#fff')+chip('放手')+'</div>'+f'<div class="cal">{cal}</div>'+card('<b>5 月</b>・賽馬大會（他和「栗子」要參加嗎？）　・你：拜訪商會，還有 2 天')))
objs=''.join(f'<div class="pb obj"><b>{n}</b>{bar(l,5,"#c98a1c")}<span class="sm mu">{t}</span></div>' for n,l,t in [('公會',3,'內部'),('村民',4,'內部'),('商會',2,'一般'),('貴族王室',0,'第 9 級開放'),('據點的人',1,'一般'),('地下勢力',0,'？還不知道門路')])
add('三、案子','跑業務','6 種對象、交情；選要做什麼再出門',p2('跑業務',
 f'<div class="objs">{objs}</div>'+card(f'<b>拜訪：商會</b>（搭驛站去王都 1 天）<div class="seg">{chip("談案子","#4a6a8a","#fff")}{chip("應酬")}{chip("無酬協助")}</div><div class="seg">要哪類：{chip("護送","#badaf6")}{chip("討伐")}{chip("代言")}　＋送禮 {chip("加")}</div><div class="mono">花費 80 金＋車費 60　'+btn('出發','y')+'</div>')))
add('三、案子','案件簿','故事線：解開的寫清楚，後面只有問號',p2('案件簿',
 card(f'<b>消失的商隊</b>　{chip("商會","#badaf6")}<div class="mono">第 1 章 ✔ 礁岩灘的空篷車</div><div class="mono">第 2 章 ✔ 帳本上的暗號</div><div class="mono mu">第 3 章 ？「誰在半夜點燈？」（要商會交情：機密）</div>')+
 card(f'<b>被遺忘的勇者</b>　{chip("公會","#badaf6")}<div class="mono mu">第 1 章 ？「紀念碑上少了一個名字」</div>')+
 card('<span class="mu">還有 4 條沒開始</span>')))

# ================= 事務所 =================
C3='#c98a1c'; ST3=['設施','助理與採集工','寶物庫','名聲','收支','歷代勇者']
def p3(act,body): return phone(hud()+sheet('事務所',C3,ST3,act,body)+tabbar('事務所'))
fac=''.join(card(f'{IC(i,30)} <b>{n}</b> {"".join("■" if k<lv else "□" for k in range(3))}<div class="mu sm">{e}</div>{a}','fac') for i,n,lv,e,a in [
 ('醫務室','醫務室',1,'重傷少躺 1 天、急救 85 折',btn('升 2 級 2,000','y')),('訓練室','訓練室',2,'施工中：還要 1 天',''),('情報站','情報站',0,'助理打聽多一條',btn('蓋 900','y')),
 ('休息','交誼廳',1,'休息多紓壓',btn('升 2 級','y')),('互動','招待所',0,'事務所第 5 級開放',''),('照顧','廚房',0,'便當效果 +50%',btn('蓋 600','y')),('事務所','員工宿舍',1,'助理 1 位','')])
add('四、事務所','設施','7 種，每種一張卡；施工中看得到',p3('設施',fac))
add('四、事務所','助理與採集工','分工、安全底線、安全點採集',p3('助理與採集工',
 card(f'{SP(AGENT,40,"#badaf6")} <b>小麥</b>　會殺價・勤快　<span class="mu sm">「這個月也很順利喔」</span><div class="seg">{chip("省錢")}{chip("平衡","#c98a1c","#fff")}{chip("全力支援")}</div><div class="mu sm">負責：搬貨加工・補藥水・賣素材・交委託・記帳・送補給・提醒・打聽情報</div>{btn("現在去加工")}{btn("去送一趟")}')+
 card(rows([('安全底線','一個月開銷（約 260 金）'),('藥水至少帶','血量 3・體力 0・魔力 0')]))+
 card('<div class="lab">安全點（採集工）</div>'+rows([('草原入口','採集工 2 位・草藥多'),('森林入口',btn('開設 900','y'))]))))
add('四、事務所','寶物庫','帶在身上的、鎮店之寶、故事線獨特寶物',p3('寶物庫',
 '<div class="seg">'+chip('帶在身上的','#c98a1c','#fff')+chip('鎮店之寶')+chip('獨特')+'</div>'+
 card(rows([(IC('寶物',20)+' 四葉幸運草','2 級（再 3 個升 3 級）　阿雷帶著'),(IC('寶物',20)+' 旅人的指南針','1 級　阿雷帶著'),(IC('寶物',20)+' 月光項鍊','1 級　'+btn('給他帶'))]))+note('鎮店之寶放庫就有效；招待所幾級就能展示幾件')))
add('四、事務所','名聲','名聲、口碑、惡名、三家比較、成就',p3('名聲',
 card(rows([('名聲','2,340（地方名經紀 → 再 660 升級）'),('口碑','風評不錯'),('惡名','乾淨')]))+
 card('<div class="lab">三家名聲</div>'+rows([('你的事務所',bar(7,10,'#c98a1c')),('金獅事務所',bar(8,10,'#d29628')),('銀月經紀社',bar(5,10,'#96b6d4'))]))+
 card('<div class="lab">事務所成就</div>'+''.join(chip(t,'#fac846') for t in ['森林通','第一位勇者','一代都乾淨'])+chip('？','#e2d2aa')*3)+
 note('被地下抓住把柄時這裡多一行：「地下商會手上有你的把柄：○○」＋抽身')))
add('四、事務所','收支','事務所的錢＋助理的報告本',p3('收支',
 card(rows([('本月收入','+1,120（素材 640・任務抽成 480）'),('本月支出','-540（助理 30・維護 25・跑業務 140…）'),('月底剩','1,240')]))+
 card(f'<div class="lab">報告本（助理每月寫）</div><div class="mono">3 月：倉庫快滿，賣了 18 個常見素材。止血草不夠做中級藥水。</div><div class="mono">2 月：……</div>')+note('年底助理走進事務所做年度總結')))
add('四、事務所','歷代勇者','每一代一頁：他的一生（K5 細畫）',p3('歷代勇者',
 card(f'{SP(HERO,48,"#e2d2aa")} <b>鐵牛</b>　第 1 代・戰士・合作 7 年<div class="mu sm">「他這一生過得很幸福」・稱號：武鬥王</div>{btn("看他的一生 ›")}')+
 card(f'{SP(HERO,48)} <b>阿雷</b>　第 2 代・現在')))

# ================= 倉庫 =================
C4='#3c8c46'; ST4=['素材','藥水','寶箱','鐵匠','加工','商店']
def p4(act,body): return phone(hud()+sheet('倉庫',C4,ST4,act,body)+tabbar('倉庫'))
mats=''.join(f'<div class="pb mslot">{M(k,30)}<span class="sm">{n}</span></div>' for k,n in [('0_0','12'),('0_1','8'),('0_2','23'),('0_3','5'),('1_0','4'),('1_1','9'),('1_2','2'),('1_3','6'),('e0','1'),('2_0','3')])
add('五、倉庫','素材','30 格起；每種設可以賣、保留幾個、可交委託',p4('素材',
 '<div class="seg">'+chip('全部','#3c8c46','#fff')+chip('常見')+chip('少見')+chip('採集')+chip('精英魔王')+'</div>'+f'<div class="mats">{mats}</div>'+
 card(f'{M("0_2",28)} <b>野豬皮</b> ×23　<span class="mu sm">賣 4 金</span>'+rows([('助理可以賣','<span class="sw on">開</span>'),('保留幾個','5'),('可交委託','<span class="sw on">開</span>')]))+note('材料架（加工好的）在「加工」那頁')))
add('五、倉庫','藥水','三種三級；助理補藥水的設定也在這',p4('藥水',
 card(rows([(IC('照顧',20)+' 血量藥水','小 6・中 2・大 0'),(IC('體力',20)+' 體力藥水','小 3'),(IC('經驗',20)+' 魔力藥水','小 2・中 1')]))+
 card(rows([('他帶著','血量小 3'),('至少帶幾瓶（助理補）','血量 3・體力 0・魔力 0'),('級別','照他去的地方')]))))
add('五、倉庫','寶箱','木、銀、金；有鑰匙就開',p4('寶箱',
 card(rows([('木箱 ×3','鑰匙 ×2　'+btn('開','y')),('銀箱 ×1','銀鑰匙 ×0'),('金箱 ×0','')]))+note('開箱有小動畫：金幣、素材包、卷軸、方塊、寶物')))
add('五、倉庫','鐵匠','打造（選部位＋加成）、強化、預訂',p4('鐵匠',
 '<div class="seg">'+chip('打造','#3c8c46','#fff')+chip('強化')+chip('預訂')+'</div>'+
 card(f'<b>草原・武器</b>　{EQ("sword1",34)}<div class="mono">本體 木材 2（材料架 4）✔　零件 野豬牙 2 ✔・稻草 2 ✔</div><div class="mono">加成 {chip("不放")}{chip("少見部位","#badaf6")}{chip("精英")}</div><div class="mono">白 25／綠 45／藍 23／紫 6／金 1</div>'+btn('打造（工錢 150）','y'))+note('按下去老陳敲 3 下、出結果')))
add('五、倉庫','加工','鐵匠熔錠、裁縫做皮革布料；材料架',p4('加工',
 card(rows([('鐵匠：硬木 → 木材','3 換 1・工錢 8　'+btn('做 2 份')),('裁縫：野豬皮 → 野豬皮革','3 換 1・工錢 8　'+btn('做 3 份'))]))+card('<div class="lab">材料架（不佔倉庫）</div>'+rows([('木材','4'),('野豬皮革','2'),('銅錠','1')]))))
add('五、倉庫','商店','買藥水、補給',p4('商店',
 card(rows([(IC('照顧',20)+' 血量藥水（小）','12 金　'+btn('買')),(IC('體力',20)+' 體力藥水（小）','10 金　'+btn('買')),(IC('鑰匙',20) if 'ART' else '','')]))+note('據點的小攤比村子貴兩成')))

# ================= 活動與人生（K5，先放位置） =================
def evt(title,lines,bg=MAP):
    return phone(f'<div class="dim" style="background:rgba(30,18,12,.5)"></div><div class="pop pb" style="left:14px;right:14px;top:120px">'
                 f'<div class="pophead"><b style="font-size:19px">{title}</b></div>{lines}</div>',bg)
add('六、活動與人生（K5 再細畫）','武鬥大會報名','7 月；大事對話問你，可押注',evt('武鬥大會報名',card('四年一次・9 月・村子鬥技場・8 人')+card(f'{SP(HERO,34)}「老闆，我想參加！」')+card('押注 '+chip('100')+chip('500','#fac846')+chip('1,000'))+btn('報名','y')+btn('這次不要')))
add('六、活動與人生（K5 再細畫）','拍賣會','11 月；每次 3 件',evt('拍賣會（11 月）',''.join(card(f'{IC(i,26)} <b>{n}</b>　<span class="mu sm">{d}</span>　'+btn('出價','y')) for i,n,d in [('寶物','月光項鍊','進寶物庫'),('防具','紫色鎧甲（森林）','送他'),('鎖','高級卷軸組 3 張','進倉庫')])))
add('六、活動與人生（K5 再細畫）','賽馬、年度大賞','賽馬在村口外草原演出；大賞在王都',evt('年度勇者大賞',card('最佳搭檔：你和阿雷 '+chip('得獎！','#fac846'))+card(f'{SP(HERO,34)}「謝謝老闆一直陪著我。」')+note('賽馬：5 月，全力衝／穩穩跑、可下注，看得到馬在跑')))
add('六、活動與人生（K5 再細畫）','接班候選人','跟前一代有關的、外面來的',evt('誰來接下一代？',card(f'{SP(HERO,34)} <b>小石</b>　鐵牛的徒弟・戰士　{chip("跟前一代有關","#badaf6")}<div class=\"mu sm\">「師父常說你是個好老闆」</div>'+btn('看看'))+card(f'{SP(HERO,34,"#e2d2aa")} <b>艾琳</b>　公會新人・弓手'+btn('看看'))+btn('先空著')))
add('六、活動與人生（K5 再細畫）','他的一生、最後一面','時間線、稱號、最後一句話',evt('鐵牛的一生',card('18 歲 簽約 → 21 歲 精英獵人 → 27 歲 武鬥王 → 32 歲 結婚 → 45 歲 退休 → 63 歲 過世')+card('最後對你說：「能遇到你，真好。」')+card('「他這一生過得很幸福」')+note('病重時託人找你：去了就是最後一段對話')))

# ================= 輸出 =================
chars=set()
html_body=''
groups=[]
for g,n,d,h in SCREENS:
    if g not in groups: groups.append(g)
for g in groups:
    html_body+=f'<section><h2>{g}</h2><div class="grid">'
    for gg,n,d,h in SCREENS:
        if gg!=g: continue
        html_body+=f'<div class="item"><div class="cap"><b>{n}</b><span>{d}</span></div><div class="zoom">{h}</div></div>'
    html_body+='</div></section>'
CSS='''
@font-face{font-family:HN;src:url(__FONT__) format("truetype")}
*{box-sizing:border-box}body{margin:0;background:#faf6ec;color:#3f2631;font-family:HN,"PingFang TC",sans-serif;padding:16px}
h1{font-size:22px;margin:0 0 4px}section{padding:4px 8px 12px;background:#faf6ec}h2{font-size:19px;margin:26px 0 8px;border-bottom:3px solid #3f2631;padding-bottom:4px}
.intro{color:#784e2c;font-size:14px;line-height:1.6;max-width:900px}
.grid{display:flex;flex-wrap:wrap;gap:14px}.item{width:244px}.cap{font-size:13px;line-height:1.35;margin-bottom:6px;min-height:52px}.cap b{display:block;font-size:15px}.cap span{color:#784e2c}
.zoom{width:244px;height:529px;overflow:hidden}.phone{transform:scale(.6);transform-origin:0 0}
.phone{width:407px;height:882px;border:7px solid #1e1e20;border-radius:48px;position:relative;overflow:hidden;background-size:cover;background-position:center;font-size:15px}
.island{position:absolute;left:50%;top:10px;width:120px;height:34px;margin-left:-60px;background:#000;border-radius:18px;z-index:9}
.pi{image-rendering:pixelated;vertical-align:middle}
.pb{border:3px solid #3f2631;border-radius:6px;background:#fff6e8;box-shadow:0 3px 0 rgba(63,38,49,.55),inset 0 2px 0 rgba(255,255,255,.5),inset 0 -3px 0 rgba(0,0,0,.08)}
.face{display:inline-flex;align-items:center;justify-content:center;border:3px solid #3f2631;border-radius:6px;vertical-align:middle;flex:none}
.hud .plate{position:absolute;left:10px;top:54px;width:200px;height:52px;display:flex;gap:8px;align-items:center;padding:2px 6px;font-size:14px;line-height:1.2}
.hud .hbtn{position:absolute;top:56px;width:44px;height:44px;display:flex;align-items:center;justify-content:center}.hud .hbtn:nth-of-type(2){right:62px}.hud .hbtn.y{right:12px;background:#ffec96}
.badge{position:absolute;right:-8px;top:-9px;background:#de4646;color:#fff;font-style:normal;font-size:11px;border:2px solid #3f2631;border-radius:5px;padding:0 4px}
.hud .sub{position:absolute;left:10px;top:112px;font-size:12px;padding:2px 10px;background:#ffecd6}.dot{display:inline-block;width:8px;height:8px;background:#78be60;border:2px solid #3f2631;margin-right:5px}
.gold{color:#c98a1c}.gold2{color:#c98a1c;font-weight:bold}.mu{color:#8a6a50}.sm{font-size:12px}.big{font-size:20px}
.nav{position:absolute;left:10px;right:10px;bottom:160px;display:flex;justify-content:space-between}.nb{padding:5px 12px;font-size:13px}
.strip{position:absolute;left:10px;right:10px;bottom:108px;height:44px;display:flex;align-items:center;gap:8px;padding:0 10px 0 4px;font-size:14px}.strip>span:not(.face){flex:1;white-space:nowrap;overflow:hidden}.rdot{width:9px;height:9px;background:#de4646;border:2px solid #3f2631;display:inline-block}
.tabbar{position:absolute;left:8px;right:8px;bottom:16px;height:84px;background:#b07848;border:3px solid #3f2631;border-radius:8px;box-shadow:0 3px 0 rgba(63,38,49,.55);display:flex;gap:5px;padding:6px 6px 8px;align-items:flex-end;z-index:5}
.tab{flex:1;height:62px;background:#e2d2aa;border:3px solid #3f2631;border-radius:6px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:13px;box-shadow:inset 0 2px 0 rgba(255,255,255,.5),inset 0 -3px 0 rgba(0,0,0,.1)}
.tab.on{height:68px;color:#fff;text-shadow:-1px -1px 0 #3f2631,1px -1px 0 #3f2631,-1px 1px 0 #3f2631,1px 1px 0 #3f2631}
.dim{position:absolute;inset:0;background:rgba(0,0,0,.28);z-index:3}
.sheet{position:absolute;left:3px;right:3px;bottom:0;background:#fff6e8;border:3px solid #3f2631;border-bottom:none;border-radius:16px 16px 0 0;z-index:4;padding:8px 12px 110px;overflow:hidden}
.grab{width:46px;height:5px;background:#e2d2aa;margin:0 auto 6px;border-radius:2px}
.shead{display:flex;align-items:center}.tag{color:#fff;font-weight:bold;padding:3px 12px;font-size:17px;text-shadow:-1px -1px 0 #3f2631,1px -1px 0 #3f2631,-1px 1px 0 #3f2631,1px 1px 0 #3f2631}
.x{margin-left:auto;width:36px;height:36px;display:flex;align-items:center;justify-content:center;font-size:20px;background:#ffecd6}
.subs{display:flex;gap:5px;margin:9px 0 8px;white-space:nowrap;overflow:hidden}.st{border:3px solid #3f2631;border-radius:6px;padding:3px 9px;font-size:13px;background:#e2d2aa;box-shadow:0 2px 0 rgba(63,38,49,.5)}.st.on{color:#fff;text-shadow:-1px -1px 0 #3f2631,1px -1px 0 #3f2631,-1px 1px 0 #3f2631,1px 1px 0 #3f2631}
.card{background:#fff;padding:8px 10px;margin-bottom:8px;font-size:14px;line-height:1.45}.fac{padding:6px 10px;margin-bottom:6px}
.rows .r{display:flex;justify-content:space-between;gap:8px;border-bottom:2px solid #ffecd6;padding:4px 0}.rows .r:last-child{border:none}.k{color:#8a6a50;font-size:13px;white-space:nowrap}.v{text-align:right}
.bar{display:inline-flex;gap:2px}.bar i{width:12px;height:12px;border:2px solid #3f2631;display:inline-block}
.btn{display:inline-block;padding:3px 10px;font-size:13px;margin:3px 4px 0 0;background:#fff6e8}.btn.y{background:#fac846}
.chip{display:inline-block;border:2px solid #3f2631;border-radius:5px;padding:0 7px;font-size:12px;margin:2px 3px 2px 0;font-style:normal}
.seg{margin-bottom:6px}.lab{font-size:12px;color:#8a6a50;margin:6px 0 2px}.mono{font-size:13px;margin-top:3px}
.note{background:#fde5c0;border:2px dashed #c98a1c;border-radius:6px;font-size:12px;padding:5px 8px;color:#784e2c;margin-top:4px}
.hero{display:flex;gap:10px;align-items:center;line-height:1.5}
.slots{display:flex;flex-wrap:wrap;gap:6px}.slot{width:76px;height:70px;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#fff6e8}
.album{display:grid;grid-template-columns:1fr 1fr;gap:10px}.photo{background:#fff;padding:5px;text-align:center}.ph{height:110px;background-size:220%;background-position:40% 60%;border:2px solid #3f2631;margin-bottom:4px}
.cal{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:8px}.mon{background:#fff;padding:4px 6px;height:54px;font-size:13px;line-height:1.25}.mon.now{background:#ffec96}.mon span{display:block}
.objs{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px}.obj{background:#fff;padding:5px 8px;font-size:14px;display:flex;flex-direction:column;gap:2px}
.mats{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;margin-bottom:8px}.mslot{background:#fff;height:58px;display:flex;flex-direction:column;align-items:center;justify-content:center}
.pop{position:absolute;z-index:6;padding:10px 12px;background:#fff6e8}.pophead{display:flex;align-items:center;gap:8px;margin-bottom:6px}
.g2{display:grid;grid-template-columns:1fr 1fr;gap:4px}.g2 .btn{margin:0;text-align:center}
.zrow{display:flex;align-items:center;gap:4px;margin-bottom:5px}.zn{width:50px;font-size:13px}.cell{flex:1;font-size:11px;text-align:center;padding:4px 2px;background:#badaf6}.cell.lock{background:#e2d2aa;color:#8a6a50}
.dayh{text-align:center;font-size:12px;color:#8a6a50;margin:4px 0}
.sw{border:2px solid #3f2631;border-radius:5px;padding:0 6px;font-size:12px;background:#78be60;color:#fff}
.tagred{position:absolute;z-index:7;background:#c83c3c;color:#fff;font-size:12px;padding:2px 8px;border-radius:5px}
'''
html=f'''<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>勇者經紀人｜全部介面草圖</title><style>{CSS}</style></head><body>
<h1>勇者經紀人｜全部介面草圖（K4 總覽）</h1>
<div class="intro">把 A～J 定好、要讓玩家看到或操作的東西，全部放進畫面裡。照遊戲畫風（粗外框、Q 版、胖胖短短、粉圓體、遊戲調色盤）。手帳先照「甲：從下面拉起來」畫（選乙只是改成整頁蓋住）。數字、名字都是舉例；每頁的細節之後一頁一頁再談。大事對話（劇場式）、小事泡泡見 K3 草圖。</div>
{html_body}</body></html>'''
# 字型：只留用到的字
from fontTools import subset
used=set(html)|set('0123456789')
opt=subset.Options(); opt.flavor=None
f=subset.load_font('/home/claude/k4/jf-openhuninn-2.0.ttf',opt)
sub=subset.Subsetter(opt); sub.populate(text=''.join(used)); sub.subset(f)
buf=io.BytesIO(); subset.save_font(f,buf,opt)
html=html.replace('__FONT__','data:font/ttf;base64,'+base64.b64encode(buf.getvalue()).decode())
open(D+'勇者經紀人_全部介面草圖.html','w',encoding='utf-8').write(html)
print(len(SCREENS),'screens',len(html)//1024,'KB')
