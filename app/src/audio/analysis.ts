export interface Features {
  energy: number
  onset: number
  spectrum: Float32Array
}

const bars = 64

export function silence(): Features {
  return { energy: 0, onset: 0, spectrum: new Float32Array(bars) }
}

// Normalize flux independently in each band. A loud kick shouldn't hide the next snare.
class Flux {
  private mean = 0
  private peak = 0

  strength(power: number, dt: number) {
    const value = Math.sqrt(power)
    this.peak = Math.max(value, this.peak * Math.exp(-dt / 1.6), 0.002)
    const onset = Math.max(0, (value - 1.4 * this.mean - 0.0008) / this.peak)
    this.mean += (value - this.mean) * (1 - Math.exp(-dt / 0.45))
    return onset
  }
}

export class Analyzer {
  private readonly edges: Uint32Array
  private readonly midStart: number
  private readonly trebleStart: number
  private readonly amplitudes: Float32Array
  private previous = silence()
  private time = -1
  private loudnessPeak = 0
  private flux = [new Flux(), new Flux(), new Flux()]

  constructor(sampleRate: number, fftSize: number) {
    const hz = sampleRate / fftSize
    const start = Math.ceil(20 / hz)
    const end = fftSize / 2
    this.midStart = Math.ceil(150 / hz)
    this.trebleStart = Math.ceil(2000 / hz)
    this.amplitudes = new Float32Array(end)
    this.edges = Uint32Array.from({ length: bars + 1 }, (_, i) =>
      Math.round(start * (end / start) ** (i / bars)),
    )
  }

  reset() {
    this.amplitudes.fill(0)
    this.previous = silence()
    this.time = -1
    this.loudnessPeak = 0
    this.flux = [new Flux(), new Flux(), new Flux()]
  }

  analyze(decibelBins: Float32Array, time: number): Features {
    if (time < this.time) this.reset()
    if (time === this.time) return this.previous
    const dt = this.time < 0 ? 1 : time - this.time
    let total = 0
    const changes = [0, 0, 0]

    for (let i = this.edges[0]; i < this.amplitudes.length; i++) {
      const db = decibelBins[i]
      const amplitude = db > -85 && Number.isFinite(db) ? 10 ** (db / 20) : 0
      const rise = Math.max(0, amplitude - this.amplitudes[i])
      this.amplitudes[i] = amplitude
      const band = i < this.midStart ? 0 : i < this.trebleStart ? 1 : 2
      changes[band] += rise * rise
      total += amplitude * amplitude
    }

    const onset = Math.max(
      this.flux[0].strength(changes[0], dt),
      0.8 * this.flux[1].strength(changes[1], dt),
      // Isolated cymbal subdivisions should not outweigh the kick grid.
      0.45 * this.flux[2].strength(changes[2], dt),
    )

    // Limit makeup gain to 10 dB so a quiet intro stays quieter than a full arrangement.
    this.loudnessPeak = Math.max(total, this.loudnessPeak * Math.exp(-dt / 4))
    const gain = Math.min(10, Math.max(0, -18 - 10 * Math.log10(this.loudnessPeak)))
    const old = this.previous
    const db = 10 * Math.log10(total) + gain
    const target = Math.min(1, Math.max(0, (db + 65) / 53)) ** 1.4
    const response = target > old.energy ? 0.024 : 0.13
    const energy = old.energy + (target - old.energy) * (1 - Math.exp(-dt / response))

    // The spectrum responds faster than the motion engine.
    const visualAttack = 1 - Math.exp(-dt / 0.011)
    const visualRelease = 1 - Math.exp(-dt / 0.076)
    const spectrum = new Float32Array(bars)
    for (let i = 0; i < bars; i++) {
      // At the low end adjacent log bands can fall within the same FFT bin.
      let peak = this.amplitudes[this.edges[i]]
      for (let j = this.edges[i] + 1; j < this.edges[i + 1]; j++) {
        peak = Math.max(peak, this.amplitudes[j])
      }
      const displayDb = 20 * Math.log10(peak) + gain + (7 * i) / bars
      const target = Math.min(1, Math.max(0, (displayDb + 65) / 51)) ** 1.35
      const delta = target - old.spectrum[i]
      spectrum[i] = old.spectrum[i] + delta * (delta > 0 ? visualAttack : visualRelease)
    }

    this.time = time
    this.previous = { energy, onset, spectrum }
    return this.previous
  }
}
