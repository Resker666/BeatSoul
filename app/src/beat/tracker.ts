export interface Beat {
  bpm: number | null
  phase: number | null
  confidence: number
}

export function isLocked(beat: Beat): beat is Beat & { bpm: number; phase: number } {
  return beat.confidence >= 0.55 && beat.bpm !== null && beat.phase !== null
}

interface Hit {
  time: number
  weight: number
}
interface Grid {
  period: number
  anchor: number
  confidence: number
}

const unknown: Beat = { bpm: null, phase: null, confidence: 0 }
const minBpm = 60
const maxBpm = 200
const tolerance = 0.065

// Compare candidate grids to the recent onsets. Normalizing by grid size penalizes
// double time (many empty slots) and half time (many missed strong onsets).
function estimate(hits: Hit[], prior?: Grid): Grid | undefined {
  if (hits.length < 4) return
  const span = hits[hits.length - 1].time - hits[0].time
  const power = hits.reduce((sum, h) => sum + h.weight ** 2, 0)
  let period = 0,
    anchor = 0,
    best = 0,
    fit = 0

  for (let bpm = minBpm; bpm <= maxBpm; bpm++) {
    const step = 60 / bpm
    const slots = 1 + span / step
    const norm = Math.sqrt(power * slots)
    // A mild tempo prior breaks half/double-time ties. A strong, even fast
    // pulse still beats its half-time alternative on the alignment score.
    const preference = 1 - 0.13 * Math.min(1, Math.max(0, bpm - 153) / 27)
    const continuity = prior && Math.abs(prior.period - step) < step * 0.04 ? 1.08 : 1
    for (const origin of hits) {
      let sum = 0,
        occupied = 0
      for (const hit of hits) {
        const dt = hit.time - origin.time
        const error = dt - Math.round(dt / step) * step
        if (Math.abs(error) < tolerance) {
          const alignment = 1 - (error / tolerance) ** 2
          sum += hit.weight * alignment
          occupied += alignment
        }
      }
      // Reward steady backbeats even with soft snares and louder syncopated kicks.
      const match = (0.74 * sum) / norm + 0.26 * Math.min(1, occupied / slots)
      const score = continuity * match * preference
      if (score > best) {
        best = score
        fit = match
        period = step
        anchor = origin.time
      }
    }
  }

  // Refine the winning grid to sub-BPM precision by fitting onset time vs beat number.
  let count = 0,
    w = 0,
    x = 0,
    y = 0,
    xx = 0,
    xy = 0
  for (const hit of hits) {
    const t = hit.time - anchor
    const n = Math.round(t / period)
    if (Math.abs(t - n * period) >= tolerance) continue
    count++
    w += hit.weight
    x += hit.weight * n
    y += hit.weight * t
    xx += hit.weight * n * n
    xy += hit.weight * n * t
  }
  const confidence = Math.min(1, (fit - 0.46) / 0.45) * Math.min(1, (count - 2) / 4)
  if (count < 4 || confidence < 0.25) return
  const slope = (w * xy - x * y) / (w * xx - x * x)
  period = Math.max(60 / maxBpm, Math.min(60 / minBpm, slope))
  anchor += (y - period * x) / w
  return { period, anchor, confidence }
}

export class BeatTracker {
  private hits: Hit[] = []
  private grid?: Grid
  private time = -1
  private previousOnset = 0
  private position = 0

  reset() {
    this.hits = []
    this.grid = undefined
    this.time = -1
    this.previousOnset = this.position = 0
  }

  update(time: number, onset: number): Beat {
    if (time < this.time || time - this.time > 2) this.reset()
    const last = this.hits[this.hits.length - 1]
    const gap = last ? time - last.time : Infinity
    const rise =
      this.previousOnset < 0.18 || onset > this.previousOnset + 0.12 || time - this.time > 0.13
    // A transient can span several FFT windows. Keep its first timestamp and peak strength.
    if (last && gap > 0 && gap < 0.07) last.weight = Math.max(last.weight, onset ** 2)
    if (time !== this.time && onset >= 0.18 && rise && gap > 0.13) {
      this.hits = this.hits.filter((hit) => time - hit.time <= 8)
      this.hits.push({ time, weight: onset ** 2 })
      const grid = estimate(this.hits, this.grid)
      if (grid && this.grid) {
        // Keep the beat counter continuous when the sliding window discards an old anchor.
        const old = this.grid
        const n = Math.round((time - old.anchor) / old.period)
        const predicted = old.anchor + n * old.period
        const measured = grid.anchor + Math.round((predicted - grid.anchor) / grid.period) * grid.period
        if (Math.abs(old.period - grid.period) < 0.1 * grid.period) {
          grid.period += 0.65 * (old.period - grid.period)
        }
        grid.anchor = predicted + 0.4 * (measured - predicted) - n * grid.period
      } else if (grid) {
        grid.anchor -= Math.round((grid.anchor - this.hits[0].time) / grid.period) * grid.period
        this.position = 0
      }
      this.grid = grid
    } else if (this.grid && gap > 3 * this.grid.period) {
      this.reset()
    }
    this.previousOnset = onset
    this.time = time
    if (!this.grid) return unknown

    const { anchor, period, confidence } = this.grid
    const beats = (time - anchor) / period
    this.position = Math.max(this.position, beats)
    const elapsed = (time - this.hits[this.hits.length - 1].time) / period
    return {
      bpm: 60 / period,
      phase: this.position % 1,
      confidence: confidence * Math.min(1, (3 - elapsed) / 1.5),
    }
  }
}
