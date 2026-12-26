import { number } from './format'
import { EXTRAS, FLOORS, percent, plain } from './project'

/*
 * A unit's facts are typed by hand in the dashboard as "label: value", in many spellings, and again in its description.
 * They are read into the parts the page draws; the description itself is still shown whole to whoever opens it.
 */

const tidy = (text) => text.replace(/(\d)(?=[\u0621-\u064a])/g, '$1 ').replace(/\s+/g, ' ').trim()

/** "50% مقدم – الباقي على 24 شهر", "مقدم 10% + دفعة 10% بعد سنة ونصف - 5 سنوات", several of them between "|". */
function readPlan(text) {
  const down = percent(text, /(\d+)%\s*مقدم/) || percent(text, /مقدم\s*(\d+)%/)
  const later = text.match(/دفعة\s*(\d+)%\s*(بعد [^-–]+)/)
  const upTo = text.match(/حتى\s+(.+)$/)?.[1]
  const over = text.match(/(?:الباق[يى]|تقسيط)\s*(?:عل[ىي])?\s*(\d.*|سن.*)$/)?.[1] ?? text.match(/[-–]\s*(\d+ (?:سن|شه)[^-–]*)$/)?.[1]
  if (!down || (!over && !upTo) || /خصم/.test(text)) return null
  return { down, handover: Number(later?.[1]) || 0, handoverLabel: later && tidy(later[2]), over: tidy(upTo ?? over), upTo: Boolean(upTo) }
}

export function readTerms(unit) {
  const written = (unit.installment_payment_system ?? '').split('|').map((plan) => plan.replace(/^["\s]+|["\s]+$/g, '')).filter(Boolean)
  const plans = written.map(readPlan)
  const known = plans.length > 0 && plans.every(Boolean)
  const cashText = (unit.cash_payment_system ?? '').trim()
  const cash = percent(cashText, /خصم\s*(\d+)%/)
  const cashNote = cash ? cashText.match(/كاش\s+(على .+)$/)?.[1] : undefined
  const isSaid = cash > 0 || /السعر شامل/.test(cashText) || !cashText
  return {
    plans: known ? plans : [],
    cash,
    cashNote,
    notes: [...(known ? [] : written), ...(isSaid ? [] : [cashText])],
  }
}

/** "من 10 الي 14 شهر" is "10 - 14 شهر". */
function readDelivery(value) {
  if (/فوري/.test(value)) return 'فوري'
  const months = value.match(/\d+/g)
  return months && /شه/.test(value) ? `${months.slice(0, 2).join(' - ')} ${months.length === 1 && Number(months[0]) <= 10 ? 'شهور' : 'شهر'}` : value
}

const ROOMS = [
  { is: /رئيسية|ماستر/, icon: 'king_bed', name: 'غرفة رئيسية' },
  { is: /غرف[ةه] ملابس/, icon: 'checkroom', name: 'غرفة ملابس' },
  { is: /استقبال|ريسبشن/, icon: 'meeting_room', name: 'استقبال' },
  { is: /صال[ةه] (واسعة|كبيرة)/, icon: 'living', name: 'صالة واسعة' },
  { is: /صالون/, icon: 'chair', name: 'صالون' },
  { is: /انتري/, icon: 'weekend', name: 'أنتريه' },
  { is: /سفرة/, icon: 'table_restaurant', name: 'سفرة' },
  { is: /معيشة/, icon: 'tv', name: 'معيشة' },
  { is: /مطبخ/, icon: 'countertops', name: 'مطبخ' },
  { is: /غسيل/, icon: 'local_laundry_service', name: 'غرفة غسيل' },
  { is: /تيراس|تراس(?! مول)/, icon: 'balcony', name: 'تراس' },
]

const linesOf = (text) => String(text ?? '').split(/\r?\n/).map((line) => line.trim()).filter(Boolean)

export function readUnit(unit) {
  const lines = linesOf(unit.description)
  // Only the lines that list rooms; elsewhere "تراس" is also the name of a mall.
  const listed = lines.filter((line) => /^(🔹|🛏|🛋|✨|🚿|🌿|🍽)/u.test(line)).map(plain)
  const rooms = ROOMS.map((room) => ({ ...room, line: listed.find((line) => room.is.test(line)) }))
    .filter(({ line }) => line)
    .map(({ icon, name, line }) => (name === 'تراس' && /تراسات|2 ت/.test(line) ? { icon, name: 'أكثر من تراس' } : { icon, name }))
  const uses = lines.filter((line) => line.startsWith('✔')).map((line) => line.replace(/^✔️?\s*/u, '').trim())

  const included = [unit.cash_payment_system, ...lines].map((line) => plain(line).match(/(?:^|السعر |\s)(?:شامل|يشمل)(?!ا)(.*)$/)).filter((match) => match && !/غير\s*$/.test(match.input.slice(0, match.index + 1))).map((match) => match[1].replace(/جراج.*$/, '')).join(' ')
  const found = { rooms, uses: [...new Set(uses)], extras: [], finishes: [], other: [], garden: null, basement: null, delivery: null }

  unit.unit_informations.forEach(({ label, value }) => {
    const name = plain(label)
    const text = String(value ?? '').trim()
    if (!text || text === '0') return
    const extra = EXTRAS.find(({ is }) => is.test(name)) ?? (name === 'عداد' ? { icon: 'speed' } : null)
    const size = Number(text.replace(/,/g, '').match(/\d+(\.\d+)?/)?.[0])
    if (extra && size) {
      const optional = /اختياري/.test(name)
      found.extras.push({ name: label.replace(/\s*\(.*?\)\s*/g, ' ').trim(), icon: extra.icon, cost: size, optional, included: !optional && Boolean(extra.is?.test(included)) })
    } else if (/بيزمنت/.test(name) && size) found.basement = size
    else if (/جاردن|جادرن|حديقة/.test(name) && size) found.garden = size
    else if (/^(ال)?(تسليم|استلام)$/.test(name)) found.delivery = readDelivery(text)
    else if (name === 'التشطيب' && /طوب|تشطيب/.test(text)) found.finishes.push({ icon: 'format_paint', label: 'التشطيب', text })
    else if (/^(تشطيب الواجهة|الواجهة الخارجية)$/.test(name)) found.finishes.push({ icon: 'domain', label: 'الواجهة', text })
    else if (name === 'المداخل') found.finishes.push({ icon: 'door_front', label: 'المداخل', text })
    // The floor and the direction are at the top of the page.
    else if (!/^(الدور|الواجهة|المساحة|مساحة)$/.test(name)) found.other.push({ label, value: text })
  })

  // The malls write these two in the description only.
  const deposit = lines.map((line) => percent(line, /وديعة صيانة\s*(\d+)%/)).find(Boolean)
  const parking = lines.map((line) => line.match(/جراج:\s*([\d,]+)\s*جنيه/)?.[1]).find(Boolean)
  if (deposit) found.extras.push({ name: 'وديعة صيانة', icon: 'build', text: `${deposit}%` })
  if (parking && !found.extras.some(({ icon }) => icon === 'garage')) found.extras.push({ name: 'جراج', icon: 'garage', cost: Number(parking.replace(/,/g, '')) })
  return found
}

/** "الثاني"، "الأرضي + بيزمنت"، "الأول + الثاني" */
export function floorName(unit) {
  const text = plain(unit.floor)
  const floors = FLOORS.filter(({ is }) => is.test(text)).map(({ name }) => name)
  if (floors.length === 0) return null
  return [...floors, /بيزمنت|بدروم/.test(text) && 'بيزمنت'].filter(Boolean).join(' + ')
}

export const meters = (value) => ({ value: number(value), unit: 'م²' })
