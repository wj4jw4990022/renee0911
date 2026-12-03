# 勇者經紀人｜外部 AI 繪圖清單與提示詞（2026-12-04，06:14 改成正面版；06:17 補 Kenney 風格）

**12/4 06:16 開發者問「有依照 kenney 風格進行設定嗎？」** → 原本只寫粗外框、可愛比例，沒寫明 Kenney；已補上（Kenney Tiny Dungeon 參考圖、外框 2 格、內部分界 2 格、短胖 Q 版、細節少、門跟 16 格小人一樣高）。

開發者 12/4 00:56：「如果你覺得重畫風格比較搭，缺少的圖與設施可以重畫，但要用外部 AI」。
**12/4 06:02 開發者選甲：建築全部改成正面（楓之谷式平視），跟地形、小人、怪物、樹同一個視角** → 原本「現有建築不重畫、只補缺的」作廢，**所有建築和村莊小物件都要照正面重畫**。

## 做法

1. 開發者把三張參考圖一起丟給外部 AI，貼下面的提示詞產圖：
   - **Kenney 風格參考（最重要）**：design-wip `design/assets/kenney-tiny-dungeon/Preview.png`（遊戲的小人、怪物、圖示都是這套：外框 2 格粗、內部分界也 2 格、圖案短胖 Q 版、細節很少）
   - 版面與大小參考：design-wip `design/ui/k2/tiers4.png`（第四版村莊草圖，裡面的簡單正面房子就是要的視角和大概比例；小人約 16 格高，門約 14 格高）
   - 現有斜角建築參考（看顏色）：design-wip `design/ui/k2/現有建築參考圖.png`
2. 產好的圖傳回對話給 Claude。
3. Claude 用程式統一：去背、縮成遊戲的格子大小（照下表寬度）、顏色換成遊戲調色盤、補深色外框（#3f2631，2 格粗），再放進草圖給開發者看。
4. 開發者確認後才做進遊戲。

建議一次先產 3 張試看（事務所、民宅、冒險者公會），風格對了再整批。

## 試做紀錄

- 12/4 06:23 開發者傳回 5 張（冒險者公會、民宅、旅館、廣場噴水池、酒館），正面、外框、Q 版都對。Claude 轉像素（design-wip `design/buildings_front/`，原圖在 `ai_raw/`，轉換程式 `ai_px.py`：去背、找格子縮回原生像素、量化 16 色、深色統一 #3f2631）：公會 82×59、民宅 51×44、旅館 81×63、噴水池 75×48、酒館 88×65 格；村莊試放 `design/ui/k2/試做_外部AI建築_轉像素.html`。民宅同一張換屋頂顏色可變出多種。
- **12/4 06:26 開發者選乙＋依建議【已定】：建築全部縮小約兩成五（轉換時 `PX_SCALE=0.75`，從 AI 原圖用大一點的格子重新取樣，再補一圈 1 格外框）；外框維持 1 格（建築不加粗到 2 格，那是 16 格小圖示的規則）**。縮小後：公會 61×44、民宅 38×33、旅館 61×48、噴水池 56×36、酒館 66×49 格；design-wip `design/buildings_front/`（原大小放 `full/`），村莊試放 `design/ui/k2/試做_外部AI建築_縮小版.html`。手機一個畫面約看得到兩三棟。以後 AI 產的圖一律這樣轉。

## 共用風格提示詞（每張都加在最前面）

```
Pixel art building in the exact style of Kenney "Tiny Dungeon" (see attached Kenney preview): chibi / Q-version proportions, short and chunky shapes, very few details, thick dark-plum outline (#3f2631) exactly 2 pixels wide around the whole object, internal dividing lines also 2 pixels wide, flat colors with at most one highlight and one shadow tone, no anti-aliasing, no gradients, no dithering, no tiny details smaller than 2 pixels.
Front-view for a 2D side-scrolling game (like MapleStory village houses): straight-on front elevation, only the front wall, door, windows and the slope of the roof are visible, NO isometric or 3/4 angle, no side wall.
Cozy rustic fantasy village. Transparent background, single object centered, sitting on a flat ground line. Scale: the door is about as tall as a 16-pixel Kenney character.
```

寬度單位是遊戲裡的格（1 格＝1 像素，遊戲裡會整數倍放大）；AI 產圖時可以畫大，Claude 會縮。

## 建築（每張一棟）

### 村莊・下層（大街）

| 名稱 | 寬（格） | 提示詞（接在共用風格後面） |
| --- | --- | --- |
| 你的事務所（4 個等級＋陰暗版，共 5 張） | 60～80 | `a talent agency office for adventurers, cream plaster walls with golden trim, blue roof, a small flag; level 1 = small one-story office; level 2 = two stories; level 3 = two stories with a little tower; level 4 = grand hall with two towers and a balcony; dark version = same as level 4 but gloomy purple-grey walls, broken sign, dim windows` |
| 旅館 | 45 | `a two-story village inn, warm wooden walls, red roof, hanging sign with a bed icon, flower boxes under windows` |
| 酒館 | 45 | `a cozy tavern, dark wooden beams, brown roof, hanging sign with a beer mug, barrels by the door, warm lit windows` |
| 廣場噴水池 | 48 | `a small stone fountain for a village square, water spray, low round basin seen from the front` |
| 驛馬車站 | 35 | `a small coach station booth, wooden roof over a bench, timetable board, star sign` |
| 馬廄 | 50 | `a wooden horse stable, three stall doors, hay at the side, red roof` |
| 村口大門 | 45 | `a wooden village gate arch between two stone pillars with small red pointed roofs, a name board on top` |

### 村莊・中層（台地）

| 名稱 | 寬 | 提示詞 |
| --- | --- | --- |
| 冒險者公會 | 58 | `an adventurers' guild hall, two stories, timber frame, blue roof, crossed swords sign, notice board beside the door` |
| 鐵匠鋪 | 42 | `a blacksmith forge, grey stone walls, glowing furnace opening, chimney with smoke, anvil sign` |
| 裁縫店 | 34 | `a small tailor shop, timber frame walls, cloth bolts and a sewing mannequin by the door, striped awning, needle and thread sign` |
| 商店 | 36 | `a small general store, striped blue awning, crates of goods at the front, coin bag sign` |
| 診所 | 38 | `a small village clinic, white walls, green roof, red cross sign, a bench by the door` |
| 民宅（4 種顏色各 1 張） | 32 | `a small cottage, wooden or plaster walls, one door and one window, simple gable roof; make 4 variations: red roof, blue roof, green roof, brown roof` |
| 空房（出租） | 30 | `a small empty cottage with closed shutters and a wooden "for rent" sign` |
| 勇者的家（4 個階段，共 4 張） | 32～50 | `the hero's home; stage 1 = tiny rented single room; stage 2 = a nicer bought cottage with blue roof and chimney; stage 3 = cottage for a couple with flower boxes; stage 4 = bigger family house with a small porch and toys in the yard` |

### 村莊・上層（山丘）

| 名稱 | 寬 | 提示詞 |
| --- | --- | --- |
| 神殿 | 50 | `a small white temple with a bell tower, blue roof, round stained-glass window, golden emblem` |
| 鬥技場 | 72 | `a small stone arena wall seen from the front, battlements, red banners, an arched gate, a bit of wooden bleachers peeking over the wall` |
| 村長家 | 46 | `the village chief's house, cream walls, blue roof, a flag on top, a little flower garden fence` |
| 歷代勇者紀念碑 | 26 | `a stone memorial obelisk with engraved names, small flowers and candles at the base, a sword relief on top` |
| 墓園 | 44 | `a small graveyard row: 4 small tombstones and crosses behind a low wooden fence` |

### 事務所設施（疊在事務所旁）

| 名稱 | 寬 | 提示詞 |
| --- | --- | --- |
| 招待所 | 36 | `a small elegant guest house annex, cream walls, blue roof matching the agency building, warm lit window` |
| 員工宿舍 | 34 | `a modest two-room staff dormitory, wooden walls, green roof, laundry line beside it` |
| 鴿子籠、紅十字招牌、煙、暖燈、木樁 | — | 小到不用 AI，Claude 自己畫 |

### 王都、據點

| 名稱 | 寬 | 提示詞 |
| --- | --- | --- |
| 王都城堡 | 80 | `a royal castle seen from the front, tall towers with pointed blue roofs, big gate, banners` |
| 王都民宅（2 種） | 40 | `a city townhouse, two stories, stone and plaster, tiled roof; make 2 variations` |
| 王都車站 | 40 | `a city coach station building with a clock, stone walls` |
| 獵人小屋（森林據點） | 40 | `a log cabin hunter's lodge, antlers above the door, drying furs on a rack, green moss roof` |
| 綠洲營地（荒地據點） | 46 | `a desert oasis camp, beige canvas tents, a small palm tree and a water well` |
| 礦工營地（礦坑據點） | 46 | `a miners' camp at a mine entrance, wooden support beams, a mine cart on rails, lanterns` |
| 小漁港（海岸據點） | 46 | `a small fishing harbor hut on a wooden pier, fishing nets, barrels, a little boat` |
| 山屋（雪山據點） | 40 | `a snowy mountain hut, thick snow on the roof, chimney smoke, firewood stack` |
| 前線堡壘（魔王城前據點） | 56 | `a small frontline fortress, dark stone walls, banners, wooden palisade, watch tower` |
| 安全點柵欄（路線入口） | 40 | `a fenced gathering spot, low wooden fence with herbs and a small ore pile inside, a tool shed` |

## 小物件（每張一個，比建築小，約 12～30 格）

```
（共用風格同上，但把 building 換成 small prop）
```

| 名稱 | 用在哪 | 提示詞 |
| --- | --- | --- |
| 水井 | 住宅區 | `a small stone water well with a wooden roof and bucket` |
| 晒衣繩 | 住宅區 | `a clothesline between two posts with colorful clothes` |
| 菜園 | 住宅區 | `a tiny vegetable garden patch with cabbages behind a little fence` |
| 委託公告板 | 冒險準備區、據點 | `a wooden notice board with pinned paper quests` |
| 練習木樁 | 冒險準備區、訓練室 | `a wooden training dummy on a post` |
| 藥水攤 | 冒險準備區 | `a small market stall selling red, blue and green potion bottles` |
| 香爐 | 神殿前 | `a bronze incense burner with glowing embers` |
| 路燈、木箱、木桶、長椅、花圃 | 各區（取代現在斜角的 p_lamp、p_crate、p_barrel、p_bench、p_flowers） | `a street lamp` / `a wooden crate` / `a wooden barrel` / `a wooden bench` / `a small flower bed`（各一張） |
| 路標 | 各區、草原岔路口（取代斜角的 post_sign） | `a wooden signpost with two arrow boards` |
| 草堆、木柵欄 | 村莊各處 | `a small haystack` / `a short wooden fence section` |

## 圖示（16×16，Kenney 風格）

42 張新素材圖示（28 種少見部位＋14 種採集素材，名單見規格樹 E1-1a、E1-1b）。
注意：AI 很難畫準 16×16，建議先試 3 張（例：野豬牙、銅礦、止血草），看結果再決定要用 AI 還是照 v18.49 的規則由 Claude 自己畫（外框 2 格粗、內部分界 2 格、圖案縮在中間短胖）。

```
16x16 pixel art item icon in the style of Kenney Tiny Dungeon, thick 2-pixel dark outline, chubby simple shape centered, 3-4 colors, transparent background, no anti-aliasing: [物品，例：a boar tusk]
```

## 不用 AI 的

- 地形（階梯式草坡、泥土路、商業區鋪石、溪和瀑布、遠山雲、後面的森林、前景草叢柵欄）：Claude 用程式畫（第四版草圖 tiers4.py）。
- 野外每區 4 格「越深越暗」：用原圖程式換色（A2-5 定的）。
- 小人、怪物、樹、馬、馬車：本來就是正面／側面，不用重畫。
- 事務所設施的小東西（鴿子籠、紅十字、煙、暖燈、木樁）：Claude 自己畫。
