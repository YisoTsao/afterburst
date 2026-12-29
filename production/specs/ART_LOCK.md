# 美術基準 v1

以 DevKit 的 spirits.png 與 minions.png 為原始識別，v1/lineup.png 為六角等比例對照。正面偏俯視、約兩頭身、暖金描邊、左上光。角色暗線 #321D26，紙白 #FFF3D9，朱砂 #E2322D，金 #FFC23D，水藍 #4ACAFF，玉綠 #4BD082。地面降低對比，危險區保留深紅底與黃邊。

母版與攻擊格按醒獅、阿鐵、狐、蛇、后羿、洛神排列。辨識點依次是紅獅帽、方錘、粉耳紅金衣與九尾、蛇身腰飾、金弓、藍扇。母版 256 格，輸出 192，走跑與巨獸 128，燈壇與建築 160，特效 64，地磚 256。各圖集採透明邊緣，地磚例外。

目前為候選母版。後續原畫需核對四足前後腳、九尾分離、手持位置、剪影與腳底。現有狐尾有遮疊，無法逐張證實九條完整輪廓。保留 v1，下一次輸出另開 v2，先在明暗底與手機尺寸複核。

## 工具紀錄

使用 Agent Sprite Forge 76e432ef1901038731ef4404508fe63ab9468342。doctor.json、route.json 記錄主機能力。內建 image_gen 依 V5 縮圖生成攻擊 4×4、跑姿 4×6、中首領 4×6、怪物 5×5、地面 4×2、建築與祭壇 4×4。未呼叫外部付費 API。未取得供應端模型版本或成本估價。生成提示描述為摘要。

generate2dsprite process 採 native_alpha、nearest 網格取整、Lanczos 重採樣、允許來源碰邊。攻擊重切 clean 使用最大連通區，初稿 poses 只供追蹤。video2dsprite finish_frames hd 用於狐的兩張原畫，色彩鎖定第一張，目標高 116。generate2dmap extract_terrain_tiles 產出 north、south 各四格。codeart2d fx_build 以 resvg_py 渲染 effects.json，程式繪製特效共 66 張。pack.sh 與 fxpack.js 記錄主要壓縮與拼圖步驟，狐狸另將 fox-final/frames 依序排為兩格。各來源對應見 ASSET_MANIFEST.json。
