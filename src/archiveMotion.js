import { lights } from './light.js'
import { edgeLight } from './edgeLight.js'

const clamp = v => Math.max(0, Math.min(1, v))
const smooth = v => v * v * (3 - 2 * v)
const { sin, cos, PI } = Math

// The archive starts in the open state. Its anchors are the real boards and video,
// so moving through a project works with a wheel, a touch gesture or a deep link.
export function mountArchive(host, select, reduced) {
  const controller = new AbortController()
  const { signal } = controller
  const on = (el, name, fn) => el.addEventListener(name, fn, { passive: true, signal })
  const get = selector => host.querySelector(selector)
  const all = selector => Array.from(host.querySelectorAll(selector))
  const rail = get('.works-index')
  const shell = get('.design-shell')
  const heading = get('.design-page-heading')
  const articles = all('.works-listing > article')
  const field = get('#field')
  const canvas = get('#rays')
  const ctx = canvas.getContext('2d')
  const media = matchMedia('(max-width: 960px), (max-height: 540px)')
  const pointer = { x: 0, y: 0, z: 0 }
  const state = {
    t: 0, open: 1, press: 0, mark: [0, 0, 0, 0], mouse: { ...pointer },
    sy: 0, travel: 0,
  }
  let seed = 32
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const sky = ctx && lights(canvas, random)
  let particles, width, height, anchors, starts, wave, startY
  let frame = 0, lastTime = 0, elapsed = 0, frames = 0, active = -1
  let playing = !reduced.matches, dirty = true, remeasure = true, lightMode = false

  function schedule() {
    if (!frame && !signal.aborted && !document.hidden) frame = requestAnimationFrame(render)
  }
  function scroll() { dirty = true; schedule() }
  function resize() { remeasure = true; scroll() }
  function layout() {
    const w = field.clientWidth, h = field.clientHeight
    if (w !== width || h !== height) {
      width = w
      height = h
      sky?.fit(w, h)
      particles?.fit(w, h)
    }
    const sheet = heading.getBoundingClientRect()
    startY = scrollY + sheet.top + sheet.height * .49
    starts = articles.map(el => el.getBoundingClientRect().top + scrollY)
    const mobile = media.matches
    const center = mobile ? .80 : .66
    wave = { kind: 3, at: 0, r: [width * center, startY, width * (mobile ? .94 : .99), Math.min(370, width * .32 + 86)] }
    anchors = [wave]
    const reference = height * .49 + (mobile ? 64 : 34)
    for (const el of all('.main-cover, .design-gallery, .garden-grid, .garden-compare, .cursor-intro video, .garden-flow, .cursor-process, .garden-archive[open] .design-portrait-cover')) {
      // Chromium may report a nonzero box for boards inside collapsed details.
      if (el.closest('details:not([open])')) continue
      const box = el.getBoundingClientRect()
      if (box.width < 1 || box.height < 1) continue
      const centerY = box.top + scrollY + box.height / 2
      const minAt = anchors[anchors.length - 1].at + 64
      const r = [box.left + box.width / 2, centerY, box.width + 5, box.height + 5]
      // Hold long rows while scrolling through all their images.
      const lead = el.matches('.main-cover, video')
      const at = lead ? el.closest('article').getBoundingClientRect().top + scrollY - (mobile ? 137 : 96) :
        box.top + scrollY + Math.min(box.height / 2, height * .38) - reference
      const from = Math.max(minAt, at)
      const to = Math.max(from, box.bottom + scrollY - height * .38 - reference)
      anchors.push({ kind: 1, at: from, r })
      if (to > from) anchors.push({ kind: 1, at: to, r })
    }
    remeasure = false
  }
  function update() {
    const sy = state.sy = Math.max(0, scrollY)
    const marker = sy + Math.max(media.matches ? 154 : 110, height * .32)
    const next = Math.max(0, starts.findLastIndex(y => y <= marker))
    if (active !== next) {
      active = next
      select(active)
    }
    const to = starts[active + 1] ?? (document.documentElement.scrollHeight - height + marker - sy)
    const percent = clamp((marker - starts[active]) / Math.max(1, to - starts[active]))
    rail.style.setProperty('--read', String(percent))
    let i = 0
    while (i < anchors.length - 2 && sy > anchors[i + 1].at) i++
    const a = anchors[i], b = anchors[i + 1] || a
    const viewport = ({ kind, r }) => ({ kind, r: [r[0], r[1] - sy, r[2], r[3]] })
    state.a = viewport(a)
    state.b = viewport(b)
    state.travel = a.r === b.r ? 0 : smooth(clamp(((sy - a.at) / (b.at - a.at) - .14) / .72))
    if (reduced.matches) state.travel = Math.round(state.travel)
    field.style.setProperty('--veil', String(1 - smooth(clamp(sy / Math.max(1, startY)))))
    field.style.setProperty('--focus', String(1 - .6 * sin(PI * state.travel)))
    dirty = false
  }

  // Fine strands follow the same phase as the Three.js wave, fading before the title.
  function ribbon() {
    const y = startY - state.sy
    if (y < -100) return
    const [cx, , span, depth] = wave.r
    const t = state.t, ph = t * .27
    const g = ctx.createLinearGradient(cx - span / 2, 0, cx + span / 2, 0)
    ;[[0,'#4e85c100'],[.13,'#598ad51d'],[.29,'#74aefa88'],[.59,'#bddfff'],[.85,'#639cf3bc'],[1,'#527cdf33']]
      .forEach(([offset, color]) => g.addColorStop(offset, color))
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.strokeStyle = g
    const steps = lightMode ? 50 : 90
    for (let j = 0; j < 36; j++) {
      ctx.beginPath()
      const b = j / 17.5 - 1
      for (let k = 0; k <= steps; k++) {
        const u = k / steps
        const line = .11 * sin(5.8 * u + ph) + .026 * cos(12 * u + t * .51) + .24 * (u - .5) ** 2
        const offset = b * (.094 * sin(6 * u + ph) + .02 * sin(15 * u + b + ph)) + .006 * cos(5 * j + u * PI)
        ctx.lineTo(cx + span * (u - .5), y + depth * (line + offset) + 5 * state.mouse.y)
      }
      ctx.globalAlpha = .115 + .087 * cos(j + ph)
      ctx.lineWidth = .7
      ctx.stroke()
    }
    ctx.restore()
  }
  function render(now) {
    frame = 0
    if (document.hidden) return
    if (remeasure) layout()
    if (dirty) update()
    if (!sky) return
    const dt = lastTime ? Math.min(.15, (now - lastTime) / 1000) : 0
    lastTime = now
    if (playing) {
      state.t += dt
      for (const axis of ['x', 'y', 'z']) state.mouse[axis] += (pointer[axis] - state.mouse[axis]) * (1 - Math.exp(-dt * 4.6))
      if (!lightMode && particles) {
        elapsed += dt
        frames++
        if (elapsed > 2) {
          if (frames / elapsed < 24) {
            lightMode = true
            sky.lighter()
            particles.lighter()
          }
          frames = elapsed = 0
        }
      }
    }
    sky.renderSky(state)
    ribbon()
    if (particles) {
      try { particles.draw(state) } catch { particles.dispose(); particles = null }
    }
    if (playing) schedule()
  }

  for (const cover of all('.main-cover')) edgeLight(cover, reduced, signal)
  const observer = new ResizeObserver(resize)
  observer.observe(shell)
  observer.observe(field)
  articles.forEach(el => observer.observe(el))
  for (const details of all('details')) on(details, 'toggle', resize)
  on(window, 'resize', resize)
  on(window, 'scroll', scroll)
  on(media, 'change', resize)
  on(document, 'visibilitychange', () => { lastTime = 0; scroll() })
  on(window, 'pointermove', e => {
    if (e.pointerType !== 'touch' && playing && width) {
      pointer.x = 2 * e.clientX / width - 1
      pointer.y = 2 * e.clientY / height - 1
      pointer.z = 1
    }
  })
  on(document, 'pointerleave', () => { pointer.x = pointer.y = pointer.z = 0 })
  schedule()
  const logo = get('.logo img')
  if (sky) Promise.all([import('./particles.js'), logo.decode()]).then(([mod]) => {
    if (signal.aborted) return
    particles = mod.dust(get('#grains'), logo, random)
    if (width) particles.fit(width, height)
    schedule()
  }).catch(() => { /* Navigation and the sky work independently of WebGL. */ })
  return {
    play(value) { playing = value; lastTime = 0; schedule() },
    dispose() {
      controller.abort()
      observer.disconnect()
      cancelAnimationFrame(frame)
      particles?.dispose()
    },
  }
}
