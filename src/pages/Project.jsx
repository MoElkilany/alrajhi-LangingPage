import { useState } from 'react'
import { useParams } from 'react-router'
import { motion } from 'framer-motion'
import NotFound from './NotFound'
import BuildProgress from '../components/BuildProgress'
import Gallery from '../components/Gallery'
import { Features, Figures, More } from '../components/Facts'
import { Extras, Payment } from '../components/Payment'
import ProjectUnits from '../components/ProjectUnits'
import { useRequest } from '../components/RequestDialog'
import { Breadcrumb, EASE, Icon, LoadError, Offer, Photo, Reveal, SweepLabel } from '../components/ui'
import { useApi } from '../lib/api'
import { getFlight } from '../lib/flight'
import { hasPrice, isEmpty, number, soldLast, splitName, summaryPoints, usePageTitle } from '../lib/format'
import { facilityIcon, readDescription } from '../lib/project'

export default function Project() {
  const { uuid } = useParams()
  const { data: project, error, retry } = useApi(`projects/${uuid}`)
  usePageTitle(project?.name)

  if (error?.notFound) return <NotFound title="المشروع غير موجود" />
  if (error) return <div className="bg-white pt-26"><LoadError retry={retry} /></div>
  if (!project) return <Loading uuid={uuid} />
  return <Details key={uuid} project={project} />
}

/** "170 - 265", or one number where both ends are the same. */
const span = (values) => {
  const [min, max] = [Math.min(...values), Math.max(...values)]
  return min === max ? number(min) : `${number(min)} - ${number(max)}`
}

const monthOf = (date) => new Intl.DateTimeFormat('ar-EG-u-nu-latn', { month: 'long', year: 'numeric' }).format(new Date(date))

/** What people ask first, as numbers. */
function figuresOf(project, units, available, delivery) {
  const areas = units.map((unit) => Number(unit.area)).filter(Boolean)
  const prices = available.map((unit) => unit.price).filter(hasPrice)
  const meters = [project.min_meter_price, project.max_meter_price].filter(hasPrice)
  return [
    prices.length ? { label: 'تبدأ الأسعار من', value: number(Math.min(...prices)), unit: 'ج.م' } : meters.length > 0 && { label: 'سعر المتر', value: span(meters), unit: 'ج.م' },
    areas.length > 0 && { label: 'المساحات', value: span(areas), unit: 'م²' },
    units.length > 0 && { label: 'وحدات متاحة', value: available.length, unit: `من ${units.length}` },
    project.delivery_date ? { label: 'التسليم', text: monthOf(project.delivery_date) } : delivery && { label: 'التسليم خلال', text: delivery },
  ].filter(Boolean)
}

function Details({ project }) {
  const { place, title } = splitName(project.name)
  const [poster, setPoster] = useState(false)
  // The picture came here from its card, so it is already in place.
  const [flown] = useState(() => getFlight()?.uuid === project.uuid)
  const images = project.images.map((image) => image.path).filter(Boolean)
  const units = soldLast(project.units)
  const available = units.filter((unit) => unit.status === 'available')
  const { payment, extras, finishes, nearby, delivery, rest } = readDescription(project)
  const figures = figuresOf(project, units, available, delivery)
  // A summary of several points is what the page already shows; a single sentence is said nowhere else.
  const points = summaryPoints(project)
  const more = points.length === 1 ? [{ type: 'text', text: points[0] }, ...rest] : rest

  const hasTerms = Boolean(payment) || extras.length > 0 || finishes.length > 0 || project.facilities.length > 0
  const hasGallery = images.length > 1 || poster

  const isPriceHidden = !available.some((unit) => hasPrice(unit.price))
  const request = useRequest({ about: { project_uuid: project.uuid }, name: project.name, isPriceHidden })

  return (
    <div>
      <section data-hero={project.uuid} data-ready="" className={`relative flex items-end overflow-hidden bg-primary-dark text-white lg:min-h-[min(44rem,88svh)] ${poster ? '' : 'min-h-[34rem]'}`}>
        <motion.div initial={flown ? false : { scale: 1.08, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 1.4, ease: EASE }} className="absolute inset-0">
          <Photo src={images[0]} alt={project.name} eager onShape={(ratio) => setPoster(ratio < 0.95)} className={`size-full ${poster ? 'scale-110 blur-2xl' : ''}`} />
        </motion.div>
        <div className="absolute inset-0 bg-linear-to-t from-primary-dark via-primary-dark/35 to-primary-dark/20" />
        <div className="absolute inset-x-0 top-0 h-52 bg-linear-to-b from-primary-dark from-45% to-transparent" />
        {poster && (
          <div className="absolute start-auto end-8 top-28 bottom-32 hidden aspect-4/5 lg:block xl:end-[max(2rem,calc((100vw-80rem)/2+2rem))]">
            <Photo src={images[0]} alt="" fit="object-contain" sizes="480px" className="size-full" />
          </div>
        )}
        <motion.div initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: flown ? 0.55 : 0.2, ease: EASE }} className="shell relative pt-32 pb-10 md:pb-14">
          <Breadcrumb items={[{ label: 'الرئيسية', to: '/' }, { label: 'مشاريعنا', to: '/projects' }, { label: title }]} />
          <div className="mt-6 flex flex-wrap items-end justify-between gap-x-10 gap-y-7">
            <div>
              {place && <p className="text-xl font-bold text-accent-light">{place}</p>}
              <h1 className="mt-1 text-5xl leading-tight font-black text-balance md:text-7xl">{title}</h1>
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3 text-white/85">
                <Offer discount={project.discount} />
                <span className="flex items-center gap-2"><span className={`size-2 rounded-full ${project.status === 1 ? 'bg-emerald-500' : 'bg-accent'}`} />{project.status_name}</span>
              </div>
              {project.progress > 0 && <BuildProgress percent={project.progress} />}
            </div>
            <div className="hidden gap-3 lg:flex">
              <button type="button" onClick={request.ask} disabled={request.sent} className="btn btn-sweep btn-sweep-light text-lg"><SweepLabel icon={request.icon}>{request.label}</SweepLabel></button>
              {project.brochure && <a href={project.brochure} target="_blank" rel="noopener noreferrer" className="btn btn-outline min-h-14 bg-primary-dark/40"><Icon name="download" />البروشور</a>}
            </div>
          </div>
        </motion.div>
      </section>

      <Figures label="المشروع في أرقام" figures={figures} />
      <ProjectUnits units={units} />

      {hasTerms && (
        <section className="section bg-white">
          <div className="shell space-y-16 md:space-y-20">
            {payment && <Payment payment={payment} />}
            {extras.length > 0 && <Extras extras={extras} />}
            <Features title="في المشروع" items={[...finishes, ...project.facilities.map(({ name, icon }) => ({ icon: facilityIcon(icon), text: name }))]} />
          </div>
        </section>
      )}

      {hasGallery && (
        <section className="section bg-surface-dark">
          <Reveal className="shell">
            <h2 className="title mb-8 text-primary">الصور</h2>
            <Gallery images={images} alt={project.name} fit={poster ? 'object-contain' : 'object-cover'} frame={poster ? 'aspect-4/5 max-w-xl' : 'aspect-4/3 md:aspect-21/9'} sizes="100vw" />
          </Reveal>
        </section>
      )}

      <Place project={project} nearby={nearby} more={more} className={hasTerms && !hasGallery ? '' : 'pt-20 md:pt-28'} />
      {request.dialog}

      <div className="page-bar fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-border bg-white px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
        <button type="button" onClick={request.ask} disabled={request.sent} className="btn btn-accent min-w-0 grow px-4 disabled:cursor-default"><Icon name={request.icon} />{request.label}</button>
        {project.brochure && <a href={project.brochure} target="_blank" rel="noopener noreferrer" aria-label="تحميل البروشور" className="btn btn-outline px-4 text-primary"><Icon name="download" /></a>}
      </div>
    </div>
  )
}

function Place({ project, nearby, more, className }) {
  const hasMap = !isEmpty(project.latitude) && !isEmpty(project.longitude)
  if (!hasMap && more.length === 0) return null
  return (
    <section className={`bg-white ${className}`}>
      <div className="shell mb-8 flex flex-wrap items-end justify-between gap-5">
        <div>
          <h2 className="title text-primary">الموقع</h2>
          <p className="mt-2 text-lg text-text-muted">{project.address}</p>
          {nearby.map((text) => <p key={text} className="mt-2 flex items-center gap-2 font-semibold text-primary"><Icon name="near_me" className="text-accent-dark" />{text}</p>)}
        </div>
        {hasMap && <a href={`https://www.google.com/maps/search/?api=1&query=${project.latitude},${project.longitude}`} target="_blank" rel="noopener noreferrer" className="btn btn-outline text-primary"><Icon name="directions" />الاتجاهات</a>}
      </div>
      {hasMap && (
        <div className="h-80 overflow-hidden bg-surface-dark md:h-[30rem]">
          <iframe src={`https://maps.google.com/maps?q=${project.latitude},${project.longitude}&z=16&hl=ar&output=embed`} title={`موقع ${project.name} على الخريطة`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="block size-full border-0" />
        </div>
      )}
      <More title="المزيد عن المشروع" blocks={more} />
    </section>
  )
}

function Loading({ uuid }) {
  return (
    <div aria-busy="true" aria-label="جاري تحميل المشروع">
      <div data-hero={uuid} className="min-h-[34rem] bg-primary-dark lg:min-h-[min(44rem,88svh)]" />
      <div className="shell grid gap-16 py-20 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-4"><div className="skeleton mb-8 h-11 w-1/2 rounded" />{[1, 2, 3, 4].map((n) => <div key={n} className="skeleton h-5 rounded" />)}</div>
        <div className="skeleton h-96" />
      </div>
    </div>
  )
}
