import { describe, expect, it } from 'vitest'
import { characters } from '../src/frames/characters'
import { validatePack } from '../src/frames/character-pack'

const gemini = characters.find((c) => c.id === 'gemini')!
function sample() {
  const { sequence: _, ...manifest } = structuredClone(gemini)
  return { ...manifest, formatVersion: 1, version: '1.0.0' }
}

describe('portable character manifest', () => {
  it('accepts all built-in drawings, including portraits cropped beyond the canvas', () => {
    for (const character of characters) {
      const pack = validatePack({ ...character, formatVersion: 1, version: '1.0.0' })
      expect(pack.sequence).toEqual(character.sequence)
    }
  })

  it('derives the actual sequence from the supported subset', () => {
    const pack = sample()
    const keys = ['base', 'n01', 'n05', 'c01', 'c02']
    pack.actions = { idle: pack.actions.idle }
    pack.frames = Object.fromEntries(keys.map((key) => [key, pack.frames[key]]))
    expect(validatePack(pack).sequence).toEqual(['idle'])
  })

  it.each([
    { formatVersion: 2 },
    { id: '../gemini' },
    { version: '' },
    { background: 'https://example.org/moonlit.webp' },
    { colors: { ...gemini.colors, accent: 'red' } },
    { size: [99999, 99999] },
    { actions: {} },
    { actions: { unknown: gemini.actions.idle } },
    { actions: { idle: { label: 'idle', portrait: ['base', 0, 0, 0] } } },
    { frames: {} },
  ])('rejects invalid metadata %#', (fields) => {
    expect(() => validatePack({ ...sample(), ...fields })).toThrow()
  })

  it.each([
    { left: 1500 },
    { floor: -1 },
    { file: 'frames/../image.webp' },
    { file: 'frames/n01.webp' },
  ])('rejects invalid anchors and paths %#', (fields) => {
    const pack = sample()
    Object.assign(pack.frames.base, fields)
    expect(() => validatePack(pack)).toThrow()
  })
})
