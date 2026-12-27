# BeatSoul 播放与发布流程

应用从 [app/index.html](../app/index.html) 加载 [app/src/main.ts](../app/src/main.ts)。开发首页与离线版默认都打开白龙的「音乐跟拍」。顶部可切换角色或进入「逐帧排练」。在地址末尾加 `#gemini` 后打开可直接载入星猫。

## 一次构建生成网页和离线版

1. 在项目根目录运行 `npm --prefix app run build`，先执行 TypeScript 检查，再运行 [app/tools/portable.mjs](../app/tools/portable.mjs)。兼容命令 `npm --prefix app run portable` 调用同一流程。
2. [packs.mjs](../app/tools/packs.mjs) 扫描 `app/public/characters/` 下的角色目录，按目录名排序并读取各自的 `character.json`。Vite 将清单编入程序，在 `app/dist/` 生成本机预览所需的网页、脚本、样式和静态资源。角色设定留在 `docs/`。
3. 打包脚本内联本次构建生成的代码与样式，嵌入图标、清单中的每张原画、月夜背景和两首内置曲目。写入临时文件成功后才替换 `release/BeatSoul.html`。导入歌曲、参考图、测试输出和历史归档均不参与打包。
4. [assets.ts](../app/src/assets.ts) 在离线模式下按需将内嵌媒体转换成本地 Blob URL，在网页模式下读取相对路径。共享背景在离线文件中只保存一份。

## 从声音到动作

| 环节 | 代码 | 主要行为 |
| --- | --- | --- |
| 音频 | [player.ts](../app/src/audio/player.ts) | 复用音频元素。首次播放时连接 Web Audio，分析器在音量调节之前采样，静音仍能跟拍。 |
| 分析 | [analysis.ts](../app/src/audio/analysis.ts) · [tracker.ts](../app/src/beat/tracker.ts) | 从 2048 点 FFT 估计频谱、能量和起音，跟踪速度、拍点相位和置信度。置信度留在内部。 |
| 编排 | [score.ts](../app/src/frames/score.ts) · [hd.ts](../app/src/frames/hd.ts) | 用播放时间推进动作。锁定节拍后按能量从当前角色的动作中选组，优先在收势时切换。只有提供谢幕动作的角色才会自动谢幕。 |
| 原画 | [characters.ts](../app/src/frames/characters.ts) · [hd-art.ts](../app/src/frames/hd-art.ts) | 核对每个动作所需的原画，每次最多并行解码四张。以唱台左右角和底边为基准做等比取景，保持手、衣袖、人物和唱台在同一帧。 |
| 舞台 | [atmosphere.ts](../app/src/stage/atmosphere.ts) | 在人物后方独立绘制灯光、频谱和粒子。频谱随起音增强，低频放在双翼外侧。 |

音乐模式以音频当前时间为准。实时显示提前 20 毫秒补偿分析和刷新延迟。暂停后姿态冻结。切歌、导入和模式切换由主程序统一重置音频分析与编排。拖动进度时暂停采样，定位完成后再重置一次。逐帧排练用独立时间轴，按 90、120 或 150 BPM 推进，不播放音乐。

## 原画与扩展

| 角色清单 | 动作 | 拍数 | 播放位置 | 独立原画 |
| --- | --- | --- | --- | --- |
| [ChatGPT 白龙](../app/public/characters/chatgpt/character.json) | [16 组](white-dragon-16.md) | 56 | 334 | 127 |
| [Gemini 星猫](../app/public/characters/gemini/character.json) | [16 组](gemini.md) | 56 | 334 | 127 |

每个播放位置都引用一张完整原画。所有动作以各自角色的 `base` 开始和结束。音乐较轻时，角色优先闭眼沉醉。音乐较强时，自动编排在两次互动之间至少安排三组其他动作。两位角色共用动作顺序和拍点，例如第 15 组 `wings` 在白龙的角色清单中是「展翼欢呼」，在星猫的角色清单中是「猫爪欢呼」。各自的原画和动作名称由角色包提供。

载入角色时，每张原画解码后立即生成一份 164 × 123 的缩略图，取景与舞台一致。逐帧排练只为当前动作创建按钮，回程复用同一张原画的缩略图，切换动作时无需集中解码整组大图。舞台仍从高清原画绘制。

原画载入后，复用生成缩略图的画布，按角色清单为各动作裁出 144 × 144 的静态头像。按钮直接显示图片，画布重置时头像也能保留。切换角色时，新原画载入完成后才替换画面、缩略图和动作列表，音频和节拍跟踪继续运行。只有一组动作时隐藏动作列表。

1. 新角色可以照星猫的目录建立 `app/public/characters/<id>/character.json` 与 `frames/`。清单声明名称、配色、原画尺寸、舞台和支持的动作。舞台路径相对 `app/public/`，原画路径相对角色目录。
2. `actions` 按动作登记名称和缩略图，`portrait` 依次为原画编号、左边距、上边距、正方形边长。`frames` 按原画编号登记文件及唱台左端、右端和底边的像素坐标。两个角色可使用相同的编号，各自读取自己的图片。
3. 已有动作沿用共用帧表。新增动作类型时，在 `score.ts` 定义编号和拍数，在 `hd.ts` 定义每帧的起拍和编排规则。清单变更后重启开发服务或重新构建。
4. 运行[帧表测试](../app/tests/frames.test.ts)和[动作测试](../app/tests/gestures.test.ts)检查清单覆盖与循环衔接，用[浏览器检查](../app/tests/hd.py)检查角色切换和唱台稳定性。
