import { it, expect } from 'vitest'
import { SpectrumPulse } from '../src/stage/atmosphere'

it('keeps a brief spectrum peak and lets the next weak hit stay weak', () => {
  const pulse = new SpectrumPulse()
  pulse.sample(2, 0.9)
  pulse.sample(2.015, 0)
  const hit = pulse.at(2.02)
  expect(hit).toBeGreaterThan(0.9)
  expect(pulse.at(2.02)).toBe(hit)
  expect(pulse.at(2.15)).toBeLessThan(hit * 0.4)
  expect(pulse.at(2.4)).toBeLessThan(0.06)
  pulse.sample(2.42, 0.29)
  expect(pulse.at(2.43)).toBeGreaterThan(0.15)
  expect(pulse.at(2.43)).toBeLessThan(hit * 0.4)
})

it('never pulses on a clock, and clears an accent on seek or track change', () => {
  const pulse = new SpectrumPulse()
  for (let i = 0; i < 60; i++) {
    pulse.sample(i / 60, 0.02)
    expect(pulse.at(i / 60)).toBe(0)
  }
  pulse.sample(1, 1)
  expect(pulse.at(1)).toBe(1)
  expect(pulse.at(0.9)).toBe(0)
  pulse.reset()
  expect(pulse.at(1.01)).toBe(0)
})

it('keeps the strongest attack when a weaker hit arrives in the same frame', () => {
  const pulse = new SpectrumPulse()
  pulse.sample(7, 0.6)
  pulse.sample(7.01, 0.9)
  pulse.sample(7.02, 0.2)
  expect(pulse.at(7.025)).toBe(1)
  pulse.sample(1, 0.22)
  expect(pulse.at(1)).toBeCloseTo(0.2)
})
