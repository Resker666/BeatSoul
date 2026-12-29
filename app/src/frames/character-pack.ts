import { prepareCharacter, type Manifest } from './characters'
import { PackError, readStoredZip } from './stored-zip'
export { PackError }

const text = (s: unknown): s is string =>
  typeof s === 'string' && s.trim().length > 0 && s.length <= 48 && !/[\u0000-\u001f]/.test(s)
const integer = (n: number, min: number, max: number) => Number.isInteger(n) && n >= min && n <= max

export function validatePack(raw: unknown) {
  const data = raw as Manifest & { formatVersion: number; version: string }
  if (data?.formatVersion !== 1) throw new PackError('不支持此角色包版本')
  const { id, name, title, version, size, background, colors, frames, actions } = data
  const invalid = new PackError('角色清单格式有误')
  if (
    !text(id) ||
    !/^[a-z0-9-]+$/.test(id) ||
    !text(name) ||
    !text(title) ||
    !text(version) ||
    !text(background) ||
    !/^stages\/[\w-]+\.webp$/.test(background) ||
    !Array.isArray(size) ||
    size.length !== 2 ||
    !size.every((n) => integer(n, 1, 2048)) ||
    !colors ||
    ![colors.accent, colors.secondary, colors.highlight].every(
      (c) => text(c) && /^#[0-9a-f]{6}$/i.test(c),
    ) ||
    !frames ||
    !actions ||
    Array.isArray(frames) ||
    Array.isArray(actions)
  )
    throw invalid
  const [width, height] = size
  const paths = new Set<string>()
  for (const [key, frame] of Object.entries(frames)) {
    const { file, left, right, floor } = frame
    if (
      !/^[\w-]+$/.test(key) ||
      typeof file !== 'string' ||
      !/^frames\/[\w-]+\.webp$/.test(file) ||
      paths.has(file) ||
      !integer(left, 0, width - 1) ||
      !integer(right, left + 1, width) ||
      !integer(floor, 1, height)
    )
      throw invalid
    paths.add(file)
  }
  for (const { label, portrait } of Object.values(actions)) {
    if (!text(label) || !Array.isArray(portrait) || portrait.length !== 4) throw invalid
    const [key, x, y, side] = portrait
    // A portrait can include transparent margins above or beside the original canvas.
    if (
      !text(key) ||
      !Object.hasOwn(frames, key) ||
      !integer(side, 1, 4096) ||
      !integer(x, 1 - side, width - 1) ||
      !integer(y, 1 - side, height - 1)
    )
      throw invalid
  }
  return prepareCharacter(data)
}

// Bound the actual static WebP dimensions before handing anything to the image decoder.
function checkImage(bytes: Uint8Array, size?: [number, number]) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const u32 = (i: number) => view.getUint32(i, true)
  const tag = (i: number) => String.fromCharCode(...bytes.subarray(i, i + 4))
  const invalid = new PackError('角色包中的 WebP 图片无效或尺寸超限')
  if (tag(0) !== 'RIFF' || u32(4) + 8 !== bytes.length || tag(8) !== 'WEBP') throw invalid
  let canvas: number[] | undefined
  let found = false
  let i = 12
  while (i + 8 <= bytes.length) {
    const kind = tag(i)
    const length = u32(i + 4)
    i += 8
    if (i + length > bytes.length) throw invalid
    if (kind === 'VP8X') {
      if (i !== 20 || length !== 10 || bytes[i] & 2) throw invalid
      canvas = [1 + (u32(i + 4) & 0xffffff), 1 + (u32(i + 6) >>> 8)]
    } else if (kind === 'VP8 ' || kind === 'VP8L') {
      if (found || length < (kind === 'VP8 ' ? 10 : 5)) throw invalid
      const bits = kind === 'VP8 ' ? u32(i + 6) : u32(i + 1)
      const w = kind === 'VP8 ' ? bits & 0x3fff : 1 + (bits & 0x3fff)
      const h = kind === 'VP8 ' ? (bits >>> 16) & 0x3fff : 1 + ((bits >>> 14) & 0x3fff)
      if (
        !w ||
        !h ||
        w > 4096 ||
        h > 4096 ||
        w * h > 8388608 ||
        (canvas && (canvas[0] !== w || canvas[1] !== h)) ||
        (size && (Math.abs(w - size[0]) > 1 || Math.abs(h - size[1]) > 1))
      )
        throw invalid
      found = true
    } else if (kind === 'ANIM' || kind === 'ANMF') throw invalid
    i += length + (length & 1)
  }
  if (!found || i !== bytes.length) throw invalid
}

export function parseManifest(manifest: Uint8Array | undefined) {
  if (!manifest) throw new PackError('角色包缺少清单')
  return validatePack(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(manifest)))
}

export async function readCharacterPack(file: File) {
  const entries = await readStoredZip(file)
  const character = parseManifest(entries.get('character.json'))
  const images = new Map<string, Blob>()
  function add(path: string, size?: [number, number]) {
    const data = entries.get(path)
    if (!data) throw new PackError('角色包缺少图片 ' + path)
    checkImage(data, size)
    images.set(path, file.slice(data.byteOffset, data.byteOffset + data.length, 'image/webp'))
  }
  add(character.background)
  for (const frame of Object.values(character.frames)) add(frame.file, character.size)
  if (entries.size !== images.size + 1) throw new PackError('角色包包含未登记的文件')
  return { character, images }
}
