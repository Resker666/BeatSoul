import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'

// Use the same registration and asset list in the dev server and the portable build.
const root = resolve(import.meta.dirname, '../public/characters')
export const packs = []
export const media = new Set()
for (const entry of readdirSync(root, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue
  const id = entry.name
  const manifest = resolve(root, id, 'character.json')
  if (!/^[a-z0-9-]+$/.test(id)) throw new Error('Invalid character folder: ' + id)
  const pack = JSON.parse(readFileSync(manifest, 'utf8'))
  if (!/^stages\/[\w-]+\.(webp|png)$/.test(pack.background)) throw new Error('Invalid stage for ' + id)
  media.add(pack.background)
  for (const { file } of Object.values(pack.frames)) {
    const path = 'characters/' + id + '/' + file
    if (!/^frames\/[\w-]+\.(webp|png)$/.test(file) || media.has(path))
      throw new Error('Invalid or duplicate drawing for ' + id + ': ' + file)
    media.add(path)
  }
  packs.push({ ...pack, id })
}
if (!packs.length) throw new Error('No character packs found')
packs.sort((a, b) => a.id.localeCompare(b.id))
