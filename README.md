# AFTERBURST《爆後追光》

黑夜熄滅了三座教堂的玫瑰窗。等敵人連成一片，放開手，讓一次爆炸傳遍整扇窗。

Wait until they link up, let go, and let one blast run across the whole rose window.

## 開始玩 / Play

直接用瀏覽器打開 `index.html`。不用安裝、不用建置。`?lang=zh` 或 `?lang=en` 可指定語言。

Open `index.html` in a browser. No install, no build step.

## 操作 / Controls

| 動作 | 效果 |
|---|---|
| 點一下光核 | 引爆，散出光 |
| 按住 | 把光吸成光環，世界變慢，附近的敵人被吸成一團 |
| 看線 | 線連到誰，等一下就會炸到誰；數字是預計連爆幾隻 |
| 放開 | 自動瞄準最近的一群。想打別的方向，甩一下再放 |
| 爐心外圈滿了再放開 | 破曉：整扇窗一起爆 |

Esc 暫停，M 靜音，1 到 4 選強化。

## 內容 / Content

三個章節、12 關、三場首領戰，加上無盡的長夜模式。每關三顆光石、13 種關內強化、6 種永久強化、敵人圖鑑、繁中與英文。

## 專案結構 / Layout

玩法、架構、美術與介面規格都在 [docs/GAME_DESIGN.md](docs/GAME_DESIGN.md)。

```
index.html        畫面骨架與腳本載入順序
css/style.css     介面樣式與設計變數
src/core          工具、存檔、音訊
src/data          關卡、敵人、強化、文字（調整內容只改這裡）
src/game          模擬核心，不碰 DOM，可在 Node 執行
src/render        Canvas 繪圖、玻璃、特效
src/ui            選單、HUD、標題字
tests             單元測試與機器人平衡表
tools/fonts.mjs   改過文字後，重新產生字型子集
```

```
node --test tests/sim.test.js      # 單元測試
node tests/balance.js 6 1-         # 機器人試玩第一章，每關 6 局
```

字型：Noto Serif TC、Noto Sans TC、Grenze Gotisch，皆為 SIL Open Font License。
