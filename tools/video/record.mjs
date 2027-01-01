/*
 * Films the lobby's advertisement into an MP4 for a USB stick. Needs a Mac with Google Chrome and Xcode.
 *
 *   npm run video                                     everything, from the local site
 *   npm run video -- https://the-site/display         everything, from the live site
 *   npm run video -- <address> film.mp4 --upright     for a screen that stands on its side
 *
 * The page's clock is moved by hand, one frame at a time, so the film is smooth however slow the computer is.
 */
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const RATE = 30
// More than this fills the computer and is no faster.
const CREWS = 4

const words = process.argv.slice(2)
const upright = words.includes('--upright')
const only = words.find((word) => word.startsWith('--scenes='))?.split('=')[1].split('-').map(Number)
const [address = 'http://localhost:5173/display', file = 'alrajhi-video.mp4'] = words.filter((word) => !word.startsWith('--'))
const [width, height] = upright ? [1080, 1920] : [1920, 1080]
const pause = (ms) => new Promise((done) => setTimeout(done, ms))

/** Runs in the page before anything else. */
function takeClock() {
  const later = window.setTimeout.bind(window)
  let now = 0
  let last = 0
  let frames = new Map()
  const timers = new Map()
  performance.now = () => now
  window.requestAnimationFrame = (run) => (frames.set(++last, run), last)
  window.cancelAnimationFrame = (id) => frames.delete(id)
  window.setTimeout = (run, wait = 0, ...rest) => (timers.set(++last, { at: now + wait, run: () => run(...rest) }), last)
  window.clearTimeout = (id) => timers.delete(id)
  // Without it the animations are worked out in script, and follow this clock.
  delete Element.prototype.animate

  let scenes = ''
  window.__step = async (ms) => {
    now += ms
    for (const [id, timer] of [...timers].sort(([, a], [, b]) => a.at - b.at)) {
      if (timer.at <= now && timers.delete(id)) timer.run()
    }
    const due = frames
    frames = new Map()
    due.forEach((run) => run(now))
    await new Promise((done) => later(done, 0))
    const main = document.querySelector('main[data-at]')
    const shown = main ? [...main.children].map((scene) => scene.style.zIndex).join() : ''
    if (shown !== scenes) {
      scenes = shown
      await new Promise((done) => later(done, 0))
      await Promise.all([...document.images].map((image) => image.decode().catch(() => {})))
    }
    return main ? [Number(main.dataset.at), Number(main.dataset.scenes)] : null
  }
}

const open = new Set()

async function openPage(url) {
  const profile = await mkdtemp(join(tmpdir(), 'film-chrome-'))
  const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, `--window-size=${width},${height}`, '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', '--force-color-profile=srgb', 'about:blank'], { stdio: 'ignore' })
  const close = async () => {
    if (!open.delete(close)) return
    if (chrome.exitCode === null && chrome.signalCode === null) {
      const gone = once(chrome, 'exit')
      chrome.kill()
      await gone
    }
    await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
  }
  open.add(close)
  let port
  for (let tries = 0; !port && tries < 100; tries++) {
    await pause(100)
    port = (await readFile(join(profile, 'DevToolsActivePort'), 'utf8').catch(() => '')).split('\n')[0]
  }
  if (!port) throw new Error('Chrome did not start.')
  const [target] = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).filter(({ type }) => type === 'page')
  const socket = new WebSocket(target.webSocketDebuggerUrl)
  await once(socket, 'open')
  const waiting = new Map()
  let last = 0
  socket.addEventListener('message', ({ data }) => {
    const { id, result, error } = JSON.parse(data)
    if (!waiting.has(id)) return
    const [done, fail] = waiting.get(id)
    waiting.delete(id)
    if (error) fail(new Error(error.message))
    else done(result)
  })
  const send = (method, params = {}) => new Promise((done, fail) => {
    waiting.set(++last, [done, fail])
    socket.send(JSON.stringify({ id: last, method, params }))
  })
  await send('Page.enable')
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false })
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `(${takeClock})()` })
  await send('Page.navigate', { url })

  const step = async (ms) => {
    const { result, exceptionDetails } = await send('Runtime.evaluate', { expression: `window.__step?.(${ms})`, awaitPromise: true, returnByValue: true })
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text)
    return result.value
  }
  return { send, step, close }
}

/** One at a time: each downloads every picture, and a small server answers them one by one. */
let queue = Promise.resolve()
function openAt(scene) {
  const opened = queue.then(() => openNow(scene))
  queue = opened.catch(() => {})
  return opened
}

/** Opens the film at a scene and waits for its first frame. */
async function openNow(scene) {
  const url = new URL(address)
  url.searchParams.set('scene', scene)
  const page = await openPage(url)
  const until = Date.now() + 180_000
  let at = null
  while (!at) {
    if (Date.now() > until) throw new Error(`Nothing to film at ${address}`)
    await pause(16)
    at = await page.step(16).catch(() => null)
  }
  return { ...page, at }
}

/** Films the scenes from `from` up to `to`, which is left to the next crew. */
async function film(from, to, folder, progress) {
  await mkdir(folder, { recursive: true })
  // A scene arrives over the one before it, so that one is played first, unseen.
  const page = await openAt(Math.max(0, from - 1))
  let [at] = page.at
  try {
    while (at < from) [at] = await page.step(1000 / RATE)
    for (let frame = 0; at >= from && at < to; frame++) {
      const { data } = await page.send('Page.captureScreenshot', { format: 'jpeg', quality: 93, optimizeForSpeed: true })
      await writeFile(join(folder, `${String(frame).padStart(6, '0')}.jpg`), Buffer.from(data, 'base64'))
      const [next] = await page.step(1000 / RATE)
      if (next !== at) progress()
      at = next
    }
  } finally {
    await page.close()
  }
}

const work = await mkdtemp(join(tmpdir(), 'film-'))
try {
  const scout = await openAt(0)
  const [, total] = scout.at
  await scout.close()
  const [first, end] = only ? [only[0], Math.min(only[1] + 1, total)] : [0, total]
  const crews = Math.min(CREWS, end - first)
  console.log(`${end - first} scenes, ${width}x${height}`)
  let filmed = 0
  const progress = () => {
    filmed++
    if (filmed % 5 === 0 || filmed === end - first) console.log(`${filmed} of ${end - first}`)
  }
  const edge = (crew) => first + Math.round((crew * (end - first)) / crews)
  await Promise.all(Array.from({ length: crews }, (_, crew) => film(edge(crew), edge(crew + 1), join(work, String(crew)), progress)))

  const output = resolve(file)
  const encoder = spawn('swift', [join(dirname(fileURLToPath(import.meta.url)), 'encode.swift'), work, output, String(RATE)], { stdio: 'inherit' })
  const [code] = await once(encoder, 'exit')
  if (code !== 0) throw new Error('The film could not be written.')
  console.log(output)
} finally {
  // After a mistake too, nothing is left running.
  await Promise.all([...open].map((close) => close()))
  await rm(work, { recursive: true, force: true })
}
