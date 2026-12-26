import { splitName, textBlocks } from './format'

/*
 * The dashboard's description is one long text, but most of it repeats a few fixed parts: how to pay, what the extras
 * cost, the finishes. Those are read out here so the page can draw them. Whatever is not recognised stays in `rest`.
 */

export const EXTRAS = [
  { is: /سانسير/, icon: 'elevator' },
  { is: /كهرب/, icon: 'bolt' },
  { is: /ميا/, icon: 'water_drop' },
  { is: /غاز/, icon: 'gas_meter' },
  { is: /جراج/, icon: 'garage' },
]

const FINISHES = [
  { is: /^الواجهة\s+/, icon: 'domain', label: 'الواجهة' },
  { is: /^المداخل\s+/, icon: 'door_front', label: 'المداخل' },
]

/** "أسانسير: 100,000 ج.م", "جراج (اختياري) 150,000 ج.م" */
function readExtra(line) {
  const match = line.match(/^(.+?)[\s:：]+([\d,]+)\s*ج\.?م\.?$/)
  if (!match) return null
  const optional = /اختياري/.test(match[1])
  const name = match[1].replace(/\s*\(.*?\)\s*/g, ' ').trim()
  return { name, optional, cost: Number(match[2].replace(/,/g, '')), icon: EXTRAS.find(({ is }) => is.test(name))?.icon ?? 'add_circle' }
}

export const percent = (text, pattern) => Number(text.match(pattern)?.[1]) || 0

/** Either one plan over a few lines ("50% مقدم", "والباقي على سنتين") or one plan on each line. */
function readPayment(items) {
  const plans = []
  const notes = []
  let cash = 0
  let included = ''

  items.forEach((item) => {
    const down = percent(item, /(\d+)%\s*مقدم/)
    const over = item.match(/(?:الباقي على|تقسيط)\s+(.+)$/)?.[1]
    if (/كاش/.test(item) && percent(item, /خصم\s*(\d+)%/)) cash = percent(item, /خصم\s*(\d+)%/)
    else if (down) plans.push({ down, handover: percent(item, /(\d+)%\s*عند الاستلام/), over })
    else if (over && plans.length && !plans.at(-1).over) plans.at(-1).over = over
    else if (/السعر شامل/.test(item)) included = item
    else notes.push(item)
  })

  return plans.length > 0 && plans.every((plan) => plan.over && plan.down + plan.handover < 100) ? { plans, cash, included, notes } : null
}

/** Headings with what stands under them. */
function sectionsOf(blocks) {
  const sections = [{ lines: [], blocks: [] }]
  blocks.forEach((block) => {
    // A second list after a heading's own is not part of it: the finishes, written as lines of their own.
    const last = sections.at(-1)
    if (block.type === 'heading') sections.push({ heading: block.text, lines: [], blocks: [block] })
    else if (last.heading && last.blocks.length > 1) sections.push({ lines: block.items ?? [block.text], blocks: [block] })
    else {
      last.lines.push(...(block.items ?? [block.text]))
      last.blocks.push(block)
    }
  })
  return sections.filter((section) => section.blocks.length > 0)
}

export function readDescription(project) {
  const found = { payment: null, extras: [], finishes: [], nearby: [], delivery: null, rest: [] }
  const { place } = splitName(project.name)
  let included = ''

  sectionsOf(textBlocks(project.description)).forEach(({ heading = '', lines, blocks }) => {
    if (/السداد/.test(heading)) {
      found.payment = readPayment(lines)
      if (found.payment) included += found.payment.included
      else found.rest.push(...blocks)
      return
    }
    if (/^الخدمات/.test(heading)) {
      const extras = lines.map(readExtra)
      if (extras.every(Boolean)) {
        found.extras = extras
        // "(السعر شامل ... – الجراج اختياري ويضاف)"
        included += heading.match(/السعر شامل([^–)]*)/)?.[0] ?? ''
      } else found.rest.push(...blocks)
      return
    }
    // The units themselves say this better.
    if (/مساحات/.test(heading) && project.units.length > 0) return
    if (heading === 'الموقع') {
      found.nearby = lines.filter((line) => !(place && line.includes(place)))
      return
    }
    if (heading) {
      found.rest.push(...blocks)
      return
    }

    const left = lines.filter((line) => {
      const finish = line.length < 60 && FINISHES.find(({ is }) => is.test(line))
      const delivery = line.match(/^التسليم خلال\s+(.{1,20})$/)
      if (finish) found.finishes.push({ ...finish, text: line.replace(finish.is, '') })
      if (delivery) found.delivery = delivery[1]
      return !finish && !delivery
    })
    if (left.length === lines.length) found.rest.push(...blocks)
    else found.rest.push(...left.map((text) => ({ type: 'text', text })))
  })

  found.extras.forEach((extra) => {
    const known = EXTRAS.find(({ is }) => is.test(extra.name))
    extra.included = !extra.optional && Boolean(known?.is.test(included))
  })
  return found
}

// Written by hand in the dashboard, in many spellings.
export const FLOORS = [
  { level: 0, is: /ارضي|بيزمنت|بدروم/, name: 'الأرضي' },
  { level: 1, is: /(^|\s)(ال)?اول/, name: 'الأول' },
  { level: 2, is: /(^|\s)(ال)?[ثت]اني/, name: 'الثاني' },
  { level: 3, is: /(^|\s)(ال)?[ثت]الت|ثالث/, name: 'الثالث' },
  { level: 4, is: /رابع/, name: 'الرابع' },
  { level: 5, is: /خامس/, name: 'الخامس' },
]
export const plain = (text) => String(text ?? '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').trim()

/** From the right side of the building to its left, as one sees it. */
const side = (unit) => (/يمين/.test(unit.name) ? 0 : /يسار/.test(unit.name) ? 2 : 1)

/** "أمامي يمين" */
export function unitPlace(unit) {
  const direction = (unit.view_direction ?? '').replace(/^امامي/, 'أمامي')
  return [direction, ['يمين', '', 'يسار'][side(unit)]].filter(Boolean).join(' ')
}

const MOST_ON_A_FLOOR = 10

/** The units floor by floor, the highest first. Null where that would not look like a building. */
export function floorsOf(units) {
  const floors = new Map()
  for (const unit of units) {
    const floor = FLOORS.find(({ is }) => is.test(plain(unit.floor)))
    if (!floor) return null
    if (!floors.has(floor.level)) floors.set(floor.level, { ...floor, units: [] })
    floors.get(floor.level).units.push(unit)
  }
  const list = [...floors.values()].sort((a, b) => b.level - a.level)
  if (units.length < 3 || list.length < 2 || list.some((floor) => floor.units.length > MOST_ON_A_FLOOR)) return null
  // The same flat stands above itself on every floor.
  list.forEach((floor) => floor.units.sort((a, b) => side(a) - side(b) || unitPlace(a).localeCompare(unitPlace(b)) || a.area - b.area))
  return list
}

// The same keys as FacilityIcons in the dashboard, with the nearest icon in the website's own set.
const FACILITIES = {
  pool: 'pool', gym: 'fitness_center', garden: 'yard', parking: 'local_parking', elevator: 'elevator', security: 'security', camera: 'videocam',
  intercom: 'doorbell', gate: 'gate', mosque: 'mosque', kids: 'child_care', shops: 'storefront', cafe: 'local_cafe', club: 'deck', roof: 'roofing',
  storage: 'inventory_2', generator: 'bolt', water: 'water_drop', gas: 'gas_meter', wifi: 'wifi', air: 'mode_fan', fire: 'fire_extinguisher',
  meeting: 'groups', hospital: 'medical_services',
}
export const facilityIcon = (key) => FACILITIES[key] ?? 'check_circle'
