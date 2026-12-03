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

## 共用風格提示詞（每張都加在最前面）

```
Pixel art building in the SAME style and the SAME level of detail as the attached accepted samples (guild hall, cottage, inn, fountain, tavern): Kenney "Tiny Dungeon"-inspired chibi proportions, chunky shapes, thick dark-plum outline (#3f2631) around the whole object and between parts, flat colors with one highlight and one shadow tone, no anti-aliasing, no gradients, no dithering.
Include charming details like the samples: visible roof tiles, wooden beams / half-timber frame, window panes with crossbars, a stone foundation strip at the bottom, a hanging or wall-mounted sign with a clear icon, small props at the door (barrels, crates, flower boxes, plants, lanterns).
Front-view for a 2D side-scrolling game (like MapleStory village houses): straight-on front elevation, only the front wall, door, windows and the slope of the roof are visible, NO isometric or 3/4 angle, no side wall.
Cozy rustic fantasy countryside village. Transparent background, single object centered, standing on a flat ground line. Use the same pixel size as the samples: the door is about 15 pixels tall, a person is about 16 pixels tall.
```

## 建築

狀態：✅ 已驗收（不用再畫）、⬜ 要畫。

### 村莊・下層（大街）

| 狀態 | 名稱 | 提示詞（接在共用風格後面） |
| --- | --- | --- |
| ⬜ | 你的事務所（4 個等級＋陰暗版，共 5 張） | `a talent agency office for adventurers, the most important building in the village. Cream plaster walls with golden-yellow trim, blue tiled roof, a golden star emblem above the door, a small flag on the roof, a brass name plate by the door, potted plants. Level 1 = small one-story office with one door and two windows; level 2 = two stories, balcony railing on the 2nd floor; level 3 = two stories plus a small clock tower in the middle; level 4 = grand two-story hall with two side towers, double doors, banners hanging on both sides. Dark version = same shape as level 4 but walls gloomy purple-grey, cracked plaster, a crooked broken sign, dim greenish windows, wilted plants.` |
| ✅ | 旅館 | （已驗收） |
| ✅ | 酒館 | （已驗收） |
| ✅ | 廣場噴水池 | （已驗收） |
| ⬜ | 驛馬車站 | `a small countryside coach stop. A wooden shelter with a blue tiled roof held up by two thick wooden posts, a long wooden bench under it, a timetable notice board with pinned papers on the back wall, a hanging lantern, a wooden sign on top with a horse-and-carriage icon, a few travel trunks and a sack beside the bench, a small potted plant. No carriage in the picture (the game draws the carriage separately).` |
| ⬜ | 馬廄（一隻馬） | `a cozy wooden horse stable with ONE horse. Red-brown plank walls, red tiled roof with a small hay loft window under the roof peak, one wide stall door in the middle with ONE brown horse with a dark mane looking out over the half door, a horseshoe sign above the door, a hay bale and a wooden water trough at the side, a pitchfork leaning on the wall, a lantern on a hook.` |
| ⬜ | 村口大門（郊區村莊，柵欄） | `a rustic countryside village entrance gate, NOT a city or castle gate. Two rough wooden log posts with a simple wooden crossbeam arch on top, a hand-painted wooden name board hanging from the arch, a low wooden picket fence extending to both left and right sides of the gate, wildflowers and tall grass at the bottom of the posts, a small lantern hanging on one post, a little wooden signpost beside the gate. Warm, welcoming, farm-village feeling.` |

### 村莊・中層（台地）

| 狀態 | 名稱 | 提示詞 |
| --- | --- | --- |
| ✅ | 冒險者公會 | （已驗收） |
| ✅ | 民宅 | （已驗收；Claude 用程式換屋頂顏色做出多種） |
| ⬜ | 鐵匠鋪 | `a village blacksmith forge. Dark grey stone walls with a heavy wooden beam frame, dark slate roof, a big stone chimney with smoke, a wide open front with a glowing orange furnace inside, an iron anvil and a hammer in front of the door, a rack with a few swords and shields leaning on the wall, a water barrel, an anvil-shaped hanging sign.` |
| ⬜ | 裁縫店 | `a small tailor shop. Timber frame with pale pink plaster walls, green tiled roof, a red-and-white striped awning over the shop window, a dress mannequin and rolls of colorful cloth visible in the window, a hanging sign with needle and thread, a flower box under the window, a small wooden step at the door.` |
| ⬜ | 商店 | `a small general store. Warm wooden walls, red tiled roof, a blue-and-white striped awning, a display window with jars and bags, wooden crates of apples and potatoes in front, a barrel, a hanging sign with a coin bag icon, a little chalkboard price sign by the door.` |
| ⬜ | 診所 | `a small village clinic. Clean white plaster walls, green tiled roof, a big red cross sign above the door, windows with little white curtains, a wooden bench by the door, potted medicinal herbs, a small sign with a potion bottle icon.` |
| ⬜ | 空房（出租） | `a small empty cottage of the same style as the accepted cottage, but with closed wooden shutters, a little dusty, a wooden "FOR RENT" sign stuck in the ground in front, a bit of overgrown grass at the base.` |
| ⬜ | 勇者的家（4 個階段，共 4 張） | `the hero's home. Stage 1 = a tiny rented one-room cottage, plain wooden walls, brown roof, one small window, a boot scraper at the door; stage 2 = a nicer bought cottage, cream walls, blue roof, chimney, flower box, a sword hung on the wall by the door; stage 3 = home for a couple, same cottage with a small porch, two chairs, hanging flower pots, warm lit windows; stage 4 = a bigger two-story family house, blue roof, porch, a small wooden toy horse and a ball in the front yard, laundry on a short line.` |

### 村莊・上層（山丘）

| 狀態 | 名稱 | 提示詞 |
| --- | --- | --- |
| ⬜ | 神殿 | `a small countryside temple. White stone walls with golden trim, blue tiled roof, a tall bell tower in the middle with a bronze bell, a round stained-glass window above the double doors, two candle lanterns at the door, stone steps, potted white flowers, a golden sun emblem on top.` |
| ⬜ | 鬥技場 | `a small village arena seen from the front. A curved stone wall with battlements, red banners with a crossed-swords emblem hanging on the wall, a big arched wooden gate in the middle with iron studs, torches on both sides of the gate, wooden spectator bleachers peeking over the top of the wall, a weapon rack by the gate.` |
| ⬜ | 村長家 | `the village chief's house. Cream plaster walls with wooden beams, blue tiled roof, a small flag on the roof, a wooden balcony, a notice board with pinned papers next to the door, a low white picket fence with a flower garden in front, a lantern over the door.` |
| ⬜ | 歷代勇者紀念碑 | `a stone memorial for past heroes. A tall grey stone obelisk with rows of engraved names, a carved sword relief near the top, a small laurel wreath, lit candles and small bouquets of flowers at the base, a short stone step around it.` |
| ⬜ | 墓園 | `a small peaceful countryside graveyard row: four rounded tombstones and two wooden crosses of different heights, small flowers in front of some of them, behind a low old wooden fence, a little tree stump.` |

### 事務所設施（放在事務所旁）

| 狀態 | 名稱 | 提示詞 |
| --- | --- | --- |
| ⬜ | 招待所 | `a small elegant guest house annex that matches the agency office: cream walls with golden trim, blue tiled roof, a pretty arched door, warm lit windows with curtains, a hanging lantern, a welcome mat, potted flowers.` |
| ⬜ | 員工宿舍 | `a modest two-room staff dormitory. Plain wooden plank walls, green tiled roof, two doors side by side, a short laundry line with work clothes beside it, a bucket and a broom by the door.` |
| — | 鴿子籠、紅十字招牌、煙、暖燈、木樁 | 小到不用 AI，Claude 自己畫 |

### 王都、據點

| 狀態 | 名稱 | 提示詞 |
| --- | --- | --- |
| ⬜ | 王都城堡 | `a royal castle seen from the front: white stone walls, tall towers with pointed blue roofs and golden flags, a big arched gate with a lowered drawbridge, royal blue banners with a crown emblem, guards' lanterns.` |
| ⬜ | 王都民宅（2 種） | `a city townhouse, narrow and tall, two to three stories, stone ground floor and plaster upper floors, tiled roof, window boxes with flowers, a shop sign on the ground floor; make 2 variations with different colors.` |
| ⬜ | 王都車站 | `a city coach station building: stone walls, a big round clock above the entrance, arched windows, a ticket window, luggage trunks stacked by the door, a lamppost.` |
| ⬜ | 獵人小屋（森林據點） | `a log cabin hunter's lodge: round log walls, green moss on the roof, deer antlers above the door, furs drying on a wooden rack, a bow and quiver hanging by the door, a chopping block with an axe, a small campfire.` |
| ⬜ | 綠洲營地（荒地據點） | `a desert oasis camp: two beige canvas tents with striped flaps, a small palm tree, a stone water well, clay pots, a camel saddle on a crate, a hanging lantern.` |
| ⬜ | 礦工營地（礦坑據點） | `a miners' camp at a mine entrance: a dark tunnel opening framed by wooden support beams, a mine cart full of ore on rails, a pickaxe and shovel leaning on the frame, hanging lanterns, a small wooden shed with a tin roof.` |
| ⬜ | 小漁港（海岸據點） | `a small fishing harbor hut on a wooden pier: weathered blue wooden walls, fishing nets hanging on the wall, barrels of fish, an anchor sign, a little rowboat tied to the pier, a seagull on the roof.` |
| ⬜ | 山屋（雪山據點） | `a snowy mountain hut: stone and log walls, thick snow on the roof with icicles, chimney with smoke, a stack of firewood, a pair of skis and a snow shovel leaning by the door, warm lit window.` |
| ⬜ | 前線堡壘（魔王城前據點） | `a small frontline fortress: dark stone walls, a wooden palisade with sharpened stakes, a watch tower with a torch, red-and-black war banners, a reinforced wooden gate, weapon racks and crates of supplies.` |
| ⬜ | 安全點柵欄（路線入口） | `a fenced gathering spot at a trail entrance: a low wooden fence square, herb bushes and a small pile of ore inside, a tiny tool shed with a slanted roof, a lantern on a post, a sack and a basket.` |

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
