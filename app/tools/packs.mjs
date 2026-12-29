import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'

// Dev and release builds start from the same validated source manifests.
const root = resolve(import.meta.dirname, '../public/characters')
export const packs = []
for (const entry of readdirSync(root, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue
  const id = entry.name
  const manifest = resolve(root, id, 'character.json')
  if (!/^[a-z0-9-]+$/.test(id)) throw new Error('Invalid character folder: ' + id)
  const pack = JSON.parse(readFileSync(manifest, 'utf8'))
  if (!/^stages\/[\w-]+\.(webp|png)$/.test(pack.background)) throw new Error('Invalid stage for ' + id)
  const drawings = new Set()
  for (const { file } of Object.values(pack.frames)) {
    if (!/^frames\/[\w-]+\.(webp|png)$/.test(file) || drawings.has(file))
      throw new Error('Invalid or duplicate drawing for ' + id + ': ' + file)
    drawings.add(file)
  }
  packs.push({ ...pack, id })
}
packs.sort((a, b) => a.id.localeCompare(b.id))

// Keep the full catalogue for development and tests. Only the default travels with the player.
export const builtin = packs.find((pack) => pack.id === 'chatgpt')
if (!builtin) throw new Error('Missing default character: chatgpt')
