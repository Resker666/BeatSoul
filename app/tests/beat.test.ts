import { describe, expect, it } from 'vitest'
import { Analyzer } from '../src/audio/analysis'
import { BeatTracker } from '../src/beat/tracker'

function median(data: number[]) {
  const sorted = [...data].sort((a, b) => a - b)
  return sorted[Math.floor(data.length / 2)]
}

describe('automatic beat tracking', () => {
  it.each([90, 120, 150])('tracks %i BPM with variable frame times and weaker subdivisions', (bpm) => {
    const tracker = new BeatTracker()
    const analyzer = new Analyzer(48000, 2048)
    const bins = new Float32Array(1024)
    const period = 60 / bpm
    const start = 0.157
    const frameMs = [16, 17, 22, 14, 19, 32, 21, 17, 13, 43]
    const estimates: number[] = []
    const phaseErrors: number[] = []
    let lastPhase: number | null = null

    for (let frame = 0, time = 0; time < 18; time += frameMs[frame++ % frameMs.length] / 1000) {
      // Synthetic FFT frames. A 94 Hz kick and softer hi-hat on the offbeat.
      bins.fill(-Infinity)
      const elapsed = (time - start) % period
      if (elapsed >= 0 && elapsed < 0.06) bins[4] = -20
      if (elapsed >= period / 2 && elapsed < period / 2 + 0.05) bins[240] = -23
      const beat = tracker.update(time, analyzer.analyze(bins, time).onset)
      if (time >= 6) {
        expect(beat.confidence).toBeGreaterThan(0.55)
        expect(beat.phase).toBeGreaterThanOrEqual(0)
        expect(beat.phase).toBeLessThan(1)
        estimates.push(beat.bpm!)
        if (lastPhase !== null) {
          // Only a beat boundary can wrap phase during these short frames.
          const advance = (beat.phase! - lastPhase + 1) % 1
          expect(advance).toBeLessThan(0.25)
          if (beat.phase! < lastPhase) phaseErrors.push(1000 * Math.min(elapsed, period - elapsed))
        }
      }
      lastPhase = beat.phase
    }

    expect(Math.abs(phaseErrors.length - 12 / period)).toBeLessThanOrEqual(1)
    const maxError = Math.max(...estimates.map((estimate) => Math.abs(estimate - bpm)))
    console.info(
      `${bpm} BPM: median ${median(estimates).toFixed(2)}, max error ${maxError.toFixed(2)} BPM, median beat offset ${median(phaseErrors).toFixed(1)} ms`,
    )
    expect(maxError).toBeLessThanOrEqual(3)
    expect(median(phaseErrors)).toBeLessThanOrEqual(80)
  })

  it('keeps a swung backbeat when some offbeat kicks are louder than snares', () => {
    const tracker = new BeatTracker()
    let correct = 0
    for (let bar = 0; bar < 10; bar++) {
      const pattern = [
        [0, 0.94],
        [0.55, 0.26],
        [1.022, 0.47],
        [1.54, bar % 2 ? 0.33 : 0.89],
        [2, 0.93],
        [2.54, 0.29],
        [3.023, 0.45],
        [3.54, bar % 2 ? 0.86 : 0.31],
      ]
      for (const [offset, power] of pattern) {
        const t = ((bar * 4 + offset) * 60) / 90
        tracker.update(t, power)
        const b = tracker.update(t + 0.08, 0)
        if (bar >= 2 && Math.abs((b.bpm ?? 0) - 90) < 3) correct++
      }
    }
    expect(correct).toBeGreaterThan(55)
  })

  it('keeps a true fast pulse when all beats are equally weighted', () => {
    const tracker = new BeatTracker()
    for (let i = 0; i < 40; i++) tracker.update(i / 3, 0.8)
    expect(tracker.update(13.1, 0).bpm).toBeCloseTo(180)
  })

  it('keeps multi-frame attacks at full tempo despite alternating weak fronts', () => {
    const tracker = new BeatTracker()
    for (let i = 0; i < 16; i++) {
      tracker.update(i * 0.4, i % 2 ? 0.22 : 0.91)
      tracker.update(i * 0.4 + 0.017, 0.94)
      tracker.update(i * 0.4 + 0.034, 0)
    }
    const beat = tracker.update(6.2, 0)
    expect(beat.bpm).toBeCloseTo(150)
    expect(beat.confidence).toBeGreaterThan(0.7)
  })

  it('keeps octave changes on actual beats when drums return at double tempo', () => {
    const tracker = new BeatTracker()
    for (let i = 0; i < 8; i++) tracker.update(i, 1)
    expect(tracker.update(7.25, 0).bpm).toBeCloseTo(60)
    for (let i = 0; i <= 24; i++) {
      const beat = tracker.update(7.5 + i / 2, 1)
      if (beat.bpm) expect(Math.min(Math.abs(beat.bpm - 60), Math.abs(beat.bpm - 120))).toBeLessThan(3)
    }
    expect(tracker.update(19.6, 0).bpm).toBeCloseTo(120)
  })

  it('rejects sustained noise and irregular candidates as reliable tempos', () => {
    const tracker = new BeatTracker()
    for (let i = 0; i < 500; i++) tracker.update(i / 60, 0.8)
    expect(tracker.update(8.4, 0).bpm).toBeNull()
    tracker.reset()
    const hits = [0, 0.35, 1.25, 1.71, 2.32, 3.25, 3.47, 3.84, 4.69, 5.21, 5.99, 6.39]
    for (const time of hits) tracker.update(time, 1)
    expect(tracker.update(6.4, 0).confidence).toBeLessThan(0.5)
  })

  it('debounces echoes, freezes on pause, expires on silence and clears on reset', () => {
    const tracker = new BeatTracker()
    for (let i = 0; i <= 480; i++) {
      tracker.update(i / 60, i % 30 === 0 ? 1 : i % 30 === 5 ? 0.72 : 0)
    }
    const beat = tracker.update(8, 0)
    expect(beat.bpm).toBeCloseTo(120)
    expect(tracker.update(8, 1)).toEqual(beat)
    expect(tracker.update(8.25, 0).phase).toBeCloseTo(0.5)
    for (let i = 496; i < 720; i++) tracker.update(i / 60, 0)
    expect(tracker.update(12, 0)).toMatchObject({ confidence: 0, bpm: null, phase: null })
    for (let i = 0; i < 10; i++) tracker.update(13 + i / 2, 1)
    expect(tracker.update(18, 0).bpm).toBeCloseTo(120)
    tracker.reset()
    expect(tracker.update(73, 1).bpm).toBeNull()
  })

  it('drops the previous tempo and phase when the playhead jumps backward', () => {
    const tracker = new BeatTracker()
    for (let i = 0; i < 12; i++) tracker.update(10 + i / 2, 1)
    expect(tracker.update(15.75, 0).bpm).toBeCloseTo(120)
    expect(tracker.update(2, 1)).toMatchObject({ bpm: null, phase: null, confidence: 0 })
    for (let i = 1; i < 12; i++) tracker.update(2 + i * 0.4, 1)
    expect(tracker.update(6.6, 0).bpm).toBeCloseTo(150)
  })
})
