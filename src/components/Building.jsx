import { Link } from 'react-router'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { EASE, Icon, Photo, SweepLabel, UnitStatus } from './ui'
import { area, hasPrice, isEmpty, keepDashes, number, price, unitStatus } from '../lib/format'
import { unitPlace } from '../lib/project'

// Lit where someone can still move in.
const WINDOW = {
  available: 'bg-accent text-primary-dark hover:bg-accent-light',
  reserved: 'border border-accent/70 text-accent-light hover:bg-accent/15',
  sold: 'bg-white/7 text-white/60 hover:bg-white/12',
}

const kindOf = (unit) => (['دوبلكس', 'روف'].includes(unit.unit_type) ? unit.unit_type : unitPlace(unit))

/** The building as it stands: a row for each floor, a window for each unit. */
export default function Building({ floors, chosen, onChoose, current }) {
  const all = floors.flatMap((floor) => floor.units)
  const unit = all.find(({ uuid }) => uuid === chosen) ?? all.find(({ status }) => status === 'available') ?? all[0]
  const statuses = ['available', 'reserved', 'sold'].map((status) => ({ status, count: all.filter((item) => item.status === status).length })).filter(({ count }) => count > 0)

  return (
    <div className="grid items-end gap-x-14 gap-y-8 lg:grid-cols-[1fr_24rem]">
      <div>
        <ul className="mb-8 flex flex-wrap gap-x-6 gap-y-2 text-white/85">
          {statuses.map(({ status, count }) => (
            <li key={status} className="flex items-center gap-2.5"><span aria-hidden="true" className={`size-4 ${WINDOW[status]}`} />{unitStatus(status).label} <b>{count}</b></li>
          ))}
        </ul>

        {/* The curved crown over the entrance side of our buildings. */}
        <svg viewBox="0 0 92 30" aria-hidden="true" fill="none" className="mx-auto block w-32 text-white/40 sm:w-40">
          <path d="M0 29Q6 13 24 12Q46 -11 68 12Q86 13 92 29" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        </svg>
        <div aria-hidden="true" className="-mx-2 h-2 border border-white/40" />
        <div className="border-x border-white/40">
          {floors.map((floor, row) => <Floor key={floor.level} floor={floor} order={floors.length - 1 - row} chosen={unit} onChoose={onChoose} current={current} />)}
        </div>
        <div aria-hidden="true" className="-mx-5 h-px bg-white/60 sm:-mx-6" />
      </div>

      <div className="hidden lg:block"><Preview unit={unit} current={current} /></div>
    </div>
  )
}

function Floor({ floor, order, chosen, onChoose, current }) {
  const still = useReducedMotion()
  const { units } = floor
  // More than four do not fit side by side on a phone.
  const narrow = units.length > 4 ? Math.ceil(units.length / 2) : units.length
  return (
    <div role="group" aria-label={`الدور ${floor.name}`} className="border-b border-white/20 px-3 pt-2 pb-3 last:border-b-0 sm:px-4 sm:py-3">
      <div className="sm:flex sm:items-stretch sm:gap-4">
        <p className="mb-1.5 text-sm text-white/70 sm:mb-0 sm:flex sm:w-14 sm:shrink-0 sm:items-center sm:text-base">{floor.name}</p>
        <div style={{ '--narrow': narrow, '--wide': units.length }} className="grid flex-1 grid-cols-[repeat(var(--narrow),minmax(0,1fr))] gap-2 sm:grid-cols-[repeat(var(--wide),minmax(0,1fr))]">
          {units.map((unit, index) => (
            <motion.button
              key={unit.uuid}
              type="button"
              onClick={() => onChoose(unit.uuid)}
              aria-pressed={unit === chosen}
              aria-label={`${unit.name}، ${area(unit.area)}، ${unitStatus(unit.status).label}`}
              initial={still ? false : { opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: order * 0.14 + index * 0.05 }}
              className={`relative flex min-h-16 min-w-0 cursor-pointer flex-col items-center justify-center px-1 py-2 transition-colors duration-200 focus-visible:outline-white lg:min-h-19 ${WINDOW[unit.status] ?? WINDOW.available} ${unit === chosen ? 'outline-3 outline-offset-2 outline-white' : ''}`}
            >
              {unit.uuid === current && <Icon name="location_on" className="absolute start-1 top-1 text-lg" />}
              <span className="text-xl leading-none font-bold tabular-nums lg:text-2xl">{number(unit.area)}</span>
              <span className="mt-1.5 w-full truncate text-center text-xs leading-tight font-semibold">{kindOf(unit)}</span>
            </motion.button>
          ))}
        </div>
      </div>
      {/* Without room beside the building, the unit opens under its own floor. */}
      {units.includes(chosen) && <div className="mt-4 mb-1 lg:hidden"><Preview unit={chosen} current={current} compact /></div>}
    </div>
  )
}

function Preview({ unit, current, compact = false }) {
  const garden = Math.max(Number(unit.garden_area) || 0, Number(unit.outdoor_space) || 0)
  const facts = [
    unit.bedrooms > 0 && { icon: 'bed', label: 'غرف النوم', text: unit.bedrooms },
    unit.bathrooms > 0 && { icon: 'bathtub', label: 'الحمامات', text: unit.bathrooms },
    !isEmpty(garden) && { icon: 'yard', label: 'المساحة الخارجية', text: area(garden) },
  ].filter(Boolean)

  return (
    <div aria-live="polite" className="bg-white text-text">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={unit.uuid} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.16, ease: EASE }}>
          <div className={`relative border-b border-border ${compact ? 'aspect-2/1' : 'aspect-4/3'}`}>
            <Photo src={unit.image} alt={`صورة ${unit.name}`} fit="object-contain p-3" sizes="(min-width: 1024px) 384px, 100vw" className="size-full" />
          </div>
          <div className={compact ? 'p-4' : 'p-5'}>
            <div className="flex items-center justify-between gap-4">
              <p className="text-4xl font-light text-primary-dark">{area(unit.area)}</p>
              <UnitStatus status={unit.status} />
            </div>
            <h3 className="mt-1 font-semibold text-text-muted">{keepDashes(unit.name)}</h3>
            <div className="mt-4 mb-5 flex min-h-7 flex-wrap items-center gap-x-6 gap-y-1 text-lg font-bold text-primary">
              {facts.map((fact) => <span key={fact.label} className="flex items-center gap-2"><Icon name={fact.icon} className="text-2xl text-accent-dark" /><span className="sr-only">{fact.label}</span>{fact.text}</span>)}
              {hasPrice(unit.price) && <span className="ms-auto">{price(unit.price)}</span>}
            </div>
            {unit.uuid === current
              ? <p className="flex min-h-14 items-center justify-center gap-2 bg-surface-dark font-bold text-primary"><Icon name="location_on" className="text-xl text-accent-dark" />أنت هنا</p>
              : <Link to={`/units/${unit.uuid}`} className="btn btn-sweep w-full"><SweepLabel>تفاصيل الوحدة</SweepLabel></Link>}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
