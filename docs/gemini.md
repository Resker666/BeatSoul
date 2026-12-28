# Gemini 星猫 · 十六组动作

[角色清单](../app/public/characters/gemini/character.json) · [原画目录](../app/public/characters/gemini/frames/) · [造型设定](character-review/Gemini-turnaround-v2.png)

在离线版顶部选 Gemini 和「逐帧排练」，再选「全部连播」。120 BPM 下每轮 28 秒。以下帧号从 1 开始，左右按观众视角标记。音乐跟拍时会按能量选择动作，自动编排会把俯身谢幕留到曲终。

| 动作 | 拍数 | 播放位置 | 120 BPM 起点 | 审看要点 |
| --- | --- | --- | --- | --- |
| 双手就位 | 4 | 13 | 0 秒 | 两手留在唱盘，第 7 帧闭眼，之后睁眼回位。 |
| 单耳监听 | 4 | 27 | 2 秒 | 右手抬起，第 11 帧接触耳罩，第 14 帧闭眼侧听。左手始终贴着左盘。 |
| 双耳监听 | 4 | 25 | 4 秒 | 双手离盘、转腕、扶住耳罩。第 11 帧贴住耳机，第 13 帧闭眼侧听。 |
| 闭眼沉醉 | 4 | 13 | 6 秒 | 第 5 帧低头，第 9 帧向蝴蝶结一侧轻偏头，双眼闭合，双手贴盘。 |
| 左盘搓碟 | 2 | 15 | 8 秒 | 左手先向内带动唱片，第 8 帧向左推出，右手保持在右盘。 |
| 右盘搓碟 | 2 | 15 | 9 秒 | 视线转向右盘，右手从外圈向内回拉，第 8 帧抵达内侧，左手留在原位。 |
| 双盘齐奏 | 2 | 17 | 10 秒 | 第 5 帧双手推至外圈，第 9 帧屈肘向内压盘并闭眼笑，回程收拢手指。 |
| 低头调音 | 4 | 25 | 11 秒 | 第 8 帧按灯键，第 13 帧左手下推，右手触碰蓝键。 |
| 点头跟拍 | 2 | 15 | 13 秒 | 第 8 帧闭眼低头，回程复用前 7 张。 |
| 摆肩律动 | 4 | 23 | 14 秒 | 双手贴盘，第 7 帧向左倾，第 13 帧回正，第 18 帧向右倾。发梢向反方向散开。 |
| 仰头甩发 | 4 | 23 | 16 秒 | 第 5 帧低头蓄力，第 14 帧发梢扬到最高处，第 20 帧发卷落回肩后。 |
| 举手应援 | 4 | 27 | 18 秒 | 右手从翻掌过渡到伸出食指，第 12 帧指向斜上方，第 14 帧到达最高处，左手留在左盘。 |
| 眨眼比耶 | 4 | 23 | 20 秒 | 第 10 帧在星形发夹旁比耶，第 12 帧闭上金色眼睛，粉色眼睛仍看向观众。 |
| 挥手互动 | 4 | 27 | 22 秒 | 第 10、17 帧向外挥手，第 14 帧手指靠近星形发夹。第二次挥手后收腕回到右盘。 |
| 猫爪欢呼 | 4 | 27 | 24 秒 | 双手先在肩侧蜷起，手腕随袖口一起上升，第 14 帧双手举到猫耳两侧，闭眼欢笑。 |
| 俯身谢幕 | 4 | 19 | 26 秒 | 双手始终贴盘，第 8 帧刘海遮住眼睛，第 10 帧鞠躬至最低点，起身后睁眼回位。 |

每组都从同一张 [base](../app/public/characters/gemini/frames/base.webp) 出发并回到它。四批分别收录 35、34、35、23 张，共 127 张独立原画，按[共用帧表](../app/src/frames/hd.ts)排成 56 拍、334 个播放位置。每张都是 1448 × 1086 的透明整帧，手臂、衣袖、人物和唱台画在一起。每张图按唱台两端与底边对齐。

以下制作记录中的无损原画保存在 Git 标签 `v0.4.0`。文中的原画链接指向当前开发与发布共用的 WebP Q85 文件，尺寸和透明通道保持不变。

## 播放验证

在 Chromium 145 离线播放，用 `python -B app/tests/hd_sync.py gemini` 导入已知拍点的测试脉冲。每档记录 20 次关键帧出现时的音频位置，计算与最近拍点的时间差。下表记录本机这次运行的结果，未测量扬声器和显示器的硬件延迟。

| 速度 | 绝对偏差中位数 | 最大绝对偏差 |
| --- | --- | --- |
| 90 BPM | 2.79 毫秒 | 11.22 毫秒 |
| 120 BPM | 8.55 毫秒 | 19.57 毫秒 |
| 150 BPM | 0.73 毫秒 | 11.09 毫秒 |

用 1366 × 768 窗口直接打开离线版星猫，进入 120 BPM 排练后在每次画面刷新时记录动作和帧号。首次连播观察到全部 334 个播放位置，27.988 秒后回到起点。127 张原画各生成一次排练缩略图，回程和跨动作复用。

在「音乐跟拍」下播放 Tidal Bloom，自动编排触发了猫爪欢呼和举手应援。把进度拖到距曲终 4.2 秒处，星猫俯身谢幕，自动切到 Velvet Orbit 后仍保留星猫。

在 1440 × 900 窗口、设备像素比为 2 时，逐帧测得唱台底边极差 1 像素，宽度极差 2 像素。在 15 种横竖屏窗口尺寸下检查了动作按钮、缩略图和播放键的可见性与点击位置。

## 第四批原画记录

使用内置图像生成工具逐张绘制，保留透明背景，转为无损 WebP。每张图的完整指令由以下公共段落、换行和对应帧的文字组成。参考图按输入顺序列出。本批复用点头、单手和双手离盘的起势。w05 参考了 w07 初稿，角色包只包含定稿。

```text
Make exactly ONE finished Japanese anime animation cel for a DJ music player. High-fidelity edit of image 1, the approved original. Draw just the requested change to her pose. Maintain the exact framing of this 1448x1086 (4:3) RGBA transparent sprite. Same crisp fine ink lines, detailed iris and hair highlights, delicate gradients, exact proportions and warm skin, same youthful adult cat-eared DJ, single curl, purple hair and lavender-pink tips, headband, bow on screen LEFT, ONE five-pointed star on screen RIGHT, same purple costume, lavender chest bow and flared detached white/purple ruffle sleeves. Whenever visible her eyes must be ROSE PINK on the viewer's LEFT and AMBER GOLD on the viewer's RIGHT. Preserve all unchanged pixels possible, especially the deck. No text, no numbers, no marks, no diagram, no shadows outside, no background or visible checkerboard. Keep actual transparent alpha. Completely fixed camera. Same margins: deck spans x=45 to 1402, rear edge y=880, front y=1073. Same two black vinyl discs with lilac labels and gold rims, exactly the same two banks of 2x4 pink and cyan pads with two vertical sliders between them. Copy the deck exactly, do not add or remove details. Natural joined anatomy and graceful slender hands with five fingers each. Keep character and full console as one complete drawing. Keep both ears, curl and the entire front edge inside the canvas. Draw just one cel with both wrists naturally emerging from their own gathered white cuffs. Avoid any change of zoom. Both spindle centers stay exactly at (320,925) and (1128,925). Match device layout pixel accurately. No camera motion. Keep a thin transparent margin above ears and curl even when tilting.
```

### 闭眼沉醉

#### [c03](../app/public/characters/gemini/frames/c03.webp)

参考 [c02](../app/public/characters/gemini/frames/c02.webp)、[c04](../app/public/characters/gemini/frames/c04.webp)

```text
One intermediate moment of leaning into the music. Apply exactly HALF the tilt between these two drawings, about 9 degrees toward screen LEFT. The star on screen RIGHT rises slightly and bow on the other side dips by 45 pixels. Angle of her eyes halfway from image 1 to image 2. Keep both eyes closed in crescent smile, small happy blush, mouth halfway closed, a tiny opening remaining. Chin at (732,422). Keep the head aligned with neck. Both ears, headphones and front curl fully visible. Hold everything from her shoulders down perfectly fixed and keep the left and right hands on the vinyl exactly where they are.
```

#### [c04](../app/public/characters/gemini/frames/c04.webp)

参考 [c02](../app/public/characters/gemini/frames/c02.webp)

```text
A gentle, dreamy pose as she savors a long sweet note. Lean her head sideways toward the large purple BOW ON SCREEN LEFT, a clearly noticeable 17 degree tilt. Her left cheek in the picture nestles down near that shoulder, the bow dips toward it. Eyes still peacefully CLOSED, with soft relaxed downward lash curves and a tiny content closed-mouth cat smile. Nothing dramatic: hands, both wrists, cuffs, outfit and console stay still. Keep her anatomy graceful; her flowing hair falls further forward over the shoulder on screen left and rests lower, the golden star rises slightly and strands on the other side spill behind her. Keep the top right ear inside the canvas, with transparent margin.
```

### 举手应援

#### [h00](../app/public/characters/gemini/frames/h00.webp)

参考 [e04](../app/public/characters/gemini/frames/e04.webp)

```text
Small edit to the raised hand only, as she starts a one-finger-up cheer from this exact upturned palm. Raise her rightmost hand just one palm-height. Keep the center of the palm at x=1115 y=530, JUST level with the lavender chest bow. Begin to fold the three outer fingers in gently and lift her index finger so it points diagonally up toward screen RIGHT, its fingertip at x=1180 y=444. Thumb lying along the side of the other fingers. Natural relaxed hand half curled in transition, sleeve follows the wrist a very short distance. Keep her head, face, irises, torso, left arm, gear exactly unchanged.
```

#### [h01](../app/public/characters/gemini/frames/h01.webp)

参考 [h00](../app/public/characters/gemini/frames/h00.webp)

```text
Just ONE small step in raising the index finger. Lift only the forearm on viewer RIGHT by 58 pixels. The fingertip should be level with her eyes precisely at (1129,308), pointing up. Thumb partly across curled fingers, one single index, same hand. Wrist now about as high as the lavender bow knot, elbow still low. Other elements including expression, her exact head angle and star and other arm held perfectly still, keep all the same.
```

#### [h02](../app/public/characters/gemini/frames/h02.webp)

参考 [h01](../app/public/characters/gemini/frames/h01.webp)、[h04](../app/public/characters/gemini/frames/h04.webp)

```text
In-between drawing for the rising hand on the RIGHT of the screen. Halfway between the two reference poses. Keep a broad empty gap between her star hairpin and the hand. The one pointing index finger is aiming diagonally UP towards screen RIGHT, and its tip should be just level with the bottom tip of the star at x=1125 y=259. Hand stays away from face at x=1080 y=387. Visible thumb over her other three gently folded fingers. Her head is starting to tilt up toward that hand, a barely perceptible 5-degree inclination toward the bow side. Happy mouth with small fang, both pink and amber eyes wide open. Preserve all equipment and screen left hand.
```

#### [h04](../app/public/characters/gemini/frames/h04.webp)

参考 [h05](../app/public/characters/gemini/frames/h05.webp)

```text
A very small change to image 1. Lower the forearm and the still-pointing hand by ONLY 41 pixels, closer to her hair by 35 pixels. Fingertip aligns horizontally with her star, near x=1188 and y=191. Relax the elbow down to chest level. The sleeve hangs down and slightly closer to her hair. Thumb folded over 3 curled fingers, 1 index extended as now. Tilt of her head remains. Expression, irises, headphones, left sleeve, deck identical.
```

#### [h03](../app/public/characters/gemini/frames/h03.webp)

参考 [h01](../app/public/characters/gemini/frames/h01.webp)、[h05](../app/public/characters/gemini/frames/h05.webp)

```text
Halfway point drawing between these two images. Raised arm on screen right has gone up another 75 pixels from image 1, finger pointing up and slightly out as in image 2. Place tip of her single extended index finger at (1160,221), EXACTLY LEVEL WITH THE MIDDLE OF HER STAR HAIRPIN. Wrist ruffle about as high as her chin. Elbow bent, flared sleeve falls neatly, thumb now starting to go over curled fingers. Half tilt the head toward the violet bow side 5 degrees, cheerful little open smile. Maintain the same pink and gold gaze at us. Other arm fixed.
```

#### [h05](../app/public/characters/gemini/frames/h05.webp)

参考 [h06](../app/public/characters/gemini/frames/h06.webp)

```text
One step before the highest index-finger-up pose. Adjust only her arm on screen RIGHT. Keep the joyful open mouth and two wide-open eyes, same pointing hand, same head tilt and same wrist anatomy. Lower the whole raised forearm so index tip is at (1195,122) LEVEL WITH THE TOP OF HER HEADPHONES, curled fingers at y=235, wrist frill at x=1100 y=315. This means bending her elbow a little, dropping the flared bell sleeve and the arm band toward the shoulder. Keep the finger pointing up, angled a little outward. Original deck and left hand absolutely fixed.
```

#### [h07](../app/public/characters/gemini/frames/h07.webp)

参考 [h05](../app/public/characters/gemini/frames/h05.webp)、[h06](../app/public/characters/gemini/frames/h06.webp)

```text
Create the ONE cel directly between these two frames. Compared with the first, raise her finger and wrist by 60 pixels. Tip of her single raised index finger is x1241 y87 exactly halfway between these frames, just above the top of the headphones but lower than the tips of the cat ears. Raise cuff and elbow in concert with this 60 pixel lift, keeping the same flowing bell sleeve. Keep the eyes BOTH FULLY OPEN, expression, horns-free cat ears and head angle the same as in both references. Keep the hand on screen left and all the deck absolutely still.
```

#### [h06](../app/public/characters/gemini/frames/h06.webp)

参考 [e04](../app/public/characters/gemini/frames/e04.webp)

```text
Peak of a joyful DJ "Number one!" gesture. Her arm on SCREEN RIGHT now reaches high up and OUTWARD diagonally toward the upper right corner, in one clear sweeping arm line. The hand on screen RIGHT points boldly toward the sky with JUST the index finger extended upward, the remaining three fingers curled neatly into the palm with thumb across them. Bare index fingertip high near (1265,48) well away from the head, visible skin from wrist to palm. Raised shoulder, elbow now at (1065,340), flared silk bell sleeve and ruffled cuff sliding with the raised forearm, purple fabric flowing down from the raised arm. SHE LOOKS HAPPILY AT US, eyes wide open pink and gold, gleeful open smile with tiny fang, head leaning slightly to screen LEFT. The hand on screen LEFT is still planted on the left record in the exact original position. Keep motion joyful and energetic, fully visible fingers, no motion lines, no letters, no effects.
```

### 猫爪欢呼

#### [w09](../app/public/characters/gemini/frames/w09.webp)

参考 [d12](../app/public/characters/gemini/frames/d12.webp)

```text
Both hands begin curling up in readiness for a two-handed kitty cheer. Very small adjustment to image 1. Raise both wrists by only 40 pixels, keep them level with her lavender chest bow. Curl the four long fingers of each hand a little further toward her palm, fingertips just above shoulder height y=404. Thumbs still relaxed and the palms face inward. Keep her head, open smiling mouth with the little fang, gleaming OPEN pink and amber eyes exactly like the first frame. No change to her outfit, console, position or zoom.
```

#### [w02](../app/public/characters/gemini/frames/w02.webp)

参考 [w09](../app/public/characters/gemini/frames/w09.webp)、[w04](../app/public/characters/gemini/frames/w04.webp)

```text
Small edit of pose 1 only. Form both hands into loose cat-paw fists with fingers curling down, thumb now resting across each fist like image two. Still HOLD BOTH FISTS LOW, KNUCKLES LEVEL WITH THE MOUTH, just above the shoulders with peaks of the knuckles at y=371. Hands at x=450,1030, centered around y=437. Sleeves hang low, two flared cloth tips just above the two turntables. The pose is barely raised from the first image. Face and bright eyes as in the first image, perfectly still.
```

#### [w03](../app/public/characters/gemini/frames/w03.webp)

参考 [w04](../app/public/characters/gemini/frames/w04.webp)

```text
Edit this single frame only by LOWERING both the cute human paw-fists and both frilly cuffs by about 55 px. The tops of both fists now just below her eyes y=338, thumbs level with her mouth. Keep exactly this curled finger shape. The white cuffs align with the lavender bow knot. Lift and bend the flared fabric with the arms, hanging tips about y=815. Both ears, joyous open pink and amber eyes and face firmly fixed like this.
```

#### [w04](../app/public/characters/gemini/frames/w04.webp)

参考 [d12](../app/public/characters/gemini/frames/d12.webp)、[w08](../app/public/characters/gemini/frames/w08.webp)

```text
Halfway stage of a joyful kitten-paw salute between the two provided keyframes. Both hands form two HUMAN loosely curled little paw-fists, fingers tucked, matching the form of the second image. Raise them on either side of her headphones. HANDS ARE EXACTLY AT EYE LEVEL y=315, one at x=408, one at x=1072. Ruffled wrist cuffs at her CHIN HEIGHT around y=430. Elbows bent and still below her shoulders, level with the tails of her lavender chest bow, beautifully hanging flared sleeves on both arms. Her face exactly as in image ONE with OPEN pink and gold eyes and open cheerful smile. The hands are clear of the sides of her face. Her head and chest are centered and still.
```

#### [w05](../app/public/characters/gemini/frames/w05.webp)

参考 [w04](../app/public/characters/gemini/frames/w04.webp)、w07 初稿

```text
Continuing the kitten cheer, raise both loose fists slightly from pose one, keeping the same grip. Fist tops at y=254, human fist centers level with eyes at x=407,1053, about y=310. Elbows flared a little wider than the first image, wrists up at y=378, sleeves flowing down, partway to image TWO. Eyes still open, a little softer as she starts smiling more broadly, pink iris LEFT and gold iris RIGHT. Head and torso steady.
```

#### [w06](../app/public/characters/gemini/frames/w06.webp)

参考 [w08](../app/public/characters/gemini/frames/w08.webp)、[d12](../app/public/characters/gemini/frames/d12.webp)

```text
One moment on the way to the peak of the cheer. Adjust both sleeves and arms downward 91px from image 1 so there is space above her raised human little paw fists. At this moment both curled fists are LEVEL WITH THE HAIRPIN, top knuckles near y=202 and centered at y=247. Loosely bent elbows still level with her chest bow. Keep both little bare fists in the exact same gesture, centered at x=398 and x=1073. The two eyes are HALFWAY closed smiling with a thin sliver of PINK on the screen LEFT iris and GOLD screen RIGHT still visible, smile warm with one tiny fang. Second image as reference for the pink/gold eye colors and fixed hair.
```

#### w07 初稿

参考 [w08](../app/public/characters/gemini/frames/w08.webp)

```text
ONE small step just before this peak of a happy 'Nya!' two-fisted cheer. Use exactly these two cute curled human paw-fists. Lower both arms, both fists and both sleeves by just 45 pixels. Tops of both fists now at y=155 exactly, level with the top of the large star, white wrist cuffs at y=322. Eyes still smiling closed, make her open smile a touch smaller. Everything else the same. Exactly the same little thumbs tucked over curled fingers. No change to hair or deck or lighting.
```

#### [w07](../app/public/characters/gemini/frames/w07.webp)

参考 [w08](../app/public/characters/gemini/frames/w08.webp)、[w06](../app/public/characters/gemini/frames/w06.webp)

```text
Just before this upper extreme, lower both curled fists by a SMALL amount ~40px. TOP of the knuckles precisely level with the TOP POINT of the STAR hair pin in picture one (y=150). Both palms center y=200, both white cuff frills level with her eyes y=308. Keep fingers curled like this and keep both little paws close to the height of HER EARS. Use exactly the beaming smile, one fang and closed eyes of picture one. The second image is to indicate where both sleeves start, use the halfway point between the two references.
```

#### [w08](../app/public/characters/gemini/frames/w08.webp)

参考 [d12](../app/public/characters/gemini/frames/d12.webp)

```text
This is the high point of a joyous two-handed CAT PAW cheer by a human DJ with cat ears! Dramatic high celebratory silhouette: lift both arms high, elbows out wide, level with her cheeks. Her two HUMAN hands are now high, one beside each ear and just OUTSIDE her hair silhouette (rough hand centers x=318 and x=1155, y=151), fingertips softly curved inwards into adorable loose paw gestures. Show the backs of both graceful bent wrists, four fingers curled softly DOWN on each hand with the thumb folded beside them like a beckoning cat. Anatomical human bare fingers, no gloves, no actual animal paws. Her signature two flared purple sleeves drape down from her lifted white wrist frills, left and right matching. Centered head, eyes both closed in joyous upside-down smiling crescents, cheeks lightly flushed, a big happy open smile with one tiny white fang. Keep her headphones, bow, star and long hair visible. No wings. Both turntables and mixer exactly as in image.
```

### 俯身谢幕

#### [f04](../app/public/characters/gemini/frames/f04.webp)

参考 [f03](../app/public/characters/gemini/frames/f03.webp)

```text
A small change at the beginning of a polite bow. She bends forward about 12 degrees MORE than this reference, tilting forehead toward camera. LOWER the whole head by only 55 pixels with ear tips at y=148, her chin now covering JUST the bow knot at y=553, and her eyes closed (soft downward lashes) at y=474 below her bangs. Keep her small closed smile. Her neck hidden. Hair on both sides starts swinging forward toward the fronts of her shoulders. Keep the purple headband and star and bow and exact same head size. Hands, wrists, sleeve cuffs, entire equipment all in precisely their current positions.
```

#### [f05](../app/public/characters/gemini/frames/f05.webp)

参考 [f04](../app/public/characters/gemini/frames/f04.webp)

```text
First small step from the polite nod in picture 1 toward a deeper bow. Lower her head another 65px from the first reference and tilt forehead towards viewer. Now the highest tip of her antenna curl sits around y=196 and ears y=224. Show a bit more crown, her bangs fall forward slightly, JUST beginning to hide her closed eyes whose lashes are still visible, and still show her small smile near y=604. Her chin now covers most of the chest bow. Hair slides a little further forward over the two sleeves. Same face width, same sleeves, exact same hands on the vinyl, shoulders slightly lowered. Keep the deck precisely as it is.
```

#### [f09](../app/public/characters/gemini/frames/f09.webp)

参考 [f04](../app/public/characters/gemini/frames/f04.webp)、[f07](../app/public/characters/gemini/frames/f07.webp)

```text
Middle drawing between these two steps in the bow. Halfway between the two drawings. Lower her head and shoulders by about 120px from image 1, top curl about y=256 and cat ears about y=300, headphones band y=392. Face points steeply to the floor, lots of shiny hair visible on the crown, bangs spill over the eyes to fully hide them. ONLY a little bit of chin and the small closed smile peek out under the bangs, near y=662, completely cover her lavender chest bow knot and leave the two lavender ends visible beneath the chin. Arms bend a little; front curls nearer the cuffs. Preserve the exact position of both hands, deck, turntables.
```

#### [f08](../app/public/characters/gemini/frames/f08.webp)

参考 [f09](../app/public/characters/gemini/frames/f09.webp)、[f07](../app/public/characters/gemini/frames/f07.webp)

```text
Just slightly deeper into this bow as she tips her head down a final few centimeters before the low point. Lower her whole head by 55 pixels from picture 1 in the direction of picture 2, top curl at y=305 and cat ears at y=366. Crown centered, bangs now cover that last strip of visible skin on her face, hair falls to y=753 and tips of chest ribbon are at y=832. This time, only the head inclines down. Keep the whole silhouette and color of hands, turntables and sleeves pixel-perfect to image one. Both hands remain on their records without the slightest change of position. No change in camera, fixed deck.
```

#### [f07](../app/public/characters/gemini/frames/f07.webp)

参考 [f03](../app/public/characters/gemini/frames/f03.webp)

```text
Deepest point of her formal stage bow. She bows VERY deeply forward at her waist, directly toward the audience over the DJ mixer, the crown of her head toward us. Show a striking change from the reference. Her entire head has descended roughly 245px, TOP of both ears around y=350px so the ENTIRE TOP THIRD of the sprite must be transparent. Her chin is now near y=750 approaching the top edge of the console. The dominant shape is the broad shiny purple CROWN of the head with a headphone band arching over it, cat ears slightly foreshortened. She faces the floor: completely hide her eyes and mouth behind her sweeping bangs. Her shoulders tuck just behind her head and sleeves. Her long purple hair pours forward in elegant sweeping lavender and rose locks that drape on both sides of her lowered head and trail toward the deck. As the shoulders descend, let elbows bend a little further. Her hands stay planted EXACTLY in the original positions on the two vinyl records, visible, fully attached to their wrists and white cuffs. Keep deck completely stationary, same marks same size. No extra ornaments.
```

## 第三批原画记录

使用内置图像生成工具逐张绘制，保留透明背景，转为无损 WebP。每张图的完整指令由以下公共段落、换行和对应帧的文字组成。参考图按输入顺序列出。这批沿用前两批的眨眼和抬手起势，只把选定的整帧收录进角色包。

```text
Make exactly ONE finished Japanese anime animation cel for a DJ music player. High-fidelity edit of image 1, the approved original. Draw just the requested change to her pose. Maintain the exact framing of this 1448x1086 (4:3) RGBA transparent sprite. Same crisp fine ink lines, detailed iris and hair highlights, delicate gradients, exact proportions and warm skin, same youthful adult cat-eared DJ, single curl, purple hair and lavender-pink tips, headband, bow on screen LEFT, ONE five-pointed star on screen RIGHT, same purple costume, lavender chest bow and flared detached white/purple ruffle sleeves. Whenever visible her eyes must be ROSE PINK on the viewer's LEFT and AMBER GOLD on the viewer's RIGHT. Preserve all unchanged pixels possible, especially the deck. No text, no numbers, no marks, no diagram, no shadows outside, no background or visible checkerboard. Keep actual transparent alpha. Completely fixed camera. Same margins: deck spans x=45 to 1402, rear edge y=880, front y=1073. Same two black vinyl discs with lilac labels and gold rims, exactly the same two banks of 2x4 pink and cyan pads with two vertical sliders between them. Copy the deck exactly, do not add or remove details. Natural joined anatomy and graceful slender hands with five fingers each. Keep character and full console as one complete drawing. Keep both ears, curl and the entire front edge inside the canvas. Draw just one cel with both wrists naturally emerging from their own gathered white cuffs. Avoid any change of zoom. Both spindle centers stay exactly at (320,925) and (1128,925). Match device layout pixel accurately. No camera motion. Keep a thin transparent margin above ears and curl even when tilting.
```

### 摆肩律动

#### [r06](../app/public/characters/gemini/frames/r06.webp)

参考 [base](../app/public/characters/gemini/frames/base.webp)

```text
Extremely small anticipation for a left shoulder sway. Move ONLY the shoulders and eyes very subtly. Her shoulder at viewer LEFT dips just 12 pixels and the opposite shoulder rises by just 12 pixels. Head stays near upright, gaze just a touch to screen left, both eyes open, same smile. Hair, lower torso, both arms below the elbows, wrists, fingers and deck stay exactly as in the original.
```

#### [r07](../app/public/characters/gemini/frames/r07.webp)

参考 [r06](../app/public/characters/gemini/frames/r06.webp)

```text
This is the first step into the side groove. A TINY lean, her head moves only 26px towards the viewer's LEFT, nose about x=713. Head angled slightly to viewer left by 3 degrees. Chest bow knot shifts left to 733. Her shoulder on viewer left is a little lower while her other shoulder starts to lift. Just a hint of motion to the curls trailing behind on the right. Same gaze, expression, fixed wrists and fingers on vinyl, desk unchanged.
```

#### [r08](../app/public/characters/gemini/frames/r08.webp)

参考 [r07](../app/public/characters/gemini/frames/r07.webp)

```text
Continue a tiny bit further in this direction, leaning about 7 degrees to viewer left. Move her head and neck another 18px to the left, nose at x=680, chest bow at x=712. Left shoulder just below right one, a little more of the long hair trailing screen right. Keep the same body size and happy face, arms and hands on the two discs completely fixed.
```

#### [r01](../app/public/characters/gemini/frames/r01.webp)

参考 [r05](../app/public/characters/gemini/frames/r05.webp)、[r07](../app/public/characters/gemini/frames/r07.webp)

```text
Precise in-between pose between image 1 and image 2. Her face with the same cheerful expression has its nose centered at x=661 y=351. Leaning into her leftward motion about 10 degrees, the lavender bow knot on her shirt at x=702, shoulders moving along with her. A soft sweep of the long hair to screen right, halfway between these two. Belt stays level at center. Preserve her hands on both records EXACTLY, same as image 2.
```

#### [r05](../app/public/characters/gemini/frames/r05.webp)

参考 [r04](../app/public/characters/gemini/frames/r04.webp)

```text
Just a slight easing toward neutral, keep 85 percent of the left lean seen in image 1. Shift her face about 24 pixels to the right toward the center, to nose x=616, tilt still toward viewer LEFT by 12 degrees. Her rightmost shoulder lowers a touch and head tilts a tiny bit less. Tiny lag in her hair tips. Keep her face, accessories, neck, both hands and the entire deck very consistent.
```

#### [r04](../app/public/characters/gemini/frames/r04.webp)

参考 [base](../app/public/characters/gemini/frames/base.webp)

```text
First downbeat of a side-to-side shoulder groove. A clear, playful lean to the viewer's LEFT from the waist up. Keep waist central but strongly shift her head center about 120px to screen LEFT to x=620 and lower it 42 pixels. Tip her head 15 degrees towards the viewer's LEFT, lowering that shoulder while lifting the opposite shoulder. Neck relaxed and continuous, lavender chest ribbon follows torso to x=680. Hair sweeps to the viewer's RIGHT with a few lifted curls on the right. She looks at us with both eyes open and a broad, bright smile. BOTH hands stay planted precisely on their existing records without sliding. Animate shoulders, sleeves and hair above them naturally.
```

#### [a06](../app/public/characters/gemini/frames/a06.webp)

参考 [base](../app/public/characters/gemini/frames/base.webp)

```text
Tiny first beat of a groove toward the viewer's RIGHT. Only a small motion, dip her shoulder on viewer RIGHT by 13 pixels and raise the shoulder on viewer LEFT by 13 pixels. A very slight shift of her head to the right 12px. Both eyes remain open, same friendly open mouth with fang. Preserve original left pink and right gold eyes and head accessories. Hair stays almost still. Both arms below elbows, wrists, fingers and vinyl are locked exactly in place as in the original.
```

#### [a08](../app/public/characters/gemini/frames/a08.webp)

参考 [a06](../app/public/characters/gemini/frames/a06.webp)

```text
Light shoulder sway. Shift her head and chest a little further to viewer RIGHT. Move her nose right by 31 pixels to x=803. Angle head about 6 degrees to viewer's right. Her screen LEFT shoulder rises a little more. A friendly slightly smaller open smile. Hair starts to trail to the left just a little. Both arms from elbows down are locked, both palms and fingers on the records are locked.
```

#### [a02](../app/public/characters/gemini/frames/a02.webp)

参考 [a06](../app/public/characters/gemini/frames/a06.webp)、[a05](../app/public/characters/gemini/frames/a05.webp)

```text
The halfway point between image 1 and the stronger shoulder tilt in image 2. Her head is only moderately inclined to viewer RIGHT, nose x=833 y=359. Top of left shoulder a little higher. Chest bow knot now at x=795. Mouth just closing in an amused smile. Hair sweeps gently to viewer left, less motion than image 2. Both arms stay fixed below the elbows, both hands on records exactly the same.
```

#### [a01](../app/public/characters/gemini/frames/a01.webp)

参考 [a02](../app/public/characters/gemini/frames/a02.webp)、[a05](../app/public/characters/gemini/frames/a05.webp)

```text
An in-between frame from image 1 to image 2. Keep her hands and wrists and waist exactly where they are. The small closed lip smile, both eyes open, head in between these 2 attitudes at about 15 degrees tilt to viewer right. Nose at x=870, y=379. Shift lavender neck ribbon 12px rightward. Upper body moves from waist up. Hair bounces towards viewer left with a few flowing curls, not yet as high as in image 2.
```

#### [a05](../app/public/characters/gemini/frames/a05.webp)

参考 [base](../app/public/characters/gemini/frames/base.webp)

```text
The opposite downbeat of a side-to-side shoulder dance. A strong jaunty lean to the viewer's RIGHT from waist up. Her head center shifts right by 118 px to x=862 and dips down 42px. Head tilts to the viewer RIGHT by 14 degrees, lowering right shoulder and lifting left shoulder. Hair swings to viewer LEFT with loose fluttering lavender tips. Bow on her dress follows body to x=803. Both eyes look at us wide open, playful small closed-mouth cat smile. Neck stays short and connected. BOTH hands stay planted precisely on their existing records without sliding, shoulders and sleeves moving above them. NO mirroring of eyes or accessories!
```

### 仰头甩发

#### [f02](../app/public/characters/gemini/frames/f02.webp)

参考 [c02](../app/public/characters/gemini/frames/c02.webp)

```text
Small movement only. Hold a closed-eye happy little smile with mouth slightly open. With upper body still, tilt her chin down by just 7 degrees, leave about one finger width between chin and chest bow. Closed eyes move down about 42px, now near level of bottom of earcups. Chin still above collar, top of curl near y=38. Do not lower shoulders or move bow knot. Same arms, deck, hands, same head size and gentle falling hair.
```

#### [f03](../app/public/characters/gemini/frames/f03.webp)

参考 [c02](../app/public/characters/gemini/frames/c02.webp)

```text
The DJ dips her chin before a hair flip. Keep the eyes CLOSED in joyful curves, lower her head in a small straight downward nod, so the top of the hair curl is 65 pixels below the top edge and chin nearly touches the bow. Head still centered facing forward, bangs drop forward. Smile mostly closed, relaxed. Hair falls forward slightly, remaining centred, lower curls swing gently inwards around her sides. Shoulders follow the slight dip. Do not move her arms or either hand on the vinyl records, or the desk.
```

#### [t08](../app/public/characters/gemini/frames/t08.webp)

参考 [c02](../app/public/characters/gemini/frames/c02.webp)

```text
Just the very beginning of a hair toss. The lowest tips of her long hair lift about 35px away from the outside of her sleeves and drift out to the sides about 30px. Two foreground curls still graze the top of the turntables. The arms, closed smiling eyes and face remain almost exactly fixed as in this reference, with her chin just starting to lift. Only tiny motion in the hair. Do not move her hands or deck.
```

#### [t01](../app/public/characters/gemini/frames/t01.webp)

参考 [t08](../app/public/characters/gemini/frames/t08.webp)

```text
Hair toss, second phase. Keep her face smiling with eyes closed and both hands exactly as is. Loosen the hair behind shoulders, fan its tips outward a further 70px on both sides. Hair must still flow diagonally DOWN from ears, not horizontal. The tips on each side now lift just clear of the mixer, little spirals of pink lavender curls at elbow height and soft broad wavy locks extending to x=155 and x=1293. Keep center part of the hair down nearly to the waist. Same collar, sleeve and eyes.
```

#### [t02](../app/public/characters/gemini/frames/t02.webp)

参考 [t08](../app/public/characters/gemini/frames/t08.webp)、[t03](../app/public/characters/gemini/frames/t03.webp)

```text
Precise halfway in-between of a hair toss, going from image 1 toward image 2. Keep the joyful smile and closed eyes. Tip her chin up slightly, not yet as much as in image 2. The long flowing hair sweeps out along diagonals downwards, halfway lifted. Tips by the elbows, around x=106 and x=1342. Hair should NOT yet be horizontal, it extends outward on a slight DOWNWARD slope from the head toward the outer edge curls. A little air now visible either side of the waist. Keep all else fixed as in image 1.
```

#### [t03](../app/public/characters/gemini/frames/t03.webp)

参考 [c02](../app/public/characters/gemini/frames/c02.webp)、[t07](../app/public/characters/gemini/frames/t07.webp)

```text
Create the one in-between cel exactly halfway through this hair toss from image 1 to image 2. Both eyes shut with smile. Lift her chin very slightly, face tips up by 8 degrees. The hair is now flowing HORIZONTALLY outwards from behind her shoulders, silky loose locks streaming to either side. Longest curls at x=145 and 1303, all curls between shoulder and elbow height, lifted just clear of the table. No hair higher than mouth level on either side. Preserve head position, clothing, arms and BOTH hands fixed on the records as image 1.
```

#### [t04](../app/public/characters/gemini/frames/t04.webp)

参考 [t03](../app/public/characters/gemini/frames/t03.webp)、[t05](../app/public/characters/gemini/frames/t05.webp)

```text
Exact in-between cel of the hair toss between these drawings. The outer half of both masses of hair arc up by 80 pixels, floating horizontally at mouth height, so that the topmost loop on either side is level with her eyes, highest point at about y=308. Silky flowing wavy locks and spiral lavender tips. Keep the smile, eyes shut, chin tilt halfway between these examples and tips of the bangs now lifting a bit. Both hands, waist, sleeves, ribbons, deck fixed. Keep the clear space around ALL hair tips.
```

#### [t05](../app/public/characters/gemini/frames/t05.webp)

参考 [t07](../app/public/characters/gemini/frames/t07.webp)

```text
Reduce the height of this dynamic hair flip by just 15 percent. Puffy flowing curls fall down slightly from the peak, top loops of her hair at eye level (y=235) instead of near top of crown. The long tips sweep back a little toward her elbows, a single wave of soft curls behind each shoulder, volume unchanged. Keep the closed joyful eyes and head tilted back with mouth open as in image 1, chin only a tiny bit lower, bangs floating slightly. Keep ears, star, outfit, hands and player locked exactly.
```

#### [t07](../app/public/characters/gemini/frames/t07.webp)

参考 [c02](../app/public/characters/gemini/frames/c02.webp)

```text
The apex of a euphoric HAIR TOSS straight back. Keep eyes closed in HAPPY upward arches and joyful open smile. Tip chin and face up about 18 degrees toward the sky, centered, short natural neck, same cute round jaw and bangs delicately lifting. Her very long wavy hair flies UP and OUT behind her body on both sides, large airy S-shaped curls flowing in two sweeping fans toward the upper corners around y=220, maintaining lots of volume and distinct flowing locks. Show negative space between the flowing ribbons of hair. Do not clip any locks. The crown, antenna curl and BOTH ears must stay in frame. Both hands remain exactly on vinyl, keep sleeves, waist, console and hands as in image 1.
```

#### [t09](../app/public/characters/gemini/frames/t09.webp)

参考 [c02](../app/public/characters/gemini/frames/c02.webp)

```text
Returning from a hair toss to the still pose shown here. Keep the centered face, eyes closed in happy arcs, arms, hands and desk precisely fixed. Just the hair is different, with one final little flutter in the tips. The hair curls inward at her waist with some long fine stray curls trailing just above the mixer, wavy tips still bouncing softly to either side behind her elbows. No change in head angle.
```

### 眨眼比耶

#### [p02](../app/public/characters/gemini/frames/p02.webp)

参考 [e04](../app/public/characters/gemini/frames/e04.webp)

```text
Adjust just her arm on the right of the picture. Keep the palm DOWN NEAR THE ELBOW next to her waist like in this image. Lift the wrist just 30px, moving hand inward to sit centered beside that right shoulder. Start extending her index and middle fingers diagonally up and to screen right, tips at x=1114 and y=452, parallel NOT yet making a V, and loosely curl ring finger and little finger. Keep hand a whole palm's width away from her face. White ruffles level with the bottom tip of her bow tie. Other arm and expression precisely unchanged.
```

#### [p04](../app/public/characters/gemini/frames/p04.webp)

参考 [p07](../app/public/characters/gemini/frames/p07.webp)、[e04](../app/public/characters/gemini/frames/e04.webp)

```text
Midway to a peace sign. The raised hand on viewer RIGHT is still 90px farther from her face than in image 1. Wrist near x=994 y=551 and fingertips near x=1020 y=381. Lifted index and middle fingers are held nearly together and pointing up slightly to viewer right, with ring and little fingers tucked under her thumb. Front of palm to us. Sleeve hangs a bit lower. Her head and its accessories are vertical as in image 2, both eyes wide open and smiling. Keep other arm completely still on the left vinyl.
```

#### [p05](../app/public/characters/gemini/frames/p05.webp)

参考 [p07](../app/public/characters/gemini/frames/p07.webp)

```text
A subtle variation. Move just the hand forming the V a tiny bit, two finger widths (35px) to screen RIGHT away from her cheek, and one finger width (18px) DOWN so V tips are at eye height. V a little narrower than in image 1. Keep the same shape of the fingers and relaxed wrist. No change to her head or body. Hands must be the same size as in image 1.
```

#### [p07](../app/public/characters/gemini/frames/p07.webp)

参考 [e04](../app/public/characters/gemini/frames/e04.webp)

```text
The DJ has raised only the hand on the viewer's RIGHT up by her cheek for a playful peace sign. Show the FRONT of the palm toward us, index and middle fingers extended making a clear V with fingertips at eye height, thumb holding ring and little fingers folded. It is her anatomical LEFT hand. Wrist around (970,495), V fingertips around (912,292) and (1048,274). Elbow pointing down and slightly out, silky bell sleeve hangs below the elbow. Tilt her head just a little towards the V sign. Both eyes wide open looking directly at us, bright smile. Keep the other hand on the viewer's LEFT and that arm exactly fixed on the record.
```

#### [p08](../app/public/characters/gemini/frames/p08.webp)

参考 [p07](../app/public/characters/gemini/frames/p07.webp)

```text
An in-between drawing of the wink. Change ONLY the AMBER eye next to the V sign on the viewer's RIGHT: halfway closed, upper eyelid lowered to halfway down its iris, gold still visible as a slim sliver. Keep the viewer LEFT pink eye fully open and the rest of her face exactly the same as in image 1. Same bright smile, V sign and hairstyle. No other changes whatsoever.
```

#### [p09](../app/public/characters/gemini/frames/p09.webp)

参考 [p07](../app/public/characters/gemini/frames/p07.webp)

```text
Edit only one eye. She winks the one golden eye on the viewer's RIGHT (beside the star and the V sign) all the way shut in a cute happy curved arc with dark lashes. Keep the bright PINK eye on viewer LEFT wide open. A very tiny lift in her smile with little fang. Make no changes whatsoever to the hand position or any other detail, including head angle, hair, other hand, ruffles and electronics.
```

### 挥手互动

#### [v01](../app/public/characters/gemini/frames/v01.webp)

参考 [e04](../app/public/characters/gemini/frames/e04.webp)

```text
Beginning of a small wave. Keep the hand on screen LEFT planted, other details the same. On viewer RIGHT, lift her forearm another few inches, so the white wrist ruffle reaches mid chest height y=559 and her loose fingertips reach chin height y=427. Rotate the palm halfway forward from the original pose, four fingers held together gently pointing diagonally up and to screen RIGHT, thumb nearer her face. Bell sleeve follows wrist naturally. No peace sign yet. Keep face and torso exactly like this drawing.
```

#### [v04](../app/public/characters/gemini/frames/v04.webp)

参考 [v01](../app/public/characters/gemini/frames/v01.webp)

```text
Only a small lift from this hand position. Raise her waving hand about 68px, shifting 40px to viewer right. Fingertips now at y=290 exactly at eye level, palm toward us, thumb on screen left, four fingers starting to separate naturally. Ruffled white cuff level with her shoulders, forearm angled slightly to viewer right, elbow still low. Just a little more lift of her right shoulder, tip of her head tilting slightly to viewer LEFT. Keep BOTH ears completely within the canvas. Keep hand on viewer left locked in place.
```

#### [v08](../app/public/characters/gemini/frames/v08.webp)

参考 [v07](../app/public/characters/gemini/frames/v07.webp)

```text
One subtle step before the high point of an enthusiastic outward wave. Lift her fingers a little more upright than this. Tilt raised hand only about 15 degrees to viewer right, palm still showing to the front, FOUR separated fingers up, thumb to the side toward her face. Lower the wrist by just 14px, and shift it 15px towards the face. Middle fingertip above palm at (1134,203). Use the exact happy face, costume, other hand and deck as in this drawing.
```

#### [v07](../app/public/characters/gemini/frames/v07.webp)

参考 [e04](../app/public/characters/gemini/frames/e04.webp)

```text
The cat DJ waves happily to us with only the hand on SCREEN RIGHT. Her raised palm faces the viewer with its thumb on the viewer's RIGHT side of her palm (character's anatomical LEFT hand). Four relaxed and separated slender fingers plus thumb. A big outward wave, forearm nearly vertical, wrist near x=1110 y=395, fingertips fanning diagonally up towards the RIGHT near x=1205 y=214. Elbow out and down, long flared sleeve drapes from ruffled wrist. Looking at viewer, BOTH eyes open, joyful smiling fang and a slight buoyant head tilt to viewer left. Other hand on the LEFT stays EXACTLY on the vinyl. No motion lines.
```

#### [v02](../app/public/characters/gemini/frames/v02.webp)

参考 [v07](../app/public/characters/gemini/frames/v07.webp)、[v05](../app/public/characters/gemini/frames/v05.webp)

```text
Frame at the very center of a wave, precisely halfway between image 1 and 2. Her raised palm is DIRECTLY VERTICAL facing us, at x=1058 y=292. Four relaxed slightly spread fingers pointing STRAIGHT UP toward top edge, middle finger highest x=1060 y=176. Thumb pointing to viewer LEFT, on the side of the hand closest to her headphones. Her wrist centered over her elbow. Same smiling face, both eyes open. Keep bell sleeve in the middle between these two states, arm on viewer left and records stay fixed.
```

#### [v06](../app/public/characters/gemini/frames/v06.webp)

参考 [v05](../app/public/characters/gemini/frames/v05.webp)

```text
She is waving back toward her star hairpin, her hand slightly farther from her head than now. Keep the raised palm facing us, thumb closest to her cheek, four fingers still splayed. Raise fingertips more upright, tilted only 14 degrees toward viewer LEFT instead of 35. Middle fingertip at x=997 y=170. Leave a little empty space between the fingertips and star. Same cheerful face, pose and everything else.
```

#### [v05](../app/public/characters/gemini/frames/v05.webp)

参考 [v07](../app/public/characters/gemini/frames/v07.webp)

```text
A big friendly wave now rocking toward her head. Pivot the raised forearm gently to viewer LEFT, the wrist is now at x=1022 and the open hand swings UP and TO THE LEFT, her fingertips leaning close to the star hairpin. Tilt the hand by 25 degrees toward her ears so that the longest fingertip is above the headphone near x=965 y=213. Front-facing palm, thumb on screen left of raised palm, other FOUR fingers gently spread. Keep her welcoming open-eyed smile and head size; her head now a little more vertical. Preserve other hand and rest of drawing.
```

#### [v03](../app/public/characters/gemini/frames/v03.webp)

参考 [v02](../app/public/characters/gemini/frames/v02.webp)

```text
Between two peaks of a wave, she is finishing her second high greeting. Very small change ONLY: rotate her raised open palm at the wrist precisely five degrees clockwise from this upright gesture. Fingers splayed softly. Keep that hand very high above and to the RIGHT of her face. Middle fingertip reaches exactly the height of her star hairpin, at x=1065 y=186. Palm center at x=1047 y=312. Her raised wrist remains in the same spot. Keep the open palm towards us, thumb nearest her face and four fingers extended. Softly straighten her head a few degrees to make her eyes more level. Exact same open-mouthed smile, bright irises and everything else unchanged.
```

## 第二批原画记录

使用内置图像生成工具逐张绘制，保留透明背景，转为无损 WebP。每张图的完整指令由以下公共段落、换行和对应帧的文字组成。参考图按输入顺序列出。四张初稿用于调整手指落点和形态，角色包只收录正式帧。

```text
Make exactly ONE finished Japanese anime animation cel for a DJ music player. High-fidelity edit of image 1, the approved original. Draw just the requested change to her pose. Maintain the exact framing of this 1448x1086 (4:3) RGBA transparent sprite. Same crisp fine ink lines, detailed iris and hair highlights, delicate gradients, exact proportions and warm skin, same youthful adult cat-eared DJ, single curl, purple hair and lavender-pink tips, headband, bow on screen LEFT, ONE five-pointed star on screen RIGHT, same purple costume, lavender chest bow and flared detached white/purple ruffle sleeves. Whenever visible her eyes must be ROSE PINK on the viewer's LEFT and AMBER GOLD on the viewer's RIGHT. Preserve all unchanged pixels possible, especially the deck. No text, no numbers, no marks, no diagram, no shadows outside, no background or visible checkerboard. Keep actual transparent alpha. Completely fixed camera. Same margins: deck spans x=45 to 1402, rear edge y=880, front y=1073. Same two black vinyl discs with lilac labels and gold rims, exactly the same two banks of 2x4 pink and cyan pads with two vertical sliders between them. Copy the deck exactly, do not add or remove details. Natural joined anatomy and graceful slender hands with five fingers each. Keep character and full console as one complete drawing. Keep both ears, curl and the entire front edge inside the canvas. Draw just one cel with both wrists naturally emerging from their own gathered white cuffs. Avoid any change of zoom.
```

### 双耳监听

#### [d01](../app/public/characters/gemini/frames/d01.webp)

参考 [base](../app/public/characters/gemini/frames/base.webp)、[d02](../app/public/characters/gemini/frames/d02.webp)

```text
First gentle lift. Draw a pose halfway from image 1 to the lifted hands in image 2. Raise both hands and their bell sleeves exactly 42 pixels UP from image 1. Fingers relaxed, still pointing out and down as they just unweight from the records at y=865, hovering just a hair above the top rear arc of each record. Hands nearly touch the back of the vinyls. Keep the joyful eyes and open smile, hair, body and deck of image 1 exactly.
```

#### [d02](../app/public/characters/gemini/frames/d02.webp)

参考 [base](../app/public/characters/gemini/frames/base.webp)

```text
At the start of a lift to the headphones, both hands have just floated up about 120 pixels above their old positions, now level with the belt on either side of the waist, centered above each vinyl disc. Wrists are elevated, fingers pointing outward and a little down, gently unfurling. No fingertip reaches the disc, gap of about 65 pixels above both records. Upper arms, face, open smiling mouth and posture unchanged from image 1. Preserve white frilled cuffs at her wrists with the same long lavender-edged sleeves. No other change, facial expression exactly like image 1.
```

#### [d03](../app/public/characters/gemini/frames/d03.webp)

参考 [d02](../app/public/characters/gemini/frames/d02.webp)

```text
A slight continuation of this hand lift. Start gently bending elbows for the listener to bring her hands to her headphones. Move BOTH hands slightly UP by 65 px and draw inwards 35 px from image 1. Both hands still very LOW beside the WAIST, wrists at y=680, lower than the end of the bow. Newly lifted from the records, fingers gently gathered and curved, loose, held forward, thumbs up slightly, in the process of turning in. Show the backs of both hands still, all fingers relaxed, no index pointing. Keep her head and deck exactly.
```

#### [d04](../app/public/characters/gemini/frames/d04.webp)

参考 [d12](../app/public/characters/gemini/frames/d12.webp)

```text
Draw BOTH hands 110px lower than this, lifting from waist towards shoulder level. Keep this curled hand shape and the palms inward, back of each hand facing the viewer. The fingertips should reach only lower chest height, y=580, wrists at y=675. Hands slightly foreshortened, fingers relaxed in a soft arc as if about to lightly hold headphones, small bend in the thumbs. Shift the two elbows slightly lower. Preserve distinct and correct thumbs and 4 other fingers on each. Keep exact smiling face and console.
```

#### [d12](../app/public/characters/gemini/frames/d12.webp)

参考 [base](../app/public/characters/gemini/frames/base.webp)、[d09](../app/public/characters/gemini/frames/d09.webp)

```text
Draw the midpoint of a synchronized headphone lift from image 1 toward image 2. Change BOTH arms. Both hands are lifted off the vinyl, wrists now just OUTSIDE the upper arms, at the height of the white sleeve bands, hands forming loose natural cups just to the sides of both bare shoulders. Fingertips curving up around shoulder height and directed inward, hands quite FAR from her face, level with her lavender chest bow. Put their centers near x405 and x1075 at y553, elbows still low and wide. Long flared bell sleeves hang down from the ruffled wrists. Open smiling mouth and both eyes open, original centered head perfectly still. Leave both records exposed. No hand touches a headphone yet.
```

#### [d05](../app/public/characters/gemini/frames/d05.webp)

参考 [d12](../app/public/characters/gemini/frames/d12.webp)

```text
Only a subtle movement. Raise her two cupped hands by about one fingertip only (25 pixels). Keep wrists at the height of the bottom folds of her bow, thumb tips near her shoulders, index fingertips exactly level with the tip of her chin, well below mouth level. Keep the hands wide apart. Move cuffs up less than an inch so that there is still a band of hair clearly visible between the ears and her fingers. Keep her gaze and smiling expression and the entire rest of the drawing exactly.
```

#### [d13](../app/public/characters/gemini/frames/d13.webp)

参考 [d12](../app/public/characters/gemini/frames/d12.webp)、[d09](../app/public/characters/gemini/frames/d09.webp)

```text
First step toward image 2 from image 1, only twenty percent through this motion. Raise BOTH wrists 36px higher and 20px inward from image 1. Fingertips on the same horizontal as her CHIN, palms half open gently curved and facing inward, fingers reaching for the headphones. Hands outside the hair by the shoulders, separated from the earcups by one full hand span. Both eyes open, still her happy open smile. Keep exactly the hair and upper body and deck of image 1.
```

#### [d07](../app/public/characters/gemini/frames/d07.webp)

参考 [d09](../app/public/characters/gemini/frames/d09.webp)

```text
Just before both hands make contact with the headphones of image 1. Move her hands ONLY A LITTLE from image 1, down by 29px and outwards by 19px, her fingertips barely brushing the outer edge of the bottom half of the headphones on both sides, air gap under both thumbs. Ruffled cuffs and sleeves travel with the wrists. Lips closed in the same sweet smile. Exact same head, eyes, hair, perfect cat ears and deck.
```

#### [d08](../app/public/characters/gemini/frames/d08.webp)

参考 [d09](../app/public/characters/gemini/frames/d09.webp)、[d07](../app/public/characters/gemini/frames/d07.webp)

```text
Only move both hands very slightly lower than image 1. She has just made contact with the headphones. Four slender fingers wrap around the outer edges of each ear cushion, index fingers at the level of her open eyes. Lower her wrists by one fingertip (20 pixels) keeping the thumbs softly under the headphones. Closed smile and posture identical to image 1. Aim for a subtle halfway grip between these two images.
```

#### [d09](../app/public/characters/gemini/frames/d09.webp)

参考 [base](../app/public/characters/gemini/frames/base.webp)

```text
Only change her arms for a double headphone cue. Lift BOTH hands from the records so each hand cups the outside of its own headphone earpiece directly beside her face. Gently separated fingertips curve lightly over the two outer shells at eye level, thumbs beneath the cups, wrists below cheeks, naturally bent elbows outward. Keep both forearms properly joined to upper arms. White frills around each wrist, large purple and white bell sleeves draping down near the elbows, in front of the hair. Both vinyl records now fully clear. Centered upright head exactly as original, looking right at us, both eyes open, small confident closed-lip smile. No exposed human ears, no extra hands. Preserve the star and hair bow exactly as drawn.
```

#### [d14](../app/public/characters/gemini/frames/d14.webp)

参考 [d09](../app/public/characters/gemini/frames/d09.webp)、[d11](../app/public/characters/gemini/frames/d11.webp)

```text
Listening with both hands cupping the headphones in the exact same grip as image 1. Draw the moment exactly halfway from image 1 to image 2. Head dipping and tilting to the viewer LEFT by just 3 degrees. Her eyelids now HALF-CLOSED, dreamy, two iris colors still partly visible, small peaceful closed-mouth smile. Preserve everything except this subtle change, keep hands attached to headphones.
```

#### [d11](../app/public/characters/gemini/frames/d11.webp)

参考 [d09](../app/public/characters/gemini/frames/d09.webp)

```text
This is the key pose of an absorbed double-ear headphone cue. She is already cupping both headphone earcups as in image 1, elbows and lace frills stay nearly put. Give her a gentle downward nod, eyelids fully relaxed and closed with graceful curved lashes, chin lowered slightly (about 20px), small soft closed-mouth smile. Tilt her head only 6 degrees to screen left with earrings and headphones following. Both hands maintain the same contact and shape riding the headphones down slightly. Her ears and curl remain completely inside the frame. Hands nowhere near the turntables. Keep the original costume and entire deck exact.
```

### 左盘搓碟

#### [l01](../app/public/characters/gemini/frames/l01.webp)

参考 [base](../app/public/characters/gemini/frames/base.webp)、[l02](../app/public/characters/gemini/frames/l02.webp)

```text
50 percent in-between from original image 1 to image 2. The hand on SCREEN LEFT slides a tiny way INWARD, moving right only 45px, with her fingertips placed just above the upper edge of the lilac center label of the left vinyl, angled diagonally down and left on black grooves, halfway from image 1 to image 2, wrist follows. Shoulders still close to image 1, pink and gold eyes glance slightly down and left, exactly half as much head movement as the second drawing. Keep her bright smile, hair and entire screen-right hand and record unchanged.
```

#### [l02](../app/public/characters/gemini/frames/l02.webp)

参考 [base](../app/public/characters/gemini/frames/base.webp)

```text
A short preparatory backspin using only the hand on viewer's LEFT. Slide this hand INWARD across the top of the left black vinyl so fingers placed on the upper RIGHT quadrant of the left black record, roughly x410 y905, pointing nearly straight down with an easy bend. Left disc's lilac label, spindle and entire gold rim visible. Left forearm tilts slightly inward. Keep the right sleeve, arm and hand fully fixed and the whole deck pixel-identical. Her gaze follows the left fingers with a small head inclination, only 3 degrees to screen left, still looking cheerful with open smiling mouth.
```

#### [l03](../app/public/characters/gemini/frames/l03.webp)

参考 [base](../app/public/characters/gemini/frames/base.webp)、l06 初稿

```text
This frame is just 25 percent from image 1 to image 2. She has barely started gliding her screen-LEFT hand outward along the black record. Move the fingertips only slightly left of where they are in image 1, on the dark upper-left quadrant above the label, around x228 y893. Fingers keep light contact with the vinyl. Sleeves and wrist properly joined. Her head is just starting to lean to screen-left, with the slightest glance left, her smiling mouth still open. Nearly no change to hair, leave the other palm firmly fixed on the screen-right record in its EXACT original position.
```

#### [l04](../app/public/characters/gemini/frames/l04.webp)

参考 [l03](../app/public/characters/gemini/frames/l03.webp)

```text
Tiny continuation of the left scratch. Tilt the top of her head slightly toward image LEFT by just 4 degrees, turn both eyes to glance a little down toward the disc at viewer LEFT. Shift the LEFT palm leftwards around 20 px, down 18px on the vinyl so the index finger ends at y=932. Lift the shoulder on the viewer left just a tiny bit. Just a small motion in the hair towards the right. Keep the EXACT other hand and disc labels.
```

#### [l07](../app/public/characters/gemini/frames/l07.webp)

参考 [l03](../app/public/characters/gemini/frames/l03.webp)、[l06](../app/public/characters/gemini/frames/l06.webp)

```text
Image 1 moves towards the screen-left record scratch pose in image 2. Draw just the one-third mark between them. Head lowered 10 pixels and tilted 4 degrees to viewer LEFT compared with image 1, eyes beginning to look down left, face still smiling. Lower the screen LEFT hand by 15px, slowly extending fingertips to x=210 y=930 on black vinyl without touching spindle. Her hair begins to gently sweep towards viewer right. Lock screen RIGHT hand and deck as image 1.
```

#### l06 初稿

参考 [base](../app/public/characters/gemini/frames/base.webp)

```text
Peak of a scratch on the viewer's LEFT record. Extend only her screen-left arm and wrist farther toward the outer left edge of the vinyl, fingertips touching black grooves near 9 o'clock (x150 y923), fingers gracefully spread pointing nearly horizontally to the left, back of hand visible, palm flat in perspective. Leave label and spindle visible. Move that sleeve and elbow out LEFT too. Tilt her head about 11 degrees to screen left, turn her gaze down left toward that record. Smile with small playful fang. Keep BOTH EYES open, screen-left pink, screen-right gold. A little shoulder lean left, ends of long hair drifting gently to the right. SCREEN-RIGHT HAND on its own record exactly unchanged. Same belt and chest bow. Fixed shot.
```

#### [l06](../app/public/characters/gemini/frames/l06.webp)

参考 l06 初稿

```text
Correct just the hand touching the vinyl and its cuff on screen LEFT. Her fingertips currently extend off the desk. Move the ENTIRE hand on the screen-left side inward, TO THE RIGHT by about 85 pixels, so that ALL of its fingertips rest ON THE BLACK VINYL and well INSIDE its round gold border. Fingers loosely fanned, pointing diagonally down-left. Target leading fingertips x175 y930, touching the dark spin surface between the lavender label and the gold rim. Visible wide band of black vinyl to the left of the fingertips. Keep the back of hand and its leading cuff attached, retract sleeve slightly. Preserve this exact lively face with both irises, head tilt, chest, flow of hair, opposite hand, console, layout exactly like image 1.
```

### 右盘搓碟

#### [s12](../app/public/characters/gemini/frames/s12.webp)

参考 [base](../app/public/characters/gemini/frames/base.webp)

```text
Very small change of only eyes and one hand. She only just begins to glance to viewer RIGHT with her pink and gold eyes. Do not move or lower her head. Keep her open mouth and happy expression. Slide her hand on viewer RIGHT to the right by 25 pixels and down by 15 pixels, flattening the fingers on the black vinyl. Everything else precisely the same as now.
```

#### [s11](../app/public/characters/gemini/frames/s11.webp)

参考 [base](../app/public/characters/gemini/frames/base.webp)、[s01](../app/public/characters/gemini/frames/s01.webp)

```text
Make an early in-between from image 1 to image 2. Her head just barely turns 4 degrees to viewer right and her eyes glance down-right, joyful open smile. The DJ hand at viewer RIGHT is starting to push the right disc, slight pressure through the fingers, moving 12px outward and down, fingertips sliding across grooves. Keep her SCREEN LEFT arm including fingers absolutely unchanged from image 1. Keep vinyl labels and console identical.
```

#### s01 初稿

参考 [base](../app/public/characters/gemini/frames/base.webp)

```text
Draw the DJ anticipating a record pull on the screen-right side only. Extend the forearm on viewer's RIGHT outward a few inches so just this hand presses the outer RIGHT edge (3 o'clock) of its black vinyl, fingers pointing rightwards with tips resting at x1280 y924. Keep the record label clear. Right elbow follows slightly outward. Leave her hand and sleeve on the viewer's LEFT as in the original. Lower her gaze a little toward the screen-right disc, golden eye and pink eye clearly visible, open friendly smile narrowing a little. Keep hair and shoulders almost still with only a few degrees of tilt toward viewer's right.
```

#### [s01](../app/public/characters/gemini/frames/s01.webp)

参考 s01 初稿

```text
Adjust ONLY the screen-right hand slightly INWARD. Just retract it 65 pixels to screen LEFT: the fingertips should lie clearly ON black vinyl about halfway between the lilac round center label and the outer gold ring at 3 o'clock, with dark grooves visible between the gold edge and all fingertips. Forearm at a natural angle with the wrist. Separate her delicately arched slender fingers a little. Thumb at lower edge of hand. Do not change the rest, especially face and left hand and the complete console.
```

#### [s02](../app/public/characters/gemini/frames/s02.webp)

参考 [s01](../app/public/characters/gemini/frames/s01.webp)、[s13](../app/public/characters/gemini/frames/s13.webp)

```text
Draw the pose HALFWAY between images 1 and 2. Face turned to the viewer right, slightly lower, eyes glancing down with a focused open smile. Lift her elbow on viewer RIGHT halfway up. Her hand on viewer right pivots over the right record, fingertips right above and very slightly to the right of the lilac label, pointing diagonally down and just a little to the right. Fingertips reach x=1150 y=907. Keep the arm and hand on viewer LEFT totally unchanged. Keep discs and spindle positions fixed.
```

#### [s13](../app/public/characters/gemini/frames/s13.webp)

参考 [base](../app/public/characters/gemini/frames/base.webp)、[s04](../app/public/characters/gemini/frames/s04.webp)

```text
Draw a real intermediate position: head is inclined toward the screen-right record half way between image 1 and image 2, both eyes clearly open looking DOWN-RIGHT at that disc, smile very slightly parted. The raised elbow on the RIGHT side follows through. The hand on screen-RIGHT has rotated so the fingertips are aligned DOWNWARD just above the upper edge of the center circle on the RIGHT vinyl, slightly LEFT of the vertical center of that vinyl. Fingertips at x1090 y899 along the black grooves directly above its center label; wrist at x1090 y790. Maintain light contact. The opposite hand and deck remain fixed in place.
```

#### [s15](../app/public/characters/gemini/frames/s15.webp)

参考 [s04](../app/public/characters/gemini/frames/s04.webp)、[base](../app/public/characters/gemini/frames/base.webp)

```text
A few frames before the deepest scratch shown in image 1. Slide the hand on viewer's RIGHT only 45 pixels right so the two longest fingers skim the dark vinyl at about x1018 y920. Back of her hand visible. Index and middle fingers lead the motion, clear of the spindle. Now soften the forward lean slightly, head looking a little less down and turned 25% back toward the centered head in image 2. Eyes still looking diagonally down toward screen-right at the disc, small closed-mouth smile. The original screen-left hand stays locked on its vinyl. Copy all console details.
```

#### [s04](../app/public/characters/gemini/frames/s04.webp)

参考 [base](../app/public/characters/gemini/frames/base.webp)

```text
A DJ on the beat, only scratching the viewer's RIGHT vinyl. Her hand on screen-right reaches INWARDS to drag the inner-left quadrant of its own record: fingertips near x978 y934 on black vinyl, just LEFT of its center lilac label. This wrist rotates, fingers relaxed, pointing diagonally DOWN AND LEFT. Forearm extending IN from the outward elbow. Leave label and spindle visible. Her opposite hand at SCREEN LEFT stays exactly planted as drawn. Lean slightly toward screen right as she watches the right deck, chin lowered subtly, both different-colored eyes visible looking down to screen RIGHT. Mouth closed in a little mischievous smile. Keep her curl inside frame. No changes to the equipment.
```

### 双盘齐奏

#### [b11](../app/public/characters/gemini/frames/b11.webp)

参考 [base](../app/public/characters/gemini/frames/base.webp)、b08 初稿

```text
First small wind-up cel of a two-handed scratch: both hands move just 18 to 22 pixels away from one another over the top of their respective vinyl discs. Move shoulders out very slightly. Keep fingertips in light contact pointing diagonally outward as in image 1. Lilac labels and spindles undisturbed. Only a tiny little dip of the chin, bright open smile and eyes. Use image 2 for the direction of movement only; stay very CLOSE to image 1, just the beginning. No other changes.
```

#### [b01](../app/public/characters/gemini/frames/b01.webp)

参考 [b11](../app/public/characters/gemini/frames/b11.webp)

```text
Her gaze drops down toward the records, open smile, almost the same as now, her CHIN lowers a tiny bit about 15 pixels. Her hair sways outward to both sides a little, just starting to lift. Open both elbows a little wider and slide both hands just 12 pixels outward along the vinyl to the side edges, keep the fingers natural and resting flat. Outer fingertips x=174 & 1274, y=923. Keep exact console, both spindle locations x=320 & 1128 y=925.
```

#### [b06](../app/public/characters/gemini/frames/b06.webp)

参考 [b08](../app/public/characters/gemini/frames/b08.webp)、[b11](../app/public/characters/gemini/frames/b11.webp)

```text
Draw the next in-between a little before image 1. Her open expressive eyes are looking slightly down, her head is still centered and a bit raised compared to image 1, cheerful open smile. Halfway between the two poses, keeping the wide hair sweep from image 1. Slide both hands very slightly inward, 15px toward center and up 10px above where they sit now, fingertips at x=158 and 1290 y=936 touching outer black grooves. Spindles at x=320 and 1128 y=925 unchanged.
```

#### b08 初稿

参考 [base](../app/public/characters/gemini/frames/base.webp)

```text
DJ intermediate double scratch. Both arms extend simultaneously outwards. Fan BOTH hands slightly further out on the black vinyl discs so they are pressing the far OUTER edges. Screen-left fingers pointing to 9 o'clock near x164 y915, screen-right fingers to 3 o'clock near x1285 y915. Both wrists and cuffs follow outwards, hands glide in contact with the dark vinyl, lilac labels clear. Shoulders spread a little, hair flares subtly to the sides; head centered dipping just a little, eyes open and glancing slightly down with a wide happy smile. Preserve the entire desk, detail for detail.
```

#### [b08](../app/public/characters/gemini/frames/b08.webp)

参考 b08 初稿

```text
Small local correction of hands on image 1. Keep the exact discs, spindles and all other pixels of image 1. Only move both hands and cuffs SLIGHTLY inwards by 60 pixels, for the fingers to press the OUTER black grooves instead of gold rim. Left fingertips should touch black vinyl near x=159, y=933, right fingertips near x=1289, y=933. Maintain the huge arm span and straight elbows, do not move hands to center labels. Preserve both record labels and spindle locations EXACTLY at (320,925) and (1128,925), gold rims at y=1033. Keep the exact open eyed happy face and hair from image 1.
```

#### b09 初稿

参考 [b08](../app/public/characters/gemini/frames/b08.webp)

```text
Change only her arms slightly from this frame. Keeping both upper arms extended out, BEND ELBOWS SLIGHTLY out to the sides, so the wrists return inward a little, to x=290 and 1158. Fingers relax and slide IN just 65 pixels, to touch the black grooves beside the lilac disc center labels, clear of the labels. Fingers point diagonally down and out as now. Maintain 4 distinct unbroken fingers and one thumb per hand. Left middle fingertip x=221 and right x=1227, y=957. Keep same bright open eyes, lifted hair and all else. Both spindle locations fixed at x=320 and 1128 y=925.
```

#### [b09](../app/public/characters/gemini/frames/b09.webp)

参考 b09 初稿、[b05](../app/public/characters/gemini/frames/b05.webp)

```text
Local hand correction. Keep same pose and face, adjust both hands to show all FIVE fingers each, as in image 2. On each hand show FOUR slender fingers plus ONE thumb. Separate the little finger visibly from ring finger. Let both hands point less far sideways and slightly more down at a diagonal. Press the fingertips gracefully on the outer black grooves near x=250 and 1198, y=960, thumbs resting slightly above the lilac labels. Natural length and gentle bend in the knuckles. Do not change upper body, elbow positions or expression. Preserve the labels and spindles exactly as they are.
```

#### [b05](../app/public/characters/gemini/frames/b05.webp)

参考 [b07](../app/public/characters/gemini/frames/b07.webp)

```text
Make the moment just before this one. Keep arms bent outward. Shift both hands 65 pixels outward so both are pressed FLAT in front of each record spindle. Her fingers point straight DOWN toward the observer, RELAXED spread, natural taper and slight curve to the fingers. The fingertips reach to near y=963. Fingers may partially cover the labels, but must remain whole and clearly visible. Do not change the vinyl labels or move spindles at x=320 and 1128, y=925. Half reopen BOTH eyes, keep joyous smile, hair and expression.
```

#### [b10](../app/public/characters/gemini/frames/b10.webp)

参考 [b07](../app/public/characters/gemini/frames/b07.webp)、[b08](../app/public/characters/gemini/frames/b08.webp)

```text
Draw the moment very shortly before image 1 as the elbows lift and her hands slide toward the mixer from image 2. Move hands of image 1 about 47 px outwards, still touching vinyl, both hands just slightly inward of the centers, spread fingers. Left middle fingertip x=365 and right x=1083, y=965. Keep her head centered and her smile joyful, eyelids now almost closed into upward arcs of joy as in image 1. Hair still a bit lower than in image 1. Keep the same vinyl and spindles perfectly fixed in place.
```

#### [b07](../app/public/characters/gemini/frames/b07.webp)

参考 [base](../app/public/characters/gemini/frames/base.webp)

```text
A happy double record scratch on the beat. BOTH hands have moved INWARD on the black vinyl, fingertips pressing the INNER lower arcs near x435 y947 and x1012 y947, about a hand's breadth from their respective starting points. Fingers on screen-left hand point down toward screen-right, on the other hand point down toward screen-left, naturally spread apart on the records. Keep the turntables identical; the center labels and spindles are NOT covered. Her elbows lift and bend outward, chin dips about 30 pixels, a centered delighted beat expression with closed upturned happy eyes and a bright open fang smile. Twin swathes of flowing violet hair gently lift out on either side as she bounces. Perfectly centered composition, no head tilt. No additional props.
```

#### [b04](../app/public/characters/gemini/frames/b04.webp)

参考 [base](../app/public/characters/gemini/frames/base.webp)

```text
Final settle back to this exact neutral pose after the double DJ scratch. BOTH hands already almost back at the exact spots in image 1, fingers briefly softly curved with the two longest fingers on each touching the top quadrant of the black vinyl, wrists relaxing. Shoulders and arms nearly at rest. Eye contact, same bright open mouth. Tiny residual swish of the lower curls of her long hair to the sides, not farther than one finger width. Same fixed silhouette of head, cat ears, headphones and deck.
```

## 第一批原画记录

使用内置图像生成工具编辑透明原画。每帧的指令由下列公共段落、换行和对应分段组成。参考图按传入顺序排列。第二张参考图用于对照相邻姿势，画面以第一张为准。

```text
Make exactly ONE finished Japanese anime animation cel for a DJ music player. High-fidelity edit of image 1, the approved original. Draw just the requested change to her pose. Maintain the exact framing of this 1448x1086 (4:3) RGBA transparent sprite. Same crisp fine ink lines, detailed iris and hair highlights, delicate gradients, exact proportions and warm skin, same youthful adult cat-eared DJ, single curl, purple hair and lavender-pink tips, headband, bow on screen LEFT, ONE five-pointed star on screen RIGHT, same purple costume, lavender chest bow and flared detached white/purple ruffle sleeves. Whenever visible her eyes must be ROSE PINK on the viewer's LEFT and AMBER GOLD on the viewer's RIGHT. Preserve all unchanged pixels possible, especially the deck. No text, no numbers, no marks, no diagram, no shadows outside, no background or visible checkerboard. Keep actual transparent alpha. Completely fixed camera. Same margins: deck spans x=45 to 1402, rear edge y=880, front y=1073. Same two black vinyl discs with lilac labels and gold rims, exactly the same two banks of 2x4 pink and cyan pads with two vertical sliders between them. Copy the deck exactly, do not add or remove details. Natural joined anatomy and graceful slender hands with five fingers each. Keep character and full console as one complete drawing.
```

### [c01](../app/public/characters/gemini/frames/c01.webp) · 眨眼前后

参考 [base](../app/public/characters/gemini/frames/base.webp)、[c02](../app/public/characters/gemini/frames/c02.webp)

```text
Create a precise halfway blink, editing ONLY BOTH EYES of image 1. Image 2 is the final happy eyes-shut pose. Show the MID blink with eyelids halfway down and upper lashes gently arched. Both pink and amber irises STILL VISIBLE in narrow half-open eyes. Match the original open little smiling mouth and fang without changes. Keep everything outside the eyes exactly fixed, especially head, arms, costume and deck, no tilt, no head movement.
```

### [c02](../app/public/characters/gemini/frames/c02.webp) · 眨眼

参考 [base](../app/public/characters/gemini/frames/base.webp)

```text
ONLY edit face to the closed-eye moment of a natural blink. Both eyes close as soft happy arcs with delicate eyelashes and two tiny blush strokes. Keep the open cheerful little mouth with fang absolutely identical. Face position, head angle, props, torso, shoulders, arms, hands, hair, deck and silhouette stay absolutely pixel-aligned. No tilt or nod, preserve everything outside both eye shapes.
```

### [e01](../app/public/characters/gemini/frames/e01.webp) · 松开右盘

参考 [base](../app/public/characters/gemini/frames/base.webp)

```text
Change ONLY the screen-RIGHT hand and wrist. First instant of lifting the hand off her vinyl, all fingertips barely hovering just 20-30 pixels above their old positions. Fingers still point diagonally down-right over the record and start to curl. Lift that wrist only a few centimeters. Leaf-like sleeve starts following the wrist. Leave the face, screen-left hand and whole rest of image unchanged.
```

### [e02](../app/public/characters/gemini/frames/e02.webp) · 提腕

参考 [base](../app/public/characters/gemini/frames/base.webp)

```text
Lift just the hand on screen RIGHT about one hand-width off the vinyl disc, with the back of this hand now level with her belt. The hand still points diagonally right with relaxed fingertips slightly down at y790, centered x1130 y750, wrist just left of it coming from her slightly lifted long loose sleeve. Her elbow begins to bend, same straight-on expression, same left hand exactly as image 1.
```

### [e03](../app/public/characters/gemini/frames/e03.webp) · 手指舒展

参考 [e02](../app/public/characters/gemini/frames/e02.webp)、[e05](../app/public/characters/gemini/frames/e05.webp)

```text
Starting from image 1, the outstretched screen-right hand has begun to lift a little more. The right wrist has just reached the height of the bottom ends of the ribbons on her chest, OUTSIDE her sleeve at the far RIGHT of the silhouette, centered over the right record. Fingertips now point straight toward the right of the image, horizontally, parallel with the console at around y=675. Palm turning slightly inward. Fingers relaxed, slight bend. The arm is never in front of the torso. Keep the face, chest, screen-left hand and deck completely still. Image 2 shows how the sleeve will later fold, but the hand must be considerably LOWER and farther to the right than in image 2.
```

### [e09](../app/public/characters/gemini/frames/e09.webp) · 掌心翻转

参考 [e05](../app/public/characters/gemini/frames/e05.webp)

```text
Starting from image 1, change ONLY the raised hand and forearm at the far RIGHT side. Move that hand slightly OUTWARD to the right by 50px and DOWN by 46px, more directly above the center of the right turntable. The top of the highest finger is now level with the top of her bare shoulder, with a visible gap between the arm and the white ruffle at the bicep. Angle fingers more diagonally toward the upper RIGHT, relaxed. Same anatomy and length of the sleeve from cuff down. All else is held perfectly still like image 1, other hand always planted on disc.
```

### [e04](../app/public/characters/gemini/frames/e04.webp) · 转腕

参考 [e05](../app/public/characters/gemini/frames/e05.webp)、[e02](../app/public/characters/gemini/frames/e02.webp)

```text
Starting with image 1, lower her raised hand a short distance, rotating it to the RIGHT so the fingers point diagonally up-right. This is a frame partway between image 1 and image 2: the palm center should be at x1130 y625 above the center of the screen-right vinyl and directly beside the white bicep frill, outside the body, with fingers going past the screen-right edge of her purple hair out into empty space. The wrist is just to the right of her elbow. Preserve the open smile, body, head, deck, left hand exactly as image 1. No hand over chest.
```

### [e05](../app/public/characters/gemini/frames/e05.webp) · 屈肘

参考 [e06](../app/public/characters/gemini/frames/e06.webp)

```text
Use image 1 as the reference for the head, pose, and outfit. LOWER the raised screen-right hand by 95 pixels and shift it to the RIGHT by 70 pixels. This hand is adjacent to the white ruffle band on her upper arm, the palm around x1055 y550, four fingertips pointing up level with the bottom of the chin well OUTSIDE the face. The hand twists naturally toward her ear as the elbow begins to bend. Leave eyes open, shoulder, screen-left hand, desk untouched.
```

### [e10](../app/public/characters/gemini/frames/e10.webp) · 移向耳机

参考 [e05](../app/public/characters/gemini/frames/e05.webp)、[e06](../app/public/characters/gemini/frames/e06.webp)

```text
Draw a real in-between exactly midway from image 1 to image 2. Her lifted hand is now 50px closer to her face than image 1, but still separated from the earcup by at least a hand's width, with the fingers softly turned upward, tips level with her chin. Center of screen-right palm at x1022 y508. The white wrist frill and folds on the hanging bell sleeve shift gently towards her shoulder. Keep open smile and other hand exactly on its disc.
```

### [e06](../app/public/characters/gemini/frames/e06.webp) · 收近

参考 [base](../app/public/characters/gemini/frames/base.webp)、[e08](../app/public/characters/gemini/frames/e08.webp)

```text
Draw a precise animation in-between 50 percent of the way from image 1 to image 2. At this moment the screen-RIGHT hand is suspended NEXT TO her upper arm at shoulder/chest height, clearly halfway from the record to the headphone, touching NEITHER. The elbow bends softly outwards and up. Put this hand center at x1080 y593, slightly to the right of her shoulder with wrist below hand at y675. Fingers naturally relaxed and gently curled at different heights, fingertips upward, palm facing inward toward the headphone, thumb visible. Her white and purple bell sleeve hangs down from its wrist with its ruffles above the deck. Keep the opposite hand and record deck as image 1. Slight smile, both eyes open, head only 4° tilted to screen right, small gap between cat ears and top. Copy the art style exactly.
```

### [e11](../app/public/characters/gemini/frames/e11.webp) · 接近耳罩

参考 [e06](../app/public/characters/gemini/frames/e06.webp)、[e07](../app/public/characters/gemini/frames/e07.webp)

```text
In-between exactly halfway between image 1 and image 2, modifying only the hand at screen RIGHT, its arm and the mouth. Fingers about to touch the screen-right headphone, still a very visible little air gap, fingertips at x960 y340. Natural little curve in the fingers. Wrist at x930 y489. Elbow up a little and frills shifting with arm. Open smile just starting to narrow. Keep hand on screen-left record fixed.
```

### [e07](../app/public/characters/gemini/frames/e07.webp) · 接触耳罩

参考 [e06](../app/public/characters/gemini/frames/e06.webp)、[e08](../app/public/characters/gemini/frames/e08.webp)

```text
Hand is making FIRST contact with the earcup. Inbetween from image 1 to image 2 around 70% of the way. Just the very tips of her fingers already lightly graze the outside of the screen-right earcup. Move the raised hand to the left and up from image 1. Leave a tiny gap under the heel of this hand. Forearm tilts left. Head inclines only 5 degrees toward the lifted hand, less inclined than image 2. Small parted smile as her mouth is starting to close. Both eyes open. Leave other hand on the record. Match both references precisely.
```

### [e08](../app/public/characters/gemini/frames/e08.webp) · 侧头监听

参考 [base](../app/public/characters/gemini/frames/base.webp)

```text
Change only the arm on the viewer's RIGHT and her expression. Key pose for listening: lift her screen-right hand completely off the record and press the fingertips gently against the screen-right headphone earcup, just below her star. Fingers naturally curved following the cup, back of hand visible, thumb near jaw, wrist just below earcup. Bent elbow projects out to the right at chest height, purple and white bell sleeve drapes by gravity with the little frill at wrist. The arm is anatomically connected to the original shoulder. Expose the now-empty record. She slightly tips her head toward that earcup, both eyes open, focused soft smile with closed mouth. Leave screen-left arm and hand on its record exactly as drawn. No extra hand.
```

### [e13](../app/public/characters/gemini/frames/e13.webp) · 垂眼

参考 [e08](../app/public/characters/gemini/frames/e08.webp)、[e12](../app/public/characters/gemini/frames/e12.webp)

```text
Draw the exact halfway pose between these two frames. Her screen-right hand CONTINUES touching the same earcup, head leans a tiny bit more into the headphone than image 1. Both eyelids visibly halfway closed: the viewer-left iris is a pink sliver and the viewer-right iris a golden sliver. Soft smile. Same shoulders, sleeves, hands, hair ornaments, disc and controls. Preserve curl and both cat ear tips inside frame.
```

### [e12](../app/public/characters/gemini/frames/e12.webp) · 闭眼听拍

参考 [e08](../app/public/characters/gemini/frames/e08.webp)

```text
Edit image 1 of the girl already holding her headphone in a listening gesture. Continue that SAME pose into a blissful downbeat. Let her eyes close softly, cheeks faintly flushed, an upturned smile, tip her chin a little lower, head resting further toward the hand on the earcup as if absorbed in the music. Ears, hair ornaments, bangs and face tilt together by only 4 degrees more, shift the head down about 23 pixels, keep the curl and tips inside the frame. Keep hand on headphone, other hand on the screen-left vinyl. Preserve both arm and sleeve positions, expression serene. No changes to any part of DJ desk or body.
```

### [m01](../app/public/characters/gemini/frames/m01.webp) · 双手松开

参考 [base](../app/public/characters/gemini/frames/base.webp)、[m02](../app/public/characters/gemini/frames/m02.webp)

```text
Precise in-between pose exactly halfway from image 1 to image 2. Both wrists have just started lifting from the discs and moving inward. Hands over vinyl, fingertips still angled down outward with tips near x310 and x1150 at y874, a breath above the records. Elbows barely lifting, her open smile is almost like image 1 but her pupils start looking downward. Original console perfectly locked.
```

### [m02](../app/public/characters/gemini/frames/m02.webp) · 抬腕

参考 [base](../app/public/characters/gemini/frames/base.webp)、[m07](../app/public/characters/gemini/frames/m07.webp)

```text
Draw an exact in-between halfway between image 1 and image 2. Lift both wrists up halfway towards her belt. Fingertips on the left side at x392 y827. Fingertips on the right side at x1075 y827. BOTH hands suspended just ABOVE their vinyl records, long graceful fingers directed mostly DOWN, not yet near the pads. Elbows start to spread, hands suspended below the sleeve cuffs. Her chin tilts down about half the amount seen in image 2, both eyes looking slightly down and her smile still open. No change to outfit or deck.
```

### [m06](../app/public/characters/gemini/frames/m06.webp) · 转向内侧

参考 [m02](../app/public/characters/gemini/frames/m02.webp)、[m07](../app/public/characters/gemini/frames/m07.webp)

```text
Only one THIRD of the way from image 1 toward image 2: both wrists lift about 20 pixels higher, turn so fingertips point directly down, and slide about 32 pixels INWARD. Her palms are hovering in air directly over the INNER halves of the two turntables toward their rear edges, above x440 and x1050. Two delicately bent hands, long relaxed fingers with fingertips hanging straight DOWN. Her small open smile still shows a little fang, gaze focused down. Keep the same painted details.
```

### [reach](../app/public/characters/gemini/frames/reach.webp) · 双手靠拢

参考 [m07](../app/public/characters/gemini/frames/m07.webp)、[m02](../app/public/characters/gemini/frames/m02.webp)

```text
Draw the frame just BEFORE image 1. Both raised hands drift OUTWARD away from center by about 36 pixels from their positions in image 1 toward image 2. Both wrists slightly higher than in image 1. Her hands are above the INNER EDGES of the vinyl, hanging directly downward in air. Finger tips over x475 and x1010 near y840. Arms moving together, palms down as seen in image 1, shifting elbows out slightly. Camera, face, clothes, hair, DJ console remain unchanged like in image 1.
```

### [m07](../app/public/characters/gemini/frames/m07.webp) · 悬在灯键上方

参考 [base](../app/public/characters/gemini/frames/base.webp)、[m03](../app/public/characters/gemini/frames/m03.webp)

```text
Draw an exact animation in-between 50 percent from image 1 to image 2. Her hands are moving inwards in coordinated gentle arcs. Both hands are suspended in midair, wrists raised near y=745. Relaxed, long slightly curling fingers pointing DOWN over the INNER rear edges of the two vinyl discs (fingertips near x=425 and x=1020, y=842). There is air below the fingertips. Neither hand reaches the colored keys yet. Move elbows subtly outward. Head and gaze move halfway down toward the console, small parted smile. Keep desk unchanged.
```

### [m09](../app/public/characters/gemini/frames/m09.webp) · 手指落下

参考 [m07](../app/public/characters/gemini/frames/m07.webp)、[m03](../app/public/characters/gemini/frames/m03.webp)

```text
Make a new frame exactly halfway from image 1 toward image 2 just before tapping the coloured pads. Both hands now hover directly over the pink pads with fingers slightly curled inward in anticipation, tips just off the keys at y≈884, wrists directly above the inside edge of each disc. Elbows apart, her little smile closing to a tiny part between the lips, attention entirely on the mixer. Keep gaze, proportions and console perfectly consistent.
```

### [m03](../app/public/characters/gemini/frames/m03.webp) · 按下灯键

参考 [base](../app/public/characters/gemini/frames/base.webp)

```text
DJ mixing action, first contact on the beat. Bring both hands INWARD off the vinyl discs over to the two colored pad banks. Her screen-left hand arches delicately from its sleeve to touch the top pink pad on the LEFT pad bank (index fingertip x=560 y=909), screen-right hand touches the top pink pad on the RIGHT bank (index fingertip x=886 y=909). Relaxed wrists, other fingers gently bent softly spread over adjacent pads, visible back of each hand, coordinated natural reach with elbows out and forearms angled inward. Keep both faders unchanged. Leave vinyl discs completely clear. Tilt chin down a little, look down attentively at the pads with both pink and gold eyes visible and lips softly closed in a tiny smile. Keep torso centered.
```

### [m10](../app/public/characters/gemini/frames/m10.webp) · 左手移动

参考 [m03](../app/public/characters/gemini/frames/m03.webp)、[m04](../app/public/characters/gemini/frames/m04.webp)

```text
High precision small movement. Draw a single in-between cel for these two nearly identical poses. Remain very close to image 1, with both hands still directly over the pink buttons and NO hand reaching a fader yet. Screen-left hand slides about 14 pixels toward center. Her index fingertip is still ON the right-hand pink button of the LEFT bank (x618 y910), middle finger on the SAME button at x597. Keep her wrist still in front of the inside edge of the vinyl. Right hand lightly straddles the pink and blue buttons of the opposite bank. Shoulders very slightly turned, head tilt exactly halfway from image 1 to image 2, eyes looking down, lips still closed. Do not change the color or location of any controls.
```

### [m04](../app/public/characters/gemini/frames/m04.webp) · 接近推子

参考 [mix](../app/public/characters/gemini/frames/mix.webp)、[m03](../app/public/characters/gemini/frames/m03.webp)

```text
In-between drawing just BEFORE image 1, about one third back toward image 2. Shift only the hand on screen LEFT 32 pixels left toward the pads so its index fingertip is now barely above the board between the nearest pink button and the fader, about x650 y916. Both slider knobs at their original aligned positions. Screen-right fingertips tangent to the cyan pad. Body begins to lean slightly, face angled halfway between references, closed smile and downward gaze like image 1.
```

### [mix](../app/public/characters/gemini/frames/mix.webp) · 搭上推子

参考 [m03](../app/public/characters/gemini/frames/m03.webp)、[m05](../app/public/characters/gemini/frames/m05.webp)

```text
A precise drawing halfway from image 1 to image 2. The hand on screen-LEFT is just arriving at the black cap on the LEFT slider at x682 y937, index finger bent softly downward on it. Slider still at original position. Her right hand has stayed above the pads, index now on the line between pink and cyan pads. Leave both discs unobstructed. A light lean of her head halfway toward that of image 2, eyes looking down at the slider. Preserve the appearance, size, placement of console and every button.
```

### [m08](../app/public/characters/gemini/frames/m08.webp) · 向下滑动

参考 [mix](../app/public/characters/gemini/frames/mix.webp)、[m05](../app/public/characters/gemini/frames/m05.webp)

```text
One in-between drawing midway between these two almost identical frames. The only change from image 1: the fingers of the hand on screen LEFT are gently sliding the left fader 13 pixels down the track toward the front of the deck. Left fader cap now centered x682 y951, halfway between these references, index and middle fingers touch it. Opposite hand touching cyan pad, the fingers gently depress it. Head dips about 4 pixels toward her mixer, tiny upturn to mouth. Keep all other art aligned to original.
```

### [m05](../app/public/characters/gemini/frames/m05.webp) · 推子落位

参考 [m03](../app/public/characters/gemini/frames/m03.webp)

```text
Image 1 is first contact, now draw the accent of the next beat. Change to an ASYMMETRIC DJ mixing pose. Her screen-LEFT hand reaches further toward the center, engaging the LEFT slider with its index and middle fingertips (tips at x680 y960). The left slider knob has been nudged slightly down about 24 pixels. Screen-right hand still at the RIGHT pad bank, index fingertip presses the CYAN pad in the second row x845 y940. Other fingers gracefully curved and foreshortened. Natural contact, wrists not twisted, hands clearly separated and attached to sleeves. Absolutely preserve all buttons and deck layout. Dip chin a little more, both differently colored eyes clearly visible looking down, calmly focused with a small closed-mouth smile. Very slight angle of head toward screen left.
```
