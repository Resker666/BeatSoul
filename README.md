# BeatSoul

用桌面浏览器打开 `release/BeatSoul.html`，等原画载入后按空格播放，也可以把自己的音乐拖入窗口。Q85 离线版约 128 MiB，包含 ChatGPT 白龙、DeepSeek 鲸歌、Gemini 星猫、月夜和深海两座舞台，以及两首试听曲。

## 播放

- **切换角色**　默认选中 ChatGPT。点顶部的角色名即可切换，歌曲、进度和播放状态保持不变，动作恢复为自动选择。
- **音乐跟拍**　默认开启。三位角色都会随音乐强弱切换动作，在自动编排下临近曲终时俯身谢幕。点选动作后，角色会在当前动作结束时切换。点「自动编排」恢复自动切换。
- **逐帧排练**　选择「全部连播」即可看完当前角色的 16 组动作。120 BPM 下每轮 28 秒，最后 4 秒依次为角色专属欢呼和俯身谢幕。选择任一动作可单独循环。点击底部缩略图暂停，用左右键翻帧，用空格继续。
- **导入音乐**　支持多选。歌曲和节拍分析在当前浏览器内处理，刷新后清空本地选择。低内存设备首次加载可能较慢。
- **导入角色**　点击顶部「＋ 导入角色」（窄屏显示「＋」），或单独拖入一个 `.beatsoul` 文件。验证和原画加载成功后自动切换，歌曲和播放进度保持不变。顶部带「· 导入」的角色仅在本次页面中可用，刷新后需重新导入。导入包与同 ID 的内置角色可以并存，同一外部 ID 不重复添加。

## 制作角色包

在仓库根目录用 Python 3.9 或以上版本运行，无需安装额外的 Python 包。

```sh
python -B app/tools/pack.py gemini
```

生成 `app/.local/character-packs/gemini.beatsoul`。打开支持导入的播放器即可对照内置星猫。打包命令只更新对应的角色包，保留原始 WebP 数据。

制作独立新角色时，把 `character.json`、`frames/` 和清单引用的 `stages/` 背景放在 `app/.local/my-dj/`，运行 `python -B app/tools/pack.py app/.local/my-dj`。目录名作为角色 ID。这个流程无需修改内置角色目录或重建播放器。清单字段、图片限制和动作要求见[角色包规范](docs/architecture.md#独立角色包-v1)。

## 开发与发布

开发工程集中在 [app/](app/)，[docs/](docs/) 保存设计和验证记录，[release/](release/) 只放可双击打开的正式版。

以下命令在 BeatSoul 根目录执行，需要 Node.js 22.12 或更高版本。首次安装依赖时运行 `npm --prefix app ci`。在 Windows PowerShell 中可将 `npm` 换为 `npm.cmd`。

| 命令 | 结果 |
| --- | --- |
| `npm --prefix app run dev` | 打开终端显示的本机根地址，直接进入白龙高清跟拍 |
| `npm --prefix app test` | 检查节拍、原画清单、动作时序和编排 |
| `npm --prefix app run build` | 检查类型，编译网页并生成唯一离线文件 `release/BeatSoul.html` |
| `npm --prefix app run preview` | 通过本机服务预览刚构建的网页 |

[app/index.html](app/index.html) 是唯一开发入口。在 `app/` 目录中可直接运行 `npm run dev`、`npm test` 和 `npm run build`。`npm run portable` 与 `npm run build` 生成相同文件。

开发、网页预览和离线版共用 [381 张 WebP Q85 原画](app/public/characters/)（90.20 MiB），保留原始尺寸和无损透明通道。构建按清单原样复制，打包时不再转码。无损原画保存在 Git 标签 `v0.4.0`。修改原画时请从无损素材制作，避免对现有 Q85 文件再次有损编码。

[app/package.json](app/package.json) 统一管理命令、依赖和 Prettier 格式设置。本机缓存、历史版本和参考资料放在 `app/.local/`，不参与构建。

## 工程评审

| 关注点 | 入口 |
| --- | --- |
| 音频、节拍与画面如何联动 | [架构说明](docs/architecture.md) · [主程序](app/src/main.ts) |
| 动作顺序、拍点与谢幕 | [动作表](app/src/frames/score.ts) · [逐帧编排](app/src/frames/hd.ts) |
| 角色、高清原画及唱台对齐 | [白龙](app/public/characters/chatgpt/character.json) · [鲸歌](app/public/characters/deepseek/character.json) · [星猫](app/public/characters/gemini/character.json) · [整帧绘制](app/src/frames/hd-art.ts) |
| 各组动作与实测记录 | [白龙 16 组动作](docs/white-dragon-16.md) · [鲸歌 16 组动作](docs/architecture.md#原画与扩展) · [星猫 16 组动作](docs/gemini.md) |
| 单文件如何生成 | [打包脚本](app/tools/portable.mjs) |

如已安装 Python、Playwright 和 Chromium，运行 `python -B app/tests/offline.py` 检查离线启动、播放中切换角色、内置歌曲、导入、全屏和曲终谢幕。`python -B app/tests/hd.py` 遍历三位角色的全部播放位置，并检查手机布局。设置环境变量 `BEATSOUL_URL` 为本机预览根地址后，`hd.py` 还会检查网页。`python -B app/tests/hd_sync.py` 检查白龙三档速度的跟拍，命令后追加 `deepseek` 或 `gemini` 可改测鲸歌或星猫。
