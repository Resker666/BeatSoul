# 原创试听曲

两首示例均使用本目录的音序和合成器从零合成。音源包括程序振荡器、滤波噪声、打击乐包络和合成混响。没有下载采样或音乐平台内容。播放器对它们和本地文件使用同一套音频分析，不读取乐谱或 BPM 标签作为检测结果。

| 文件 | 原创曲目 | 设定速度 | 音乐特点 |
| --- | --- | --- | --- |
| app/public/music/tidal.mp3 | Tidal Bloom | 126 BPM | E 大调，56 小节，四拍电子舞曲，含铺垫、主段和间奏 |
| app/public/music/orbit.mp3 | Velvet Orbit | 90 BPM | D 大调，36 小节，摇摆节奏、电钢琴、管乐及切分鼓点 |

运行播放器无需 Python。只有重新生成试听曲时才需要 Python、NumPy 和带 libmp3lame 的 FFmpeg。在 BeatSoul 根目录执行下面两条命令会重新生成同名 MP3，覆盖原有试听曲。

```powershell
python -B app/tools/music/tidal.py
python -B app/tools/music/orbit.py
```

`synth.py` 实现音色合成、包络、立体声声像、延迟、混响、压缩及导出。采样率 44.1 kHz，立体声，192 kbps。修改试听曲后需要重新运行 `npm --prefix app run build` 才能更新单文件版。
