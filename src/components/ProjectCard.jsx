import { useState } from 'react'
import { Link } from 'react-router'
import { motion } from 'framer-motion'
import { Cover, EASE, Icon, Offer, Parallax, Wipe } from './ui'
import { getFlight, takeOff } from '../lib/flight'
import { hasPrice, meterRange, plotOf, price, summaryPoints, units } from '../lib/format'

const kind = (project) => (project.project_type === 'commercial' ? 'تجاري' : 'سكني')

/** "قطعة" small, "135" large. A mall has a name instead of a number. */
function Name({ name, size }) {
  const { label, number, rest, title } = plotOf(name)
  if (!number) return <span dir="auto" className={`block text-start leading-[1.15] font-light text-primary-dark ${size.name}`}>{title}</span>
  return (
    <span className="flex flex-wrap items-baseline gap-x-3">
      <span className={`font-semibold text-primary ${size.label}`}>{label}</span>
      <span className={`leading-[1.05] font-light text-primary-dark tabular-nums ${size.number}`}>{number}</span>
      {rest && <span className={`font-semibold text-primary ${size.label}`}>{rest}</span>}
    </span>
  )
}

const Status = ({ project }) => (
  <span className="flex shrink-0 items-center gap-2 text-sm font-semibold text-text-muted">
    <span className={`size-1.5 ${project.status === 1 ? 'bg-emerald-600' : 'bg-accent'}`} />{kind(project)}، {project.status_name}
  </span>
)

function Availability({ project }) {
  const count = project.available_units_count
  if (!count) return <span className="text-text-muted">لا توجد وحدات متاحة حاليًا</span>
  const range = !hasPrice(project.min_price) && meterRange(project.min_meter_price, project.max_meter_price)
  const cost = hasPrice(project.min_price) ? price(project.min_price) : range
  const intro = range ? '، سعر المتر' : cost ? '، تبدأ من' : ''
  return (
    <span>
      <span className="block text-sm text-text-muted">{units(count)} {count === 2 ? 'متاحتان' : 'متاحة'}{intro}</span>
      {cost && <span className={`block font-bold text-primary ${range ? 'text-lg' : 'text-xl whitespace-nowrap'}`}>{cost}</span>}
    </span>
  )
}

const Details = () => (
  <span className="flex shrink-0 items-center gap-2 font-bold text-primary">
    التفاصيل<Icon name="arrow_back" className="text-accent-dark transition-transform duration-500 ease-(--ease-brand) group-hover:-translate-x-2" />
  </span>
)

const Discount = ({ project }) => <Offer discount={project.discount} className="tag absolute end-0 top-0 z-10 px-5 py-2 ps-5 pe-6 text-base" />
// The slight resting zoom hides the thin dark frame some uploaded pictures carry.
const zoom = 'scale-[1.015] transition-transform duration-[1.4s] ease-(--ease-brand) group-hover:scale-[1.045]'

/** True for the card its picture is flying back to: it must already be in place. */
const useReturning = (uuid) => useState(() => Boolean(getFlight()?.back && getFlight().uuid === uuid))[0]

/** A full-width plate: the picture on one side, its name set large on the other. */
export function ProjectFeature({ project, flip = false, eager = false }) {
  const { place } = plotOf(project.name)
  const points = summaryPoints(project)
  const returning = useReturning(project.uuid)
  return (
    <article className="col-span-full">
      <Link to={`/projects/${project.uuid}`} onClick={(event) => takeOff(event, project.uuid)} className="group grid grid-cols-1 items-end gap-x-12 gap-y-6 lg:grid-cols-12">
        <div data-photo={project.uuid} className={`relative lg:col-span-8 ${flip ? 'lg:order-2' : ''}`}>
          <Wipe still={returning} className="w-full">
            <Discount project={project} />
            <Parallax amount={28} className="aspect-4/3 sm:aspect-16/9 lg:aspect-auto lg:h-[33rem]">
              <Cover src={project.image} alt={project.name} eager={eager} sizes="(min-width: 1024px) 800px, 100vw" className={zoom} />
            </Parallax>
          </Wipe>
          <span className="draw absolute inset-x-0 -bottom-0.5" />
        </div>
        <motion.div initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, delay: 0.25, ease: EASE }} className="lg:col-span-4">
          <Status project={project} />
          <h3 className="mt-4">
            {place && <span className="mb-1 block text-2xl font-bold text-primary">{place}</span>}
            <Name name={project.name} size={{ label: 'text-2xl', number: 'text-7xl xl:text-8xl', name: 'text-6xl xl:text-7xl' }} />
          </h3>
          <p className="mt-4 text-text-muted">{project.address}</p>
          {points.length > 0 && <p className="mt-4 line-clamp-3 leading-[1.85] text-text">{points.join('، ')}</p>}
          <div className="mt-6 flex items-end justify-between gap-4 border-t border-border pt-5"><Availability project={project} /><Details /></div>
        </motion.div>
      </Link>
    </article>
  )
}

export function ProjectCard({ project, index = 0, wide = false, className = '' }) {
  const { place } = plotOf(project.name)
  const returning = useReturning(project.uuid)
  return (
    <motion.article
      initial={returning ? false : { opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.8, delay: index * 0.09, ease: EASE }}
      className={className}
    >
      <Link to={`/projects/${project.uuid}`} onClick={(event) => takeOff(event, project.uuid)} className="group flex h-full flex-col">
        <div className="relative">
          <Discount project={project} />
          <div data-photo={project.uuid} className={`overflow-hidden ${wide ? 'aspect-4/3 lg:aspect-auto lg:h-[27rem]' : 'aspect-4/3'}`}>
            <Cover src={project.image} alt={project.name} sizes={`(min-width: 1024px) ${wide ? 700 : 400}px, (min-width: 640px) 50vw, 100vw`} className={zoom} />
          </div>
          <span className="draw absolute inset-x-0 -bottom-0.5" />
        </div>
        <div className="mt-5 flex items-baseline justify-between gap-4">
          <span className="text-lg font-bold text-primary">{place || 'مدينة الشروق'}</span><Status project={project} />
        </div>
        <h3 className="mt-1"><Name name={project.name} size={{ label: 'text-lg', number: 'text-6xl', name: 'text-5xl' }} /></h3>
        <p className="mt-2 truncate text-[0.95rem] text-text-muted">{project.address}</p>
        <div className="mt-auto pt-5"><div className="flex min-h-17 items-end justify-between gap-4 border-t border-border pt-4"><Availability project={project} /><Details /></div></div>
      </Link>
    </motion.article>
  )
}
