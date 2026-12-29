import './frames/style.css'
import { characters, type Character } from './frames/characters'
import { PackError, readCharacterPack } from './frames/character-pack'
import { Player } from './audio/player'
import { silence, type Features } from './audio/analysis'
import { BeatTracker, isLocked, type Beat } from './beat/tracker'
import { Atmosphere, SpectrumPulse } from './stage/atmosphere'
import { icon, mountIcons } from './ui/icons'
import { clips, type Clip, type Drawing, type Selection } from './frames/score'
import { drawing, frameCount, frameStart, rehearsal, Show } from './frames/hd'
import { loadHD, sizeStage } from './frames/hd-art'

const byId = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T
const button = (id: string) => byId<HTMLButtonElement>(id)
const input = (id: string) => byId<HTMLInputElement>(id)
const pressed = (b: HTMLElement, active: boolean) => b.setAttribute('aria-pressed', String(active))
const two = (n: number) => String(n).padStart(2, '0')
const clock = (t: number) => Math.floor(t / 60) + ':' + two(Math.floor(t % 60))
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
let timeout = 0
function notice(message: string) {
  const el = byId('notice')
  el.textContent = message
  el.hidden = false
  clearTimeout(timeout)
  timeout = window.setTimeout(() => (el.hidden = true), 3500)
}

async function start() {
  mountIcons()
  const art = byId<HTMLCanvasElement>('performer')
  const loading = byId('loading')
  type Choice = { character: Character; images?: ReadonlyMap<string, Blob> }
  const load = ({ character, images }: Choice) =>
    loadHD(
      character,
      (loaded, total) => {
        loading.textContent = `正在载入 ${character.name}　${loaded} / ${total}`
      },
      images,
    )
  let atlas = await load({
    character: characters.find((c) => c.id === location.hash.slice(1)) ?? characters[0],
  })
  let order = atlas.character.sequence
  let sky: Atmosphere
  const audio = document.querySelector('audio')!
  const player = new Player(audio, notice)
  const tracker = new BeatTracker()
  const peaks = new SpectrumPulse()
  const seek = input('seek'),
    volume = input('volume')
  const play = button('play'),
    prev = button('prev'),
    next = button('next')
  // Compensate for the measured analysis and refresh delay in music mode.
  const makeShow = () => new Show(0.02, order)
  let show: Show
  let selection: Selection = 'auto'
  let screen: Drawing | undefined
  let live = true,
    running = false
  let rate = 120
  let lastTime = performance.now(),
    position = 0,
    lastSample = -1
  let features: Features
  let beat: Beat
  let lastSky = -1
  let timer = 0
  const sheet = byId('strip')
  let strip: HTMLButtonElement[] = []
  const marks = Array.from({ length: 4 }, () =>
    byId('beats').appendChild(document.createElement('span')),
  )
  const rail = document.querySelector('aside')!
  const auto = rail.querySelector<HTMLButtonElement>('[data-select=auto]')!
  const picker = byId('character-list')
  const importButton = button('import-character')
  const packFile = input('pack-file')
  const switches = new Map<Character, HTMLButtonElement>()
  function addCharacter(choice: Choice) {
    const { character, images } = choice
    const b = document.createElement('button')
    const label = b.appendChild(document.createElement('span'))
    label.textContent = character.name
    if (images) {
      const origin = label.appendChild(document.createElement('span'))
      origin.textContent = ' · 导入'
      if (!characters.some((c) => c.name === character.name)) origin.className = 'pack-origin'
    }
    b.title = label.textContent
    b.dataset.character = images ? 'pack:' + character.id : character.id
    b.onclick = () => switchTo(choice)
    picker.append(b)
    switches.set(character, b)
  }
  for (const character of characters) addCharacter({ character })
  importButton.disabled = false
  importButton.onclick = () => packFile.click()
  packFile.onchange = () => {
    const file = packFile.files?.[0]
    packFile.value = ''
    if (file) void switchTo(file)
  }
  function revealCharacter() {
    switches.get(atlas.character)!.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }
  function mountCharacter() {
    const { name, title, colors, actions, sequence } = atlas.character
    order = sequence
    document.title = name + ' · ' + title + ' · BeatSoul'
    byId('character-name').textContent = name
    byId('character-title').textContent = title
    byId('backdrop').style.backgroundImage = `url("${atlas.background.src}")`
    document.documentElement.style.setProperty('--ice', colors.highlight)
    sky = new Atmosphere(byId<HTMLCanvasElement>('air'), reduce, colors)
    for (const [character, b] of switches) pressed(b, character === atlas.character)
    revealCharacter()

    // Matching clip names can refer to different artwork in another pack.
    strip = []
    sheet.replaceChildren()
    delete sheet.dataset.clip
    screen = undefined
    rail.hidden = order.length === 1
    document.documentElement.style.setProperty('--choice-rows', String(Math.ceil(order.length / 4)))
    rail.replaceChildren(auto)
    if (rail.hidden) return
    for (const key of order) {
      const b = document.createElement('button')
      const label = actions[key]!.label
      b.dataset.select = key
      b.innerHTML = '<span class="portrait"><img alt=""></span><span></span>'
      b.querySelector('img')!.src = atlas.portrait(key)
      b.lastElementChild!.textContent = label
      b.title = clips[key].id + ' · ' + label
      b.onclick = () => choose(key)
      rail.append(b)
    }
  }

  async function switchTo(target: Choice | File) {
    const importing = target instanceof File
    if (importButton.disabled || (!importing && atlas.character === target.character)) return
    importButton.disabled = true
    for (const b of switches.values()) b.disabled = true
    loading.textContent = importing ? '正在检查角色包…' : '正在载入原画…'
    loading.hidden = false
    try {
      const next = importing ? await readCharacterPack(target) : target
      if (importing && picker.querySelector('[data-character="pack:' + next.character.id + '"]')) {
        notice('这个角色包已导入，请在顶部切换。')
        return
      }
      // Keep the current scene live during decoding. Music and beat stay on their own clock.
      const previous = atlas
      atlas = await load(next)
      if (importing) addCharacter(next)
      mountCharacter()
      previous.dispose()
      lastSky = -1
      show = makeShow()
      choose('auto')
      if (live) render(show.read(audio.currentTime, beat, features.energy, features.onset, selection))
    } catch (error) {
      if (importing) {
        const detail = error instanceof PackError ? error.message : '请检查角色清单和图片'
        notice('导入失败，' + detail + '。')
      } else {
        console.error(error)
        notice('角色加载失败，请重新选择。')
      }
    } finally {
      importButton.disabled = false
      for (const b of switches.values()) b.disabled = false
      loading.hidden = true
    }
  }
  const speeds = document.querySelectorAll<HTMLButtonElement>('[data-speed]')
  function displayStrip(clip: Clip) {
    const count = frameCount(clip)
    strip = Array.from({ length: count }, (_, i) => {
      const b = document.createElement('button')
      const label = document.createElement('span')
      label.textContent = two(i + 1)
      b.append(atlas.thumbnail(clip, i), label)
      b.title = '第 ' + (i + 1) + ' 帧'
      b.setAttribute('aria-label', b.title)
      b.onclick = () => inspect(i)
      return b
    })
    sheet.classList.toggle('long', count > 15)
    sheet.style.setProperty('--columns', String(count > 15 ? Math.ceil(count / 2) : count))
    sheet.dataset.clip = clip
    sheet.replaceChildren(...strip)
  }
  function render(current: Drawing) {
    const { clip, frame, beat: local } = current
    const label = atlas.character.actions[clip]!.label
    const refresh = !live && sheet.dataset.clip !== clip
    if (refresh) displayStrip(clip)
    if (screen?.clip !== clip) {
      byId('action').textContent = label
      art.dataset.clip = clip
    }
    if (screen?.clip !== clip || screen.frame !== frame || refresh) {
      atlas.paint(art, clip, frame)
      art.dataset.frame = String(frame)
      art.setAttribute('aria-label', label + '，第 ' + (frame + 1) + ' 帧')
      byId('count').textContent = two(frame + 1) + ' / ' + frameCount(clip) + ' 帧'
      if (!live)
        for (const [i, b] of strip.entries()) b.setAttribute('aria-current', String(i === frame))
    }
    const waiting = live && clip === 'idle' && selection !== 'idle' && !isLocked(beat)
    marks.forEach((mark, i) => {
      mark.hidden = waiting || i >= clips[clip].beats
      mark.classList.toggle('hit', Math.floor(local) === i)
    })
    screen = current
  }
  function setButton(el: HTMLButtonElement, symbol: string, name: string) {
    if (el.dataset.icon !== symbol) {
      el.dataset.icon = symbol
      el.innerHTML = icon(symbol)
    }
    el.title = name
    el.setAttribute('aria-label', name)
  }
  function state() {
    const active = live ? !audio.paused : running
    setButton(play, active ? 'pause' : 'play', active ? '暂停' : '播放')
    setButton(prev, 'prev', live ? '上一首' : '上一帧')
    setButton(next, 'next', live ? '下一首' : '下一帧')
    pressed(button('music'), live)
    pressed(button('rehearse'), !live)
    byId('auto-label').textContent = live ? '自动编排' : '全部连播'
    document.body.classList.toggle('music', live)
    for (const b of rail.querySelectorAll<HTMLButtonElement>('[data-select]'))
      pressed(b, b.dataset.select === selection)
    for (const b of speeds) pressed(b, Number(b.dataset.speed) === rate)
    byId('tempo').textContent = live ? tempoText() : rate + ' BPM'
  }
  function reset() {
    show = makeShow()
    tracker.reset()
    peaks.reset()
    player.resetAnalysis()
    features = silence()
    lastSample = lastSky = -1
    beat = tracker.update(audio.currentTime, 0)
    if (live) render(show.read(audio.currentTime, beat, 0, 0, selection))
  }
  function enterMusic(index?: number, autoplay = true) {
    live = true
    running = false
    if (index !== undefined) byId('title').textContent = player.load(index)
    reset()
    if (autoplay) void player.play()
    state()
  }
  function choose(key: Selection) {
    selection = key
    position = 0
    lastTime = performance.now()
    if (!live) render(rehearsal(0, key, order))
    state()
  }
  function inspect(i: number) {
    if (!screen || live) return
    running = false
    let clip = screen.clip
    if (selection === 'auto' && (i < 0 || i >= frameCount(clip))) {
      const nextClip = order.indexOf(clip) + (i < 0 ? -1 : 1)
      clip = order[(nextClip + order.length) % order.length]
    }
    const frame = i < 0 ? frameCount(clip) - 1 : i >= frameCount(screen.clip) ? 0 : i
    const local = frameStart(clip, frame)
    // Seeking into a cel retains the position in the full rehearsal.
    position = local
    if (selection === 'auto')
      for (const id of order) {
        if (id === clip) break
        position += clips[id].beats
      }
    render(drawing(clip, local))
    state()
  }
  function toggle() {
    if (live) {
      if (audio.paused) void player.play()
      else audio.pause()
    } else {
      lastTime = performance.now()
      running = !running
    }
    state()
  }
  function step(direction: number) {
    if (live) enterMusic(player.index + direction, !audio.paused)
    else if (screen) inspect(screen.frame + direction)
  }
  function setVolume(value: number) {
    player.volume = value / 100
    volume.value = String(value)
    volume.style.setProperty('--level', value + '%')
    setButton(button('mute'), value ? 'volume' : 'muted', value ? '静音' : '取消静音')
  }
  let oldVolume = 65
  button('mute').onclick = () => {
    if (player.volume > 0) oldVolume = Number(volume.value)
    setVolume(player.volume > 0 ? 0 : oldVolume)
  }
  volume.oninput = () => setVolume(Number(volume.value))
  setVolume(65)
  seek.oninput = () => {
    if (Number.isFinite(audio.duration)) audio.currentTime = Number(seek.value) * audio.duration
  }
  audio.onplaying = audio.onpause = () => state()
  // Player.playing suppresses samples during seeking. Reset once at the new position.
  audio.onseeked = reset
  audio.onended = () => {
    if (live) enterMusic(player.index + 1)
  }
  function importSong(files: FileList | null) {
    if (!files) return
    const first = player.addFiles(files)
    if (first !== null) enterMusic(first)
  }
  button('add').onclick = () => input('file').click()
  input('file').onchange = () => {
    importSong(input('file').files)
    input('file').value = ''
  }
  document.ondragover = (e) => e.preventDefault()
  document.ondrop = (e) => {
    e.preventDefault()
    const files = e.dataTransfer?.files
    if (!files) return
    const pack = Array.from(files).find((file) => /\.beatsoul$/i.test(file.name))
    if (!pack) importSong(files)
    else if (files.length === 1) void switchTo(pack)
    else notice('请单独拖入一个角色包。')
  }
  button('rehearse').onclick = () => {
    if (!live) return
    live = false
    audio.pause()
    running = !reduce
    // The hidden review strip may still be highlighting a different cel.
    screen = undefined
    reset()
    choose(selection)
  }
  button('music').onclick = () => {
    if (!live) enterMusic()
  }
  auto.onclick = () => choose('auto')
  for (const b of speeds)
    b.onclick = () => {
      rate = Number(b.dataset.speed)
      state()
    }
  for (const [b, dir] of [
    [prev, -1],
    [next, 1],
  ] as const)
    b.onclick = () => step(dir)
  play.onclick = toggle
  button('expand').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      notice('当前窗口不支持全屏')
    }
  }
  document.onfullscreenchange = () =>
    setButton(
      button('expand'),
      document.fullscreenElement ? 'shrink' : 'expand',
      document.fullscreenElement ? '退出全屏' : '全屏',
    )
  document.onkeydown = (e) => {
    if (e.target instanceof HTMLInputElement || e.shiftKey || e.ctrlKey || e.metaKey || e.altKey) return
    if (e.code === 'Space') {
      e.preventDefault()
      if (!e.repeat) toggle()
    }
    if (!live && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      e.preventDefault()
      step(e.key === 'ArrowLeft' ? -1 : 1)
    }
  }
  const tempoText = () =>
    audio.paused && audio.currentTime === 0
      ? '待播放'
      : isLocked(beat)
        ? Math.round(beat.bpm) + ' BPM'
        : '听拍中'
  const invalidate = () => {
    lastSky = -1
  }
  audio.addEventListener('durationchange', invalidate)
  const resize = new ResizeObserver(() => {
    invalidate()
    revealCharacter()
    if (sizeStage(art) && screen) atlas.paint(art, screen.clip, screen.frame)
  })
  resize.observe(
    art,
    'devicePixelContentBoxSize' in ResizeObserverEntry.prototype
      ? { box: 'device-pixel-content-box' }
      : {},
  )
  resize.observe(byId('air'))
  resize.observe(picker)
  function draw(now: number) {
    timer = requestAnimationFrame(draw)
    const stamp = live ? audio.currentTime : position * 0.5
    if (lastSky === stamp && !(live ? player.playing : running)) return
    if (live) {
      const t = audio.currentTime
      if (player.playing && t !== lastSample) {
        lastSample = t
        features = player.sample()
        peaks.sample(t, features.onset)
        beat = tracker.update(t, features.onset)
        render(show.read(t, beat, features.energy, features.onset, selection, audio.duration - t))
      }
      const duration = Number.isFinite(audio.duration) ? audio.duration : 0
      const part = duration ? t / duration : 0
      seek.value = String(part)
      seek.style.setProperty('--level', part * 100 + '%')
      byId('duration').textContent = clock(t) + ' / ' + clock(duration)
      byId('tempo').textContent = tempoText()
    } else if (running) {
      position += (Math.max(0, now - lastTime) * rate) / 60000
      render(rehearsal(position, selection, order))
    }
    lastTime = now
    lastSky = live ? audio.currentTime : position * 0.5
    const pulse = live ? peaks.at(lastSky) : Math.max(0, 1 - (position % 1) * 4)
    sky.draw(features.spectrum, lastSky, pulse)
  }
  mountCharacter()
  enterMusic(0, false)
  play.disabled = false
  loading.hidden = true
  timer = requestAnimationFrame(draw)
  window.addEventListener('pagehide', (e) => {
    if (e.persisted) return
    resize.disconnect()
    cancelAnimationFrame(timer)
    atlas.dispose()
    player.dispose()
  })
}
start().catch((error: unknown) => {
  console.error(error)
  byId('loading').textContent = '原画未能载入，请重新打开播放器。'
})
