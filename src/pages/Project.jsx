import { useRef, useState } from 'react'
import { useParams, useSearchParams } from 'react-router'
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import NotFound from './NotFound'
import ContactBar from '../components/ContactBar'
import { PhotoWall } from '../components/Gallery'
import PlateName from '../components/PlateName'
import ProjectGrid from '../components/ProjectGrid'
import SectionNav from '../components/SectionNav'
import UnitCard from '../components/UnitCard'
import { Breadcrumb, Choices, EASE, Icon, LoadError, Message, MoreLink, Offer, Photo, Reveal, SectionHead, TextBlocks } from '../components/ui'
import { useApi } from '../lib/api'
import { area, isEmpty, price, soldLast, splitName, summaryPoints, textTopics, units as countUnits, unitStatus, usePageTitle } from '../lib/format'
import { whatsappLink } from '../lib/site'

const FIRST_UNITS = 9

export default function Project() {
  const { uuid } = useParams()
  const { data: project, error, retry } = useApi(`projects/${uuid}`)
  usePageTitle(project?.name)

  if (error?.notFound) return <NotFound title="المشروع غير موجود" />
  if (error) return <><div className="h-28 bg-primary-dark lg:h-36" /><LoadError retry={retry} /></>
  if (!project) return <Loading />
  return <Details key={uuid} project={project} />
}

function Details({ project }) {
  const [poster, setPoster] = useState(false)
  const images = project.images.map((image) => image.path).filter(Boolean)
  const units = soldLast(project.units)
  const available = units.filter((unit) => unit.status === 'available')
  const areas = units.map((unit) => Number(unit.area)).filter(Boolean)
  const [smallest, largest] = [Math.min(...areas), Math.max(...areas)]
  const topics = textTopics(project.description)
  const points = summaryPoints(project)
  const hasMap = !isEmpty(project.latitude) && !isEmpty(project.longitude)
  // The hero already shows the first picture, unless it is a poster, which the hero can only hint at.
  const wallFrom = poster ? 0 : 1
  const hasWall = images.length > wallFrom

  const from = available.length > 0 && price(Math.min(...available.map((unit) => unit.price)))
  const facts = [
    from && { label: 'تبدأ الأسعار من', value: from },
    areas.length > 0 && { label: 'المساحات', value: smallest === largest ? area(smallest) : `${smallest} - ${area(largest)}` },
    { label: 'الوحدات المتاحة', value: available.length ? `${available.length} من ${units.length}` : 'لا توجد حاليًا' },
    { label: 'النوع', value: project.project_type === 'commercial' ? 'تجاري' : 'سكني' },
    { label: 'الحالة', value: project.status_name },
  ].filter(Boolean)

  const sections = [
    (points.length > 0 || topics.length > 0) && { id: 'overview', label: 'عن المشروع' },
    hasWall && { id: 'gallery', label: 'الصور' },
    units.length > 0 && { id: 'units', label: 'الوحدات' },
    hasMap && { id: 'location', label: 'الموقع' },
  ].filter(Boolean)

  const contact = whatsappLink(`السلام عليكم، أرغب في الاستفسار عن مشروع: ${project.name}\n${window.location.origin}/projects/${project.uuid}`, project.whatsapp)

  return (
    <div className="pb-20 lg:pb-0">
      <ProjectHero {...{ project, poster, setPoster }} image={images[0]} />

      <SectionNav sections={sections}>
        <div className="flex items-center gap-6">
          {project.brochure && <a href={project.brochure} target="_blank" rel="noopener noreferrer" className="flex min-h-12 items-center gap-2 font-bold text-primary hover:text-accent-dark"><Icon name="download" />البروشور</a>}
          <a href={contact} target="_blank" rel="noopener noreferrer" className="btn btn-accent min-h-11 py-2">استفسر على واتساب</a>
        </div>
      </SectionNav>

      <dl className="shell grid grid-cols-2 gap-x-8 pt-10 sm:grid-cols-3 lg:flex lg:justify-between lg:gap-x-12 lg:pt-16">
        {facts.map((fact, index) => (
          <Reveal key={fact.label} delay={index * 0.06} className={`flex flex-col-reverse justify-end border-t border-primary-dark/20 py-5 lg:flex-1 ${index === 0 && from ? 'col-span-2 sm:col-span-1 lg:flex-[1.6]' : ''}`}>
            <dd className={`mt-1 text-primary-dark ${index === 0 && from ? 'text-4xl leading-tight font-light whitespace-nowrap xl:text-5xl' : 'text-2xl leading-snug font-bold'}`}>{fact.value}</dd>
            <dt className="text-text-muted">{fact.label}</dt>
          </Reveal>
        ))}
      </dl>
      {project.brochure && <div className="shell pt-5 lg:hidden"><a href={project.brochure} target="_blank" rel="noopener noreferrer" className="btn btn-outline w-full text-primary"><Icon name="download" />تحميل البروشور</a></div>}

      {(points.length > 0 || topics.length > 0) && (
        <section id="overview" className="shell scroll-mt-16 py-16 md:py-28">
          {points.length > 0 && (
            <Reveal className={`max-w-5xl text-2xl leading-[1.7] font-bold text-primary-dark text-pretty ${points.join('').length > 110 ? 'md:text-3xl md:leading-[1.75]' : 'md:text-5xl md:leading-[1.5]'}`}>
              <h2 className="sr-only">عن المشروع</h2>
              <p>{points.join('، ')}</p>
            </Reveal>
          )}
          {topics.length > 0 && (
            <div className={`mt-12 gap-x-16 md:mt-20 ${topics.length > 1 ? 'lg:columns-2' : 'max-w-4xl'}`}>
              {topics.map((topic, index) => (
                <Reveal key={index} className="mb-12 break-inside-avoid border-t border-primary-dark/20 pt-6">
                  {topic.title && <h3 className="mb-5 text-2xl font-bold text-primary-dark">{topic.title}</h3>}
                  <TextBlocks blocks={topic.blocks} />
                </Reveal>
              ))}
            </div>
          )}
        </section>
      )}

      {hasWall && (
        <section id="gallery" className="scroll-mt-16 pb-16 md:pb-28">
          <h2 className="sr-only">صور المشروع</h2>
          <div className={images.length - wallFrom === 1 && poster ? 'shell max-w-3xl' : 'px-2 md:px-3'}><PhotoWall all={images} from={wallFrom} alt={project.name} /></div>
        </section>
      )}

      <Units units={units} />
      {hasMap && <Location project={project} />}
      <MoreProjects project={project} />

      <ContactBar label={from && 'تبدأ من'} value={from || splitName(project.name).title} href={contact} />
    </div>
  )
}

function ProjectHero({ project, image, poster, setPoster }) {
  const { place, title } = splitName(project.name)
  const ref = useRef(null)
  const still = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], still ? ['0%', '0%'] : ['0%', '20%'])

  return (
    <section ref={ref} className={`relative flex items-end overflow-hidden bg-primary-dark text-white lg:h-[94svh] lg:max-h-[62rem] lg:min-h-[38rem] ${poster ? 'min-h-[30rem]' : 'min-h-[38rem]'}`}>
      <motion.div style={{ y }} className="absolute inset-x-0 top-18 bottom-0 lg:top-20">
        <motion.div initial={{ scale: 1.1, opacity: 0 }} animate={{ scale: 1.015, opacity: 1 }} transition={{ duration: 1.8, ease: EASE }} className="size-full">
          <Photo src={image} alt={project.name} eager onShape={(ratio) => setPoster(ratio < 0.95)} className={`size-full ${poster ? 'scale-110 blur-2xl' : 'object-[50%_35%]'}`} />
        </motion.div>
      </motion.div>
      <div className="absolute inset-0 bg-linear-to-t from-primary-dark from-8% via-primary-dark/60 via-38% to-transparent to-70%" />
      {poster && (
        <div className="absolute end-[max(2rem,calc((100vw-80rem)/2+2rem))] top-32 bottom-14 hidden aspect-4/5 lg:block">
          <Photo src={image} alt="" fit="object-contain" sizes="520px" className="size-full" />
        </div>
      )}
      <Offer discount={project.discount} className="tag absolute end-0 top-18 z-10 px-7 py-3 text-xl lg:top-20" />

      <div className="shell relative pt-40 pb-9 md:pb-12">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.2 }}>
          <Breadcrumb items={[{ label: 'الرئيسية', to: '/' }, { label: 'مشاريعنا', to: '/projects' }, { label: title }]} />
        </motion.div>
        <motion.h1 initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.1, delay: 0.25, ease: EASE }} className="mt-5">
          {place && <span className="block text-3xl font-bold md:text-5xl">{place}</span>}
          <PlateName light size="xl" name={project.name} />
        </motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.6 }} className="mt-4 flex max-w-2xl items-start gap-2 text-lg text-white/85"><Icon name="location_on" className="mt-1 text-accent-light" />{project.address}</motion.p>
      </div>
    </section>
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
    <section id="units" className="section scroll-mt-16 bg-surface-dark">
      <div className="shell">
        <SectionHead title="وحدات المشروع" />
        <div className="-mt-4 mb-9 flex flex-wrap justify-between gap-x-10 gap-y-2 border-b border-primary-dark/15 md:-mt-8">
          {statuses.length > 1 && <Choices id="unit-status" label="حالة الوحدة" value={status} onChange={set('status')} options={[{ value: '', label: 'الكل', count: units.length }, ...statuses.map((value) => ({ value, label: unitStatus(value).label, count: having('status', value) }))]} />}
          {types.length > 1 && <Choices id="unit-type" label="نوع الوحدة" value={type} onChange={set('type')} options={[{ value: '', label: 'كل الأنواع' }, ...types.map((value) => ({ value, label: value }))]} />}
        </div>
        {found.length === 0 ? <Message icon="search_off" title="لا توجد وحدات بهذه المواصفات">اختر حالة أو نوعًا آخر.</Message> : (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7"><AnimatePresence mode="popLayout" initial={false}>{shown.map((unit, index) => <UnitCard key={unit.uuid} unit={unit} index={index >= FIRST_UNITS ? index - FIRST_UNITS : index} />)}</AnimatePresence></ul>
        )}
        {found.length > shown.length && (
          <div className="mt-12 text-center"><button type="button" onClick={() => set('all')('1')} className="btn btn-primary min-h-14 px-8">عرض كل الوحدات ({countUnits(found.length)})</button></div>
        )}
      </div>
    </section>
  )
}

function Location({ project }) {
  return (
    <section id="location" className="relative scroll-mt-16 bg-surface-dark">
      <iframe src={`https://maps.google.com/maps?q=${project.latitude},${project.longitude}&z=16&hl=ar&output=embed`} title={`موقع ${project.name} على الخريطة`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="block h-96 w-full border-0 md:h-[40rem]" />
      <div className="shell pointer-events-none md:absolute md:inset-0 md:flex md:items-end md:pb-12">
        <Reveal className="pointer-events-auto relative -mt-16 bg-white p-7 md:mt-0 md:max-w-md md:p-10">
          <h2 className="text-3xl font-bold text-primary-dark">موقع المشروع</h2>
          <p className="mt-3 text-lg leading-relaxed text-text-muted">{project.address}</p>
          <a href={`https://www.google.com/maps/search/?api=1&query=${project.latitude},${project.longitude}`} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-6"><Icon name="directions" />الاتجاهات</a>
        </Reveal>
      </div>
    </section>
  )
}

function MoreProjects({ project }) {
  const { data } = useApi(`projects/filters?type=${project.project_type}&per_page=4`)
  const others = (data ?? []).filter((other) => other.uuid !== project.uuid).slice(0, 3)
  if (others.length < 2) return null

  return (
    <section className="section bg-white">
      <div className="shell">
        <SectionHead title="مشاريع أخرى" action={<MoreLink to="/projects">كل المشاريع</MoreLink>} />
        <ProjectGrid projects={others} even />
      </div>
    </section>
  )
}

function Loading() {
  return (
    <div aria-busy="true" aria-label="جاري تحميل المشروع">
      <div className="min-h-[38rem] bg-primary-dark lg:h-[94svh] lg:max-h-[62rem]" />
      <div className="shell space-y-5 py-20"><div className="skeleton h-24" /><div className="skeleton h-12 w-3/4" /><div className="skeleton h-12 w-1/2" /></div>
    </div>
  )
}
