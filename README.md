# 劈哩啪年 Pili Pa Nian

一個小女孩，對上滿畫面的年獸。法術會自己放，你只要跑位，在對的時候放炮（中招）和放大招。

One little girl against more than a thousand beasts on screen. Spells cast themselves; you steer, and choose when to light the string and when to call the ultimate.

## 開始玩 / Play

用瀏覽器打開 `index.html`。不用安裝、不用建置，需要 WebGL2。`?lang=zh` 或 `?lang=en` 可指定語言。

Open `index.html` in a browser with WebGL2. No install, no build step.

## 操作 / Controls

| | 手機 | 滑鼠 | 鍵盤 |
|---|---|---|---|
| 跑 | 按住拖曳 | 指哪跑哪，不用按 | 方向鍵或 WASD |
| 放炮（中招） | 「放炮」鈕 | 左鍵 | 空白鍵 |
| 大招 | 「大招」鈕 | 右鍵 | E、Shift 或 Enter |

普通攻擊全部自動。Esc 暫停，M 靜音，1 到 3 選紅包。

## 專案結構 / Layout

玩法、美術與數值的理由在 [docs/GAME_DESIGN.md](docs/GAME_DESIGN.md)。

```
index.html        畫面骨架與腳本載入順序
css/style.css     選單與遊戲中資訊
src/core          工具、存檔、音訊
src/data          關卡、年獸、法術、文字（調整內容只改這裡）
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
