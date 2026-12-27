import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { build } from 'vite'
import { media } from './packs.mjs'

if (process.argv.length > 2) {
  throw new Error('Run npm --prefix app run build without options to create release/BeatSoul.html')
}

// Use exactly the HTML, JS and CSS emitted for the web preview.
const appDir = resolve(import.meta.dirname, '..')
const distDir = resolve(appDir, 'dist')
const releaseDir = resolve(appDir, '..', 'release')
const { output } = await build({ root: appDir })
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

// The manifests are already in the script. Embed shared media only once.
const files = ['music/tidal.mp3', 'music/orbit.mp3', ...media]
const pack = {}
for (const file of files) pack[file] = (await readFile(resolve(distDir, file))).toString('base64')
const mark = (await readFile(resolve(distDir, 'mark.svg'))).toString('base64')
const standalone = html
  .replaceAll('./mark.svg', 'data:image/svg+xml;base64,' + mark)
  .replace(styleTag, () => '<style>' + style.source + '</style>')
  .replace(
    scriptTag,
    () => '<script type="module">' + script.code.replace(/<\/script/gi, '<\\/script') + '</script>',
  )
  .replace(
    '</body>',
    () =>
      '<script id="packed-assets" type="application/json">' + JSON.stringify(pack) + '</script></body>',
  )

// Keep the last working player in place if packing fails.
const target = resolve(releaseDir, 'BeatSoul.html')
const temporary = target + '.' + process.pid + '.tmp'
await mkdir(releaseDir, { recursive: true })
try {
  await writeFile(temporary, standalone)
  await rename(temporary, target)
} finally {
  await rm(temporary, { force: true })
}
console.log(target, (Buffer.byteLength(standalone) / 1024 / 1024).toFixed(2) + ' MiB')
