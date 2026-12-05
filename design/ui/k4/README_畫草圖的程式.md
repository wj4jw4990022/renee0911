# K3／K4／K2-3（12/4）草圖的產生程式

這些 `.py` 是 Claude 在 12/4 對話裡畫草圖用的，路徑寫死在 Claude 的暫存資料夾，接手的人要重畫時照下面對應好再跑。

| 程式裡寫的路徑 | 換成 repo 裡的檔案 |
| --- | --- |
| `/home/claude/k3new/base.py`、`k3core.py` | `design/ui/k4/lib/base.py`、`lib/k3core.py`（讀 main 的 `js/art.js`） |
| `/home/claude/k4/k4a.py`、`k4d.py`、`pxui.py` | `design/ui/k4/lib/` 同名檔 |
| `/home/claude/k4/jf-openhuninn-2.0.ttf`、`cubic11.ttf` | `design/fonts/jf-openhuninn-2.0.ttf`、`design/rooms/cubic11.ttf` |
| `/tmp/k3/k24.png` | `design/ui/k2/草圖_K2-4_資訊列與小格子.png` |
| `/tmp/k3/hero.png`、`agent.png`、`t_08_02.png` | `design/assets/kenney-tiny-dungeon/tiles/08_02.png`（勇者）、`08_03.png`（經紀人） |
| `/home/claude/renee0911/js/...` | main 分支的 `js/` |
| `/home/claude/k2down/*.py` | `design/ui/k2/` 同名檔（down.py、vine.py、conn.py、aff.py、mini2.py、grow.py） |
| `/home/claude/k4p/*.py` | `design/ui/k4/` 同名檔（prof.py、prof2.py、equip.py、rel.py、album.py、promise.py、quest.py、sched.py、biz.py、agent.py、casebook.py、cb2.py、facicons.py、office.py、assist.py、vault.py、rep.py、money.py、legacy.py、mats.py、potion.py、chest.py、smith.py、proc.py、shop.py、mapdex.py、todo.py、log.py〔素材圖示先從 js/loot.js 的 MAT_IMG 抽到 /tmp/matimg.json〕） |
- feedtime.py：K4-5c 動態的時間小牌收在每一行格子裡的左上或右上（接 log.py）

畫圖原則（開發者 12/4 定）：粗外框 2 格（#3f2631）、Q 版胖短、只用 Kenney／遊戲調色盤；字用粉圓體；框裡的字一律置中；各頁盡量一個畫面放完、細節點了跳小卡；手機看不到網頁檔，草圖一律給圖片（PNG）。
- away.py：K4-5d 你不在的這段時間（接 log.py、quest.py）
- settings.py：K4-5e 設定（接 log.py）
- tourney.py：K4-6a 武鬥大會報名（接 log.py）
- tourney2.py：K4-6a 合併版（乙的對戰表＋甲的阿雷對話）
- auction.py：K4-6b 拍賣會（接 log.py；月光項鍊用 equip.py 的 ticon）
- auction3.py：K4-6b 主持人爆炸框泡泡＋三種時候（由 auction.py 改出，自己獨立一份）
- race.py：K4-6c 賽馬（接 log.py；馬用 art.js ride/horse_run_0 換色）
- award.py：K4-6d 年度大賞（接 auction3.py 的爆炸框）
- succ.py：K4-6e 接班候選人（接 log.py）
- life.py：K4-6f 阿雷的一生（接 log.py；乙借用 legacy.py 的小卡）
- k6gear.py：K6-1 裝備地區材質（讀 js/loot.js 的 GEARIC，七區換色）
- k6gear2.py～k6gear5.py：K6-1 第二輪～定稿（k6gear5.py 會寫出 k6_zone_ramp.json＝七區定稿顏色，給 K6-2 用）
- k6icons.py、k6mat.py：K6-2 採集素材 14 個圖示（內部用字母畫、外框 2 格自動加；讀 /home/claude/k4p/k6_zone_ramp.json，字型 /home/claude/k4/jf-openhuninn-2.0.ttf）
- k6proc.py：K6-3a 加工品（金屬錠、木材 7＋皮革、布料 6；接 k6icons.py）
- k6proc2.py：K6-3a 加工品第二版（錠斜放、木材三根木頭疊、皮捲起來綁繩、布疊著；接 k6icons.py）
- k6proc3.py：K6-3a 加工品第三版（錠改橫放）
- k6proc4.py：K6-3a 加工品第四版（錠照泰拉瑞亞：橫放、梯形上窄下寬）
- k6proc5.py：K6-3a 加工品第五版（錠長方、只斜一格、外框方角 buildsq）
- k6proc6.py：K6-3a 加工品第六版（每個圖示照實際大小放在 16 格正中間，center()；之後的圖示都要置中）
- k6rare.py：K6-3b 少見部位（25 個新畫＋常見新畫野豬皮、白骨、魔像石板；常見圖從 /tmp/matimg.json 讀）
- k6misc.py：K6-3c 其他（方塊、素材包、商會採購單、古金幣袋；接 k6rare.py 的顏色）
- tourney_replay.py：K4-6a 補 武鬥大會重播（自己獨立一份，字型 /tmp/full.ttf＝design/fonts/jf-openhuninn-2.0.ttf、勇者圖 /tmp/sk/hero.png＝tiles/08_02.png）
- treicons.py、tresheet.py：K4-3c 補 寶物圖示 17 種第二版（外框兩格粗、Kenney 色盤；字型 /tmp/full.ttf＝design/fonts/jf-openhuninn-2.0.ttf）；遊戲裡的 TRE_IMG 就是 treicons.py 的 icon() 存成的圖
