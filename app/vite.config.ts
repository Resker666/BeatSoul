import { defineConfig } from 'vitest/config'
import { packs } from './tools/packs.mjs'

export default defineConfig({
  define: { __CHARACTERS__: JSON.stringify(packs) },
  base: './',
  test: { dir: 'tests' },
  server: {
    fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/排除文档/**', '**/.local/**'] },
    watch: { ignored: ['**/排除文档/**', '**/.local/**'] },
  },
  build: { modulePreload: false },
})
