const symbols: Record<string, string> = {
  play: '<path fill="currentColor" stroke="none" d="M6 4.8Q6 2 8.5 3.4L21 10.7q2.2 1.3 0 2.6L8.5 20.6Q6 22 6 19.2Z"/>',
  pause: '<path stroke-width="4.7" d="M7.7 5v14M16.3 5v14"/>',
  prev: '<path fill="currentColor" d="m19 5-11 7 11 7zM5 5v14"/>',
  next: '<path fill="currentColor" d="m5 5 11 7-11 7zM19 5v14"/>',
  volume: '<path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14"/>',
  muted: '<path d="M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5"/>',
  expand: '<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
  shrink: '<path d="M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5"/>',
  add: '<path d="M3 7q0-2 2-2h5l2 2h7q2 0 2 2v9q0 2-2 2H5q-2 0-2-2zM12 10.5v6m-3-3h6"/>',
  music:
    '<path d="M9 17V5l12-2v12M9 9l12-2"/><ellipse cx="6" cy="18" rx="3" ry="2.5"/><ellipse cx="18" cy="16" rx="3" ry="2.5"/>',
  repeat: '<path d="M17 2l4 4-4 4M21 6H7a4 4 0 0 0-4 4v1m4 11-4-4 4-4M3 18h14a4 4 0 0 0 4-4v-1"/>',
}
export const icon = (name: string) =>
  '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
  symbols[name] +
  '</svg>'
export function mountIcons() {
  for (const el of document.querySelectorAll<HTMLElement>('[data-icon]'))
    el.innerHTML = icon(el.dataset.icon!)
}
