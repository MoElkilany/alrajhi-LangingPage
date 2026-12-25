import { useState } from 'react'
import { useParams, useSearchParams } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import NotFound from './NotFound'
import Gallery from '../components/Gallery'
import UnitCard from '../components/UnitCard'
import { useRequest } from '../components/RequestDialog'
import { Breadcrumb, Choices, EASE, Icon, LoadError, Message, Offer, Photo, Reveal, TextBlocks } from '../components/ui'
import { useApi } from '../lib/api'
import { area, hasPrice, isEmpty, meterRange, price, soldLast, splitName, summaryPoints, textBlocks, units as countUnits, unitStatus, usePageTitle } from '../lib/format'
import { whatsappLink } from '../lib/site'

const FIRST_UNITS = 9

export default function Project() {
  const { uuid } = useParams()
  const { data: project, error, retry } = useApi(`projects/${uuid}`)
  usePageTitle(project?.name)

  if (error?.notFound) return <NotFound title="المشروع غير موجود" />
  if (error) return <div className="bg-white pt-26"><LoadError retry={retry} /></div>
  if (!project) return <Loading />
  return <Details key={uuid} project={project} />
}

function Details({ project }) {
  const { place, title } = splitName(project.name)
  const [poster, setPoster] = useState(false)
  const images = project.images.map((image) => image.path).filter(Boolean)
  const units = soldLast(project.units)
  const available = units.filter((unit) => unit.status === 'available')
  const areas = units.map((unit) => Number(unit.area)).filter(Boolean)
  const blocks = textBlocks(project.description)
  const points = summaryPoints(project)
  const hasMap = !isEmpty(project.latitude) && !isEmpty(project.longitude)

  const facts = [
    { label: 'نوع المشروع', value: project.project_type === 'commercial' ? 'تجاري' : 'سكني' },
    { label: 'حالة المشروع', value: project.status_name },
    areas.length && { label: 'المساحات', value: Math.min(...areas) === Math.max(...areas) ? area(areas[0]) : `من ${area(Math.min(...areas))} إلى ${area(Math.max(...areas))}` },
    { label: 'الوحدات المتاحة', value: available.length ? `${available.length} من ${units.length}` : 'لا توجد حاليًا' },
  ].filter(Boolean)

  const prices = available.map((unit) => unit.price).filter(hasPrice)
  const range = meterRange(project.min_meter_price, project.max_meter_price)
  const cost = prices.length ? { label: 'تبدأ الأسعار من', value: price(Math.min(...prices)) } : range && { label: 'سعر المتر', value: range }
  const request = useRequest({ about: { project_uuid: project.uuid }, name: project.name, isPriceHidden: prices.length === 0 })

  const contact = whatsappLink(`السلام عليكم، أرغب في الاستفسار عن مشروع: ${project.name}\n${window.location.origin}/projects/${project.uuid}`, project.whatsapp)

  return (
    <>
      <section className={`relative flex items-end overflow-hidden bg-primary-dark text-white lg:min-h-[min(44rem,88svh)] ${poster ? '' : 'min-h-[34rem]'}`}>
        <motion.div initial={{ scale: 1.08, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 1.4, ease: EASE }} className="absolute inset-0">
          <Photo src={images[0]} alt={project.name} eager onShape={(ratio) => setPoster(ratio < 0.95)} className={`size-full ${poster ? 'scale-110 blur-2xl' : ''}`} />
        </motion.div>
        <div className="absolute inset-0 bg-linear-to-t from-primary-dark via-primary-dark/35 to-primary-dark/20" />
        <div className="absolute inset-x-0 top-0 h-52 bg-linear-to-b from-primary-dark from-45% to-transparent" />
        {poster && (
          <div className="absolute start-auto end-8 top-28 bottom-10 hidden aspect-4/5 lg:block xl:end-[max(2rem,calc((100vw-80rem)/2+2rem))]">
            <Photo src={images[0]} alt="" fit="object-contain" sizes="480px" className="size-full" />
          </div>
        )}
        <motion.div initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2, ease: EASE }} className="shell relative pt-32 pb-10 md:pb-14">
          <Breadcrumb items={[{ label: 'الرئيسية', to: '/' }, { label: 'مشاريعنا', to: '/projects' }, { label: title }]} />
          {place && <p className="mt-6 text-xl font-bold text-accent-light">{place}</p>}
          <h1 className="mt-1 text-4xl leading-tight font-black text-balance md:text-6xl">{title}</h1>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Offer discount={project.discount} />
            <p className="flex items-start gap-2 text-white/85"><Icon name="location_on" className="mt-1" />{project.address}</p>
          </div>
        </motion.div>
      </section>

      <div className="shell grid items-start gap-x-16 gap-y-12 py-14 md:py-20 lg:grid-cols-[1fr_22rem]">
        <aside className="lg:sticky lg:top-24 lg:order-2">
          <div className="bg-surface-dark p-6 md:p-7">
            {cost && (
              <p className="mb-5 border-b border-primary/15 pb-5">
                <span className="block text-text-muted">{cost.label}</span>
                <span className={`font-black text-primary ${prices.length ? 'text-3xl' : 'text-2xl'}`}>{cost.value}</span>
              </p>
            )}
            <dl className="space-y-3.5">
              {facts.map((fact) => (
                <div key={fact.label} className="flex justify-between gap-4"><dt className="shrink-0 text-text-muted">{fact.label}</dt><dd className="text-end font-bold text-primary">{fact.value}</dd></div>
              ))}
            </dl>
            <div className="mt-7 space-y-3">
              <button type="button" onClick={request.ask} disabled={request.sent} className="btn btn-accent min-h-14 w-full text-lg disabled:cursor-default"><Icon name={request.icon} />{request.label}</button>
              <a href={contact} target="_blank" rel="noopener noreferrer" className="btn btn-outline min-h-14 w-full text-primary"><Icon name="chat" />استفسر على واتساب</a>
              {project.brochure && <a href={project.brochure} target="_blank" rel="noopener noreferrer" className="btn btn-outline w-full text-primary"><Icon name="download" />تحميل البروشور</a>}
              {units.length > 0 && <a href="#units" className="btn w-full text-primary hover:bg-white"><Icon name="arrow_downward" />مشاهدة الوحدات</a>}
            </div>
          </div>
        </aside>

        <div className="min-w-0 space-y-14">
          <Reveal>
            <h2 className="title text-primary">عن المشروع</h2>
            {points.length > 1 ? (
              <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
                {points.map((point) => <li key={point} className="flex items-start gap-2.5 text-lg font-bold text-primary"><Icon name="check" className="mt-1 text-accent-dark" />{point}</li>)}
              </ul>
            ) : points[0] && <p className="mt-6 max-w-[62ch] text-xl leading-[1.85] font-semibold text-primary text-pretty">{points[0]}</p>}
            {blocks.length > 0 && <div className="mt-8"><TextBlocks blocks={blocks} /></div>}
          </Reveal>

          {(images.length > 1 || poster) && (
            <Reveal>
              <h2 className="mb-6 text-2xl font-extrabold text-primary md:text-3xl">معرض الصور</h2>
              <Gallery images={images} alt={project.name} fit={poster ? 'object-contain' : 'object-cover'} frame={poster ? 'aspect-4/5 max-w-xl' : undefined} sizes="(min-width: 1024px) 800px, 100vw" />
            </Reveal>
          )}
        </div>
      </div>

      <Units units={units} />
      {request.dialog}

      {hasMap && (
        <section className="section bg-white">
          <div className="shell">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
              <div><h2 className="title text-primary">موقع المشروع</h2><p className="mt-3 text-lg text-text-muted">{project.address}</p></div>
              <a href={`https://www.google.com/maps/search/?api=1&query=${project.latitude},${project.longitude}`} target="_blank" rel="noopener noreferrer" className="btn btn-outline text-primary"><Icon name="directions" />الاتجاهات</a>
            </div>
            <div className="h-80 overflow-hidden bg-surface-dark md:h-[28rem]">
              <iframe src={`https://maps.google.com/maps?q=${project.latitude},${project.longitude}&z=16&hl=ar&output=embed`} title={`موقع ${project.name} على الخريطة`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="block size-full border-0" />
            </div>
          </div>
        </section>
      )}
    </>
  )
}

function Units({ units }) {
  // In the address, so Back from a unit finds the list as it was.
  const [params, setParams] = useSearchParams()
  const [status, type, all] = ['status', 'type', 'all'].map((key) => params.get(key) ?? '')
  const set = (key) => (value) => setParams((current) => {
    const next = new URLSearchParams(current)
    if (value) next.set(key, value)
    else next.delete(key)
    return next
  }, { replace: true })
  if (units.length === 0) return null

  const having = (key, value) => units.filter((unit) => unit[key] === value).length
  const statuses = ['available', 'reserved', 'sold'].filter((value) => having('status', value))
  const types = [...new Set(units.map((unit) => unit.unit_type))]
  const found = units.filter((unit) => (!status || unit.status === status) && (!type || unit.unit_type === type))
  const shown = all ? found : found.slice(0, FIRST_UNITS)

  return (
    <section id="units" className="section bg-surface-dark">
      <div className="shell">
        <h2 className="title text-primary">وحدات المشروع</h2>
        <div className="mt-7 mb-8 flex flex-wrap justify-between gap-x-10 gap-y-3">
          {statuses.length > 1 && <Choices id="unit-status" label="حالة الوحدة" value={status} onChange={set('status')} options={[{ value: '', label: 'الكل', count: units.length }, ...statuses.map((value) => ({ value, label: unitStatus(value).label, count: having('status', value) }))]} />}
          {types.length > 1 && <Choices id="unit-type" label="نوع الوحدة" value={type} onChange={set('type')} options={[{ value: '', label: 'كل الأنواع' }, ...types.map((value) => ({ value, label: value }))]} />}
        </div>
        {found.length === 0 ? <Message icon="search_off" title="لا توجد وحدات بهذه المواصفات">اختر حالة أو نوعًا آخر.</Message> : (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7"><AnimatePresence mode="popLayout" initial={false}>{shown.map((unit, index) => <UnitCard key={unit.uuid} unit={unit} index={index >= FIRST_UNITS ? index - FIRST_UNITS : index} />)}</AnimatePresence></ul>
        )}
        {found.length > shown.length && (
          <div className="mt-9 text-center"><button type="button" onClick={() => set('all')('1')} className="btn btn-outline text-primary">عرض كل الوحدات ({countUnits(found.length)})</button></div>
        )}
      </div>
    </section>
  )
}

function Loading() {
  return (
    <div aria-busy="true" aria-label="جاري تحميل المشروع">
      <div className="min-h-[34rem] bg-primary-dark lg:min-h-[min(44rem,88svh)]" />
      <div className="shell grid gap-16 py-20 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-4"><div className="skeleton mb-8 h-11 w-1/2 rounded" />{[1, 2, 3, 4].map((n) => <div key={n} className="skeleton h-5 rounded" />)}</div>
        <div className="skeleton h-96" />
      </div>
    </div>
  )
}
