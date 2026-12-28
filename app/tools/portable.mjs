import { execFile } from 'node:child_process'
import { copyFile, mkdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises'
import { availableParallelism } from 'node:os'
import { dirname, resolve } from 'node:path'
import { promisify } from 'node:util'
import { build } from 'vite'
import { packs } from './packs.mjs'

if (process.argv.length > 2) {
  throw new Error('Run npm --prefix app run build without options to create release/BeatSoul.html')
}

const appDir = resolve(import.meta.dirname, '..')
const publicDir = resolve(appDir, 'public')
const distDir = resolve(appDir, 'dist')
const releaseDir = resolve(appDir, '..', 'release')

// Only the release manifests point at Q85 files. Dev and tests keep the lossless originals.
const characters = structuredClone(packs)
const shared = ['music/tidal.mp3', 'music/orbit.mp3', ...new Set(packs.map((pack) => pack.background))]
const files = new Set(shared)
const drawings = []
for (const { id, frames } of characters) {
  for (const frame of Object.values(frames)) {
    const source = resolve(publicDir, 'characters', id, frame.file)
    frame.file = frame.file.replace(/\.png$/, '.webp')
    const file = 'characters/' + id + '/' + frame.file
    if (files.has(file)) throw new Error('Duplicate WebP output: ' + file)
    files.add(file)
    drawings.push({ source, file })
  }
}

const { output } = await build({
  root: appDir,
  define: { __CHARACTERS__: JSON.stringify(characters) },
  build: { copyPublicDir: false },
})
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

// Copy only registered media. Encode from public every time, never from a previous release.
for (const file of ['mark.svg', ...shared]) {
  const dest = resolve(distDir, file)
  await mkdir(dirname(dest), { recursive: true })
  await copyFile(resolve(publicDir, file), dest)
}

const run = promisify(execFile)
const total = drawings.length
let done = 0
async function encode() {
  while (drawings.length) {
    const { source, file } = drawings.shift()
    const dest = resolve(distDir, file)
    await mkdir(dirname(dest), { recursive: true })
    try {
      // libwebp defaults to lossless alpha. Keep BGRA input and the original pixel dimensions.
      await run(
        'ffmpeg',
        [
          '-nostdin', '-v', 'error', '-n', '-i', source, '-frames:v', '1',
          '-c:v', 'libwebp', '-lossless', '0', '-compression_level', '6',
          '-quality', '85', '-pix_fmt', 'bgra', dest,
        ],
        { windowsHide: true },
      )
    } catch (cause) {
      drawings.length = 0
      throw new Error('Cannot encode ' + source + '. FFmpeg with libwebp is required.', { cause })
    }
    if (++done % 25 === 0 || done === total) console.log('WebP Q85', done + '/' + total)
  }
}
await Promise.all(Array.from({ length: Math.min(8, availableParallelism()) }, encode))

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
const temporary = target + '.' + process.pid + '.tmp'
await mkdir(releaseDir, { recursive: true })
try {
  await writeFile(temporary, standalone())
  await rename(temporary, target)
} finally {
  await rm(temporary, { force: true })
}
console.log(target, ((await stat(target)).size / 1024 / 1024).toFixed(2) + ' MiB')
