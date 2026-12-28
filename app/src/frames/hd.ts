import { isLocked, type Beat } from '../beat/tracker'
import { clips, type Clip, type Drawing, type Selection } from './score'

// A pause or a return can reuse a complete illustration. Times are in beats
// relative to the start of the gesture, independent of the screen refresh rate.
const cells = {
  idle: [
    [0, 'base'],
    [0.57, 'n01'],
    [1, 'n05'],
    [1.31, 'n01'],
    [1.62, 'base'],
    [1.91, 'c01'],
    [2, 'c02'],
    [2.16, 'c01'],
    [2.27, 'base'],
    [2.79, 'n01'],
    [3, 'n05'],
    [3.27, 'n01'],
    [3.56, 'base'],
  ],
  dream: [
    [0, 'base'],
    [0.31, 'c01'],
    [0.53, 'c02'],
    [0.78, 'f02'],
    [1, 'f03'],
    [1.32, 'f02'],
    [1.53, 'c02'],
    [1.72, 'c03'],
    [2, 'c04'],
    [2.62, 'c03'],
    [2.91, 'c02'],
    [3.28, 'c01'],
    [3.48, 'base'],
  ],
  left: [
    [0, 'base'],
    [0.15, 'l01'],
    [0.29, 'l02'],
    [0.43, 'l01'],
    [0.56, 'l03'],
    [0.7, 'l04'],
    [0.84, 'l07'],
    [1, 'l06'],
    [1.17, 'l07'],
    [1.3, 'l04'],
    [1.44, 'l03'],
    [1.56, 'l01'],
    [1.69, 'l02'],
    [1.81, 'l01'],
    [1.92, 'base'],
  ],
  sway: [
    [0, 'base'],
    [0.19, 'r06'],
    [0.35, 'r07'],
    [0.51, 'r08'],
    [0.68, 'r01'],
    [0.83, 'r05'],
    [1, 'r04'],
    [1.23, 'r05'],
    [1.39, 'r01'],
    [1.56, 'r08'],
    [1.72, 'r07'],
    [1.85, 'r06'],
    [2, 'base'],
    [2.23, 'a06'],
    [2.42, 'a08'],
    [2.61, 'a02'],
    [2.79, 'a01'],
    [3, 'a05'],
    [3.23, 'a01'],
    [3.41, 'a02'],
    [3.56, 'a08'],
    [3.75, 'a06'],
    [3.9, 'base'],
  ],
  toss: [
    [0, 'base'],
    [0.17, 'c01'],
    [0.32, 'c02'],
    [0.51, 'f02'],
    [0.72, 'f03'],
    [0.88, 'f02'],
    [1, 'c02'],
    [1.12, 't08'],
    [1.24, 't01'],
    [1.39, 't02'],
    [1.54, 't03'],
    [1.69, 't04'],
    [1.84, 't05'],
    [2, 't07'],
    [2.29, 't05'],
    [2.45, 't04'],
    [2.59, 't03'],
    [2.73, 't02'],
    [2.89, 't01'],
    [3.04, 't09'],
    [3.25, 'c02'],
    [3.49, 'c01'],
    [3.66, 'base'],
  ],
  wave: [
    [0, 'base'],
    [0.12, 'e01'],
    [0.23, 'e02'],
    [0.33, 'e03'],
    [0.43, 'e09'],
    [0.53, 'e04'],
    [0.65, 'v01'],
    [0.76, 'v04'],
    [0.88, 'v08'],
    [1, 'v07'],
    [1.15, 'v08'],
    [1.28, 'v02'],
    [1.43, 'v06'],
    [1.55, 'v05'],
    [1.73, 'v02'],
    [1.86, 'v08'],
    [2, 'v07'],
    [2.16, 'v08'],
    [2.33, 'v03'],
    [2.51, 'v06'],
    [2.72, 'v01'],
    [2.92, 'e04'],
    [3.14, 'e09'],
    [3.32, 'e03'],
    [3.51, 'e02'],
    [3.7, 'e01'],
    [3.88, 'base'],
  ],
  wings: [
    [0, 'base'],
    [0.15, 'd01'],
    [0.3, 'd02'],
    [0.44, 'd03'],
    [0.59, 'd04'],
    [0.74, 'd12'],
    [0.88, 'w09'],
    [1, 'w02'],
    [1.16, 'w03'],
    [1.32, 'w04'],
    [1.47, 'w05'],
    [1.62, 'w06'],
    [1.81, 'w07'],
    [2, 'w08'],
    [2.46, 'w07'],
    [2.61, 'w06'],
    [2.74, 'w05'],
    [2.87, 'w04'],
    [2.99, 'w03'],
    [3.1, 'w02'],
    [3.2, 'w09'],
    [3.31, 'd12'],
    [3.42, 'd04'],
    [3.54, 'd03'],
    [3.65, 'd02'],
    [3.78, 'd01'],
    [3.9, 'base'],
  ],
  bow: [
    [0, 'base'],
    [0.25, 'c01'],
    [0.39, 'c02'],
    [0.62, 'f02'],
    [0.83, 'f03'],
    [1, 'f04'],
    [1.2, 'f05'],
    [1.42, 'f09'],
    [1.67, 'f08'],
    [2, 'f07'],
    [2.53, 'f08'],
    [2.76, 'f09'],
    [2.93, 'f05'],
    [3.1, 'f04'],
    [3.26, 'f03'],
    [3.44, 'f02'],
    [3.61, 'c02'],
    [3.76, 'c01'],
    [3.89, 'base'],
  ],
  nod: [
    [0, 'base'],
    [0.2, 'n01'],
    [0.34, 'n05'],
    [0.47, 'lift'],
    [0.6, 'n03'],
    [0.73, 'n06'],
    [0.86, 'n02'],
    [1, 'nod'],
    [1.21, 'n02'],
    [1.32, 'n06'],
    [1.44, 'n03'],
    [1.57, 'lift'],
    [1.68, 'n05'],
    [1.79, 'n01'],
    [1.91, 'base'],
  ],
  mix: [
    [0, 'base'],
    [0.15, 'm01'],
    [0.3, 'm02'],
    [0.45, 'm06'],
    [0.59, 'reach'],
    [0.73, 'm07'],
    [0.86, 'm09'],
    [1, 'm03'],
    [1.19, 'm10'],
    [1.34, 'm04'],
    [1.5, 'mix'],
    [1.75, 'm08'],
    [2, 'm05'],
    [2.25, 'm08'],
    [2.46, 'mix'],
    [2.65, 'm04'],
    [2.82, 'm10'],
    [3, 'm03'],
    [3.14, 'm09'],
    [3.27, 'm07'],
    [3.41, 'reach'],
    [3.55, 'm06'],
    [3.68, 'm02'],
    [3.82, 'm01'],
    [3.93, 'base'],
  ],
  listen: [
    [0, 'base'],
    [0.12, 'e01'],
    [0.24, 'e02'],
    [0.34, 'e03'],
    [0.44, 'e09'],
    [0.54, 'e04'],
    [0.64, 'e05'],
    [0.73, 'e10'],
    [0.8, 'e06'],
    [0.89, 'e11'],
    [1, 'e07'],
    [1.22, 'e08'],
    [1.78, 'e13'],
    [2, 'e12'],
    [2.23, 'e13'],
    [2.44, 'e08'],
    [2.68, 'e07'],
    [2.87, 'e11'],
    [3, 'e06'],
    [3.1, 'e10'],
    [3.18, 'e05'],
    [3.28, 'e04'],
    [3.39, 'e09'],
    [3.5, 'e03'],
    [3.62, 'e02'],
    [3.75, 'e01'],
    [3.89, 'base'],
  ],
  scratch: [
    [0, 'base'],
    [0.12, 's12'],
    [0.24, 's11'],
    [0.38, 's01'],
    [0.55, 's02'],
    [0.67, 's13'],
    [0.83, 's15'],
    [1, 's04'],
    [1.17, 's15'],
    [1.29, 's13'],
    [1.42, 's02'],
    [1.56, 's01'],
    [1.7, 's11'],
    [1.82, 's12'],
    [1.92, 'base'],
  ],
  cheer: [
    [0, 'base'],
    [0.11, 'e01'],
    [0.21, 'e02'],
    [0.31, 'e03'],
    [0.4, 'e09'],
    [0.49, 'e04'],
    [0.58, 'h00'],
    [0.66, 'h01'],
    [0.74, 'h02'],
    [0.82, 'h04'],
    [0.9, 'h03'],
    [1, 'h05'],
    [1.82, 'h07'],
    [2, 'h06'],
    [2.25, 'h07'],
    [2.4, 'h05'],
    [2.74, 'h03'],
    [2.88, 'h04'],
    [3, 'h02'],
    [3.1, 'h01'],
    [3.2, 'h00'],
    [3.3, 'e04'],
    [3.4, 'e09'],
    [3.5, 'e03'],
    [3.62, 'e02'],
    [3.75, 'e01'],
    [3.89, 'base'],
  ],
  monitor: [
    [0, 'base'],
    [0.12, 'd01'],
    [0.22, 'd02'],
    [0.31, 'd03'],
    [0.4, 'd04'],
    [0.49, 'd12'],
    [0.58, 'd05'],
    [0.68, 'd13'],
    [0.78, 'd07'],
    [0.9, 'd08'],
    [1, 'd09'],
    [1.38, 'd14'],
    [2, 'd11'],
    [2.26, 'd14'],
    [2.64, 'd09'],
    [2.84, 'd08'],
    [2.99, 'd07'],
    [3.11, 'd13'],
    [3.21, 'd05'],
    [3.31, 'd12'],
    [3.4, 'd04'],
    [3.51, 'd03'],
    [3.62, 'd02'],
    [3.75, 'd01'],
    [3.89, 'base'],
  ],
  duet: [
    [0, 'base'],
    [0.12, 'b11'],
    [0.24, 'b01'],
    [0.35, 'b06'],
    [0.47, 'b08'],
    [0.61, 'b09'],
    [0.74, 'b05'],
    [0.88, 'b10'],
    [1, 'b07'],
    [1.16, 'b10'],
    [1.27, 'b05'],
    [1.38, 'b09'],
    [1.49, 'b08'],
    [1.59, 'b06'],
    [1.69, 'b01'],
    [1.81, 'b04'],
    [1.92, 'base'],
  ],
  peace: [
    [0, 'base'],
    [0.12, 'e01'],
    [0.23, 'e02'],
    [0.34, 'e03'],
    [0.44, 'e09'],
    [0.53, 'e04'],
    [0.63, 'p02'],
    [0.74, 'p04'],
    [0.86, 'p05'],
    [1, 'p07'],
    [1.82, 'p08'],
    [2, 'p09'],
    [2.33, 'p08'],
    [2.49, 'p07'],
    [2.82, 'p05'],
    [2.99, 'p04'],
    [3.13, 'p02'],
    [3.26, 'e04'],
    [3.39, 'e09'],
    [3.5, 'e03'],
    [3.62, 'e02'],
    [3.75, 'e01'],
    [3.89, 'base'],
  ],
} as const
export type Pose = (typeof cells)[Clip][number][1]
export const order = Object.keys(clips) as Clip[]
const audience: Clip[] = ['wings', 'peace', 'wave', 'cheer']
const records: Clip[] = ['left', 'scratch', 'duet']
const headphones: Clip[] = ['listen', 'monitor']
export const frameCount = (clip: Clip) => cells[clip].length
export const pose = (clip: Clip, frame: number): Pose => cells[clip][frame][1]
export const frameStart = (clip: Clip, frame: number) => cells[clip][frame][0]

export function drawing(clip: Clip, beat: number): Drawing {
  let frame = 0
  while (frame + 1 < frameCount(clip) && frameStart(clip, frame + 1) <= beat + 1e-7) frame++
  return { clip, frame, beat }
}

export function rehearsal(at: number, selection: Selection, sequence: readonly Clip[] = order) {
  if (selection !== 'auto') return drawing(selection, at % clips[selection].beats)
  const cycle = sequence.reduce((total, clip) => total + clips[clip].beats, 0)
  let local = at % cycle
  for (const clip of sequence) {
    if (local < clips[clip].beats) return drawing(clip, local)
    local -= clips[clip].beats
  }
  return drawing(sequence[0], 0)
}

export class Show {
  private readonly rest: Clip
  constructor(
    private readonly leadSeconds = 0,
    private readonly available: readonly Clip[] = order,
  ) {
    this.rest = available.includes('idle') ? 'idle' : available[0]
    this.clip = this.rest
    this.current = drawing(this.rest, 0)
  }
  private previous?: number
  private lastLock = -Infinity
  private hit = -Infinity
  private strength = 0
  private speed = 0
  private clip: Clip
  private performing = false
  private finale?: { start: number; span: number }
  private at = 0
  private recent: Clip[] = []
  private current: Drawing

  read(
    time: number,
    beat: Beat,
    energy: number,
    onset: number,
    selection: Selection,
    remaining = Infinity,
  ) {
    if (time === this.previous) return this.current
    const dt = time - (this.previous ?? time)
    this.previous = time
    if (dt <= 0 || dt > 2) {
      this.clip = this.rest
      this.performing = false
      this.finale = undefined
      this.speed = 0
      this.hit = this.lastLock = -Infinity
      this.strength = energy
      this.at = 0
      this.recent = []
    }
    if (this.finale) {
      if (selection === 'auto' || time >= this.finale.start) return this.finish(time)
      // A manual selection can supersede a scheduled bow before it starts.
      this.finale = undefined
      this.performing = false
    }
    this.strength += (energy - this.strength) * (1 - Math.exp(-dt * 7))
    if (onset > 0.26 && time - this.hit > 0.18) this.hit = time
    const age = time - this.hit
    const active = this.strength > 0.055 || age < 0.28
    const locked = isLocked(beat)
    // The live player can project the measured grid forward by the small
    // analysis and refresh delay. Do not change the detector or audio clock.
    const phase = locked ? (beat.phase + (this.leadSeconds * beat.bpm) / 60) % 1 : 0
    if (locked) {
      this.speed = beat.bpm / 60
      this.lastLock = time
    }
    // Only enter the finale through a neutral cel. Once started it runs
    // from media time even if the outro fades below the detection threshold.
    const span = this.speed ? clips.bow.beats / this.speed : 2
    const canBow =
      selection === 'auto' && remaining >= 1.1 && time + remaining >= 8 && this.available.includes('bow')
    if (!this.performing) {
      // After seeking, allow time for the pickup before starting another
      // four-beat gesture. In an unmetered fade wait until just the bow fits.
      const pickup = locked && phase >= 0.14 ? (1 - phase) / this.speed : 0
      const reserve = locked && active ? pickup + 1.15 : 0.1
      if (canBow && remaining <= span + reserve && (active || this.speed > 0))
        return this.beginFinale(time, remaining, span, locked ? phase : null)
      // On the first reliable beat start from the records, even after a seek.
      // A transient before lock can only trigger a small dip and release.
      if (!locked || !active) {
        const canDip =
          (this.rest === 'idle' || this.rest === 'nod') && (selection === 'auto' || selection === 'nod')
        const light = age < 0.08 ? 1 : age < 0.16 ? 2 : age < 0.25 ? 1 : 0
        this.current = drawing(this.rest, canDip ? frameStart(this.rest, light) : 0)
        return this.current
      }
      this.at = phase < 0.14 ? phase : phase - 1
      this.select(selection)
    } else {
      // A new estimate may have a different beat index. Correct only fractional
      // phase, and cap the correction so a returning lock cannot reverse a hand.
      const advance = dt * this.speed
      const offset = locked ? phase - (this.at + advance) : 0
      const correction = (offset - Math.round(offset)) * Math.min(1, dt * 4)
      this.at += advance + Math.max(-0.2 * advance, Math.min(0.2 * advance, correction))
      while (this.at >= clips[this.clip].beats - 1e-7) {
        this.at = Math.max(0, this.at - clips[this.clip].beats)
        if (canBow && remaining <= span + 1.15)
          return this.beginFinale(time, remaining, span, locked ? phase : null)
        if (!active || time - this.lastLock > 1.1) {
          this.performing = false
          this.clip = this.rest
          this.at = 0
          this.recent = []
          break
        }
        this.select(selection)
      }
    }
    this.current = drawing(this.clip, Math.max(0, this.at))
    return this.current
  }

  private beginFinale(time: number, remaining: number, span: number, phase: number | null) {
    // Prefer the last whole beat that leaves enough time to return to neutral.
    const available = remaining - 0.08
    const slack = Math.max(0, available - span)
    const delay =
      phase === null ? slack : Math.max(0, (Math.floor(phase + slack * this.speed) - phase) / this.speed)
    this.finale = { start: time + delay, span: Math.min(span, available) }
    return this.finish(time)
  }

  private finish(time: number) {
    const { start, span } = this.finale!
    const progress = (time - start) / span
    this.current =
      progress < 0 || progress >= 1 ? drawing(this.rest, 0) : drawing('bow', progress * clips.bow.beats)
    return this.current
  }

  private select(selection: Selection) {
    this.performing = true
    this.clip = selection === 'auto' ? this.choose() : selection
    this.recent.unshift(this.clip)
    // One extra entry lets us see which move followed this one last time.
    this.recent.length = Math.min(this.recent.length, order.length + 1)
  }

  private choose(): Clip {
    // Space audience gestures out, even if the bass stays loud across the section.
    if (this.recent.length >= 3 && !this.recent.slice(0, 3).some((id) => audience.includes(id))) {
      const pool = audience.filter(
        (id) => this.available.includes(id) && (this.strength > 0.74 || id === 'wave' || id === 'peace'),
      )
      if (pool.length && this.strength > 0.55) {
        const next = pool.find((id) => !this.recent.includes(id))
        return next ?? this.oldest(pool)
      }
    }

    const calm = this.available.includes('dream') ? 'dream' : 'idle'
    const favorites: Clip[] =
      this.strength > 0.72
        ? ['nod', 'sway', 'scratch', 'toss', 'mix', 'left', 'monitor', 'duet', 'listen']
        : this.strength < 0.43
          ? [calm, 'listen', 'mix', 'monitor', 'nod']
          : ['mix', 'sway', 'left', 'listen', 'nod', 'scratch', 'monitor', 'duet']

    const family = [records, headphones].find((group) => group.includes(this.clip))
    const recent = this.recent.slice(0, 2)
    const candidates = favorites.filter(
      (id) => this.available.includes(id) && !recent.includes(id) && !family?.includes(id),
    )
    // Short sets can run out of fresh moves. Keep bow exclusive to the finale.
    if (!candidates.length) {
      const regular = this.available.filter((id) => id !== 'bow' && !audience.includes(id))
      if (!regular.length) return this.rest
      return regular.find((id) => !recent.includes(id)) ?? this.oldest(regular)
    }
    const fresh = candidates.find((id) => !this.recent.slice(0, order.length).includes(id))
    if (fresh) return fresh
    // Prefer a new transition, breaking ties with the least recently used move.
    const previous = this.recent.indexOf(this.clip, 1)
    const lastFollowUp = previous > 0 ? this.recent[previous - 1] : undefined
    const varied = candidates.filter((id) => id !== lastFollowUp)
    return this.oldest(varied.length ? varied : candidates)
  }

  private oldest(pool: Clip[]) {
    return pool.reduce((oldest, id) =>
      this.recent.indexOf(id) > this.recent.indexOf(oldest) ? id : oldest,
    )
  }
}
