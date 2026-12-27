import { describe, expect, it } from 'vitest'
import { characters } from '../src/frames/characters'
import { clips, type Clip } from '../src/frames/score'
import { drawing, frameCount, frameStart, order, pose, rehearsal, Show } from '../src/frames/hd'

const guides = characters.find((c) => c.id === 'chatgpt')!.frames

const beat = (n: number, bpm = 120) => ({
  bpm,
  phase: n % 1,
  confidence: 1,
})
function poseAt(clip: Clip, time: number) {
  const d = drawing(clip, time)
  return pose(d.clip, d.frame)
}

describe('extended white dragon choreography', () => {
  it('hands off through the same full illustration over fifty-six beats', () => {
    expect(order.map((key) => clips[key].id)).toEqual(
      Array.from({ length: 16 }, (_, i) => String(i + 1).padStart(2, '0')),
    )
    let at = 0
    for (const name of order) {
      expect(rehearsal(at, 'auto')).toMatchObject({ clip: name, frame: 0 })
      expect(pose(name, 0)).toBe('base')
      expect(pose(name, frameCount(name) - 1)).toBe('base')
      for (let i = 1; i < frameCount(name); i++) {
        const t = frameStart(name, i)
        expect(t).toBeGreaterThan(frameStart(name, i - 1))
        expect(t).toBeLessThan(clips[name].beats)
        expect(rehearsal(at + t, 'auto')).toMatchObject({ clip: name, frame: i })
      }
      at += clips[name].beats
    }
    expect(at).toBe(56)
    expect(rehearsal(at, 'auto')).toEqual(rehearsal(0, 'auto'))
  })
  it('touches the cup on the second beat, leans in, then lets go', () => {
    expect([1, 1.5, 2, 3].map((t) => poseAt('listen', t))).toEqual(['e07', 'e08', 'e12', 'e06'])
    expect(poseAt('listen', 0.99)).not.toBe('e07')
    expect(clipChangesAt('listen', 'scratch')).toBe(4)
    expect(clipChangesAt('scratch', 'cheer')).toBe(2)
    expect(clipChangesAt('cheer', 'mix')).toBe(4)
  })
  it('pulls back the right record on the beat and accents a cheer with a wink', () => {
    expect([0.38, 1, 1.56].map((t) => poseAt('scratch', t))).toEqual(['s01', 's04', 's01'])
    expect([1, 2, 3].map((t) => poseAt('cheer', t))).toEqual(['h05', 'h06', 'h02'])
  })
  it('keeps hands on the cups during the nod and opens the V before the wink', () => {
    expect([1, 1.5, 2, 2.4].map((t) => poseAt('monitor', t))).toEqual(['d09', 'd14', 'd11', 'd14'])
    expect([1, 1.85, 2, 2.5].map((t) => poseAt('peace', t))).toEqual(['p07', 'p08', 'p09', 'p07'])
    expect([0.5, 1, 1.5].map((t) => poseAt('duet', t))).toEqual(['b08', 'b07', 'b08'])
    expect(clipChangesAt('monitor', 'duet')).toBe(4)
    expect(clipChangesAt('duet', 'peace')).toBe(2)
    expect(clipChangesAt('peace', 'nod')).toBe(4)
  })
  it('uses exactly the full set of registered originals', () => {
    const ids = new Set(
      order.flatMap((clip) => Array.from({ length: frameCount(clip) }, (_, i) => pose(clip, i))),
    )
    expect(ids.size).toBe(127)
    expect(order.map(frameCount)).toEqual([
      13, 27, 25, 13, 15, 15, 17, 25, 15, 23, 23, 27, 23, 27, 27, 19,
    ])
    expect(ids).toEqual(new Set(Object.keys(guides)))
  })
  it('keeps a quiet passage focused on listening and mixing', () => {
    const show = new Show()
    const choices = new Set<Clip>()
    for (let i = 0; i < 32; i++) {
      const d = show.read(i / 2, beat(i), 0.35, 0.45, 'auto')
      choices.add(d.clip)
    }
    expect(choices).toEqual(new Set(['dream', 'listen', 'mix', 'nod', 'monitor']))
  })
  it('changes transitions during a sustained chorus without repeating a gesture back to back', () => {
    const show = new Show()
    const seen: Clip[] = []
    for (let i = 0; i < 160; i++) {
      const d = show.read(i / 2, beat(i), 0.9, 0.6, 'auto')
      if (d.beat === 0) seen.push(d.clip)
    }
    const strong = order.filter((id) => !['idle', 'bow', 'dream'].includes(id))
    const audience = ['wave', 'peace', 'cheer', 'wings']
    expect(new Set(seen)).toEqual(new Set(strong))
    expect(seen.slice(0, 5)).toEqual(['nod', 'sway', 'scratch', 'wings', 'toss'])
    expect(seen.slice(16, 32)).not.toEqual(seen.slice(0, 16))
    for (const [i, key] of seen.entries()) {
      expect(key).not.toBe(seen[i - 1])
      if (audience.includes(key)) {
        expect(seen.slice(Math.max(0, i - 3), i).some((k) => audience.includes(k))).toBe(false)
      }
      if (['listen', 'monitor'].includes(key)) expect(['listen', 'monitor']).not.toContain(seen[i - 1])
      if (['left', 'scratch', 'duet'].includes(key))
        expect(['left', 'scratch', 'duet']).not.toContain(seen[i - 1])
    }
  })
  it('uses opposite shoulders on alternating beats and lands all new gestures on the grid', () => {
    expect([0, 1, 2, 3].map((t) => poseAt('sway', t))).toEqual(['base', 'r04', 'base', 'a05'])
    for (const [id, t, key] of [
      ['idle', 2, 'c02'],
      ['left', 1, 'l06'],
      ['dream', 2, 'c04'],
      ['toss', 2, 't07'],
      ['wave', 1, 'v07'],
      ['wings', 2, 'w08'],
      ['bow', 2, 'f07'],
    ] as const) {
      expect(poseAt(id, t)).toBe(key)
      expect(poseAt(id, t - 0.001)).not.toBe(key)
    }
    expect(clipChangesAt('idle', 'dream')).toBe(4)
    expect(clipChangesAt('wings', 'idle')).toBe(4)
  })
  it.each([90, 120, 150])(
    'bows once from neutral at the end, including a fading outro at %d BPM',
    (bpm) => {
      for (const fade of [false, true]) {
        const show = new Show(),
          duration = 24
        const sequence: Clip[] = []
        const frames: string[] = []
        let last = 'base'
        for (let i = 0; i <= duration * 60; i++) {
          const time = i / 60
          const quiet = fade && time > duration - 6
          const grid = beat((time * bpm) / 60, bpm)
          const d = show.read(
            time,
            quiet ? { ...grid, confidence: 0 } : grid,
            quiet ? 0 : 0.8,
            0,
            'auto',
            duration - time,
          )
          const key = pose(d.clip, d.frame)
          if (d.clip !== sequence.at(-1)) {
            if (d.clip === 'bow') {
              expect(last).toBe('base')
              expect(time).toBeGreaterThan(duration - 3)
            }
            sequence.push(d.clip)
          }
          if (d.clip === 'bow' && frames.at(-1) !== key) frames.push(key)
          last = key
        }
        expect(sequence.filter((k) => k === 'bow')).toHaveLength(1)
        expect(frames).toEqual(Array.from({ length: frameCount('bow') }, (_, i) => pose('bow', i)))
        expect(last).toBe('base')
        expect(show.read(0, beat(0, bpm), 0.8, 0, 'auto', duration).clip).toBe('nod')
      }
    },
  )
  it('reserves the ending on a late seek, but honors a selection before the bow starts', () => {
    for (const remaining of [3.39, 2.6, 2.2, 1.5]) {
      const show = new Show()
      let apex = 0
      for (let i = 0; i < remaining * 60; i++) {
        const t = 20 - remaining + i / 60
        const d = show.read(t, beat(t * 2), 0.3, 0, 'auto', 20 - t)
        if (pose(d.clip, d.frame) === 'f07') apex++
      }
      expect(apex).toBeGreaterThan(0)
    }
    const show = new Show()
    expect(show.read(17.4, beat(34.8), 0.3, 0, 'auto', 2.6).clip).toBe('idle')
    expect(show.read(17.44, beat(34.88), 0.3, 0, 'sway', 2.56).clip).toBe('sway')
  })
  it('never overrides a fixed action or stages a finale for a very short sample', () => {
    for (const selection of ['auto', 'sway'] as const) {
      const end = selection === 'auto' ? 6 : 12
      const show = new Show()
      for (let i = 0; i < end * 20; i++) {
        const d = show.read(i / 20, beat(i / 10), 0.9, 0, selection, end - i / 20)
        expect(d.clip).not.toBe('bow')
        if (selection === 'sway') expect(d.clip).toBe('sway')
      }
    }
  })
  function clipChangesAt(first: Clip, second: Clip) {
    const show = new Show()
    for (let i = 0; i <= 150; i++) {
      const frame = show.read(i / 60, beat(i / 30), 0.82, 0.6, i < 10 ? first : second)
      if (frame.clip === second) return i / 30
      expect(frame.clip).toBe(first)
    }
    return -1
  }
  it.each([90, 120, 150])('reaches every hand position at %d BPM in live playback', (bpm) => {
    for (const clip of order) {
      const show = new Show()
      const list = new Set<number>()
      for (let i = 0; i < Math.round((3600 * clips[clip].beats) / bpm); i++) {
        const n = (i * bpm) / 3600
        const f = show.read(i / 60, beat(n, bpm), 0.7, 0, clip)
        expect(f.clip).toBe(clip)
        expect(f.frame).toBe(rehearsal(n, clip).frame)
        list.add(f.frame)
      }
      expect(list.size).toBe(frameCount(clip))
    }
  })
})
