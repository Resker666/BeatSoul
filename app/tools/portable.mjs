import { copyFile, mkdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { build } from 'vite'
import { packs } from './packs.mjs'

if (process.argv.length > 2) {
  throw new Error('Run npm --prefix app run build without options to create release/BeatSoul.html')
}

const appDir = resolve(import.meta.dirname, '..')
const publicDir = resolve(appDir, 'public')
const distDir = resolve(appDir, 'dist')
const releaseDir = resolve(appDir, '..', 'release')

const files = new Set(['music/tidal.mp3', 'music/orbit.mp3', ...packs.map((pack) => pack.background)])
for (const { id, frames } of packs) {
  for (const { file } of Object.values(frames)) files.add(`characters/${id}/${file}`)
}

const { output } = await build({ root: appDir, build: { copyPublicDir: false } })
const page = output.find((item) => item.fileName === 'index.html')
const scripts = output.filter((item) => item.type === 'chunk')
const styles = output.filter((item) => item.fileName.endsWith('.css'))
if (!page || scripts.length !== 1 || styles.length !== 1 || scripts[0].imports.length) {
  throw new Error('A standalone release requires one page, one script and one stylesheet')
}
const [script] = scripts
const [style] = styles
const scriptTag = /<script\b[^>]*\bsrc="[^"]+"[^>]*><\/script>/i
const styleTag = /<link\b[^>]*\brel="stylesheet"[^>]*>/i
const html = String(page.source)
if (
  !html.match(scriptTag)?.[0].includes(script.fileName) ||
  !html.match(styleTag)?.[0].includes(style.fileName) ||
  !html.includes('./mark.svg')
) {
  throw new Error('Missing script, stylesheet or icon in the built page')
}

// Copy registered media verbatim. The WebP frames are already encoded.
for (const file of ['mark.svg', ...files]) {
  const dest = resolve(distDir, file)
  await mkdir(dirname(dest), { recursive: true })
  await copyFile(resolve(publicDir, file), dest)
}

const mark = await readFile(resolve(distDir, 'mark.svg'), 'base64')
const pageHtml = html
  .replaceAll('./mark.svg', 'data:image/svg+xml;base64,' + mark)
  .replace(styleTag, () => '<style>' + style.source + '</style>')
  .replace(
    scriptTag,
    () => '<script type="module">' + script.code.replace(/<\/script/gi, '<\\/script') + '</script>',
  )

// Keep future packs independent of the JavaScript string length limit.
// Stream one inert script per file, so neither Node nor the player joins them.
async function* standalone() {
  const end = pageHtml.lastIndexOf('</body>')
  if (end < 0) throw new Error('Missing closing body tag')
  yield pageHtml.slice(0, end)
  for (const file of files) {
    const data = await readFile(resolve(distDir, file), 'base64')
    yield `<script id="packed:${file}" type="application/octet-stream">${data}</script>\n`
  }
  yield pageHtml.slice(end)
}

// Keep the last working player in place if packing fails.
const target = resolve(releaseDir, 'BeatSoul.html')
const temporary = resolve(appDir, '.local', `BeatSoul.${process.pid}.tmp`)
await mkdir(dirname(temporary), { recursive: true })
await mkdir(releaseDir, { recursive: true })
try {
  await writeFile(temporary, standalone())
  await rename(temporary, target)
} finally {
  await rm(temporary, { force: true })
}
console.log(target, ((await stat(target)).size / 1024 / 1024).toFixed(2) + ' MiB')
