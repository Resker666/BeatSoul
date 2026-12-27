import { asset } from '../assets'
import { Analyzer, silence, type Features } from './analysis'

const fftSize = 2048

export class Player {
  private readonly tracks: { title: string; source: string | File }[] = [
    { title: 'Tidal Bloom', source: asset('music/tidal.mp3') },
    { title: 'Velvet Orbit', source: asset('music/orbit.mp3') },
  ]
  index = 0
  private ctx?: AudioContext
  private meter?: AnalyserNode
  private gain?: GainNode
  private analyzer?: Analyzer
  private bins?: Float32Array<ArrayBuffer>
  private currentURL?: string
  private sequence = 0
  private level = 0.65
  private delayedUntil = 0
  private primeBefore = 0
  private empty = silence()
  constructor(
    readonly media: HTMLAudioElement,
    private error: (message: string) => void,
  ) {
    media.preload = 'metadata'
    media.addEventListener('playing', () => {
      // On resume, the Web Audio window fills from silence. Ignore that artificial attack.
      if (this.ctx && media.currentTime > 0)
        this.primeBefore = this.ctx.currentTime + fftSize / this.ctx.sampleRate + 0.025
    })
    media.addEventListener('error', () => {
      if (media.error) error('音频无法解码，请换一首 MP3 或 WAV 后重试。')
    })
  }
  get playing() {
    return !this.media.paused && !this.media.ended && !this.media.seeking && this.media.readyState >= 2
  }
  get volume() {
    return this.level
  }
  set volume(v: number) {
    this.level = Math.max(0, Math.min(1, v))
    this.gain?.gain.setTargetAtTime(this.level, this.ctx!.currentTime, 0.012)
  }
  private detach() {
    this.sequence++
    this.media.pause()
    this.media.removeAttribute('src')
    if (this.currentURL) URL.revokeObjectURL(this.currentURL)
    this.currentURL = undefined
  }
  load(index: number) {
    this.detach()
    this.index = (index + this.tracks.length) % this.tracks.length
    const { title, source } = this.tracks[this.index]
    if (typeof source === 'string') this.media.src = source
    else {
      this.currentURL = URL.createObjectURL(source)
      this.media.src = this.currentURL
    }
    this.media.load()
    return title
  }
  addFiles(list: FileList) {
    const files = Array.from(list).filter(
      (f) => /\.(wav|mp3|flac|m4a|ogg|aac|opus|webm)$/i.test(f.name) || this.media.canPlayType(f.type),
    )
    if (!files.length) {
      this.error('未找到支持的音频，请选择 MP3 或 WAV 文件。')
      return null
    }
    const start = this.tracks.length
    for (const file of files) this.tracks.push({ source: file, title: file.name })
    return start
  }
  resetAnalysis() {
    this.analyzer?.reset()
    this.primeBefore = 0
    // Discard the previous track's FFT window during a discontinuity.
    this.delayedUntil = (this.ctx?.currentTime ?? 0) + fftSize / (this.ctx?.sampleRate ?? 44100)
  }
  async play() {
    const token = ++this.sequence
    try {
      if (!this.ctx) {
        const ctx = new AudioContext({ latencyHint: 'interactive' })
        const meter = ctx.createAnalyser()
        meter.fftSize = fftSize
        meter.smoothingTimeConstant = 0
        const gain = ctx.createGain()
        gain.gain.value = this.level
        ctx.createMediaElementSource(this.media).connect(meter).connect(gain).connect(ctx.destination)
        this.meter = meter
        this.gain = gain
        this.bins = new Float32Array(meter.frequencyBinCount)
        this.analyzer = new Analyzer(ctx.sampleRate, meter.fftSize)
        this.ctx = ctx
      }
      await Promise.all([this.ctx.resume(), this.media.play()])
    } catch (e) {
      if (token !== this.sequence || (e instanceof DOMException && e.name === 'AbortError')) return
      this.media.pause()
      this.error(
        this.media.error
          ? '无法播放这首音频，请检查文件或换一首歌。'
          : '播放失败，请检查音频设备或点击播放重试。',
      )
    }
  }
  sample(): Features {
    if (!this.playing || !this.ctx || this.ctx.currentTime < this.delayedUntil) return this.empty
    this.meter!.getFloatFrequencyData(this.bins!)
    const fx = this.analyzer!.analyze(this.bins!, this.media.currentTime)
    return this.ctx.currentTime < this.primeBefore ? { ...fx, onset: 0 } : fx
  }
  dispose() {
    this.detach()
    this.media.load()
    void this.ctx?.close()
  }
}
