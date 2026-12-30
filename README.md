# 劈哩啪年 Pili Pa Nian

一個小女孩，對上滿畫面的年獸。法術會自己放，升級時從旁邊的紙條挑一張，你只要跑位，在對的時候放炮、衝刺、開漩渦、放大招。每關拿到的福錢可以強化小女孩、養神獸、買衣服。

One little girl against more than a thousand beasts on screen. Spells cast themselves; each level slides in three upgrade slips to pick from while play goes on; you steer and choose when to light the string, dash, open a whirl or call the ultimate. Lucky money from each night trains her, raises a mythical beast that fights beside her, and buys outfits.

## 玩法 / The game

打開就是 **V3「牽燈引獸，圍陣放炮」**：碰亮三盞燈，把年獸圍進燈繩裡，整圈鞭炮一起炸。五分鐘一局，最後打年獸王；賺到的銅錢拿去點亮樹狀天賦。2026-12-30 起只開這一種；較早的「經典局」已從頁面拿掉，原始碼和測試還留在 repo（`src/main.js`、`src/ui`、`src/game` 和部分 `src/data`），不會載入也不會打包。操作：WASD 移動（或滑鼠帶路）、左鍵或空白鍵放炮、Q 漩渦、E 或右鍵大招、Shift 衝刺、Esc 暫停；手機是左邊拖曳、右邊四顆按鈕。規格對照、和規格不同的地方、還沒實測的項目都在 [docs/V3_SPEC.md](docs/V3_SPEC.md)。以下從「操作」到「特效品質與預覽」說明的是已拿掉的經典局。

V3 opens by default: light three lamps, close the rope around the beasts, and the whole ring goes off. Since 2026-12-30 this is the only game the page opens; the classic one stays in the repository but is neither loaded nor packed.

## 開始玩 / Play

用瀏覽器打開 `index.html`。不用安裝、不用建置，需要 WebGL2。設定裡可切換中文與英文，還沒選過時看網址的 `?lang=zh` 或 `?lang=en`，再看瀏覽器語言。

Open `index.html` in a browser with WebGL2. No install, no build step.

## 操作 / Controls

| | 手機 | 滑鼠 | 鍵盤 |
|---|---|---|---|
| 跑 | 左邊虛擬手把（拇指放哪，手把就到哪） | 指哪跑哪，不用按 | 方向鍵或 WASD |
| 放炮（中招） | 「放炮」鈕 | 左鍵 | 空白鍵 |
| 風火衝 | 「衝刺」鈕 | | Shift |
| 乾坤漩渦 | 「漩渦」鈕 | | Q |
| 大招 | 「大招」鈕 | 右鍵 | E、Enter 或 4 |
| 選升級紙條 | 點紙條 | 點紙條 | 1、2、3 |

普通攻擊全部自動。升級時左邊滑出三張紙條，遊戲不停，6 秒沒選就自動拿第一張。站著不動太久會被圍住，跑起來就解除。Esc 暫停，M 靜音。

每一晚的玩法不同：護送神轎、守歲添火、搬元寶進財、燈籠連線。任務不做也能過關，做成了有大獎和第四個福字。第一關過後，開打前可以抽一支籤，每支都有好處和代價。兩個成對的法術都到 3 級，會湊成一副對聯，多一種招式。

Every night plays differently: escort a god, keep four fires, carry gold, or join lanterns into figures. Tasks are optional and pay well. After the first night you may draw a fortune stick with one gain and one cost, and two paired spells at rank 3 complete a couplet with a new effect.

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
node tests/v3career.js 6 4 7        # V3：新手連玩七天的銅錢、天賦與解鎖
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
