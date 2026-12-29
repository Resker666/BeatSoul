import { execFileSync } from 'node:child_process'
import { copyFile, mkdir, mkdtemp, readFile, rename, rm, stat, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { build } from 'vite'
import { builtin, packs } from './packs.mjs'

if (process.argv.length > 2) {
  throw new Error('Run npm --prefix app run build without options to create the player and packs')
}

const appDir = resolve(import.meta.dirname, '..')
const publicDir = resolve(appDir, 'public')
const distDir = resolve(appDir, 'dist')
const releaseDir = resolve(appDir, '..', 'release')
const characterDir = resolve(releaseDir, 'characters')

const files = ['music/tidal.mp3', 'music/orbit.mp3', builtin.background]
for (const { file } of Object.values(builtin.frames)) files.push(`characters/${builtin.id}/${file}`)

const { output } = await build({
  root: appDir,
  define: { __CHARACTERS__: JSON.stringify([builtin]) },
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

// Prepare all files before publishing. Replace the player last.
const local = resolve(appDir, '.local')
await mkdir(local, { recursive: true })
await mkdir(characterDir, { recursive: true })
const staging = await mkdtemp(resolve(local, 'release-'))
try {
  const outputs = []
  for (const pack of packs) {
    if (pack === builtin) continue
    execFileSync(
      process.platform === 'win32' ? 'python' : 'python3',
      ['-B', resolve(import.meta.dirname, 'pack.py'), pack.id, '--stage', staging],
      { stdio: 'inherit' },
    )
    outputs.push(pack.id + '.beatsoul')
  }
  await writeFile(resolve(staging, 'BeatSoul.html'), standalone())
  for (const name of [...outputs, 'BeatSoul.html']) {
    const target = resolve(name.endsWith('.beatsoul') ? characterDir : releaseDir, name)
    await rename(resolve(staging, name), target)
    console.log(target, ((await stat(target)).size / 1024 / 1024).toFixed(2) + ' MiB')
  }
} finally {
  await rm(staging, { recursive: true, force: true })
}
