# 白龙高清跟拍 · 16 组动作

[打开离线版](../release/BeatSoul.html)

桌面浏览器双击打开，按空格播放，或拖入本地音频。「音乐跟拍」里的自动编排受音乐强弱影响。要完整查看全部动作，请切到「逐帧排练」，点「全部连播」。连播共 56 拍，120 BPM 下每轮 28 秒。选择单个动作可以循环，点击下方缩略图暂停，用左右方向键翻帧。

## 建议先看的四组

| 编号 | 动作 | 排练中可看的细节 |
| --- | --- | --- |
| 10 | 摆肩律动 | 第 2 拍向画面右侧倾，第 3 拍回中，第 4 拍向左侧倾。双手保持在唱盘，肩线、头、流苏与发梢的摆幅不同。 |
| 11 | 仰头甩发 | 先闭眼、低头蓄势，第 3 拍仰起。头部回正时，发梢会再飘一小段。 |
| 15 | 展翼欢呼 | 先抬起双手，掌心转向观众，再向上展开手臂。第 3 拍双翼和手臂一起到达高点。 |
| 16 | 俯身谢幕 | 双手留在唱盘，肩和翼尖随上身下降，头发逐渐遮住盘扣。第 3 拍俯身停留，随后起身睁眼。 |

## 全部动作

| 编号 | 动作 | 拍数 | 播放位置 | 120 BPM 连播起点 |
| --- | --- | --- | --- | --- |
| 01 | 双手就位 | 4 | 13 | 0 秒 |
| 02 | 单手扶耳 | 4 | 27 | 2 秒 |
| 03 | 双耳监听 | 4 | 25 | 4 秒 |
| 04 | 闭眼沉醉 | 4 | 13 | 6 秒 |
| 05 | 左盘搓碟 | 2 | 15 | 8 秒 |
| 06 | 右盘搓碟 | 2 | 15 | 9 秒 |
| 07 | 双盘齐奏 | 2 | 17 | 10 秒 |
| 08 | 低头调音 | 4 | 25 | 11 秒 |
| 09 | 点头跟拍 | 2 | 15 | 13 秒 |
| 10 | 摆肩律动 | 4 | 23 | 14 秒 |
| 11 | 仰头甩发 | 4 | 23 | 16 秒 |
| 12 | 举手应援 | 4 | 27 | 18 秒 |
| 13 | 眨眼比耶 | 4 | 23 | 20 秒 |
| 14 | 挥手互动 | 4 | 27 | 22 秒 |
| 15 | 展翼欢呼 | 4 | 27 | 24 秒 |
| 16 | 俯身谢幕 | 4 | 19 | 26 秒 |

## 原画、播放与自动编排

上一阶段的 75 张原画全部保留。这次通过内置图像工具补画、筛选并收录 52 张，共 127 张 1448 × 1086 透明整帧图。人物、衣袖、手和调音台画在同一张图中。程序用唱台前缘对齐整帧，再按拍点切换。所有动作的第一帧和最后一帧共用双手就位的原画，收势会复用部分中间帧，合计 334 个播放位置。快速翻帧时，发丝、袖褶和翼尖仍有少量变化。

- 编号与拍数在 `app/src/frames/score.ts`，名称在[白龙角色清单](../app/public/characters/chatgpt/character.json)。`app/src/frames/hd.ts` 中的每一项记录这张原画从第几拍开始显示，拍数从 0 起算。预览缩略图和舞台使用相同的帧表。
- 轻段可选闭眼沉醉和监听等动作。强段可选甩发和展翼。两次观众互动之间至少隔三个其他动作，搓碟类、监听类也分别避免同类相邻。手动点选会等当前动作结束再切换。
- 自动编排只在曲尾安排一次谢幕。已知总时长至少 8 秒、剩余时间足够且有音乐活动或此前捕获过节拍时，选用最后合适的动作边界。开始后按音频时间完成，淡出、失拍不会打断。直接跳到最后 1.1 秒内会跳过谢幕。固定动作和逐帧排练不触发自动谢幕。
- `app/src/frames/hd-art.ts` 每次并行解码最多 4 张图。[白龙原画目录](../app/public/characters/chatgpt/frames/) 存放 127 张 WebP Q85 原画，尺寸和透明通道与 `v0.4.0` 无损基线一致。文件路径和调音台定位统一记录在同一角色的 `character.json`。
- 运行 `npm.cmd --prefix app run build` 生成 `release/BeatSoul.html`，内含三位角色的原画、两座舞台及两首试听曲。文件约 128 MiB，首次打开需等原画解码。低内存设备可能出现载入较慢或跳帧。

## 验证

- `npm.cmd --prefix app test` 覆盖动作起止、强弱选择、节拍变化、切歌前收势、拖动进度及固定动作。`npm.cmd --prefix app run build` 检查类型并编译。
- `python -X utf8 -B app/tests/hd.py` 默认在断网 Chromium 中打开离线文件，逐个检查 334 个播放位置、缩略图和返回原画的一致性。1440 × 900、2 倍像素密度下，唱台宽度最大差值为 2 个设备像素，底边最大差值为 1 个设备像素。另检查了 320 × 568 到 1920 × 1080 的控件位置、内置歌曲、拖动进度、暂停和本地音频导入。
- `python -X utf8 -B app/tests/hd_sync.py` 用三种固定速度的脉冲测试全部 16 组动作。记录浏览器首次显示关键姿势时的音频播放位置，与最近的已知拍点比较。此测量不包括扬声器、蓝牙设备和屏幕硬件的延迟，也不代表任意歌曲的识拍准确率。

| 测试速度 | 采样次数 | 绝对偏差中位数 | 最大绝对偏差 |
| --- | --- | --- | --- |
| 90 BPM | 20 | 2.42 ms | 11.22 ms |
| 120 BPM | 20 | 8.62 ms | 19.57 ms |
| 150 BPM | 20 | 6.42 ms | 18.27 ms |

### 合并发布入口后的复测

用 Chromium 145 在 1440 × 900 窗口中分别打开原高清版和新的 `release/BeatSoul.html`。在相同缩放和减少动态效果的条件下，依次点击每个动作的缩略图。334 个播放位置的动作编号、帧号、原画编号、角色画布尺寸和 RGBA 像素逐项一致。背景和两首试听曲也与原文件一致。

断网打开正式文件，在 Chrome 和 Edge 中检查了 16 个动作入口、两首歌曲、全屏切换和本地 WAV 导入。三档脉冲测试在 Chromium 中各取 20 个样本。90、120、150 BPM 的绝对偏差中位数分别为 2.86、8.55、9.59 毫秒。

<details>
<summary>新增原画的参考图与完整生成提示词</summary>

下列记录均使用内置图像工具，输出透明背景。每条完整提示词按「公共段落、一个空格、该帧指令」拼接，保留实际使用的英文指令。参考图依次列出。base 对应 [base.webp](../app/public/characters/chatgpt/frames/base.webp)，其他采用帧编号。f06 是盘扣位置错误的草稿，仅用于重绘 f09，不进入播放器。

### 公共段落

For this existing 2D anime animation make ONE exact hand-drawn in-between cel. The first image is the edit source. Where a second drawing is provided, use it as the next pose for motion direction only. Only ONE figure on one canvas, no strips, no lettering, no extra elements or effects. Maintain the very same character, precise proportions, registration, solid colors, crisp fine anime ink and two-tone shadows. Retain transparent alpha in all gaps. Preserve original 1448 x 1086 landscape 4:3 camera and framing. LOCK every fixed feature including BOTH tips of her outward curving ridged ivory horns, purple knotted flower on viewer RIGHT only, the single curl of hair, violet/gold headphones, both lilac membranous dragon wings, exact THREE horizontal lilac frog clasps arranged down a SINGLE VERTICAL dress seam. The complete console remains totally still with two gold-edged vinyls, 2x4 pink/blue pad banks and two faders; its bottom spans from 3% to 97% across the bottom edge. Keep the lower left deck corner at x=45 y=1074, lower right at x=1403 y=1074. Don't crop any part or change scale. No props or background.  Precise isolated edit, single finished full character-and-console cel on true transparent alpha, no motion effects. All new artwork must match this exact anime DJ. Protect both horn tips with a tiny clear margin. Keep the three centered clasps anchored to the dress. The broad flared white sleeves must follow the forearms, wrists emerge continuously from the lavender-trimmed cuffs. Lively, clear and anatomically sound hands with four fingers and a thumb each. No extra fingers or disconnected limbs. Never leave a hand behind.

#### a01　参考 base、a05

Shoulder groove. Draw the unique pose 19% along the motion from the centered upright, relaxed smiling pose toward the screen LEFT lean. Shift the bridge of her nose horizontally to x=712, NOT all the way. Tilt the head by 2 degrees toward viewer LEFT, lower the screen LEFT shoulder 4px, raise the other shoulder 4px. Small fluid side bend at the waist. Hair and tassels follow, drifting a little toward screen RIGHT. Eyes remain open, gentle closed mouth smile. Register BOTH hands pressing exactly the same places on the vinyl as in the original upright pose. Keep the two wings in their usual relaxed positions.

#### a02　参考 base、a05

Shoulder groove. Draw the unique pose 39% along the motion from the centered upright, relaxed smiling pose toward the screen LEFT lean. Shift the bridge of her nose horizontally to x=693, NOT all the way. Tilt the head by 4 degrees toward viewer LEFT, lower the screen LEFT shoulder 8px, raise the other shoulder 8px. Small fluid side bend at the waist. Hair and tassels follow, drifting a little toward screen RIGHT. Eyes remain open, gentle closed mouth smile. Register BOTH hands pressing exactly the same places on the vinyl as in the original upright pose. Keep the two wings in their usual relaxed positions.

#### a05　参考 base

KEY POSE, a rhythmic shoulder sway to the viewer LEFT. Hips stay centered but her whole head and upper torso lean across 85 pixels to the LEFT of the frame, face center x=645, chin y=455. She raises her screen RIGHT shoulder and dips her screen LEFT shoulder, head tilted to screen LEFT 8 degrees. Beautiful bright open eyes, slight joyful smile. Both horns stay fully in frame. Let the loose hair lag toward screen RIGHT. Keep both hands DOWN in the exact same positions on both vinyls, console fixed, wings almost still. NO flipping the design, keep flower on the right.

#### a06　参考 base

Place an extremely subtle, SMALL shoulder shift. Keep the face nearly dead center between both records, eyes level, shoulders almost perfectly flat. Only slight motion here: shift her head very slightly (20 px) toward viewer's LEFT. The single hair curl MUST remain directly over center of mixer. Chin moves sideways about 1/6 of an eye width. Tip the shoulder line just a hair, viewer's RIGHT shoulder a little higher. Hair fluttering softly. Fingers fixed on identical spots on the two vinyls. Keep the same exact kind smile, open eyes. Preserve transparent gaps, wings, sleeve decorations, hands and desk completely unchanged.

#### a08　参考 base

Small shoulder groove pose between standing straight and leant over. Lean the UPPER TORSO of the DJ toward viewer LEFT by 6 degrees. This is a small sideways shift, the center of her smile should be directly over the LEFT small mixer slider and her hair curl just outside that same slider. Maintain nearly level shoulders, except her LEFT shoulder as seen by viewer is 20 pixels LOWER and her other shoulder just slightly higher. Face straight ahead and smiling with lips together, eyes open and nearly level. Upper waist, both hands, both wings, record console remain still. Let hair and tassels gently drift opposite to her tilt.

#### c01　参考 base

Only change to the drawing is BOTH upper eyelids of our white dragon adult DJ moving HALFway down in the middle of a slow blink. Violet irises half visible. Keep bottom lids, nose, mouth, all artwork, horn tips and both hands on turntables precisely identical to first drawing.

#### c02　参考 base

Local facial edit only. She closes both eyes peacefully, fine curved eyelashes, blissfully enjoying the music, tiny contented closed mouth smile. EVERYTHING else stays precisely identical to the first drawing, exactly level head and same angle, chin height, horn tips, hair, dresses, hands anchored TO THE ORIGINAL 2 RECORDS. Keep all non-eye regions unchanged.

#### c03　参考 c02

Both eyes stay closed in a gentle smile, absolutely still hands touching both records. Relax, swaying gently into music. Tenderly tip just the head toward viewer RIGHT by four degrees and allow hair to float softly to the left; shoulders and torso upright, relaxed, unmoving. No open mouth, face bathed in peaceful contentment.

#### c04　参考 c02

Feeling absorbed in music. Closed eyes, soft closed smile, blush, gentle tilt just the head down to viewer RIGHT by ten degrees, ear closer to her shoulder on the right. Hair and tassels are drifting gently to left. Keep her shoulders low, torso straight, hands, deck and wings completely unmoving.

#### f02　参考 c02、f03

VERY small nod, two thirds of the way from the relaxed eyes closed pose to the shallow bow. Both eyes stay closed, barely smiling. Angle face down; her closed eyelash line now at y=381, tip of chin at y=468, horn tips at y=58. Keep the shoulders, wings, waist, fingers, clasps and hands exactly in place. Tiny sway forward of bangs.

#### f03　参考 base

Very early part of a Japanese bow toward camera, centered. She lowers her head about 65 pixels, chin touches upper collar y=490. Eyes lightly CLOSED and small gentle smile, gaze toward the center fader. Both hands stay completely still on their respective turntables. Horn tips lower by around 45 pixels, face foreshortened slightly. Shoulders follow by just a few pixels. Dress, console and wings remain in position.

#### f04　参考 f03、f08

Ceremonial bow. Draw a true in-between 20 percent from the initial shallow head dip to the full deep bow. Both hands remain exactly planted on both vinyl discs as before. Keep hair waterfalling downward along her arms. Pitch head down to 26 degrees and bow torso. Move the horns so the horn tips are now at y=110px. Closed eyes and smiling mouth very much visible but shortened. Chin is at y=529, above top clasp, wings bending slightly.

#### f05　参考 f03、f08

Ceremonial bow. Draw a true in-between 40 percent from the initial shallow head dip to the full deep bow. Both hands remain exactly planted on both vinyl discs as before. Keep hair waterfalling downward along her arms. Pitch head down to 37 degrees and bow torso. Move the horns so the horn tips are now at y=141px. Closed eyelash line far down at y=520, upturned crown of her head visible, tiny smile at y=552. First clasp disappearing behind chin. Wings a little lower.

#### f06　参考 f08、f03

Ceremonial bow. Draw a true in-between 60 percent from the initial shallow head dip to the full deep bow. Both hands remain exactly planted on both vinyl discs as before. Keep hair waterfalling downward along her arms. Pitch head down to 51 degrees and bow torso. Move the horns so the horn tips are now at y=165px. Bangs nearly cover her closed eyes, faint hint of smile still visible above her partially occluded clasps. Uppermost clasp hidden behind face. Wings have lowered with her shoulders.

#### f07　参考 f08、f03

Ceremonial bow. Draw a true in-between 80 percent from the initial shallow head dip to the full deep bow. Both hands remain exactly planted on both vinyl discs as before. Keep hair waterfalling downward along her arms. Pitch head down to 67 degrees and bow torso. Move the horns so the horn tips are now at y=193px. Approaching the full bow, head nearly all the way down; eyes occluded by bangs. Crown of her head faces viewer. Clasps hidden behind hair, wings almost lowered.

#### f08　参考 base

KEY POSE. Deep formal end-of-show Japanese bow in thanks to the audience. Both hands stay anchored in the exact same place on the two turntables. She hinges forward at the hips, bringing her entire head DOWN by 260 pixels. Seen FROM ABOVE her head, the crown of her head and her distinctive bangs face the camera, hiding most of the face and covering her eyes, chin tucked in to her chest. Both horns project outward over her crown, their tips are now well BELOW the top of the frame. Demi-circle headphones on the crown. Long white hair falls down around the head in graceful loose arcs on both sides of the bent torso. Upper dress clasps naturally hidden behind her lowered head. Elbows angled slightly out and bent, framing her hair. Lower the tips of both wings. Preserve exact fixed console.

#### f09　参考 f06

Make a single correction to this existing animation frame. The upper two clasps have slipped down. Her head is now low enough to cover both of the upper two clasps. Only the uppermost clasp visible in the supplied image should still be visible: the one at height y=676 directly under her chin stays exactly where it is. ERASE THE TWO LOWER PURPLE FASTENERS below y=700, including both of the ones at y=725 and 800. Keep a thin plain lavender vertical line all the way down the center seam. Do not change ANYTHING else, the exact bow angle must stay the same with the eyes closed under her bangs, same smile and pose. This is an important anatomical occlusion, two of her clasps are occluded behind her face and hence invisible.

#### l01　参考 base

Small DJ scratch on the record at screen LEFT. Glance a tiny bit toward screen left. The hand at left moves in a shallow clockwise arc on the black record surface, NOT lifted. Place the tip of her middle finger at x=275, y=899 on the record at left, slightly to the left of its center label. Keep slender fingers gently spread naturally and pointed diagonally down and left, curled thumb. Wrist emerges smoothly from slightly turned cuff. Her other hand on the right NEVER moves. Keep still the wings, upright torso, desk and facial expression.

#### l02　参考 base

Small DJ scratch on the record at screen LEFT. Glance a tiny bit toward screen left. The hand at left moves in a shallow clockwise arc on the black record surface, NOT lifted. Place the tip of her middle finger at x=291, y=892 on the record at left, at the top-left rim of the lilac label. Keep slender fingers gently spread naturally and pointed diagonally down and left, curled thumb. Wrist emerges smoothly from slightly turned cuff. Her other hand on the right NEVER moves. Keep still the wings, upright torso, desk and facial expression.

#### l03　参考 base

Small DJ scratch on the record at screen LEFT. Looking down at the left record. The hand at left moves in a shallow clockwise arc on the black record surface, NOT lifted. Place the tip of her middle finger at x=314, y=893 on the record at left, directly ABOVE its metal spindle on the black vinyl. Keep slender fingers gently spread naturally and pointed diagonally down and left, curled thumb. Wrist emerges smoothly from slightly turned cuff. Her other hand on the right NEVER moves. Keep still the wings, upright torso, desk and facial expression.

#### l04　参考 l06、base

Small DJ scratch on the record at screen LEFT. Looking down at the left record. The hand at left moves in a shallow clockwise arc on the black record surface, NOT lifted. Place the tip of her middle finger at x=329, y=905 on the record at left, directly ABOVE the spindle on the lilac label. Keep slender fingers gently spread naturally and pointed diagonally down and left, curled thumb. Wrist emerges smoothly from slightly turned cuff. Her other hand on the right NEVER moves. Keep still the wings, upright torso, desk and facial expression.

#### l06　参考 base

The hand on the LEFT of the picture pulls the LEFT vinyl toward her center. Fingertips lie flat on black grooves just to the RIGHT of the lavender record label on the left record (x=422 y=949), left wrist at x=427 y=797. Her gaze is turned DOWN to screen LEFT watching those fingers, with a subtle head tilt. The entire right arm and fingers REMAIN exactly on the RIGHT record, no mirror flipping. No changes to the console or other details.

#### l07　参考 l06

Carefully edit the left hand of the frame only while keeping her eyes on it. Slide the fingertips on the left record IN SLIGHTLY THE OTHER DIRECTION. Fingers should now straddle the small silver pin at x=320 at the center of that record. Two fingers end LEFT of the pin on the lilac label and two end just RIGHT of the pin. Place the middle finger EXACTLY above its center. Fingertips rest on the surface, no finger on top of pin itself. Her sleeve and wrist follow the motion to the LEFT by a small distance, only 40 pixels. Keep her other hand and the entire rest of the animation cel exactly as it is.

#### r01　参考 base、r05

Shoulder groove. Draw the unique pose 19% along the motion from the centered upright, relaxed smiling pose toward the screen RIGHT lean. Shift the bridge of her nose horizontally to x=748, NOT all the way. Tilt the head by 2 degrees toward viewer RIGHT, lower the screen RIGHT shoulder 4px, raise the other shoulder 4px. Small fluid side bend at the waist. Hair and tassels follow, drifting a little toward screen LEFT. Eyes remain open, gentle closed mouth smile. Register BOTH hands pressing exactly the same places on the vinyl as in the original upright pose. Keep the two wings in their usual relaxed positions.

#### r04　参考 r05、base

Shoulder groove. Draw the unique pose 83% along the motion from the centered upright, relaxed smiling pose toward the screen RIGHT lean. Shift the bridge of her nose horizontally to x=809, NOT all the way. Tilt the head by 8 degrees toward viewer RIGHT, lower the screen RIGHT shoulder 16px, raise the other shoulder 16px. Small fluid side bend at the waist. Hair and tassels follow, drifting a little toward screen LEFT. Eyes remain open, small parted lip smile. Register BOTH hands pressing exactly the same places on the vinyl as in the original upright pose. Keep the two wings in their usual relaxed positions.

#### r05　参考 base

KEY POSE, a rhythmic shoulder sway to the viewer RIGHT. Her hips stay centered but her whole head and upper torso lean across 85 pixels to the RIGHT of the frame, face center x=815, chin y=455. She raises her screen LEFT shoulder, dips her screen right shoulder, and tilts her head to screen RIGHT 8 degrees with eyes open and a playful smile. Both horns stay fully in frame, clear sky above. Let the loose hair lag toward the opposite side. Keep both hands DOWN in the exact original positions on both turntables, console fixed, wings almost still. No hands lifted.

#### r06　参考 base

Place an extremely subtle, SMALL shoulder shift. Keep the face nearly dead center between both records, eyes level, shoulders almost perfectly flat. Only slight motion here: shift her head very slightly (20 px) toward viewer's RIGHT. The single hair curl MUST remain directly over center of mixer. Chin moves sideways about 1/6 of an eye width. Tip the shoulder line just a hair, viewer's LEFT shoulder a little higher. Hair fluttering softly. Fingers fixed on identical spots on the two vinyls. Keep the same exact kind smile, open eyes. Preserve transparent gaps, wings, sleeve decorations, hands and desk completely unchanged.

#### r07　参考 base

Place an extremely subtle, SMALL shoulder shift. Keep the face nearly dead center between both records, eyes level, shoulders at a mere 4 degree angle. Only slight motion here: shift her head very slightly (45 px) toward viewer's RIGHT. The single hair curl MUST remain directly over center of mixer. Chin moves sideways about 1/3 of an eye width. Tip the shoulder line just a hair, viewer's LEFT shoulder a little higher. Hair fluttering softly. Fingers fixed on identical spots on the two vinyls. Keep the same exact kind smile, open eyes. Preserve transparent gaps, wings, sleeve decorations, hands and desk completely unchanged.

#### r08　参考 base

Small shoulder groove pose between standing straight and leant over. Lean the UPPER TORSO of the DJ toward viewer RIGHT by 6 degrees. This is a small sideways shift, center of her smile should be directly over the RIGHT small mixer slider and her hair curl over that same slider. Her RIGHT shoulder as seen by viewer is 25 pixels LOWER and her other shoulder slightly higher. Face straight ahead and smiling with lips together, eyes open and nearly level. Upper waist, both hands, both wings, record console remain still. Let hair and tassels gently drift opposite to her tilt.

#### t01　参考 c02、t07

Hair toss in-between, 12 percent of the way from the completely upright serene pose with hanging hair to the joyous head-back flying-hair pose. KEEP BOTH EYES CLOSED. She has tilted her head back by 5 degrees. Draw the closed eyelash line centered at y=303 and the chin at y=417. Peaceful closed smile; a tiny breeze lifts the two side curls and the hair starts to spread away from the shoulders at her waist. Both hands stay exactly on the vinyl, collar and shoulder heights stationary, wings static. Keep highlights and shading clean and the entire jaw softly rounded.

#### t02　参考 c02、t07

Hair toss in-between, 27 percent of the way from the completely upright serene pose with hanging hair to the joyous head-back flying-hair pose. KEEP BOTH EYES CLOSED. She has tilted her head back by 10 degrees. Draw the closed eyelash line centered at y=285 and the chin at y=413. Small parted lips, side hair curving just outward at the collar, waves of hair beginning to lift toward the outside at elbow height. Both hands stay exactly on the vinyl, collar and shoulder heights stationary, wings static. Keep highlights and shading clean and the entire jaw softly rounded.

#### t03　参考 c02、t07

Hair toss in-between, 44 percent of the way from the completely upright serene pose with hanging hair to the joyous head-back flying-hair pose. KEEP BOTH EYES CLOSED. She has tilted her head back by 15 degrees. Draw the closed eyelash line centered at y=270 and the chin at y=409. Little open smile. The side locks swing outward below ear level, both masses of long hair arc out, billowing to shoulder height with tips near her elbows. Both hands stay exactly on the vinyl, collar and shoulder heights stationary, wings static. Keep highlights and shading clean and the entire jaw softly rounded.

#### t04　参考 t07、c02

Hair toss in-between, 59 percent of the way from the completely upright serene pose with hanging hair to the joyous head-back flying-hair pose. KEEP BOTH EYES CLOSED. She has tilted her head back by 20 degrees. Draw the closed eyelash line centered at y=253 and the chin at y=405. Part open smile, two lifted locks becoming arcs near the headphones, two big waves of hair streaming outward, across the wings at shoulder level. Both hands stay exactly on the vinyl, collar and shoulder heights stationary, wings static. Keep highlights and shading clean and the entire jaw softly rounded.

#### t05　参考 t04、t07

The moment before her hair toss reaches its climax. Keep the hair streaming in smooth waves on both sides, with TWO flowing waves at the same time. Place the highest tufts exactly halfway between the ones shown, about a quarter of the horn height below the horn tips. Excited eyes shut, big laugh, chin halfway up between the two images, face tilted up. One frame, identical pose of both hands.

#### t07　参考 base

KEY POSE. Euphoric musical HAIR TOSS. Both hands stay planted on turntables EXACTLY in place. Her head tilts BACK, eyes fully closed looking UP to the sky, small joyful smiling open mouth. Show subtle underside of a round soft chin, neck only slightly exposed, foreshorten face, tip horns back so both are visible. Long silky white hair flies dramatically up and outward in separate flowing locks and S curves toward left AND right, billowing and suspended in front of the wings like wind caught it on this musical accent. Preserve white bangs, forehead curl, ears, clip and BOTH horns. Keep shoulders low and relaxed, exact same dress, no body resizing.

#### t08　参考 c02

From the pose with both eyes closed, start tilting her head slightly back. Closed eyelashes and relaxed smile, chin lifted just a little. Preserve natural jawline. Delicate light breeze lifts her very long loose hair gently outward on both sides at the waist. Side locks and bangs stay downward, just the tips of the hair gently lifted. Fixed shoulders and torso, hands and wings stationary in exactly this pose.

#### t09　参考 c02

Her eyes stay closed, her smile very gentle, lips closed. The head has come back to neutral. Her long hair is still rippling with momentum, as if blown upwards and out across both wings in graceful soft curved waves on both sides, reaching shoulder level with the ends trailing down. Hair curls either side of the headphones float outward horizontally. Keep the head, face and body in exactly this upright position. Both hands and wings unmoving.

#### v01　参考 e04、v04

Waving to the crowd with one hand at SCREEN RIGHT only. Preserve left hand resting perfectly still on the record at left. Keep torso, wings, headphones and console still and the face forward with open violet eyes. Between the first palm-up pose and the high waving one, 25% of the way. Move forearm up and inward as she opens her hand to the camera. Fingertips still diagonally outward toward screen right, palm starts to rotate toward viewer and outward. Hand center x=1142 y=472. Gentle smile.

#### v02　参考 e04、v04

Waving to the crowd with one hand at SCREEN RIGHT only. Preserve left hand resting perfectly still on the record at left. Keep torso, wings, headphones and console still and the face forward with open violet eyes. Between the first palm-up pose and the high waving one, 50% of the way. Move forearm up and inward as she opens her hand to the camera. Palm faces viewer, fingertips diagonally up and outward, hand near x=1103 y=446. Sleeves flowing down from her elbow. Small open smile.

#### v03　参考 e04、v04

Waving to the crowd with one hand at SCREEN RIGHT only. Preserve left hand resting perfectly still on the record at left. Keep torso, wings, headphones and console still and the face forward with open violet eyes. Between the first palm-up pose and the high waving one, 75% of the way. Move forearm up and inward as she opens her hand to the camera. Palm facing us, fingers spread in a uniform fan tilted 25 degrees to right, center palm x=1053 y=410, smile with lips happily parted.

#### v04　参考 e04

Raise the screen RIGHT hand in a charming friendly wave to the audience. Palm facing straight toward camera, fingers relaxed and spread with clear elegant thumb on its left, palm center x=1100 y=307. Tips x=1090 y=191. Wrist at x=1100 y=392 with purple-lined loose sleeve draped down toward the elbow. Looking straight at us, both violet eyes open, small open smile. LEFT hand must stay stationary touching the left vinyl. Keep wings and hair still.

#### v05　参考 v04

Waving to the crowd with one hand at SCREEN RIGHT only. Preserve left hand resting perfectly still on the record at left. Keep torso, wings, headphones and console still and the face forward with open violet eyes. Modify the waving hand and forearm very specifically, for a clearly readable friendly sideways wave. Wave outward a bit. Angle the raised forearm and palm towards viewer RIGHT, fingers angled diagonally toward upper right around 28 degrees. Palm center x=1090 y=391. Keep her happy open smile, palm facing us, a thumb on the left side and four fingers beautifully fanned, absolutely NO extra digit. No hand on record at right.

#### v06　参考 v04

Waving to the crowd with one hand at SCREEN RIGHT only. Preserve left hand resting perfectly still on the record at left. Keep torso, wings, headphones and console still and the face forward with open violet eyes. Modify the waving hand and forearm very specifically, for a clearly readable friendly sideways wave. Wave further OUT to the RIGHT. Tilt palm to the right 48 degrees with fingertips pointing towards the right wing tip. Wrist near x=1102 y=438. Palm center x=1150 y=398. Sleeve follows the forearm. Keep her happy open smile, palm facing us, a thumb on the left side and four fingers beautifully fanned, absolutely NO extra digit. No hand on record at right.

#### v07　参考 v04

Waving to the crowd with one hand at SCREEN RIGHT only. Preserve left hand resting perfectly still on the record at left. Keep torso, wings, headphones and console still and the face forward with open violet eyes. Modify the waving hand and forearm very specifically, for a clearly readable friendly sideways wave. Wave inwards towards her head, fingers point slightly to the upper LEFT. Wrist x=986 y=442 and center palm x=969 y=377. Do not obscure her face. Keep her happy open smile, palm facing us, a thumb on the left side and four fingers beautifully fanned, absolutely NO extra digit. No hand on record at right.

#### v08　参考 v04、v07

An intermediate between the two angles of the raised open palm on the viewer's right. Her fingers point STRAIGHT UP vertically, middle finger almost vertical just ever so slightly to viewer left. The thumb is held out horizontally, and thumb tip just touches the tassel at her ear. Her palm facing us in line with the outer edge of her headphone. Her wrist stays at x=995 y=460. Single raised hand at viewer right and other hand touching record at left. Same violet eyes and joyful open smile.

#### w02　参考 d12、w08

Between raising both her palms near the shoulders and stretching fully overhead in a triumphant V. Arms open diagonally UP equally either side. Make an intermediate that is 25% of the way up, both hands now at chin level, wrists near shoulders. Both palms facing camera and all fingers open. Centers of palms must be at x=245 and x=1203, y=406. Sleeves hang down gracefully, no hands remaining on records. Open eyes, slightly parted smiling lips. BOTH wings spreading in unison so top of each wing now reaches y=192, lower joints spreading out laterally. Keep head level and scale same.

#### w03　参考 d12、w08

Between raising both her palms near the shoulders and stretching fully overhead in a triumphant V. Arms open diagonally UP equally either side. Make an intermediate that is 38% of the way up, both hands now right at mouth height, elbows parting wide and pointing sideways. Both palms facing camera and all fingers open. Centers of palms must be at x=245 and x=1203, y=354. Sleeves hang down gracefully, no hands remaining on records. Half closed eyes, smiling lips beginning to open. BOTH wings spreading in unison so top of each wing now reaches y=163, lower joints spreading out laterally. Keep head level and scale same.

#### w04　参考 d12、w08

Between raising both her palms near the shoulders and stretching fully overhead in a triumphant V. Arms open diagonally UP equally either side. Make an intermediate that is 50% of the way up, both hands now at ear height with both elbows still bent and sticking out to sides. Both palms facing camera and all fingers open. Centers of palms must be at x=245 and x=1203, y=309. Sleeves hang down gracefully, no hands remaining on records. Happy closed eye crescents, happy open smile. BOTH wings spreading in unison so top of each wing now reaches y=134, lower joints spreading out laterally. Keep head level and scale same.

#### w05　参考 w08、d12

Between raising both her palms near the shoulders and stretching fully overhead in a triumphant V. Arms open diagonally UP equally either side. Make an intermediate that is 63% of the way up, both hands now at eye level elbows almost level with shoulders. Both palms facing camera and all fingers open. Centers of palms must be at x=245 and x=1203, y=260. Sleeves hang down gracefully, no hands remaining on records. Happy closed eye crescents, happy open smile. BOTH wings spreading in unison so top of each wing now reaches y=105, lower joints spreading out laterally. Keep head level and scale same.

#### w06　参考 w05、w08

Draw the exact middle stage in the jubilant arm lift. Raise both spread open hands from eye level up by about 80 pixels, the MIDDLE of her palms is at forehead height, her wrists are precisely in line with her eyes, and her fingertips are EXACTLY level with the top of the HEAD between horns. Hands halfway between positions of the two reference images. The tops of both wing spikes are now halfway between the references. Keep both happy crescent eyes shut and her laughing mouth wide open as in the two illustrations. Lift both elbows a bit and keep them still slightly bent. Full frame and both complete hands!

#### w07　参考 w06、w08

Draw one exact halfway pose from these two frames. A triumphant lift of her arms. The palms spread high around y=195px. Their CENTERS are level with her purple flower knot, wrists at eyebrow level, fingertips higher than the hair but NOT as high as the tips of the horns. Elbows extending up midway, arms slightly bent, wings just a little lower than the full spread, white sleeves cascading down. Face, body and hair unchanged. Keep complete fingertips and both hands, joyous closed eyes and open smile.

#### w08　参考 base

KEY POSE. The big joyful climax of the music show. Fully SPREAD BOTH violet dragon wings into a HIGH soaring V. Their top spurs now near x=342 y=52 and x=1106 y=52, the outer wing corners raised dramatically to y=359. Both arms also up and out in a wide V above her shoulders. Open hands held up with palms facing audience, five naturally separated fingers each, fingertips near x=205 y=109 and x=1243 y=109, both hands fully inside image. Both large white detached bell sleeves drape from wrists toward elbows. Joyful open mouth laughing and BOTH eyes closed into happy upward arches. Both records empty. Keep head centered and same size. Keep console and all controls totally fixed.

#### w09　参考 d12

Just about to raise both hands to the crowd. Only edit both hands between the draping white sleeves and the wings. Rotate the hands gently from palms up to palms turned OUT toward viewer, fingers a little spread apart, symmetrically fanning diagonally up outwards. Her fingertips stay level with her mouth, both palms remain at collar height, now facing diagonally toward the viewer. Keep both wrists exactly where they are, elbows bent. Leave her face, wings, torso, and the rest completely unchanged.

</details>
