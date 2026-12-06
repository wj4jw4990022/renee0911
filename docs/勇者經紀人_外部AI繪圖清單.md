# 勇者經紀人｜外部 AI 繪圖清單與提示詞（2026-12-04 06:35 版）

## 這份清單的決定

- 12/4 00:56 開發者：缺的圖、設施可以重畫，但要用外部 AI。
- 06:02 開發者選甲：**建築全部改正面**（楓之谷式平視），跟地形、小人、怪物、樹同一個視角 → 所有建築和村莊小物件都照正面重畫。
- 06:16 補 Kenney 風格（Tiny Dungeon 參考圖、粗外框、Q 版、門跟 16 格小人一樣高）。
- 06:23 開發者傳回 5 張試做（冒險者公會、民宅、旅館、廣場噴水池、酒館）→ **06:31「以驗收的圖檔不必重新製作」：這 5 張已驗收，不用再畫。**
- **大小：06:31 開發者確認選甲＝照 AI 轉出來的原大小，不縮小**（另一個對話視窗 06:26 記成「乙：縮小兩成五」，06:31 再確認是甲，以甲為準；縮小版作廢）。外框維持 1 格（建築不加粗到 2 格，2 格是 16 格小圖示的規則）。
- **06:31 開發者：「給外部 AI 的檔案要加上細節」** → 共用提示詞改成「跟已驗收那 5 張一樣的細節程度」，每一棟的提示詞都寫得更細（材質、顏色、門窗、招牌、門口擺設）。
- 06:31 指定：驛馬車站、**馬廄（一隻馬）**、**村口大門（郊區村莊，柵欄）**。

## 做法

1. 每次丟給外部 AI 這幾張參考圖，再貼「共用風格提示詞」＋那一棟的提示詞：
   - **已驗收的 5 張（最重要，風格和細節程度照它）**：design-wip `design/buildings_front/ai_raw/`（guild、house、inn、fountain、tavern）
   - Kenney 風格參考：design-wip `design/assets/kenney-tiny-dungeon/Preview.png`
2. 產好的圖傳回對話給 Claude。
3. Claude 用程式統一（design-wip `design/buildings_front/ai_px.py`）：去背、找出格子縮回原生像素、整理顏色、深色外框統一 #3f2631，再放進村莊草圖給開發者看。**大小照原圖，不縮小**（原大小的圖在 `design/buildings_front/full/`）。
4. 開發者確認後才做進遊戲。

已驗收的 5 張轉好後的大小：公會 82×59、民宅 51×44、旅館 81×63、噴水池 75×48、酒館 88×65 格（手機一個畫面約一棟半）。民宅同一張用程式換屋頂顏色，可以變出多種。

**注意（06:42）：一張圖只畫一棟。** 一張畫三棟的話每棟分到的像素少，轉出來會比其他棟小一圈、細節也少。招牌不要用文字（例：空房的「出租」字轉小後看不清楚，以後翻成英日文也要重畫），改用圖案。

## 共用風格提示詞（每張都加在最前面）

```
Pixel art building in the SAME style and the SAME level of detail as the attached accepted samples (guild hall, cottage, inn, fountain, tavern): Kenney "Tiny Dungeon"-inspired chibi proportions, chunky shapes, thick dark-plum outline (#3f2631) around the whole object and between parts, flat colors with one highlight and one shadow tone, no anti-aliasing, no gradients, no dithering.
Include charming details like the samples: visible roof tiles, wooden beams / half-timber frame, window panes with crossbars, a stone foundation strip at the bottom, a hanging or wall-mounted sign with a clear icon, small props at the door (barrels, crates, flower boxes, plants, lanterns).
Front-view for a 2D side-scrolling game (like MapleStory village houses): straight-on front elevation, only the front wall, door, windows and the slope of the roof are visible, NO isometric or 3/4 angle, no side wall.
Cozy rustic fantasy countryside village. Transparent background, single object centered, standing on a flat ground line. Use the same pixel size as the samples: the door is about 15 pixels tall, a person is about 16 pixels tall.
```

## 建築

**外框粗細（12/4 08:08 開發者：「跟旅館相同的外觀粗線條」）**：檢查後發現旅館、酒館、公會、民宅、商店、空地、診所這批外框約 2 格粗，後來收的圖（鐵匠鋪、裁縫店、神殿、鬥技場、紀念碑、墓園、事務所 1～4、勇者的家 1～4、員工宿舍、招待所、驛馬車站、馬廄、村口大門、村長家、王都城堡、兩棟皇室房屋）只有 1 格，有的地方還斷掉。已用 `design/buildings_front/thicken.py` 統一補成 2 格：不到 2 格的地方往外加一圈、沒外框的地方加兩圈，每棟大約大 1～3 格。以後收到的圖轉好後都要再跑一次。對照圖 `design/ui/k2/外框統一_全部建築.png`。

狀態：✅ 已驗收（不用再畫）、🟡 收到等驗收、⬜ 要畫、❌ 取消。

06:38 第二批（商店、裁縫店、鐵匠鋪）轉好：商店 81×61、裁縫店 81×61、鐵匠鋪 88×70 格；轉換改成保留更多顏色（48 色，原本 16 色會讓遮雨棚等顏色變淡），8 張都用新設定重轉，原大小放 design-wip `design/buildings_front/full/`（程式 `ai_px_full.py`），試放 `design/ui/k2/試做_外部AI建築_第二批.html`。

### 村莊・下層（大街）

| 狀態 | 名稱 | 提示詞（接在共用風格後面） |
| --- | --- | --- |
| 🟡 | 你的事務所（4 個等級；陰暗版取消） | 07:29 收到 1～4 級（開發者自己改成**酒紅屋頂**，招牌是合約卷軸，跟藍屋頂的公會分得開）。轉好：1 級 76×67、2 級 82×66、3 級 111×86、4 級 124×91 格（3、4 級 AI 畫得比較細，用較細的格子轉，讓等級越高越大、門還是跟小人差不多高）；design-wip `design/buildings_front/full/office_1～4.png`、對照圖 `design/ui/k2/事務所四級_對照.png`。**07:31 開發者：「不畫黑暗版本」→ 陰暗版取消，不請 AI 畫**；07:55「乙」：黑心時外觀也不用程式調色，維持原樣；等驗收 |
| ✅ | 旅館 | （已驗收） |
| ✅ | 酒館 | （已驗收） |
| ✅ | 廣場噴水池 | （已驗收） |
| 🟡 | 驛馬車站 | 12/4 08:06 收到（藍屋頂木亭、馬車招牌、時刻公告板、長椅、行李箱、馬蹄鐵旗），83×62 格；design-wip `design/buildings_front/full/coachstop.png`；等驗收 |
| 🟡 | 馬廄（一隻馬） | 12/4 08:06 收到（紅屋頂、一匹棕馬探頭、馬蹄鐵招牌、乾草、水槽、草叉、燈），88×67 格 → **08:07 開發者「馬廄小一點」：改用較粗格子轉成 72×54 格**（比旅館 81 格小）；design-wip `design/buildings_front/full/stable.png`；等驗收 |
| 🟡 | 村口大門（郊區村莊，柵欄） | 12/4 08:07 收到（原木拱門、房子＋樹的吊牌、藤蔓、燈、麥穗路標、兩側木柵欄和花草），118×57 格，中間空的、小人走得過去；design-wip `design/buildings_front/full/gate.png`；等驗收 |

### 村莊・中層（台地）

| 狀態 | 名稱 | 提示詞 |
| --- | --- | --- |
| ✅ | 冒險者公會 | （已驗收） |
| ✅ | 民宅 | （已驗收；Claude 用程式換屋頂顏色做出多種） |
| 🟡 | 鐵匠鋪 | （06:38 收到 AI 圖，已轉好放進村莊，等開發者驗收） |
| 🟡 | 裁縫店 | （06:38 收到 AI 圖，已轉好放進村莊，等開發者驗收） |
| 🟡 | 商店 | （06:38 收到 AI 圖，已轉好放進村莊，等開發者驗收） |
| 🟡 | 診所 | （06:45 一張一棟重產，72×61 格，大小跟其他棟一致；等驗收） |
| ❌ | 空房（出租） | **06:49 開發者：「空房改空地」→ 取消，住宅區那一格改放空地（用已驗收的工地圖）** |
| 🟡 | 勇者的家（4 階段） | 07:53 開發者回「乙」＋07:54 補一張兩層樓小屋 → 維持 4 階段：① 租的小屋 63×54 ② 買的房子（07:54 新的那張）75×56 ③ 成家（戒指花圈）84×65 ④ 有孩子 109×81 格，越來越大；design-wip `design/buildings_front/full/home_1～4.png`、對照 `design/ui/k2/勇者的家_對照.png`；等開發者確認順序和驗收 |

### 村莊・上層（山丘）

| 狀態 | 名稱 | 提示詞 |
| --- | --- | --- |
| 🟡 | 神殿 | （06:48 一張一棟重產，73×61 格，大小跟公會、診所一致；開發者重產時保留十字架；等驗收） |
| ✅ | 鬥技場 | （06:52 收到，81×68 格；角度略帶俯視看得到牆頂一圈；**07:10 開發者選甲：照這張用**） |
| 🟡 | 村長家 | 12/4 08:07 收到（綠屋頂、紅旗、陽台、房子麥穗招牌、公告板、白柵欄花圃），96×69 格，比旅館大一點、是村裡的大戶；design-wip `design/buildings_front/full/chief.png`；等驗收 |
| 🟡 | 歷代勇者紀念碑 | （07:14 收到，72×64 格；石碑浮雕勇者持劍、月桂葉、星、兩旁火盆紅旗、石階。沒刻名字，名字點紀念碑時在歷代勇者頁顯示；等驗收） |
| 🟡 | 墓園 | （07:14 收到，98×66 格；石拱門鐵柵門、墓碑、枯樹、石板小路。小路往畫面裡面延伸，像鬥技場一樣略帶俯視，當成「走進去的入口」；等驗收） |

### 事務所設施（放在事務所旁）

| 狀態 | 名稱 | 提示詞 |
| --- | --- | --- |
| 🟡 | 招待所 | 12/4 08:03 收到（酒紅屋頂、金星招牌、紅白條紋遮陽棚、床的立牌）。AI 畫得比較細，用較粗的格子轉成 69×55 格，比事務所 1 級（76 格）小一點、門跟小人差不多高；design-wip `design/buildings_front/full/guesthouse.png`；等驗收 |
| 🟡 | 員工宿舍 | 12/4 07:56 開發者「甲」：用開發者 07:54 給的**長屋**（紅屋頂兩層、三個屋頂窗，跟事務所同色一看就是自家的），94×63 格，design-wip `design/buildings_front/full/longhouse.png`；原本綠屋頂兩門的提示詞不用了；等驗收 |
| ✅ | 空地（工地樣子） | （06:46 收到，89×56 格；**06:47 開發者定：用在「空地」**——還沒蓋東西的位置，例如村民開店前那塊地、之後才解鎖的建築位置。設施／事務所「施工中」不用這張，照設-2 另外畫工人和鷹架） |
| — | 鴿子籠、紅十字招牌、煙、暖燈、木樁 | 小到不用 AI，Claude 自己畫 |

### 王都、據點

| 狀態 | 名稱 | 提示詞 |
| --- | --- | --- |
| 🟡 | 王都城堡 | （07:54 收到，100×66 格：藍尖塔、紅黃旗、盾徽、火盆、紅地毯；等驗收） |
| 🟡 | 王都民宅（2 種）＝皇室房屋 | 12/4 08:00 收到兩張，08:02 開發者：「兩棟都是皇室房屋」。藍屋頂（金百合旗、陽台、條紋遮陽棚）74×67 格、紅屋頂（紅百合旗、兩個煙囪）76×73 格；design-wip `design/buildings_front/full/bluehouse.png`、`redhouse.png`；等驗收 |
| ❌→⬜ | 王都車站（重畫） | 12/4 08:00 收到一張（鐘塔、藍屋頂、金邊，95×65 格，存 `station.png`），但招牌是**火車頭**、門裡有**火車車廂**，跟驛馬車的世界不合。08:02 開發者「甲」：請外部 AI 重畫，樓保留、只換這兩處。補給 AI 的話：`same building, but replace the train sign with a horse-drawn stagecoach sign, and show a parked stagecoach inside the archway instead of train cars. No trains anywhere.` |
| ✅ | 王都入口拱門 | （12/6 16:51 開發者：「王都入口給外部 AI 畫」；16:47「王都跟村子一樣是有拱門的」。12/6 16:55 開發者給圖、v19.74 換上；原本遊戲裡先用 Claude 程式畫的暫代圖 `BFRONT.capgate` 124×74 格。大小跟村口大門差不多：寬約 120 格、中間空的、小人走得過去）`a grand royal capital city gate arch, front view: two light-grey cut-stone towers on the left and right with small battlements and pointed royal-blue cone roofs topped with tiny gold finials, a stone arch beam with a keystone spanning between the towers, a hanging royal-blue banner with a gold crown emblem under the arch (no text), a lit wall torch on each tower, short low stone walls with red flower boxes on both outer sides, a strip of cobblestone at the bottom; the opening under the arch is EMPTY so a person can walk through; matches the royal castle and the royal houses already drawn (light stone, royal blue, gold trim)` |
| 🟡 | 獵人小屋（森林據點） | （12/4 08:13 改用共用原木小屋基底，Claude 補細節，不再請 AI 畫） （12/4 08:10 開發者：AI 只畫基礎外型，細節由 Claude 補）`a plain log cabin: round log walls, a simple wooden gable roof, one wooden door in the middle, one small window on each side, a stone foundation strip. Keep it SIMPLE: only the basic structure, no props, no decorations, no signs, no plants, no animals, no people.`｜**Claude 補的細節**：見下方「據點細節」 |
| 🟡 | 綠洲營地（荒地據點） | （12/4 08:13 改用共用原木小屋基底，Claude 補細節，不再請 AI 畫） （12/4 08:10 開發者：AI 只畫基礎外型，細節由 Claude 補）`one plain beige canvas tent: a large A-shaped tent with a tied-open front flap showing a dark entrance, wooden poles and ropes pegged to the ground. Keep it SIMPLE: only the basic structure, no props, no decorations, no signs, no plants, no animals, no people.`｜**Claude 補的細節**：見下方「據點細節」 |
| 🟡 | 礦工營地（礦坑據點） | （12/4 08:13 改用共用原木小屋基底，Claude 補細節，不再請 AI 畫） （12/4 08:10 開發者：AI 只畫基礎外型，細節由 Claude 補）`a plain mine entrance: a dark tunnel opening in a rocky hillside, framed by thick wooden support beams on both sides and across the top. Keep it SIMPLE: only the basic structure, no props, no decorations, no signs, no plants, no animals, no people.`｜**Claude 補的細節**：見下方「據點細節」 |
| 🟡 | 小漁港（海岸據點） | （12/4 08:13 改用共用原木小屋基底，Claude 補細節，不再請 AI 畫） （12/4 08:10 開發者：AI 只畫基礎外型，細節由 Claude 補）`a plain small fishing hut on a short wooden pier: weathered blue wooden plank walls, a simple sloped roof, one door, one small window, wooden pier posts underneath. Keep it SIMPLE: only the basic structure, no props, no decorations, no signs, no plants, no animals, no people.`｜**Claude 補的細節**：見下方「據點細節」 |
| 🟡 | 山屋（雪山據點） | （12/4 08:13 改用共用原木小屋基底，Claude 補細節，不再請 AI 畫） （12/4 08:10 開發者：AI 只畫基礎外型，細節由 Claude 補）`a plain mountain hut: lower half stone wall, upper half log wall, a steep wooden roof, a stone chimney, one thick wooden door, one small window. Keep it SIMPLE: only the basic structure, no props, no decorations, no signs, no plants, no animals, no people.`｜**Claude 補的細節**：見下方「據點細節」 |
| 🟡 | 前線堡壘（魔王城前據點） | （12/4 08:13 改用共用原木小屋基底，Claude 補細節，不再請 AI 畫） （12/4 08:10 開發者：AI 只畫基礎外型，細節由 Claude 補）`a plain small frontline fort: dark grey stone wall with battlements on top, one heavy wooden gate with iron bands in the middle, one square watch tower on one side. Keep it SIMPLE: only the basic structure, no props, no decorations, no signs, no plants, no animals, no people.`｜**Claude 補的細節**：見下方「據點細節」 |
| 🟡 | 安全點柵欄（路線入口） | （12/4 08:23 開發者給圖當基底，Claude 放各區素材） （12/4 08:10 開發者：AI 只畫基礎外型，細節由 Claude 補）`a plain low wooden fence enclosing a small square of dirt ground, with an open gap in the front as the entrance. Nothing inside the fence. Keep it SIMPLE: only the basic structure, no props, no decorations, no signs, no plants, no animals, no people.`｜**Claude 補的細節**：見下方「據點細節」 |

### 據點細節（Claude 自己畫上去）

**12/4 08:23 開發者給了安全點的圖（木柵欄圍一塊泥土地、前面開口）＋三包 Kenney 素材（Tiny Farm、Tiny Ski、Tiny City，都是 CC0 可以免費用）**：
- 安全點：用開發者這張當 6 區共用的基底（`full/safe_base.png`，67×45 格），裡面放各區的素材，左下放木牌。
- 據點和安全點的小東西：**Kenney 包裡有的就直接用正版的**（松樹、灌木、柴堆、斧頭、鏟子、石頭、水桶、木桶、麻袋、雪松、雪人、紅旗、藥草、麥子、莓果叢），沒有的才用 Claude 照同風格畫的（鹿角、毛皮、棕櫚樹、陶罐、石井、礦車、十字鎬、漁網、魚桶、海鷗、小船、雪橇、盾徽、尖木樁、火盆）。
- 素材放 design-wip `design/kenney/tiny-farm、tiny-ski、tiny-city/`；Tiny Farm 的壓縮檔上傳不完整，132 張小圖都救回來了，只缺一張 Sample.png（範例圖，不影響）。
- **12/4 08:26 開發者：「你自己畫的要參照 Kenney 的粗線條跟 Q 版跟配色」**→ Claude 自畫的規則：塞滿 16×16 格、Q 版圓胖、最細的地方也有 2 格寬（不畫 1 格細線）、深色外框 #3f2631（**08:29 開發者問粗細為何不同 → 量過 Kenney Tiny 三包的外框其實大多是 2 格，Claude 原本畫 1 格；改成 2 格**，對照 `design/ui/k2/外框粗細_Kenney對照.png`；跟建築統一的 2 格外框一致）、底色＋右下暗一階＋左上一兩點亮色、**只用從三包 Kenney 素材抽出來的 63 個顏色**（`design/kenney/palette.json`）。16 樣重畫，一覽 `design/ui/k2/據點小物件_16格.png`（前 6 格是 Kenney 正版對照）；程式 `design/buildings_front/outpost_props_k.py`。
- 08:26 圖：`design/ui/k2/野外據點_Kenney素材版.png`（程式 `design/buildings_front/outpost_make.py`）。

**12/4 08:13 開發者：「據點統一用這個當基底，其餘各區域的細節你自己加」**——用開發者給的原木小屋（三角屋頂、兩扇窗、中間木門、石頭地基）當 6 個據點共用的基底，轉好 86×65 格（`design/buildings_front/full/outpost_base.png`）。**據點不用再請外部 AI 畫**，上面 7 段提示詞作廢。**12/4 08:18 開發者：「加的東西一樣要維持 16×16 像素 Kenney 風格」**→ 08:22 重畫：每樣小東西都放在 16×16 格子裡，粗胖、1 格深色外框、2～3 個色階（一覽 `design/ui/k2/據點小物件_16格.png`，24 樣）。海岸牆色 08:17 開發者要改，給了三選一（甲原木／乙漂流木灰（推薦）／丙白牆，`海岸據點_顏色三選一.png`），**08:20 開發者選甲：海岸小屋用原木色、不刷漆**。Claude 08:15 畫好初稿 `outpost_forest/oasis/mine/coast/snow/front.png`（程式 `design/buildings_front/outpost_make.py`，對照 `design/ui/k2/野外據點_六區.png`），等開發者看：

12/4 08:10 開發者：「野外據點只要畫一棟基礎，其餘由你補上細節」。AI 圖轉好、補外框後，Claude 再畫上：

- 獵人小屋：門上鹿角、牆上晒的毛皮、屋頂青苔、門邊柴堆、弓靠牆
- 綠洲營地：木頭晒白、屋頂蓋紅白條紋布、棕櫚樹、陶罐、石井
- 礦工營地：屋頂蒙灰、載金礦的礦車和鐵軌、十字鎬、門邊油燈、木箱、石堆
- 小漁港：原木色（08:20 定）、整棟站在木碼頭上、漁網、魚桶、小船、屋頂海鷗
- 山屋：屋頂積雪、屋簷冰柱、煙囪冒煙、柴堆、紅雪橇
- 前線堡壘：木頭變暗、屋頂紅旗、門上盾徽、兩側尖木樁柵欄、門口兩個火盆
- 安全點柵欄：裡面的藥草叢、一小堆礦石、木牌（各區換成該區的素材）

## 小物件（每張一個，比建築小）

```
（共用風格同上，但把 building 換成 small prop）
```

| 狀態 | 名稱 | 用在哪 | 提示詞 |
| --- | --- | --- | --- |
| ⬜ | 水井 | 住宅區 | `a small stone water well with a little wooden roof, a rope and a wooden bucket, moss on the stones` |
| ⬜ | 晒衣繩 | 住宅區 | `a clothesline between two wooden posts with colorful shirts, socks and a towel, clothespins` |
| ⬜ | 菜園 | 住宅區 | `a tiny vegetable garden patch with cabbages, carrots and a scarecrow, behind a low wooden fence` |
| ⬜ | 委託公告板 | 冒險準備區、據點 | `a wooden notice board with a small roof, several pinned quest papers with red wax seals` |
| ⬜ | 練習木樁 | 冒險準備區、訓練室 | `a wooden training dummy with a straw head and a dented metal plate on the chest, on a post` |
| ⬜ | 藥水攤 | 冒險準備區 | `a small market stall with a striped cloth roof selling red, blue and green potion bottles, a price sign` |
| ⬜ | 香爐 | 神殿前 | `a bronze incense burner on three legs with glowing embers and a thin curl of smoke` |
| ⬜ | 路燈、木箱、木桶、長椅、花圃 | 各區（取代斜角的 p_lamp、p_crate、p_barrel、p_bench、p_flowers） | `an iron street lamp with a warm glow` / `a wooden crate with iron corners` / `a wooden barrel with iron hoops` / `a wooden park bench` / `a small flower bed with a stone border`（各一張） |
| ⬜ | 路標 | 各區、草原岔路口（取代斜角的 post_sign） | `a wooden signpost with two arrow boards pointing left and right, a little grass at the base` |
| ⬜ | 草堆、木柵欄 | 村莊各處 | `a small round haystack with a pitchfork` / `a short rustic wooden fence section` |

## 圖示（16×16，Kenney 風格）

42 張新素材圖示（28 種少見部位＋14 種採集素材，名單見規格樹 E1-1a、E1-1b）。
注意：AI 很難畫準 16×16，建議先試 3 張（例：野豬牙、銅礦、止血草），看結果再決定要用 AI 還是照 v18.49 的規則由 Claude 自己畫（外框 2 格粗、內部分界 2 格、圖案縮在中間短胖）。

```
16x16 pixel art item icon in the style of Kenney Tiny Dungeon, thick 2-pixel dark outline, chubby simple shape centered, 3-4 colors, transparent background, no anti-aliasing: [物品，例：a boar tusk]
```

## 不用 AI 的

- 地形（階梯式草坡、泥土路、商業區鋪石、溪和瀑布、遠山雲、後面的森林、前景草叢柵欄）：Claude 用程式畫（tiers4.py）。
- 野外每區 4 格「越深越暗」：用原圖程式換色（A2-5 定的）。
- 小人、怪物、樹、馬、馬車：本來就是正面／側面，不用重畫。
- 事務所設施的小東西（鴿子籠、紅十字、煙、暖燈、木樁）：Claude 自己畫。
