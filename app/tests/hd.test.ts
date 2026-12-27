import { describe, it, expect } from 'vitest'
import type { Beat } from '../src/beat/tracker'
import { frameCount, frameStart, pose, rehearsal, Show } from '../src/frames/hd'
import { clips, type Drawing } from '../src/frames/score'

function grid(pos: number, bpm = 120): Beat {
  return { bpm, phase: pos % 1, confidence: 1 }
}
const none: Beat = { bpm: null, phase: null, confidence: 0 }
const key = (d: Drawing) => pose(d.clip, d.frame)

describe('white dragon full-size drawings', () => {
  it('uses one neutral cel across both transitions and places the accents exactly on beats', () => {
    expect([22, 23, 24, 25, 26, 27, 28].map((t) => key(rehearsal(t, 'auto')))).toEqual([
      'base',
      'm03',
      'm05',
      'm03',
      'base',
      'nod',
      'base',
    ])
    expect(key(rehearsal(25.999, 'auto'))).toBe('base')
    expect(key(rehearsal(27.999, 'auto'))).toBe('base')
    expect(key(rehearsal(0.999, 'nod'))).not.toBe('nod')
    expect(key(rehearsal(1.999, 'mix'))).not.toBe('m05')
    const unique = new Set<string>()
    for (const [clip, count] of [
      ['nod', 15],
      ['mix', 25],
    ] as const) {
      expect(frameCount(clip)).toBe(count)
      for (let i = 0; i < count; i++) {
        const t = frameStart(clip, i)
        expect(rehearsal(t, clip).frame).toBe(i)
        unique.add(pose(clip, i))
      }
    }
    expect(unique.size).toBe(20)
  })
  it.each([90, 120, 150])('exposes every drawing in order at 60 Hz and %d BPM', (bpm) => {
    for (const clip of ['nod', 'mix'] as const) {
      const show = new Show()
      const seen = new Set<number>()
      const end = clips[clip].beats
      for (let i = 0; i < Math.round((3600 * end) / bpm); i++) {
        const pos = (i * bpm) / 3600
        const cel = show.read(i / 60, grid(pos, bpm), 0.6, 0, clip)
        expect(cel.frame).toBe(rehearsal(pos, clip).frame)
        seen.add(cel.frame)
      }
      expect([...seen]).toEqual(Array.from({ length: frameCount(clip) }, (_, i) => i))
    }
  })
  it('advances only the live display when compensating for analysis time', () => {
    const show = new Show(0.02)
    show.read(0, grid(0), 0.8, 0, 'nod')
    expect(key(show.read(0.47, grid(0.94), 0.8, 0, 'nod'))).not.toBe('nod')
    expect(key(show.read(0.48, grid(0.96), 0.8, 0, 'nod'))).toBe('nod')
    expect(key(rehearsal(0.96, 'nod'))).not.toBe('nod')
  })
  it('finishes a gesture when an action is selected mid-flight and never moves on pause', () => {
    const show = new Show()
    show.read(0, grid(0), 0.9, 0, 'auto')
    const dip = show.read(0.5, grid(1), 0.9, 0, 'auto')
    expect(key(dip)).toBe('nod')
    expect(show.read(0.5, grid(14.5), 0, 0, 'mix')).toEqual(dip)
    expect(show.read(0.86, grid(1.72), 0.5, 0, 'mix').clip).toBe('nod')
    expect(show.read(1, grid(2), 0.5, 0, 'mix').clip).toBe('mix')
    expect(key(show.read(2, grid(4), 0.5, 0, 'nod'))).toBe('m05')
    expect(show.read(3, grid(6), 0.5, 0, 'nod').clip).toBe('nod')
  })
  it('settles without a tempo and never invents a beat in silence', () => {
    const show = new Show()
    expect(key(show.read(0, none, 0, 0, 'auto'))).toBe('base')
    expect(key(show.read(0.1, none, 0.8, 0.8, 'auto'))).not.toBe('base')
    expect(key(show.read(0.6, none, 0, 0, 'auto'))).toBe('base')
    expect(show.read(1, grid(2), 0, 0, 'auto').clip).toBe('idle')
    show.read(1.5, grid(3), 0.9, 0.8, 'auto')
    expect(key(show.read(2, none, 0.8, 0, 'auto'))).toBe('nod')
    expect(show.read(2.5, none, 0, 0, 'auto').clip).toBe('idle')
    expect(key(show.read(6, none, 0, 0, 'auto'))).toBe('base')
  })
  it('follows audio time through dropped frames, phase correction, a seek and a new lock', () => {
    const show = new Show()
    show.read(0, grid(0), 0.8, 0, 'mix')
    expect(key(show.read(1, grid(2), 0.9, 0, 'mix'))).toBe('m05')
    const corrected = show.read(1.01, grid(32.76), 0.7, 0, 'mix')
    expect(corrected.beat).toBeGreaterThan(2)
    expect(corrected.beat).toBeLessThan(2.03)
    expect(key(show.read(0.125, none, 0, 0, 'mix'))).toBe('base')
    expect(key(show.read(0.35, grid(0.7), 0.7, 0.9, 'mix'))).toBe('base')
    expect(key(show.read(1, grid(2), 0.7, 0, 'mix'))).toBe('m03')
  })
  it('varies sustained automatic gestures and responds to a change in intensity', () => {
    const show = new Show()
    const at = (i: number, energy: number) => show.read(i / 2, grid(i), energy, 0.4, 'auto').clip
    expect([0, 2, 4, 6, 8].map((i) => at(i, 0.92))).toEqual(['nod', 'sway', 'sway', 'scratch', 'wings'])
    expect(at(10, 0.44)).toBe('wings')
    expect(at(12, 0.44)).toBe('mix')
    expect(at(16, 0.44)).toBe('left')
    expect(at(18, 0.44)).toBe('listen')
  })
})
