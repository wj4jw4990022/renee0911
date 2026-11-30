# 裝備圖示與裝備頁草圖（11/30 討論，定案寫在 main 的 docs/勇者經紀人_寶箱與魔力.md 第二節）

- tools/lib.py：像素圖工具（load 讀 Kenney 16×16、thick 加外框、shield/book/glove/arrow 範本、AB 能力顏色表）。
  Kenney 原圖在 design/assets/kenney-tiny-dungeon/tiles、kenney-tiny-town/tiles；腳本裡寫死 /tmp/ken/t、/tmp/ken/tt、/tmp/ic、/tmp/sk，用之前先把路徑換掉或複製過去。
- tools/hb5.py：護額 C1 範本（C1＝四角鉚釘）。tools/acc.py：戒指範本（RING）。
- tools/mock8.js + shot8.py：在遊戲裡蓋上新裝備頁的草圖（排法、開箱紅綠字、戰力動畫 PWANIM）。kic.js、kic2.js 是它要用的圖示工具。
- sketch/：對話裡給開發者看過的草圖。layout6＝排法定案、cmp2＝開箱比較＋戰力動畫、headband5＝護額（選 C1）、acc＝戒指。

## v18.17 定案（11/30 16:30 上線）
- `tools/final.py`：最後的圖示範本（17 種），`python3 final.py <design 資料夾> gearic.json [預覽.png]`，輸出貼進 main 的 js/loot.js `GEARIC`。
- `sketch/final_*.png`：實際遊戲截圖（裝備頁、小視窗、圖示色表、地圖武器、刺客衣服）。
