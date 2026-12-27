# BeatSoul

## 快速体验

[下载 BeatSoul 最新离线版](https://github.com/Resker666/BeatSoul/releases/latest/download/BeatSoul.html)

下载完成后，双击 HTML 文件即可使用。


用桌面浏览器打开这一个文件即可。等原画载入后按空格播放，也可以把自己的音乐拖入窗口。文件约 393 MiB，已包含 ChatGPT 白龙、Gemini 星猫、月夜舞台和两首试听曲。

## 播放

- **切换角色**默认选中 ChatGPT。点顶部的 Gemini 即可切到星猫，保留歌曲、进度和播放状态，动作恢复为自动选择。
- **音乐跟拍**默认开启。两位角色都会随音乐强弱切换动作，在自动编排下临近曲终时俯身谢幕。点选动作后，角色会在当前动作结束时切换。点「自动编排」恢复自动切换。
- **逐帧排练**在 120 BPM 下，白龙和星猫各有 16 组动作，每轮 28 秒。第 24 秒白龙展翼欢呼，星猫举起双手做猫爪欢呼，第 26 秒开始谢幕。选择任一动作可单独循环。点击底部缩略图暂停，用左右键翻帧，用空格继续。
- **导入音乐**支持多选。歌曲和节拍分析在当前浏览器内处理，刷新后清空本地选择。低内存设备首次加载可能较慢。

## 开发与发布

开发工程集中在 [app/](app/)，[docs/](docs/) 保存设计和验证记录，[release/](release/) 只放可双击打开的正式版。

以下命令在 BeatSoul 根目录执行，需要 Node.js 22.12 或更高版本。首次安装依赖时运行 `npm --prefix app ci`。在 Windows PowerShell 中可将 `npm` 换为 `npm.cmd`。

| 命令 | 结果 |
| --- | --- |
| `npm --prefix app run dev` | 打开终端显示的本机根地址，直接进入白龙高清跟拍 |
| `npm --prefix app test` | 检查节拍、原画清单、动作时序和编排 |
| `npm --prefix app run build` | 检查类型，编译网页并生成唯一离线文件 `release/BeatSoul.html` |
| `npm --prefix app run preview` | 通过本机服务预览刚构建的网页 |

[app/index.html](app/index.html) 是唯一开发入口。构建先生成 `app/dist/` 供本机预览，再将同一份网页、脚本、样式和媒体打进 `release/BeatSoul.html`。在 `app/` 目录中可直接运行 `npm run dev`、`npm test` 和 `npm run build`。`npm run portable` 与 `npm run build` 生成相同文件。

[app/package.json](app/package.json) 统一管理命令、依赖和 Prettier 格式设置。本机缓存、历史版本和参考资料放在 `app/.local/`，不参与构建。

## 工程评审

| 关注点 | 入口 |
| --- | --- |
| 音频、节拍与画面如何联动 | [架构说明](docs/architecture.md) · [主程序](app/src/main.ts) |
| 动作顺序、拍点与谢幕 | [动作表](app/src/frames/score.ts) · [逐帧编排](app/src/frames/hd.ts) |
| 角色、高清原画及唱台对齐 | [白龙](app/public/characters/chatgpt/character.json) · [星猫](app/public/characters/gemini/character.json) · [整帧绘制](app/src/frames/hd-art.ts) |
| 各组动作与实测记录 | [白龙 16 组动作](docs/white-dragon-16.md) · [星猫 16 组动作](docs/gemini.md) |
| 单文件如何生成 | [打包脚本](app/tools/portable.mjs) |

如已安装 Python、Playwright 和 Chromium，运行 `python -B app/tests/offline.py` 检查离线启动、播放中切换角色、内置歌曲、导入、全屏和曲终谢幕。`python -B app/tests/hd.py` 分别遍历两位角色的 334 个播放位置，并检查手机布局。设置环境变量 `BEATSOUL_URL` 为本机预览根地址后，`hd.py` 还会检查网页。`python -B app/tests/hd_sync.py` 检查白龙三档速度的跟拍，命令后追加 `gemini` 可改测星猫。

星猫的造型参考[第二版三视图](docs/character-review/Gemini-turnaround-v2.png)。DeepSeek 暂时只有[角色设定](docs/character-review/index.html)。早期样片和测试报告用于追溯设计过程。
