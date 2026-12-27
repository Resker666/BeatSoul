// In offline mode decode only the requested pack, and keep one URL per resource.
const packed = document.getElementById('packed-assets')
const urls = new Map<string, string>()
const resources: Record<string, string> | null = packed && JSON.parse(packed.textContent!)
packed?.remove()

export function asset(path: string) {
  if (!resources) return './' + path
  const ready = urls.get(path)
  if (ready) return ready
  if (!resources[path]) throw Error('Missing asset: ' + path)
  const binary = atob(resources[path])
  delete resources[path]
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  const type = path.endsWith('.mp3') ? 'audio/mpeg' : path.endsWith('.png') ? 'image/png' : 'image/webp'
  const url = URL.createObjectURL(new Blob([bytes], { type }))
  urls.set(path, url)
  return url
}

window.addEventListener('pagehide', (e) => {
  if (!e.persisted) for (const url of urls.values()) URL.revokeObjectURL(url)
})
