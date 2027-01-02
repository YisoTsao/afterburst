# 小龍與場景：待生成清單

目前遊戲裡的小龍、37 種場景物件和 15 種年獸帽子都是**程式繪製，未使用圖像模型**。要換成手繪圖時，把下面的提示詞拿去 Codex 生成。狀態全部是「待生成」。

造型由 Claude 設計，還沒有經過 Yiso 核准。先做母版一張，看過再做其他。

## 共同規格

- 風格：粗深色外框（#2a1420），平塗加一層陰影，大頭短身（頭約佔身高一半），和 `src/art/girl.js` 裡的小女孩同一套畫風。
- 參考圖順序：1 小女孩的站姿，2 小龍母版（母版那張除外）。
- 背景：純綠 #00ff00，不要地面、影子、特效、文字。
- 朝向：面向右，腳底對齊同一條線，角色大小每張相同。
- 長槍**不要**畫在手上，遊戲會另外疊上去。

## 角色

| 檔名 | 用途 | 尺寸 |
| --- | --- | --- |
| `boy_master.png` | 母版，站姿 | 1024×1024 |
| `boy_stand_0..3.png` | 站著呼吸 3 格、眨眼 1 格 | 1024×1024 |
| `boy_cast_0..2.png` | 刺出、收槍、橫掃 | 1024×1024 |
| `boy_dash.png` | 踏雲步，騰空 | 1024×1024 |
| `boy_run_0..7.png` | 跑步循環 8 格 | 1024×1024 |
| `spear.png` | 游龍槍，橫放，槍尖朝右 | 1024×256 |

母版提示詞：

> Chibi game hero, full body, facing right, a handsome little boy of about nine from a Lunar New Year dragon dance troupe. Big head, short body, head about half of the total height. Spiky dark navy hair with violet highlights, bright confident blue eyes, a small grin with one fang. Red headband with a round orange gem and two small golden dragon antlers. Long red scarf with golden flame-shaped ends flowing to the left. Navy sleeveless martial tunic with a gold hem of scales, red belt with a round gold buckle, blue sleeves, navy trousers, black cloth shoes with white soles. Thick dark outline, flat cel shading with one shadow tone, clean silhouette, empty hands. Plain #00ff00 background, no ground, no shadow, no effects, no text.

其他姿勢在母版提示詞後面接一句：

- 站姿：`Same character and size as the master, relaxed stance, weight shifted slightly, scarf a little higher / lower / eyes closed.`
- 刺出：`Lunging to the right, front arm stretched as if thrusting a spear, back leg straight, scarf streaming left, mouth open in a shout.`
- 收槍：`Both hands drawn back to the hip, body coiled, knees bent.`
- 橫掃：`Torso twisted after a full spin, arms wide and low, scarf curling round the body.`
- 踏雲步：`Leaping forward in mid-air, front knee up, arms back, both feet off the ground.`
- 跑步第 n 格：`Frame n of an 8-frame run cycle: contact, down, passing, up, then the same with the other leg. Arms opposite to legs.`

## 招式特效（獨立圖層，黑底，加亮混合）

| 檔名 | 用途 | 提示詞 |
| --- | --- | --- |
| `fx_sweep.png` | 第三拍回龍掃，6 格 | `Crescent spear sweep, cyan-white blade arc with a faint dragon scale pattern, six frames from thin to full to fading, black background` |
| `fx_seal.png` | 龍印，一張 | `Round red cinnabar seal stamp with an abstract coiled dragon, thick outline, gold rim, black background` |
| `fx_pearl.png` | 吐珠，4 格 | `Glowing dragon pearl, cyan core with golden flame tail, four frames looping, black background` |
| `fx_pillar.png` | 盤龍柱，一張 | `Short stone pillar with a carved dragon wound round it, blue-grey stone, thick dark outline, #00ff00 background` |
| `fx_dragon_head.png` | 大招龍頭 | `Chinese dragon head made of cyan light, facing right, mouth open, flowing mane, black background` |

## 場景物件

清單和名稱在 `src/v3/sceneprops.js` 的 `PN.PROPS`，共 37 種；帽子在同一檔的 `PN.HATS`，共 15 頂。共同提示詞：

> Single game prop, [name], seen from the front and slightly above, chibi proportions, thick dark outline, flat cel shading, warm Lunar New Year palette, plain #00ff00 background, no ground, no shadow, no text.

每張 512×512，底部置中。

## 接回遊戲

角色格名是 `s0..s3`、`c0..c2`、`j0`、`r0..r7`，繪製入口在 `boyfig.js` 的 `PN.paintBoy`，框在 `PN.BOY_BOX`（腳底是原點）。換圖後要在瀏覽器裡看過左右朝向、出招、跑步各一次才算完成。
