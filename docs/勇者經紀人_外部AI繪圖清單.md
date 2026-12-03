# 勇者經紀人｜外部 AI 繪圖清單與提示詞（2026-12-04）

開發者 12/4 00:56：「如果你覺得重畫風格比較搭，缺少的圖與設施可以重畫，但要用外部 AI」。

## 做法

1. 開發者把「現有建築參考圖」（design-wip `design/ui/k2/現有建築參考圖.png`）一起丟給外部 AI，貼下面的提示詞產圖。
2. 產好的圖傳回對話給 Claude。
3. Claude 用程式統一：去背、縮成遊戲的格子大小（建築約 40～75 格寬）、顏色換成遊戲調色盤、補深色外框（#3f2631，2 格粗），再放進草圖給開發者看。
4. 開發者確認後才做進遊戲。

建議：**現有建築不整體重畫**（已經是同一套斜角像素風，重畫的話小人、怪物、圖示都要跟著換）；**只補缺的**。

## 共用風格提示詞（每張都加在最前面）

```
Isometric pixel art building, 2:1 dimetric angle, viewed from the front-left like the reference sheet, cozy fantasy village style, chunky dark-plum outline (#3f2631) 2 pixels thick, limited palette, flat shading with one highlight and one shadow tone, no anti-aliasing, no gradients, transparent background, single object centered, small size (about 60x60 pixels before upscaling), same style as the attached reference sheet.
```

## 要補的圖

### 建築（每張一棟）

| 名稱 | 用在哪 | 提示詞（接在共用風格後面） |
| --- | --- | --- |
| 裁縫店 | 冒險準備區（A3、製-1） | `a small tailor shop, timber frame walls, cloth bolts and a sewing mannequin by the door, striped awning, red roof` |
| 歷代勇者紀念碑 | 村子後方（A3-3） | `a stone memorial monument with engraved names, small flowers and candles at the base, a sword relief on top` |
| 獵人小屋 | 森林據點 | `a log cabin hunter's lodge, antlers above the door, drying furs on a rack, green moss roof` |
| 綠洲營地 | 荒地據點 | `a desert oasis camp, beige canvas tents, a small palm tree and a water well` |
| 礦工營地 | 礦坑據點 | `a miners' camp at a mine entrance, wooden support beams, a mine cart on rails, lanterns` |
| 小漁港 | 海岸據點 | `a small fishing harbor hut on a wooden pier, fishing nets, barrels, a little boat` |
| 山屋 | 雪山據點 | `a snowy mountain hut, thick snow on the roof, chimney smoke, firewood stack` |
| 前線堡壘 | 魔王城前據點 | `a small frontline fortress, dark stone walls, banners, wooden palisade, watch tower` |
| 招待所 | 事務所旁（設施） | `a small elegant guest house annex, cream walls, blue roof matching the agency building, warm lit window` |
| 員工宿舍 | 事務所後面（設施） | `a modest two-room staff dormitory, wooden walls, green roof, laundry line beside it` |
| 安全點柵欄 | 路線入口（助理、採集工） | `a fenced gathering spot, low wooden fence square with herbs and a small ore pile inside, a tool shed` |

### 分區小物件（每張一個，比建築小，約 15～30 格）

| 名稱 | 用在哪 | 提示詞 |
| --- | --- | --- |
| 水井 | 住宅區 | `a small stone water well with a wooden roof and bucket` |
| 晒衣繩 | 住宅區 | `a clothesline between two posts with colorful clothes` |
| 菜園 | 住宅區 | `a tiny vegetable garden patch with cabbages and a fence` |
| 委託公告板 | 冒險準備區、據點 | `a wooden notice board with pinned paper quests` |
| 練習木樁 | 冒險準備區、事務所訓練室 | `a wooden training dummy on a post` |
| 藥水攤 | 冒險準備區 | `a small market stall selling red, blue and green potion bottles` |
| 香爐 | 村子後方神殿前 | `a bronze incense burner with glowing embers` |
| 看台 | 村子後方鬥技場旁 | `small wooden spectator bleachers` |
| 鴿子籠、紅十字招牌 | 事務所設施 | 小到不用 AI，Claude 自己畫 |

### 圖示（16×16，Kenney 風格）

42 張新素材圖示（28 種少見部位＋14 種採集素材，名單見規格樹 E1-1a、E1-1b）。
注意：AI 很難畫準 16×16，建議先試 3 張（例：野豬牙、銅礦、止血草），看結果再決定要用 AI 還是照 v18.49 的規則由 Claude 自己畫（外框 2 格粗、內部分界 2 格、圖案縮在中間短胖）。

```
16x16 pixel art item icon in the style of Kenney Tiny Dungeon, thick 2-pixel dark outline, chubby simple shape centered, 3-4 colors, transparent background, no anti-aliasing: [物品，例：a boar tusk]
```

## 不用 AI 的

- 野外每區 4 格「越深越暗」：用原圖程式換色（A2-5 定的）。
- 岔路口路標：遊戲裡已經有（`post_sign`）。
- 事務所設施的小東西（鴿子籠、紅十字、煙、暖燈）：Claude 自己畫（K2-1 草圖已畫）。
