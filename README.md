# 勇者經紀人（原名孤勇者）

手機直式放置型人生模擬遊戲。你是勇者的經紀人。

- 線上遊玩：https://wj4jw4990022.github.io/renee0911/
- 存檔存在各自瀏覽器裡（localStorage）。

## 檔案結構（v17.27 起拆檔；12/7 補到 v20.75）

載入順序照 `index.html`，不能換；`js/main.js` 雖然寫在表的最後，`js/tut.js` 其實在它後面載入。

| 檔案 | 內容 |
| --- | --- |
| `index.html` | 頁面骨架，依序載入下面的檔案 |
| `css/style.css` | 全部樣式 |
| `js/data.js` | 基本設定、資料表（區域、職業、個性、天賦、寶物、事務所等級、NPC） |
| `js/combat.js` | v18：新戰鬥系統——九種能力（`hStats`）、戰力（`power2`）、10 個分支（`BRANCH`）、裝備 7 格、28 種怪（`MON2`）、每天打怪（`step2`）、任務／精英／魔王真的打（`fightSim`、`simMission`）、技能（`SKILL`）、傷害數字（`drawHuntFx`）。數字從 design-wip `design/data/stats.py`、`monsters.py` 來 |
| `js/loot.js` | v18.6：寶箱、鑰匙、裝備顏色（白綠藍紫金）、開箱、鐵匠強化／回收、魔力（`maxMp`、`SKCOST`）、花錢頁倉庫畫面（`lootView`） |
| `js/sim.js` | 狀態、每天的流程、戰鬥、傷病、事件、人際、委託、結局與下一代 |
| `js/art.js` | 圖檔資料：Kenney 角色、表情泡泡、裝備圖示、斜角建築、怪物（v17.33，由 `tools/build_art.py` 產生，不要手改） |
| `js/map.js` | 地圖、鏡頭、角色／怪物／建築造型、任務演出、交通、事件小窗格 |
| `js/ui.js` | 介面：上方資訊、對話、底部選單各分頁、設定 |
| `js/life.js` | v17.102：每天一件小事、點勇者給指示、陪他、聊心事、相簿、新玩法（選秀、賽馬、拍賣會、防衛戰、成就……） |
| `js/icons6.js`、`js/front.js`、`js/talk.js` | 自動產生，不要手改：圖示、正面建築圖、大事台詞（從 `docs/台詞/` 轉） |
| `js/smith.js` | 加工、鐵匠打造、強化 |
| `js/ware.js` | 倉庫：藥水、寶箱、商店 |
| `js/wild.js` | 野外每區 4 層、繩索／藤蔓、據點、採集 |
| `js/dqvoice.js` | 每天問你的問題照個性換問法 |
| `js/scandal.js` | 醜聞：週報、他的說法、打聽 |
| `js/npctalk.js` | NPC 頭上泡泡、互聊、點一下說話 |
| `js/hidden.js` | 隱藏事件 15 個（傳聞 → 線索板 → 開演） |
| `js/drama.js` | 大事對話（劇場式）、約定本、大事排隊 |
| `js/pages7.js` | 勇者 5 頁、委託和排程 |
| `js/biz.js` | 跑業務、經紀人能力、線索板、搶客人 |
| `js/tabs8.js` | 選單補的「新」分頁 |
| `js/office9.js` | 事務所 6 頁 |
| `js/events10.js` | 活動與人生：武鬥大會、拍賣會、賽馬、新秀挑戰、防衛戰 |
| `js/agent0.js` | 開新遊戲先捏經紀人 |
| `js/dev.js` | 開發者試用（看各地區畫面、放大縮小） |
| `js/tut.js` | 新手教學（他邊玩邊教） |
| `js/main.js` | 存檔、主迴圈、開始遊戲（要最後載入） |
| `manifest.webmanifest`、`icons/` | 加到主畫面用的名稱、圖示（v17.28） |
| 角色圖 | Kenney Tiny Dungeon（CC0，https://kenney.nl），換色、拼裝在遊戲裡即時做 |
| `fonts/` | 俐方體11號（Cubic 11）點陣字，SIL Open Font License（見 `fonts/Cubic_11-OFL.txt`） |
| `tools/build_art.py` | 從 design-wip 分支的 `design/` 重新產生 `js/art.js` |
| `sw.js` | App 模式：有網路拿最新版，沒網路用上次存下的（v17.28） |

注意：

- 幾個 js 檔共用同一個全域範圍，`index.html` 裡的載入順序不能換（data → combat → loot → sim → art → map → ui → life → main）。
- 接手先看 `交接_從這裡開始.md`；討論決議與待辦在 `docs/`。
- 改版時把 `index.html` 裡每個檔名後面的 `?v=` 一起改掉，玩家才不會讀到瀏覽器快取的舊檔。
