import { FLOORS, plain, readDescription, unitPlace } from '../lib/project'

/*
 * Turns the dashboard's projects into an advertisement: what each scene says, and for how long. Nothing is claimed
 * that is not written in the dashboard; a scene without its facts is left out.
 */

const SECONDS = { opening: 8, hero: 7.5, offer: 6.5, sizes: 6.5, unit: 6.5, closing: 9 }

/** The fewer the projects, the more is shown of each. */
const unitsOf = (projects) => (projects <= 4 ? 4 : projects <= 10 ? 2 : 1)

// Everything comes from this same address, so that the pictures can be looked into.
const local = (url) => (url ? new URL(url, window.location.href).pathname : '')

async function read(path) {
  const response = await fetch(`/api/${path}`, { headers: { Accept: 'application/json' } })
  const { status, data, message } = await response.json()
  if (status !== 200) throw new Error(message)
  return data
}

function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(null)
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => resolve(null)
    image.src = src
  })
}

/** Plans are drawn on white paper. Until one is ready the dashboard holds the facade's picture in its place. */
function isPlan(image) {
  const size = 64
  const canvas = Object.assign(document.createElement('canvas'), { width: size, height: size })
  const context = canvas.getContext('2d', { willReadFrequently: true })
  context.fillStyle = '#fff'
  context.fillRect(0, 0, size, size)
  context.drawImage(image, 0, 0, size, size)
  const { data } = context.getImageData(0, 0, size, size)
  let white = 0
  for (let i = 0; i < data.length; i += 4) if (Math.min(data[i], data[i + 1], data[i + 2]) > 205) white++
  return white / (size * size) > 0.5
}

/** "24 شهر" and "4 سنين" in months, to find the longest. */
function months(over = '') {
  const amount = Number(over.match(/\d+/)?.[0]) || (/سنتين/.test(over) ? 2 : /سنة/.test(over) ? 1 : 0)
  return /شهر|شهور|أشهر/.test(over) ? amount : amount * 12
}

/** The strongest line first: it is the one written across the screen. */
function offerOf(project, { payment }) {
  const lines = []
  const plans = payment?.plans ?? []
  if (plans.length === 1) {
    lines.push({ number: plans[0].down, unit: '%', text: 'مقدم' })
    lines.push({ text: `والباقي على ${plans[0].over}` })
  } else if (plans.length > 1) {
    const longest = plans.reduce((best, plan) => (months(plan.over) > months(best.over) ? plan : best))
    lines.push({ number: Math.min(...plans.map(({ down }) => down)), unit: '%', text: 'مقدم يبدأ من', before: true })
    lines.push({ text: `وتقسيط حتى ${longest.over}` })
  }
  if (project.discount > 0) lines.push({ number: project.discount, unit: '%', text: 'خصم' , before: true })
  if (payment?.cash) lines.push({ number: payment.cash, unit: '%', text: 'خصم الكاش', before: true })
  return lines.length ? { main: lines.find(({ number }) => number), rest: lines.filter((line) => line !== lines.find(({ number }) => number)) } : null
}

const floorOf = (unit) => FLOORS.find(({ is }) => is.test(plain(unit.floor)))

/** The same flat on several floors is shown once, and names them. */
function kindsOf(units) {
  const kinds = new Map()
  units.forEach((unit) => {
    const key = [unit.unit_type, unitPlace(unit), Number(unit.area), floorOf(unit)?.level === 0].join('|')
    kinds.set(key, [...(kinds.get(key) ?? []), unit])
  })
  return [...kinds.values()].map((same) => ({
    unit: same[0],
    count: same.length,
    place: unitPlace(same[0]),
    floors: [...new Map(same.map(floorOf).filter(Boolean).map((floor) => [floor.level, floor.name])).entries()].sort(([a], [b]) => a - b).map(([, name]) => name),
  }))
}

/** The plan is often the second picture of a unit, and lists carry only the first. */
async function planOf(unit) {
  const first = await loadImage(local(unit.image))
  if (first && isPlan(first)) return first
  const { images = [] } = await read(`units/${unit.uuid}`).catch(() => ({}))
  for (const path of images.slice(1)) {
    const image = await loadImage(local(path))
    if (image && isPlan(image)) return image
  }
  return null
}

async function scenesOf(uuid, most) {
  const project = await read(`projects/${uuid}`)
  const free = project.units.filter(({ status }) => status === 'available')
  const pictures = (await Promise.all(project.images.slice(0, 6).map(({ path }) => loadImage(local(path))))).filter(Boolean)
  // Nothing to look at, or nothing left to buy.
  if (!pictures.length || !free.length) return []

  const found = readDescription(project)
  const photos = pictures.map(({ src }) => src)
  const areas = free.map(({ area }) => Number(area)).filter((area) => area > 0)
  const base = { project, photos, free: free.length, mall: project.project_type === 'commercial', kept: pictures }
  const offer = offerOf(project, found)

  const kinds = kindsOf(free)
  await Promise.all(kinds.map(async (kind) => {
    kind.plan = await planOf(kind.unit)
  }))
  // A screen for everything shows the units that have something to show.
  const chosen = kinds.sort((a, b) => Boolean(b.plan) - Boolean(a.plan) || b.count - a.count).slice(0, most)

  return [
    { type: 'hero', ...base, stone: found.finishes.some(({ text }) => /هاشم/.test(text)), delivery: found.delivery },
    offer && { type: 'offer', ...base, offer },
    new Set(areas).size > 1 && { type: 'sizes', ...base, from: Math.min(...areas), to: Math.max(...areas), types: [...new Set(free.map(({ unit_type }) => unit_type).filter(Boolean))] },
    ...chosen.filter(({ unit }) => Number(unit.area) > 0).map((kind) => ({ type: 'unit', ...base, kind })),
  ].filter(Boolean)
}

/** One project's film, or those chosen in the dashboard, the last one chosen first. All of it is kept in memory, so the screen can lose its internet. */
export async function loadFilm(uuid) {
  const list = uuid ? [{ uuid }] : await read('projects/filters?on_display=1&per_page=500')
  const parts = []
  for (const { uuid: id } of list) parts.push(await scenesOf(id, unitsOf(list.length)))
  const shown = parts.filter((scenes) => scenes.length)
  if (!shown.length) throw Object.assign(new Error(uuid ? 'لا توجد صور أو وحدات متاحة لعرضها.' : 'اختر المشاريع التي تظهر هنا من صفحة المشاريع في لوحة التحكم.'), { empty: true })

  const faces = shown.flatMap(([hero]) => (shown.length > 1 ? hero.photos.slice(0, 1) : hero.photos))
  const scenes = [{ type: 'opening', photos: faces }, ...shown.flat(), { type: 'closing', photos: faces, whatsapp: shown[0][0].project.whatsapp }]
  return scenes.map((scene) => ({ ...scene, seconds: SECONDS[scene.type] }))
}
