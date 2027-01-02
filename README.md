# 劈哩啪年 Pili Pa Nian

一個小女孩，對上滿畫面的年獸。法寶自己出手，你負責跑位、衝刺和放大招。邊打邊挑升級、開寶箱、讓法寶進化；每晚賺的銅錢拿去練功、幫法寶升星、養跟著你打的神獸。

One little girl against a street full of beasts. Her talismans fire by themselves; you steer, dash and call the ultimate. Pick upgrades, open chests and evolve what you carry. Lucky money from each night buys practice, stars for weapons, and a mythical beast that fights beside her.

每位主角有自己的法術：小女孩帶仙女棒是鳳火、帶驅邪符是雷符，小龍是喚龍。當晚升到 Lv3、6、9 各學會一招，自動施放；大招在 Lv6、Lv14 各變強一段。數字見 `docs/HORDE.md`「法術系統與三段大招」。

## 玩法 / The game

五分鐘一局，六波年獸，最後打年獸王。打得越快，怪補得越快。一局最多帶五件法寶，每一件升滿再配上它的配方都能進化；放炮和漩渦會自己出手。一晚有三次「三燈陣」加分關，點亮三盞燈就把圈裡的年獸一起炸掉，不理它也能過關。前十五晚每晚開一樣新東西，三條街各五級，一共十五關，之後還有鞭炮十串。

A night takes five minutes: six waves, then the Nian King. The faster you clear, the faster they come. Carry up to five talismans, every one of which can evolve; the cannon and the whirl fire by themselves. Three times a night a ring of lamps stands for a bonus you may ignore. Something new opens after each of the first fifteen nights, and three streets with five levels each make fifteen levels, with ten harder ones after them.

2026-12-30 起頁面只開這一種（V3）；較早的「經典局」已從頁面拿掉，原始碼和測試還留在 repo（`src/main.js`、`src/ui`、`src/game` 和部分 `src/data`），不會載入也不打包。規則與數值的理由在 [docs/HORDE.md](docs/HORDE.md)。

## 開始玩 / Play

用瀏覽器打開 `index.html`。不用安裝、不用建置，需要 WebGL2。設定裡可切換中文與英文，還沒選過時看網址的 `?lang=zh` 或 `?lang=en`，再看瀏覽器語言。

Open `index.html` in a browser with WebGL2. No install, no build step.

## 操作 / Controls

| | 手機 | 滑鼠 | 鍵盤 |
|---|---|---|---|
| 跑 | 左邊虛擬手把（拇指放哪，手把就到哪） | 指哪跑哪，不用按 | 方向鍵或 WASD |
| 衝刺 | 「衝刺」鈕 | 左鍵 | 空白鍵或 Shift |
| 大招 | 「大招」鈕 | 右鍵 | E |
| 選升級卡 | 點卡片 | 點卡片 | 1、2、3 |

其他全部自動。升級、進化時那一晚會停下來等你選；寶箱和加分關不會停。站著不動太久年獸會變兇，跑起來就解除。Esc 或 P 暫停。

## 特效品質與預覽 / Effect quality and bench

設定與暫停畫面可選「特效品質」：自動（依裝置表現調整）、低、中、高。

打開 `index.html?vfx`（或 `#vfx`）進入特效預覽：逐項重播命中、爆炸、連鎖、衝刺、大招、Boss 死亡，切換 100／500／1000／3000 隻，並顯示 FPS、Frame Time、Draw Calls、粒子、怪物、痕跡與記憶體。

Open `index.html?vfx` for the effects bench: every effect on its own, up to 3,000 beasts, with live cost figures.

## 專案結構 / Layout

玩法、美術與數值的理由在 [docs/GAME_DESIGN.md](docs/GAME_DESIGN.md)。

```
index.html        畫面骨架與腳本載入順序
css/style.css     選單與遊戲中資訊
src/core          工具、存檔、音訊
src/data          關卡、任務、籤、對聯、年獸、法術、養成、文字（調整內容只改這裡）
src/game          規則，不碰 DOM，可在 Node 執行
src/render        剪紙圖集、人物與場景物件、地面、WebGL2 批次繪圖、煙火
src/audio         音樂與音效，進得了遊戲之後才在背景下載
src/art           V3 的角色、怪物、特效圖（tools/forge 產生，不要手改），開頁後才下載
src/ui            選單與讀數
src/dev           特效預覽，只有 ?vfx 才載入
tests             單元測試與機器人平衡表
tools/fonts.mjs   改過文字後，重新產生字型子集
tools/forge       V3 的角色、怪物、特效怎麼畫出來；改完執行 `bun tools/forge/bake.mjs` 重新產生 src/art
```

沒有任何相依套件，不用安裝。指令統一用 [Bun](https://bun.sh) 執行：

```
bun run test                       # 全部測試（規則與特效預算）
bun run balance                    # 機器人平衡表
bun run fonts                      # 改過文字後重建字型子集
node tests/balance.js 6 s1         # 機器人試玩小年夜，每種程度 6 局（沒有升級、沒有神獸）
node tests/balance.js 5 s1 0.9 auto # 同上，但完全不選升級紙條
FATE=bang node tests/balance.js 4 s2 # 抽了某支籤再試玩
node tests/idle.js                 # 站著不動和機器人的對照
node tests/career.js 0.2 1 phoenix # 機器人從頭打到元宵，邊打邊升級，可指定神獸
node tests/v3idle.js 24 fire,charm temple both # V3：站著不動、機器人、新手保護的對照；TIER、FATE、BOON 可加條件
node tests/v3career.js 6 4 14       # V3：新手連玩兩星期的銅錢、練功、升星、神獸與關卡
node tests/v3fps.mjs               # V3：最擠時的幀成本，各種更新率的規則步數
node tests/v3load_time.mjs         # 不同網速下多久能開始玩
bun run test:iframe                # V3：跨網站 iframe 三種尺寸，英文新存檔，滑鼠鍵盤與觸控模擬，從 Play 到再玩一次
bun run sim:first                  # V3：固定 12 局，看第一、第二個燈陣圈到幾隻
bun run release                    # 把目前 commit 需要的檔案打包成 zip，附清單，放在 release/（不上傳）
bun run covers && bun run preview  # 三張封面與兩支預覽影片，放在 release/
```

送審檢查表在 docs/CRAZYGAMES_CHECKLIST.md。網址加 ?date=2027-02-06 可以看那一天的籤。

字型：Chiron GoRound TC，SIL Open Font License。

前一版《AFTERBURST 爆後追光》在 git 紀錄的 `9663ee5`。
