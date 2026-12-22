# AFTERBURST《爆後追光》

黑夜熄滅了三座教堂的玫瑰窗。把上一次爆炸的光抓回手裡，甩出去，把窗一片一片重新點亮。

Catch the light from your last explosion, throw it back, and relight the rose windows.

## 開始玩 / Play

直接用瀏覽器打開 `index.html`。不用安裝、不用建置。`?lang=zh` 或 `?lang=en` 可指定語言。

Open `index.html` in a browser. No install, no build step.

標題畫面有兩種玩法：**光子狂潮（V2.1）** 是主按鈕，**原版 12 關** 在下方，存檔互不影響。

## 光子狂潮 V2.1

按住滑過敵群，手指一直滑就一直打。折返收回爆出的光，朝敵人多的方向放手，射出穿透光束。敵人倒在哪一片玻璃，那片就亮；亮板會把光接力到隔壁環，整環全亮會放電。三關一局，關間選一個模組。

數值都在 `src/data/surge.js`。驗收紀錄與未測項目在 [docs/SURGE_V2.1.md](docs/SURGE_V2.1.md)。

## 原版操作 / Original controls

| 動作 | 效果 |
|---|---|
| 點一下光核 | 引爆，散出光 |
| 按住 | 把光吸成繞著你的光環，世界變慢，敵人也會被拉過來 |
| 甩動後放開 | 整環甩出去。紅色散射、綠色追蹤、藍色貫穿、三色均衡是全方位新星 |
| 細環變金色時放開 | 完美釋放，威力 +50% |
| 按住畫一圈再放開 | 畫圈新星 |
| 快速朝不同方向連甩兩次 | 交錯十字 |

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
node --test tests/*.test.js        # 單元測試（原版 10 項、V2.1 31 項）
node tests/surge-balance.js 20     # V2.1 機器人試玩
node tests/surge-stress.js 90      # V2.1 瀏覽器壓力測試，需要 Playwright
node tests/balance.js 6 1-         # 機器人試玩第一章，每關 6 局
```

字型：Noto Serif TC、Noto Sans TC、Grenze Gotisch，皆為 SIL Open Font License。
