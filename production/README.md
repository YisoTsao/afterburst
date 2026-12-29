# 千燈鎮獸 V6 開發版

從解壓後的根目錄執行 `bun production/serve.js`，瀏覽 http://127.0.0.1:5186/ 。遊戲不需要打包或連接付費服務。保留存檔需要沿用 V5 的瀏覽器、協定、主機與連接埠。遊戲 ZIP 可直接部署至靜態 HTTP 伺服器，主入口為 index.html。

方向鍵或 WASD 移動，空白鍵放炮，Shift 衝刺，Q 漩渦，E 大招。手機使用搖桿與技能按鈕。選角色後再次打開角色面板，在底部選擇流派。第一波點亮三燈可獲當關祝福，每波限一次。

## 目錄

- ward6 包含可部署的遊戲與完整原始碼。原倉庫根目錄的舊遊戲未替換。
- production/v1 保存母版、切圖、原始生成圖、導航資料、特效和檢查報告。production/specs 保存技術文件。
- production/qa 保存各次測試。從 ward6 執行 `bun ../production/qa/check.cjs`、`bun ../production/qa/smoke.cjs`、`bun ../production/qa/natural.cjs`。測試使用模擬存檔。
- 瀏覽器測試在 production 執行 `bun install --frozen-lockfile` 與 `bun qa/browser.js`。本次使用 Apple Silicon 本機快取的 Chromium headless shell 1260，其他環境需將啟動路徑、ANGLE 後端調整為本機版本。
- 在 production 執行 `bun manifest.js` 更新遊戲檔案指紋。升版美術先複製管線到新目錄並改輸出位置，保留 v1 原樣。upgrade.py 是初次開發用差異紀錄，不能對成品重跑。

此版本未完成影片動畫與上架驗收，詳見 QA_REPORT.md。
