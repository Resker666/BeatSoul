import type { Character } from '../frames/characters'

// Hold a short attack for one frame, then decay on the media clock.
export class SpectrumPulse {
  private strength = 0
  private time = -1

  sample(time: number, onset: number) {
    const strength = Math.min(1, Math.max(0, (onset - 0.06) / 0.8))
    if (time < this.time || strength > this.at(time)) {
      this.strength = strength
      this.time = time
    }
  }

  at(time: number) {
    const age = time - this.time
    return age < 0 ? 0 : this.strength * Math.exp(-Math.max(0, age - 0.027) / 0.115)
  }

  reset() {
    this.strength = 0
    this.time = -1
  }
}

export class Atmosphere {
  private ctx: CanvasRenderingContext2D
  constructor(
    private canvas: HTMLCanvasElement,
    private reduced: boolean,
    private colors: Character['colors'],
  ) {
    this.ctx = canvas.getContext('2d')!
  }
  draw(spectrum: Float32Array, seconds: number, pulse: number) {
    const { accent, secondary } = this.colors
    const light = this.reduced ? 0 : 0.45 * pulse
    const w = this.canvas.clientWidth,
      h = this.canvas.clientHeight
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w
      this.canvas.height = h
    }
    const g = this.ctx
    g.clearRect(0, 0, w, h)
    g.globalCompositeOperation = 'lighter'
    for (const side of [-1, 1]) {
      const x = w * (0.5 + side * 0.374)
      const y = h * 0.814
      const beam = g.createLinearGradient(x, y, x, 0.27 * h)
      beam.addColorStop(0, accent)
      beam.addColorStop(0.18, secondary + '61')
      beam.addColorStop(1, secondary + '00')
      g.globalAlpha = 0.2 + light * 0.43
      g.fillStyle = beam
      for (let j = 0; j < 2; j++) {
        const u = x - side * w * (0.06 + 0.24 * j + 0.043 * Math.sin(seconds * 0.71 + side))
        g.beginPath()
        g.moveTo(x - 10, y)
        g.lineTo(u - w * 0.072, h * 0.14)
        g.lineTo(u + w * 0.072, h * 0.14)
        g.lineTo(x + 10, y)
        g.fill()
      }
    }
    // Preserve the FFT shape. Expand the range on actual attacks and let
    // sustained accompaniment recede before the next beat.
    const scale = this.reduced ? 0.4 : 0.26 + 1.34 * pulse
    // The animated wings cover most of the original stage. Keep the low
    // bands on the exposed outer edges, above the sleeves on narrow screens.
    const narrow = w / h < 1.24
    const height = Math.min(h * (narrow ? 0.14 : 0.196), 190)
    const ceiling = height * 1.32
    const fy = narrow ? Math.max(0.29 * h, h - w * 0.85) : h * 0.724
    const grad = g.createLinearGradient(0, fy - ceiling, 0, fy)
    grad.addColorStop(0, '#ffffff')
    grad.addColorStop(0.38, accent)
    grad.addColorStop(1, secondary)
    g.globalAlpha = 0.92
    g.fillStyle = grad
    // Put a complete spectrum on each visible flank. Bass used to sit behind
    // the torso. Merge narrow low bands that share bins at this FFT size.
    const inner = narrow ? 0.13 * w : Math.min(0.36 * w, 0.61 * h)
    const outer = w * 0.48
    const bars = Math.max(12, Math.min(44, Math.floor((outer - inner) / 6)))
    const step = (outer - inner) / bars
    const barWidth = Math.max(1.5, step * 0.63)
    g.beginPath()
    let start = 0
    for (let i = 0; i < bars; i++) {
      const end = Math.round(spectrum.length * ((i + 1) / bars) ** 0.82)
      let strength = 0
      while (start < end) strength = Math.max(strength, spectrum[start++])
      const bh = Math.min(ceiling, strength * height * scale)
      if (bh < 1) continue
      for (const side of [-1, 1]) {
        const pos = (i + 0.5) * step
        const x = w / 2 + (outer - pos) * side
        const left = x - barWidth / 2
        g.fillRect(left, fy - bh, barWidth, bh)
        if (bh > 5 && !this.reduced) g.rect(left, fy - bh, barWidth, Math.min(2.4, barWidth * 0.45))
      }
    }
    g.fillStyle = '#e6fbff'
    g.globalAlpha = 0.82
    g.fill()
    for (let i = 1; i < 90; i++) {
      const r = 0.6 + ((i * 29.31) % 1.9)
      const x = ((i * 13.1351) % 1) * w + 19 * Math.sin(i + seconds * 0.27)
      const y = (1 - ((i * 0.3717 + seconds * (0.014 + r * 0.006)) % 1)) * h
      g.globalAlpha = 0.18 + 0.19 * Math.cos(i + seconds) + light * 0.27
      g.fillStyle = i % 4 ? accent : '#ffffff'
      g.beginPath()
      if (i % 6 === 1) {
        g.ellipse(x, y, r * 1.45, r * 4.5, Math.sin(seconds + i) * 0.7 + 0.43, 0, 2 * Math.PI)
      } else if (i % 5 === 2) {
        g.moveTo(x, y - r * 3)
        g.lineTo(x + r * 0.59, y - r * 0.58)
        g.lineTo(x + 2 * r, y)
        g.lineTo(x + r * 0.58, y + r * 0.56)
        g.lineTo(x, y + r * 3)
        g.lineTo(x - r * 0.53, y + r * 0.65)
        g.lineTo(x - 2 * r, y)
        g.lineTo(x - r * 0.49, y - r * 0.56)
      } else {
        g.arc(x, y, r, 0, 2 * Math.PI)
      }
      g.fill()
    }
    g.globalAlpha = 1
    g.globalCompositeOperation = 'source-over'
  }
}
