// In offline mode decode only the requested pack, and keep one URL per resource.
const offline = !!document.querySelector('script[id^="packed:"]')
const urls = new Map<string, string>()

export function asset(path: string) {
  if (!offline) return './' + path
  const ready = urls.get(path)
  if (ready) return ready
  const packed = document.getElementById('packed:' + path)
  if (!packed) throw Error('Missing asset: ' + path)
  const binary = atob(packed.textContent!)
  packed.remove()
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
