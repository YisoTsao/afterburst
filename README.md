# 劈哩啪年 Pili Pa Nian

拖著一串鞭炮在廟口跑，等年獸追成一排，放手點火。繞一圈把牠們圍起來，整圈一起爆。

Drag a string of firecrackers around the yard, let the Nian beasts chase it, then let go. Circle a crowd and the whole loop goes off at once.

## 開始玩 / Play

用瀏覽器打開 `index.html`。不用安裝、不用建置，需要 WebGL2。`?lang=zh` 或 `?lang=en` 可指定語言。

Open `index.html` in a browser with WebGL2. No install, no build step.

## 操作 / Controls

| | 手機 | 滑鼠 | 鍵盤 |
|---|---|---|---|
| 跑，拖出鞭炮 | 按住拖曳 | 按住左鍵 | 方向鍵或 WASD |
| 點火 | 放手 | 放開 | 空白鍵 |

Esc 暫停，M 靜音，1 到 3 選紅包。

## 專案結構 / Layout

玩法、美術與數值的理由在 [docs/GAME_DESIGN.md](docs/GAME_DESIGN.md)。

```
index.html        畫面骨架與腳本載入順序
css/style.css     選單與遊戲中資訊
src/core          工具、存檔、音訊
src/data          關卡、年獸、紅包、文字（調整內容只改這裡）
src/game          規則，不碰 DOM，可在 Node 執行
src/render        剪紙圖集、地面、WebGL2 批次繪圖、煙火
src/ui            選單與讀數
tests             單元測試與機器人平衡表
tools/fonts.mjs   改過文字後，重新產生字型子集
```

```
node --test tests/sim.test.js      # 單元測試
node tests/balance.js 6 s1         # 機器人試玩小年夜，每種程度 6 局
```

字型：Chiron GoRound TC，SIL Open Font License。

前一版《AFTERBURST 爆後追光》在 git 紀錄的 `9663ee5`。
