# 效能與下載

目標桌面 60 FPS、低階手機 30 FPS。WebGL 共用 2048×4096 RGBA 圖集約 32 MiB，未包含 mipmap、地面、畫面緩衝或來源解碼。八張地磚按章節載入並在頁面生命週期快取。角色和首領共用來源 WebP，當關圖格按需放入圖集。注意圖集空間與重建尖峰。

依 [CrazyGames 技術文件](https://docs.crazygames.com/requirements/technical/) 未整合 SDK 時按總量計算，50 MB 為上限，行動首頁初始下載上限 20 MB。目前 81 檔合計 4,314,544 bytes。上傳前重查官方規範並執行平台驗證。短時 rAF 平均數見 QA_REPORT.md，尚缺長時間 P95、掉幀、耗電和記憶體曲線。
