import { asset } from '../assets'
import { pose, type Pose } from './hd'
import type { Clip } from './score'
import type { Character } from './characters'
type Guide = Character['frames'][string]

// The front corners of the desk define a single 4:3 crop for the entire drawing.
function stageWindow({ left, right, floor }: Guide) {
  const span = right - left
  const w = span * 1.14
  const h = w * 0.75
  return { x: (left + right - w) / 2, y: floor - span * 0.414 - h / 2, w, h }
}

export function sizeStage(canvas: HTMLCanvasElement) {
  // Snap both edges separately. The device-pixel box can report unscaled
  // dimensions under display emulation, even though the backing store is 2x.
  const r = canvas.getBoundingClientRect()
  const pixel = (v: number) => Math.round(v * devicePixelRatio)
  const width = Math.max(1, pixel(r.right) - pixel(r.left))
  const height = Math.max(1, pixel(r.bottom) - pixel(r.top))
  const scale = Math.min(1, 2048 / width, 1536 / height)
  const w = Math.round(width * scale),
    h = Math.round(height * scale)
  if (canvas.width === w && canvas.height === h) return false
  canvas.width = w
  canvas.height = h
  return true
}

export async function loadHD(
  character: Character,
  progress: (loaded: number, total: number) => void,
  images?: ReadonlyMap<string, Blob>,
) {
  const { frames: guides, size, id } = character
  // Imported URLs belong to one active scene. Keep only File slices between switches.
  const urls: string[] = []
  let disposed = false
  function source(path: string, prefix = '') {
    if (!images) return asset(prefix + path)
    const url = URL.createObjectURL(images.get(path)!)
    urls.push(url)
    return url
  }
  function dispose() {
    disposed = true
    for (const url of urls) URL.revokeObjectURL(url)
    urls.length = 0
  }
  const sources = new Map<Pose, HTMLImageElement>()
  // Cache one small preview per drawing while the source is decoded. Building a
  // new strip during playback must not force a whole clip of WebP decodes.
  const previews = new Map<Pose, ImageData>()
  const temp = document.createElement('canvas')
  temp.width = 164
  temp.height = 123
  const ctx = temp.getContext('2d', { willReadFrequently: true })!
  // The browser caps simultaneous decoded images. Decode in small groups,
  // ending with the opening drawings so they are hot for the first beat.
  const pending = (Object.keys(guides) as Pose[]).reverse()
  const total = pending.length
  async function worker() {
    while (pending.length) {
      const key = pending.shift()!
      const image = new Image()
      image.src = source(guides[key].file, 'characters/' + id + '/')
      await image.decode().catch((cause: unknown) => {
        throw Error('Unable to load drawing ' + key, { cause })
      })
      if (disposed) return
      // The deck anchors set the crop. Allow one pixel of rounding at the transparent edges.
      if (Math.abs(image.naturalWidth - size[0]) > 1 || Math.abs(image.naturalHeight - size[1]) > 1)
        throw Error('Unexpected drawing size for ' + key)
      sources.set(key, image)
      paintPose(temp, key)
      previews.set(key, ctx.getImageData(0, 0, temp.width, temp.height))
      progress(sources.size, total)
    }
  }
  const background = new Image()
  try {
    background.src = source(character.background)
    await Promise.all([background.decode(), ...Array.from({ length: 4 }, worker)])
  } catch (error) {
    pending.length = 0
    dispose()
    throw error
  }

  function paintPose(canvas: HTMLCanvasElement, key: Pose) {
    const r = stageWindow(guides[key])
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(sources.get(key)!, r.x, r.y, r.w, r.h, 0, 0, canvas.width, canvas.height)
    canvas.dataset.pose = key
  }

  function paint(canvas: HTMLCanvasElement, clip: Clip, frame: number) {
    paintPose(canvas, pose(clip, frame))
  }

  function thumbnail(clip: Clip, frame: number) {
    const key = pose(clip, frame)
    const pixels = previews.get(key)!
    const canvas = document.createElement('canvas')
    canvas.width = pixels.width
    canvas.height = pixels.height
    canvas.getContext('2d')!.putImageData(pixels, 0, 0)
    canvas.dataset.pose = key
    return canvas
  }

  // Reuse the preview surface after loading. Static images survive canvas resets.
  temp.width = temp.height = 144
  ctx.imageSmoothingQuality = 'high'
  function portrait(clip: Clip) {
    const [key, x, y, side] = character.actions[clip]!.portrait
    ctx.clearRect(0, 0, temp.width, temp.height)
    ctx.drawImage(sources.get(key)!, x, y, side, side, 0, 0, temp.width, temp.height)
    return temp.toDataURL()
  }
  return { character, background, paint, portrait, thumbnail, dispose }
}
