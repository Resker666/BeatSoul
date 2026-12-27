import { describe, expect, it } from 'vitest'
import { Analyzer } from '../src/audio/analysis'

const silence = () => new Float32Array(1024).fill(-Infinity)

describe('Analyzer', () => {
  it('keeps silence and invalid FFT bins silent, with no fictitious attacks', () => {
    const bins = silence()
    bins[8] = NaN
    bins[33] = Infinity
    bins[44] = -105
    const result = new Analyzer(48000, 2048).analyze(bins, 0)
    expect(result).toMatchObject({ energy: 0, onset: 0 })
    expect(result.spectrum).toEqual(new Float32Array(64))
  })

  it.each([
    [48000, 4, 0.994], // 93.75 Hz
    [96000, 4, 0.795], // 187.5 Hz
    [44100, 85, 0.795], // 1830 Hz
    [48000, 90, 0.447], // 2109 Hz
  ] as const)('weights a -18 dB attack at %i Hz sample rate, bin %i', (rate, bin, expected) => {
    const bins = silence()
    bins[bin] = -18
    const result = new Analyzer(rate, 2048).analyze(bins, 0)
    expect(result.onset).toBeCloseTo(expected, 2)
    expect(result.energy).toBeGreaterThan(0.5)
    expect(Math.max(...result.spectrum)).toBeGreaterThan(0.5)
    expect(result.spectrum.every((value) => value >= 0 && value <= 1)).toBe(true)
  })

  it('retains dynamics while smoothing decay and detecting only a rising transient', () => {
    const analyzer = new Analyzer(48000, 2048)
    const bins = silence()
    bins[4] = -48
    const quiet = analyzer.analyze(bins, 0)
    bins[4] = -14
    const attack = analyzer.analyze(bins, 0.04)
    expect(attack.energy).toBeGreaterThan(quiet.energy + 0.2)
    expect(attack.onset).toBeGreaterThan(0.5)
    expect(analyzer.analyze(bins, 0.06).onset).toBe(0)
    const release = analyzer.analyze(silence(), 0.08)
    expect(release.onset).toBe(0)
    expect(release.energy).toBeGreaterThan(0)
    expect(release.energy).toBeLessThan(attack.energy)
    expect(analyzer.analyze(silence(), 1).energy).toBeLessThan(0.01)
  })

  it('shows short, isolated drum attacks distinctly without leaving a long visual trail', () => {
    const meter = new Analyzer(48000, 2048)
    const kick = silence()
    kick[4] = -21
    meter.analyze(silence(), 0)
    const peak = meter.analyze(kick, 0.017)
    const gap = meter.analyze(silence(), 0.167)
    expect(Math.max(...peak.spectrum)).toBeGreaterThan(0.64)
    expect(Math.max(...gap.spectrum)).toBeLessThan(0.14)
    expect(gap.energy).toBeGreaterThan(0.1)
    expect(meter.analyze(silence(), 1).spectrum.every((v) => v < 0.001)).toBe(true)
  })

  it('detects a quieter snare above a strong sustained bass note', () => {
    const analyzer = new Analyzer(44100, 2048)
    const bins = silence()
    analyzer.analyze(bins, 0)
    bins[4] = -16
    analyzer.analyze(bins, 0.02)
    analyzer.analyze(bins, 0.3)
    bins[23] = -35
    bins[139] = -40
    expect(analyzer.analyze(bins, 0.52).onset).toBeGreaterThan(0.5)
  })

  it('clears smoothed energy, visual bars and onset history after a seek', () => {
    const analyzer = new Analyzer(44100, 2048)
    analyzer.analyze(new Float32Array(1024).fill(-28), 25)
    analyzer.reset()
    const result = analyzer.analyze(silence(), 3)
    expect(result.energy).toBe(0)
    expect(result.onset).toBe(0)
    expect(Math.max(...result.spectrum)).toBe(0)
  })
})
