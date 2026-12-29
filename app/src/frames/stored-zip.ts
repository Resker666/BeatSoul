export class PackError extends Error {}

// BeatSoul v1 uses only single-disk ZIP32 STORE, with known lengths and ASCII paths.
// Never inflate data or extract paths to disk. Retain only slices of the original File.
const crcTable = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let i = 0; i < 8; i++) n = (n >>> 1) ^ (n & 1 ? 0xedb88320 : 0)
  return n
})

function crc32(bytes: Uint8Array) {
  let crc = 0xffffffff
  for (let i = 0; i < bytes.length; i++) crc = (crc >>> 8) ^ crcTable[(crc ^ bytes[i]) & 255]
  return ~crc >>> 0
}

function checkSize(file: Blob) {
  if (file.size > 64 * 1024 ** 2) throw new PackError('角色包超过 64 MiB')
}

// pack.py writes character.json first. List a directory without reading all its pictures.
// The complete ZIP and media are still checked when the user selects a character.
export async function readPackManifest(file: Blob) {
  checkSize(file)
  const head = new DataView(await file.slice(0, 44).arrayBuffer())
  if (head.byteLength < 44 || head.getUint32(0, true) !== 0x04034b50)
    throw new PackError('角色包文件头无效')
  const name = new TextDecoder().decode(new Uint8Array(head.buffer, 30))
  if (head.getUint16(26, true) !== 14 || name !== 'character.json')
    return (await readStoredZip(file)).get('character.json')
  const start = 44 + head.getUint16(28, true)
  const length = head.getUint32(18, true)
  if (
    head.getUint16(6, true) & ~0x800 ||
    head.getUint16(8, true) ||
    length !== head.getUint32(22, true) ||
    length > 128 * 1024 ||
    start + length > file.size - 22
  )
    throw new PackError('角色清单格式有误')
  const data = new Uint8Array(await file.slice(start, start + length).arrayBuffer())
  if (crc32(data) !== head.getUint32(14, true)) throw new PackError('角色清单已损坏')
  return data
}

export async function readStoredZip(file: Blob) {
  checkSize(file)
  const data = new DataView(await file.arrayBuffer())
  const u16 = (i: number) => data.getUint16(i, true)
  const u32 = (i: number) => data.getUint32(i, true)
  const bytes = (i: number, length: number) => new Uint8Array(data.buffer, i, length)
  const end = data.byteLength - 22
  const invalid = new PackError('角色包损坏或未使用 ZIP STORE 格式')
  if (end < 0 || u32(end) !== 0x06054b50 || u32(end + 4) || u16(end + 20)) throw invalid
  const count = u16(end + 10)
  const directory = u32(end + 16)
  if (count < 3 || count > 160 || count !== u16(end + 8) || directory + u32(end + 12) !== end)
    throw invalid

  const files = new Map<string, Uint8Array>()
  const decode = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true })
  let local = 0
  let central = directory
  for (let i = 0; i < count; i++) {
    if (
      central + 46 > end ||
      u32(central) !== 0x02014b50 ||
      local + 30 > directory ||
      u32(local) !== 0x04034b50
    )
      throw invalid
    const length = u16(central + 28)
    const size = u32(central + 20)
    const start = local + 30 + length + u16(local + 28)
    if (
      length > 96 ||
      start + size > directory ||
      central + 46 + length > end ||
      u32(central + 42) !== local ||
      u16(central + 34) ||
      u16(central + 8) & ~0x800 ||
      u16(central + 10) ||
      u32(central + 24) !== size
    )
      throw invalid
    // Flags, method, timestamp, CRC, sizes and name length must agree.
    for (let j = 0; j < 22; j++)
      if (data.getUint8(local + 6 + j) !== data.getUint8(central + 8 + j)) throw invalid
    const name = decode.decode(bytes(central + 46, length))
    if (
      name !== decode.decode(bytes(local + 30, length)) ||
      files.has(name) ||
      !/^(character\.json|(frames|stages)\/[\w-]+\.webp)$/.test(name) ||
      (name === 'character.json' && size > 128 * 1024)
    )
      throw invalid
    const body = bytes(start, size)
    if (crc32(body) !== u32(central + 16)) throw invalid
    files.set(name, body)
    local = start + size
    central += 46 + length + u16(central + 30) + u16(central + 32)
  }
  if (local !== directory || central !== end) throw invalid
  return files
}
