import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { motion } from 'framer-motion'
import NotFound from './NotFound'
import Building from '../components/Building'
import { Features, Figures, More } from '../components/Facts'
import Gallery from '../components/Gallery'
import { Extras, Payment } from '../components/Payment'
import { useRequest } from '../components/RequestDialog'
import UnitCard from '../components/UnitCard'
import { Breadcrumb, EASE, Icon, LoadError, Offer, SweepLabel } from '../components/ui'
import { useApi } from '../lib/api'
import { hasPrice, isEmpty, keepDashes, number, price, splitName, textBlocks, unitStatus, usePageTitle } from '../lib/format'
import { floorsOf } from '../lib/project'
import { floorName, meters, readTerms, readUnit } from '../lib/unit'

export default function Unit() {
  const { uuid } = useParams()
  const { data: unit, error, retry } = useApi(`units/${uuid}`)
  usePageTitle(unit && `${unit.name} | ${unit.project_name}`)

  if (error?.notFound) return <NotFound title="الوحدة غير موجودة" />
  if (error) return <div className="bg-white pt-26"><LoadError retry={retry} /></div>
  if (!unit) return <Loading />
  return <Details key={uuid} unit={unit} />
}

const DOT = { available: 'bg-emerald-500', reserved: 'bg-amber-500', sold: 'bg-slate-400' }

function Details({ unit }) {
  const sold = unit.status === 'sold'
  const { data: project } = useApi(`projects/${unit.project_uuid}`)
  const { rooms, uses, extras, finishes, other, garden, basement, delivery } = readUnit(unit)
  const terms = readTerms(unit)
  const { place, title } = splitName(unit.project_name)

  const isPriceHidden = !hasPrice(unit.price)
  const range = [unit.project_min_meter_price, unit.project_max_meter_price].filter(hasPrice)
  const outdoor = Number(unit.outdoor_space) || Number(unit.garden_area) || 0

  const figures = [
    unit.bedrooms > 0 && { label: 'غرف النوم', value: unit.bedrooms },
    unit.bathrooms > 0 && { label: 'الحمامات', value: unit.bathrooms },
    garden ? { label: 'الحديقة', ...meters(garden) } : outdoor > 0 && { label: 'مساحة خارجية', ...meters(outdoor) },
    basement && { label: 'البيزمنت', ...meters(basement) },
    floorName(unit) && { label: 'الدور', text: floorName(unit) },
    delivery && { label: 'التسليم', text: delivery },
  ].filter(Boolean)

  const hasTerms = !sold && (terms.plans.length > 0 || terms.cash > 0 || terms.notes.length > 0)
  const hasDetails = hasTerms || rooms.length > 0 || uses.length > 0 || extras.length > 0 || finishes.length > 0
  const blocks = textBlocks(unit.description)

  const request = useRequest({ about: { unit_uuid: unit.uuid }, name: unit.name, project: unit.project_name, isPriceHidden })

  return (
    <div>
      <section className="bg-primary-dark text-white">
        <div className="shell pt-26 pb-10 md:pb-14 lg:pt-34">
          <Breadcrumb items={[{ label: 'مشاريعنا', to: '/projects' }, { label: title, to: `/projects/${unit.project_uuid}` }, { label: 'الوحدة' }]} />
          <div className="mt-6 grid items-center gap-x-14 gap-y-8 lg:grid-cols-[1fr_1.25fr]">
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1, ease: EASE }}>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <span className="flex items-center gap-2 font-bold"><span className={`size-2 rounded-full ${DOT[unit.status] ?? DOT.available}`} />{unitStatus(unit.status).label}</span>
                <Offer discount={unit.discount} />
              </div>
              {!isEmpty(unit.area) && (
                <p className="mt-3 flex items-baseline gap-3">
                  <span className="text-8xl leading-none font-light tabular-nums md:text-9xl">{number(unit.area)}</span>
                  <span className="text-3xl font-light text-white/70">م²</span>
                </p>
              )}
              <h1 className="mt-5 text-2xl leading-snug font-extrabold text-balance md:text-3xl md:leading-snug">{keepDashes(unit.name)}</h1>
              <Link to={`/projects/${unit.project_uuid}`} className="group mt-2 inline-flex min-h-11 items-center gap-2 text-lg text-accent-light"><span className="link-line pb-0.5">{[place, title].filter(Boolean).join('، ')}</span><Icon name="arrow_back" /></Link>

              {!isPriceHidden && <p className={`mt-4 text-4xl font-black ${sold ? 'text-white/60' : ''}`}>{price(unit.price)}</p>}
              {isPriceHidden && range.length > 0 && !sold && (
                <p className="mt-4 text-white/75">سعر المتر في المشروع <b className="ms-1 text-xl whitespace-nowrap text-white">{[...new Set(range)].map(number).join(' - ')} ج.م</b></p>
              )}

              <div className="mt-8 flex flex-wrap gap-3">
                {sold ? (
                  <Link to={`/projects/${unit.project_uuid}#units`} className="btn btn-sweep btn-sweep-light"><SweepLabel>وحدات المشروع الأخرى</SweepLabel></Link>
                ) : (
                  <button type="button" onClick={request.ask} disabled={request.sent} className="btn btn-sweep btn-sweep-light hidden text-lg lg:inline-flex"><SweepLabel icon={request.icon}>{request.label}</SweepLabel></button>
                )}
                {unit.brochure && <a href={unit.brochure} target="_blank" rel="noopener noreferrer" className="btn btn-outline min-h-14"><Icon name="download" />البروشور</a>}
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }} className="min-w-0">
              <Gallery images={unit.images.length ? unit.images : ['']} alt={unit.name} fit="object-contain" frame="aspect-4/3" sizes="(min-width: 1024px) 680px, 100vw" eager />
            </motion.div>
          </div>
        </div>
      </section>

      <Figures label="الوحدة في أرقام" figures={figures} />

      {hasDetails && (
        <section className={`bg-white pb-20 md:pb-28 ${figures.length > 0 ? 'pt-8 md:pt-10' : 'pt-20 md:pt-28'}`}>
          <div className="shell space-y-16 md:space-y-20">
            <Features title="التقسيم" items={rooms.map(({ icon, name }) => ({ icon, text: name }))} />
            <Features title="تصلح لـ" items={uses.map((use) => ({ icon: 'check', text: use }))} />
            {hasTerms && <Payment payment={terms} />}
            {extras.length > 0 && <Extras extras={extras} />}
            <Features title="التشطيب" items={finishes} />
          </div>
        </section>
      )}

      {project && <Neighbours unit={unit} project={project} />}

      <div className="bg-white">
        <More title="المزيد عن الوحدة" blocks={blocks}>
          {other.length > 0 && (
            <dl className="mt-4 max-w-xl">
              {other.map((info) => <div key={info.label} className="flex justify-between gap-6 border-b border-border py-3"><dt className="text-text-muted">{info.label}</dt><dd className="font-bold text-primary">{info.value}</dd></div>)}
            </dl>
          )}
        </More>
      </div>

      {!sold && (
        <div className="page-bar fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-border bg-white px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
          {!isPriceHidden && <p className="text-lg leading-tight font-black whitespace-nowrap text-primary">{price(unit.price)}</p>}
          <button type="button" onClick={request.ask} disabled={request.sent} className="btn btn-accent min-w-0 grow px-4 disabled:cursor-default"><Icon name={request.icon} />{request.label}</button>
        </div>
      )}
      {request.dialog}
    </div>
  )
}

/** Where the unit stands in its building, and what else is free there. Without floors, the nearest units in size. */
function Neighbours({ unit, project }) {
  const [chosen, setChosen] = useState(unit.uuid)
  const floors = floorsOf(project.units)
  const similar = project.units
    .filter((other) => other.uuid !== unit.uuid && other.status === 'available')
    .sort((a, b) => Math.abs(a.area - unit.area) - Math.abs(b.area - unit.area) || a.price - b.price)
    .slice(0, 3)
  if (!floors && similar.length === 0) return null

  return (
    <section id="building" className={`section ${floors ? 'bg-primary-dark text-white' : 'bg-surface-dark text-primary'}`}>
      <div className="shell">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
          <h2 className="title">{floors ? 'مكانها في العمارة' : 'وحدات متاحة في نفس المشروع'}</h2>
          <Link to={`/projects/${project.uuid}`} className="btn btn-outline"><Icon name="apartment" />صفحة المشروع</Link>
        </div>
        {floors
          ? <Building floors={floors} chosen={chosen} onChoose={setChosen} current={unit.uuid} />
          : <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">{similar.map((other, index) => <UnitCard key={other.uuid} unit={other} index={index} />)}</ul>}
      </div>
    </section>
  )
}

function Loading() {
  return (
    <div aria-busy="true" aria-label="جاري تحميل الوحدة">
      <div className="min-h-[46rem] bg-primary-dark" />
      <div className="shell flex gap-14 py-12">{[1, 2, 3, 4].map((n) => <div key={n} className="skeleton h-16 flex-1" />)}</div>
    </div>
  )
}
