import { useRef, useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Choices, Cover, EASE, Icon, LoadError, Offer, SectionHead, SweepLabel, WIPE, sources } from './ui'
import { useApi } from '../lib/api'
import { getFlight, takeOff } from '../lib/flight'
import { hasPrice, meterRange, number, plotOf, price } from '../lib/format'

const TABS = [
  { value: '', label: 'الأحدث' },
  { value: 'type=residential', label: 'سكني' },
  { value: 'type=commercial', label: 'تجاري' },
  { value: 'is_offer=1', label: 'العروض' },
]
const SHOWN = 6
const STAGE_SIZES = '(min-width: 1024px) 65vw, 86vw'
// The website's list page keeps offers under a shorter name in its address.
const listAddress = (tab) => `/projects${tab ? `?${tab.replace('is_offer', 'offer')}` : ''}`

/** One project at a time: its plot number in a list, its picture on a stage. Phones get the same as cards to swipe. */
export default function ProjectsSection() {
  const [tab, setTab] = useState('')
  const { data, pagination, error, loading, retry } = useApi(`projects/filters?per_page=7${tab && `&${tab}`}`, { keep: true })
  const projects = data?.slice(0, SHOWN)
  const all = <Link to={listAddress(tab)} className="btn btn-sweep w-full"><SweepLabel>كل المشاريع{pagination && ` (${pagination.total})`}</SweepLabel></Link>

  return (
    <section id="projects" className="section overflow-hidden bg-white">
      <div className="shell">
        <SectionHead title={<>اختر من <span className="text-accent-deep">مشاريعنا</span></>} action={<Choices id="home-projects" label="نوع المشاريع" options={TABS} value={tab} onChange={setTab} />} />
        {error ? <LoadError retry={retry} /> : !projects ? <Skeleton /> : (
          <div aria-busy={loading} className={`transition-opacity duration-300 ${loading ? 'opacity-40' : ''}`}>
            <Directory projects={projects} all={all} />
            <Swiper key={projects[0]?.uuid} projects={projects} />
            <div className="mt-8 lg:hidden">{all}</div>
          </div>
        )}
      </div>
    </section>
  )
}

/** "قطعة" small, "135" large; a mall has a name instead. */
function Plot({ name, big, small, title: titleSize }) {
  const { label, number: plot, rest, title } = plotOf(name)
  if (!plot) return <span dir="auto" className={`truncate font-light ${titleSize}`}>{title}</span>
  return (
    <span className="flex min-w-0 items-baseline gap-x-2.5 whitespace-nowrap">
      <span className={`font-semibold ${small}`}>{label}</span>
      <span className={`font-light tabular-nums ${big}`}>{plot}</span>
      {rest && <span className={`truncate font-semibold ${small}`}>{rest}</span>}
    </span>
  )
}

const placeOf = (project) => plotOf(project.name).place || 'مول تجاري'

function figuresOf(project) {
  const range = meterRange(project.min_meter_price, project.max_meter_price)
  return [
    { label: 'وحدات متاحة', value: project.available_units_count ? number(project.available_units_count) : 'لا توجد حاليًا' },
    hasPrice(project.min_price) ? { label: 'تبدأ من', value: price(project.min_price) } : range && { label: 'سعر المتر', value: range },
  ].filter(Boolean)
}

function Directory({ projects, all }) {
  const stage = useRef(null)
  const still = useReducedMotion()
  // Back from a project, the stage shows it again so that its picture has somewhere to land.
  const [{ uuid, turn }, setChosen] = useState(() => ({ uuid: getFlight()?.back ? getFlight().uuid : null, turn: 0 }))
  const project = projects.find((item) => item.uuid === uuid) ?? projects[0]
  const show = (next) => next.uuid !== project.uuid && setChosen({ uuid: next.uuid, turn: turn + 1 })
  const open = (event, target) => {
    // A finger presses a row without pointing at it first, so the stage may still show another project.
    if (target.uuid === project.uuid) takeOff(event, target.uuid, stage.current)
  }

  const loaded = useRef(false)
  const preload = () => {
    if (loaded.current) return
    loaded.current = true
    projects.forEach(({ image }) => image && Object.assign(new Image(), { sizes: STAGE_SIZES, srcset: sources(image) ?? '' }))
  }

  if (!project) return <p className="py-10 text-lg text-text-muted">لا توجد مشاريع هنا حاليًا.</p>

  return (
    <div onPointerEnter={preload} className="hidden grid-cols-[23rem_1fr] gap-x-10 lg:grid xl:grid-cols-[26rem_1fr] xl:gap-x-14">
      <div className="flex flex-col">
        <ul className="border-b border-border">
          {projects.map((item) => {
            const active = item.uuid === project.uuid
            return (
              <li key={item.uuid} className="border-t border-border">
                <Link
                  to={`/projects/${item.uuid}`}
                  onPointerEnter={(event) => event.pointerType === 'mouse' && show(item)}
                  onFocus={() => show(item)}
                  onClick={(event) => open(event, item)}
                  className={`relative flex h-20 items-center justify-between gap-4 transition-[padding,color] duration-500 ease-(--ease-brand) ${active ? 'ps-6 text-primary-dark' : 'text-primary/75'}`}
                >
                  <span aria-hidden="true" className={`absolute inset-y-0 start-0 w-1.5 origin-bottom bg-accent transition-transform duration-500 ease-(--ease-brand) ${active ? '' : 'scale-y-0'}`} />
                  <Plot name={item.name} big="text-4xl leading-none xl:text-5xl" small="text-base" title="text-3xl" />
                  <span className="shrink-0 text-end text-[0.95rem] font-semibold">{placeOf(item)}</span>
                </Link>
              </li>
            )
          })}
        </ul>
        <div className="mt-auto pt-6">{all}</div>
      </div>

      {/* Runs out to the edge of the window. */}
      <div className="relative min-h-[36rem] me-[calc((100vw-min(100vw,80rem))/-2-2rem)]">
        <div ref={stage} data-photo={project.uuid} className="absolute inset-0 isolate overflow-hidden bg-surface-dark">
          <AnimatePresence initial={false}>
            <motion.div
              key={turn}
              style={{ zIndex: turn }}
              initial={still ? { opacity: 0 } : { clipPath: WIPE.hidden }}
              animate={still ? { opacity: 1 } : { clipPath: WIPE.shown }}
              exit={{ opacity: 0.99, transition: { duration: 1 } }}
              transition={{ duration: 0.9, ease: EASE }}
              className="absolute inset-0"
            >
              <Cover src={project.image} alt={project.name} sizes={STAGE_SIZES} />
            </motion.div>
          </AnimatePresence>
        </div>
        <Link to={`/projects/${project.uuid}`} tabIndex={-1} aria-hidden="true" onClick={(event) => open(event, project)} className="absolute inset-0 z-10" />
        <Offer discount={project.discount} className="tag absolute start-0 top-0 z-10 px-5 py-2 ps-5 pe-6 text-base" />
        <dl className="pointer-events-none absolute start-0 bottom-0 z-10 flex gap-10 bg-white pe-24 pt-6 pb-4 [clip-path:polygon(6rem_0,100%_0,100%_100%,0_100%)] ps-8">
          {figuresOf(project).map((figure) => (
            <div key={figure.label} className="flex flex-col-reverse justify-end">
              <dd className="text-2xl font-bold whitespace-nowrap text-primary">{figure.value}</dd>
              <dt className="text-sm whitespace-nowrap text-text-muted">{figure.label}</dt>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}

function Swiper({ projects }) {
  return (
    <ul className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:hidden">
      {projects.map((project) => (
        <li key={project.uuid} className="w-[84%] shrink-0 snap-start sm:w-[46%]">
          <Link to={`/projects/${project.uuid}`} onClick={(event) => takeOff(event, project.uuid)} className="block">
            <div className="relative">
              <div data-photo={project.uuid} className="aspect-4/5 overflow-hidden"><Cover src={project.image} alt={project.name} sizes={STAGE_SIZES} /></div>
              <Offer discount={project.discount} className="tag absolute end-0 top-0 px-5 py-2 ps-5 pe-6 text-base" />
            </div>
            <div className="flex items-end justify-between gap-3 pt-4 text-primary-dark">
              <span className="min-w-0">
                <span className="block font-bold text-primary">{placeOf(project)}</span>
                <Plot name={project.name} big="text-5xl leading-tight" small="text-lg" title="block text-4xl leading-tight" />
              </span>
              <span className="flex size-12 shrink-0 items-center justify-center bg-accent text-xl"><Icon name="arrow_back" /></span>
            </div>
            <dl className="mt-3 flex gap-7 border-t border-border pt-3">
              {figuresOf(project).map((figure) => (
                <div key={figure.label} className="flex flex-col-reverse justify-end"><dd className="font-bold whitespace-nowrap text-primary">{figure.value}</dd><dt className="text-sm whitespace-nowrap text-text-muted">{figure.label}</dt></div>
              ))}
            </dl>
          </Link>
        </li>
      ))}
    </ul>
  )
}

function Skeleton() {
  return (
    <div aria-hidden="true" className="gap-x-14 lg:grid lg:grid-cols-[26rem_1fr]">
      <div className="hidden space-y-4 lg:block">{Array.from({ length: SHOWN }, (_, n) => <div key={n} className="skeleton h-16" />)}</div>
      <div className="skeleton aspect-4/5 w-[84%] lg:aspect-auto lg:h-[36rem] lg:w-full" />
    </div>
  )
}
