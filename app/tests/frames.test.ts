import { describe, expect, it } from 'vitest'
import { characters } from '../src/frames/characters'
import { clips } from '../src/frames/score'
import { order, frameCount, pose, rehearsal, Show } from '../src/frames/hd'

const packs = [
  { id: 'chatgpt', pngCount: 5 },
  { id: 'gemini', pngCount: 8 },
  { id: 'deepseek', pngCount: 1 },
].map(({ id, pngCount }) => ({ ...characters.find((c) => c.id === id)!, pngCount }))

describe('whole-frame playback', () => {
  it.each(packs)('loops $name with one neutral handoff and no unused drawings', (pack) => {
    expect(pack.sequence).toEqual(order)
    expect(pack.sequence).toHaveLength(16)
    const used = new Set()
    let beats = 0
    for (const clip of pack.sequence) {
      expect(rehearsal(beats, 'auto', pack.sequence)).toMatchObject({ clip, frame: 0 })
      const cells = Array.from({ length: frameCount(clip) }, (_, i) => pose(clip, i))
      expect(cells[0]).toBe('base')
      expect(cells.at(-1)).toBe('base')
      cells.forEach((key) => used.add(key))
      beats += clips[clip].beats
    }
    expect(used).toEqual(new Set(Object.keys(pack.frames)))
    expect(used.size).toBe(127)
    expect(beats).toBe(56)
    expect(pack.sequence.reduce((sum, clip) => sum + frameCount(clip), 0)).toBe(334)
    expect(rehearsal(beats, 'auto', pack.sequence)).toEqual(rehearsal(0, 'auto', pack.sequence))
  })

  it.each(packs)('spaces out $name audience gestures and scratches in strong music', (pack) => {
    const show = new Show(0, pack.sequence)
    const seen: string[] = []
    const records = ['left', 'scratch', 'duet']
    const audience = ['wings', 'peace', 'wave', 'cheer']
    for (let i = 0; i < 96; i++) {
      const d = show.read(i / 2, { bpm: 120, phase: 0, confidence: 1 }, 0.9, 1, 'auto', 48 - i / 2)
      if (d.beat !== 0) continue
      if (records.includes(d.clip)) expect(records).not.toContain(seen.at(-1))
      if (audience.includes(d.clip))
        expect(seen.slice(-3).some((clip) => audience.includes(clip))).toBe(false)
      seen.push(d.clip)
    }
    expect(seen.at(-1)).toBe('bow')
    expect(seen.filter((clip) => clip === 'bow')).toHaveLength(1)
    expect(new Set(seen)).toEqual(
      new Set(pack.sequence.filter((clip) => clip !== 'idle' && clip !== 'dream')),
    )
  })

  it('uses the neutral motion for quiet beats in a short set without a dream clip', () => {
    const show = new Show(0, ['idle', 'listen', 'mix', 'nod'])
    const quiet = new Set()
    const loud = new Set()
    for (let i = 0; i < 48; i++) {
      const beat = { bpm: 120, phase: 0, confidence: 1 }
      const d = show.read(i / 2, beat, i < 24 ? 0.3 : 0.8, 1, 'auto', 24 - i / 2)
      if (i < 24) quiet.add(d.clip)
      if (i >= 28) loud.add(d.clip)
    }
    expect(quiet).toEqual(new Set(['idle', 'nod', 'listen', 'mix']))
    expect(loud).toEqual(new Set(['nod', 'listen', 'mix']))
  })

  it.each(packs)('assigns exactly one original to each $name drawing', (pack) => {
    const files = Object.values(pack.frames).map((g) => g.file)
    expect(new Set(files).size).toBe(127)
    expect(files.filter((file) => file.endsWith('.png'))).toHaveLength(pack.pngCount)
    expect(files.filter((file) => file.endsWith('.webp'))).toHaveLength(127 - pack.pngCount)
  })

  it.each([90, 120, 150])('displays all 334 positions at 60 Hz and %d BPM', (bpm) => {
    let count = 0
    for (const clip of order) {
      const seen = new Set<number>()
      const length = clips[clip].beats
      for (let i = 0; i < (length * 3600) / bpm; i++) {
        seen.add(rehearsal((i * bpm) / 3600, clip).frame)
      }
      expect([...seen]).toEqual(Array.from({ length: frameCount(clip) }, (_, i) => i))
      expect(rehearsal(length, clip).frame).toBe(0)
      count += seen.size
    }
    expect(count).toBe(334)
  })
})

describe('a character with only neutral and nod drawings', () => {
  const supported = ['idle', 'nod'] as const

  it('loops only its own six beats in rehearsal', () => {
    expect([0, 4, 5, 6, 10].map((t) => rehearsal(t, 'auto', supported).clip)).toEqual([
      'idle',
      'nod',
      'nod',
      'idle',
      'nod',
    ])
  })

  it('uses both gestures in music, without borrowing audience or finale frames', () => {
    const show = new Show(0, supported)
    const seen = new Set()
    for (let i = 0; i < 120; i++) {
      const t = i / 4
      const beat = { bpm: 120, phase: (t * 2) % 1, confidence: 1 }
      seen.add(show.read(t, beat, 0.9, 1, 'auto', 30 - t).clip)
    }
    expect(seen).toEqual(new Set(['idle', 'nod']))
  })
})

it('can preview a standalone audience gesture without any other moves', () => {
  const show = new Show(0, ['wave'])
  const beat = { bpm: 120, phase: 0, confidence: 1 }
  for (let i = 0; i < 16; i++) {
    const d = show.read(i / 2, beat, 0.35, 1, 'auto')
    expect(d.clip).toBe('wave')
    expect(d.frame).toBe(rehearsal(i, 'wave').frame)
  }
})

it('keeps the hand on the record until a full headphone gesture can start', () => {
  const show = new Show(0, ['listen'])
  const searching = { bpm: null, phase: null, confidence: 0 }
  for (const t of [0, 0.1, 0.2, 0.5]) {
    const d = show.read(t, searching, 0.7, t % 0.5 === 0 ? 1 : 0, 'auto')
    expect(pose(d.clip, d.frame)).toBe('base')
  }
  const locked = { bpm: 120, phase: 0, confidence: 1 }
  for (const i of [0, 1, 2, 3, 4]) {
    const d = show.read(1 + i / 2, locked, 0.7, 1, 'auto')
    expect(d.frame).toBe(rehearsal(i, 'listen').frame)
  }
})

it('can perform a one-action set before lock, during playback and after silence', () => {
  const show = new Show(0, ['nod'])
  const heard = { bpm: 120, phase: 0, confidence: 1 }
  const quiet = { bpm: null, phase: null, confidence: 0 }
  expect(show.read(0, quiet, 0, 0, 'auto')).toEqual({ clip: 'nod', frame: 0, beat: 0 })
  for (let i = 0; i < 24; i++) {
    const drawing = show.read(0.5 + i / 2, heard, 0.7, 1, 'auto', 12 - i / 2)
    expect(drawing.clip).toBe('nod')
    expect(drawing.frame).toBe(i % 2 ? 7 : 0)
  }
  expect(show.read(20, quiet, 0, 0, 'auto').clip).toBe('nod')
})
