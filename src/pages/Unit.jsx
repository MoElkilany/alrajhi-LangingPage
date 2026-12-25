import { Link, useParams } from 'react-router'
import { motion } from 'framer-motion'
import NotFound from './NotFound'
import Gallery from '../components/Gallery'
import UnitCard from '../components/UnitCard'
import { useRequest } from '../components/RequestDialog'
import { Breadcrumb, Cover, EASE, Icon, LoadError, Offer, Reveal, TextBlocks, UnitStatus } from '../components/ui'
import { useApi } from '../lib/api'
import { area, hasPrice, isEmpty, keepDashes, meterRange, price, splitName, textBlocks, usePageTitle } from '../lib/format'
import { whatsappLink } from '../lib/site'

export default function Unit() {
  const { uuid } = useParams()
  const { data: unit, error, retry } = useApi(`units/${uuid}`)
  usePageTitle(unit && `${unit.name} | ${unit.project_name}`)

  if (error?.notFound) return <NotFound title="الوحدة غير موجودة" />
  if (error) return <div className="bg-white pt-26"><LoadError retry={retry} /></div>
  if (!unit) return <Loading />
  return <Details key={uuid} unit={unit} />
}

function Details({ unit }) {
  const sold = unit.status === 'sold'
  const { data: project } = useApi(`projects/${unit.project_uuid}`)

  const specs = [
    { icon: 'square_foot', label: 'المساحة', value: unit.area, text: area(unit.area) },
    { icon: 'bed', label: 'غرف النوم', value: unit.bedrooms },
    { icon: 'bathtub', label: 'الحمامات', value: unit.bathrooms },
    { icon: 'explore', label: 'الاتجاه', value: unit.view_direction },
    { icon: 'yard', label: 'الجنينة', value: unit.garden_area, text: area(unit.garden_area) },
    { icon: 'deck', label: 'المساحة الخارجية', value: unit.outdoor_space, text: area(unit.outdoor_space) },
  ].filter((spec) => !isEmpty(spec.value))
  const details = unit.unit_informations.filter((info) => !isEmpty(info.value))
  const instalments = (unit.installment_payment_system ?? '').split('|').map((plan) => plan.trim()).filter(Boolean)
  const cash = unit.cash_payment_system?.trim()
  const blocks = textBlocks(unit.description)

  const similar = (project?.units ?? [])
    .filter((other) => other.uuid !== unit.uuid && other.status === 'available')
    .sort((a, b) => Math.abs(a.area - unit.area) - Math.abs(b.area - unit.area) || a.price - b.price)
    .slice(0, 3)

  const isPriceHidden = !hasPrice(unit.price)
  const range = isPriceHidden && meterRange(unit.project_min_meter_price, unit.project_max_meter_price)
  const request = useRequest({ about: { unit_uuid: unit.uuid }, name: unit.name, project: unit.project_name, isPriceHidden })

  const contact = whatsappLink(
    `السلام عليكم، أرغب في الاستفسار عن هذه الوحدة:\nالمشروع: ${unit.project_name}\nالوحدة: ${unit.name}\n${window.location.origin}/units/${unit.uuid}`,
    unit.whatsapp,
  )

  return (
    <div className={sold ? '' : 'pb-22 lg:pb-0'}>
      <div className="bg-primary-dark pt-26 pb-6 lg:pt-32">
        <div className="shell"><Breadcrumb items={[{ label: 'مشاريعنا', to: '/projects' }, { label: unit.project_name, to: `/projects/${unit.project_uuid}` }, { label: unit.name }]} /></div>
      </div>

      <div className="shell grid items-start gap-x-14 gap-y-10 py-8 md:py-14 lg:grid-cols-[1.25fr_1fr]">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }} className="min-w-0">
          <Gallery images={unit.images.length ? unit.images : ['']} alt={unit.name} fit="object-contain" frame="aspect-4/3" sizes="(min-width: 1024px) 680px, 100vw" eager />
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1, ease: EASE }} className="lg:sticky lg:top-24">
          <UnitStatus status={unit.status} className="text-base" />
          <h1 className="mt-2 text-3xl leading-snug font-extrabold text-primary text-balance md:text-4xl md:leading-snug">{keepDashes(unit.name)}</h1>
          <p className="mt-2 text-lg text-text-muted">{[unit.unit_type, unit.address].filter(Boolean).join('، ')}</p>

          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
            {!isPriceHidden && <p className={`text-4xl font-black md:text-5xl ${sold ? 'text-text-muted' : 'text-primary'}`}>{price(unit.price)}</p>}
            {range && !sold && (
              <p>
                <span className="block text-text-muted">سعر المتر في المشروع</span>
                <span className="text-2xl font-black text-primary md:text-3xl">{range}</span>
              </p>
            )}
            <Offer discount={unit.discount} />
          </div>

          <dl className="mt-8 grid grid-cols-2 gap-x-6 border-b border-border sm:grid-cols-3">
            {specs.map((spec) => (
              <div key={spec.label} className="border-t border-border py-4">
                <dt className="flex items-center gap-2 text-text-muted"><Icon name={spec.icon} className="text-xl text-accent-dark" />{spec.label}</dt>
                <dd className="mt-1 text-xl font-extrabold text-primary">{spec.text ?? spec.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-8 flex flex-col gap-3">
            {sold ? (
              <div className="bg-surface-dark p-5">
                <p className="font-bold text-primary">تم بيع هذه الوحدة</p>
                <Link to={`/projects/${unit.project_uuid}#units`} className="group mt-2 inline-flex items-center gap-2 font-bold text-accent-dark"><span className="link-line pb-0.5">شاهد وحدات المشروع الأخرى</span><Icon name="arrow_back" /></Link>
              </div>
            ) : (
              <>
                <button type="button" onClick={request.ask} disabled={request.sent} className="btn btn-accent min-h-14 text-lg disabled:cursor-default"><Icon name={request.icon} />{request.label}</button>
                <a href={contact} target="_blank" rel="noopener noreferrer" className="btn btn-outline min-h-14 text-primary"><Icon name="chat" />استفسر على واتساب</a>
              </>
            )}
            {unit.brochure && <a href={unit.brochure} target="_blank" rel="noopener noreferrer" className="btn btn-outline text-primary"><Icon name="download" />تحميل البروشور</a>}
          </div>
        </motion.div>
      </div>

      {(cash || instalments.length > 0) && (
        <section className="bg-surface-dark py-16 md:py-20">
          <div className="shell">
            <h2 className="title text-primary">أنظمة السداد</h2>
            <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.6fr]">
              {cash && (
                <Reveal className="bg-primary p-7 text-white md:p-8">
                  <h3 className="flex items-center gap-3 text-lg font-bold text-accent"><Icon name="payments" className="text-2xl" />كاش</h3>
                  <p className="mt-4 text-xl leading-relaxed font-bold text-pretty">{cash}</p>
                </Reveal>
              )}
              {instalments.length > 0 && (
                <Reveal delay={0.08} className="bg-white p-7 md:p-8">
                  <h3 className="flex items-center gap-3 text-lg font-bold text-accent-dark"><Icon name="calendar_month" className="text-2xl" />تقسيط</h3>
                  <ul className="mt-2">
                    {instalments.map((plan) => <li key={plan} className="border-b border-border py-4 text-lg font-bold text-primary last:border-0 last:pb-0">{plan}</li>)}
                  </ul>
                </Reveal>
              )}
            </div>
          </div>
        </section>
      )}

      {(blocks.length > 0 || details.length > 0) && (
        <section className="bg-white py-16 md:py-20">
          <div className="shell grid gap-x-16 gap-y-14 lg:grid-cols-2">
            {blocks.length > 0 && <Reveal><h2 className="mb-6 text-2xl font-extrabold text-primary md:text-3xl">وصف الوحدة</h2><TextBlocks blocks={blocks} /></Reveal>}
            {details.length > 0 && (
              <Reveal>
                <h2 className="mb-4 text-2xl font-extrabold text-primary md:text-3xl">تفاصيل إضافية</h2>
                <dl>
                  {details.map((info, index) => (
                    <div key={index} className="flex justify-between gap-6 border-b border-border py-3.5"><dt className="text-text-muted">{info.label}</dt><dd className="text-end font-bold text-primary">{info.value}</dd></div>
                  ))}
                </dl>
              </Reveal>
            )}
          </div>
        </section>
      )}

      {similar.length > 0 && (
        <section className="bg-surface-dark py-16 md:py-20">
          <div className="shell">
            <h2 className="title mb-8 text-primary">وحدات متاحة في نفس المشروع</h2>
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">{similar.map((other, index) => <UnitCard key={other.uuid} unit={other} index={index} />)}</ul>
          </div>
        </section>
      )}

      {project && (
        <section className="bg-primary-dark text-white">
          <Link to={`/projects/${project.uuid}`} className="group grid items-center lg:grid-cols-2">
            <div className="aspect-16/9 overflow-hidden lg:order-2 lg:h-80 lg:w-full">
              <Cover src={project.images[0]?.path} alt={project.name} sizes="(min-width: 1024px) 50vw, 100vw" className="transition-transform duration-700 group-hover:scale-[1.04]" />
            </div>
            <div className="px-5 py-10 sm:px-6 lg:ps-[max(2rem,calc((100vw-80rem)/2+2rem))]">
              <p className="font-bold text-accent">{splitName(project.name).place || 'المشروع'}</p>
              <p className="mt-1 text-3xl font-extrabold md:text-4xl">{splitName(project.name).title}</p>
              <p className="mt-5 inline-flex items-center gap-2 font-bold"><span className="link-line pb-1">تفاصيل المشروع</span><Icon name="arrow_back" className="transition-transform duration-300 group-hover:-translate-x-1.5" /></p>
            </div>
          </Link>
        </section>
      )}

      {!sold && (
        <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 border-t border-border bg-white px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
          {isPriceHidden
            ? <a href={contact} target="_blank" rel="noopener noreferrer" className="btn btn-outline px-5 text-primary"><Icon name="chat" />واتساب</a>
            : <p className="text-lg leading-tight font-black whitespace-nowrap text-primary">{price(unit.price)}</p>}
          <button type="button" onClick={request.ask} disabled={request.sent} className="btn btn-accent grow px-5 disabled:cursor-default"><Icon name={request.icon} />{request.label}</button>
        </div>
      )}
      {request.dialog}
    </div>
  )
}

function Loading() {
  return (
    <div aria-busy="true" aria-label="جاري تحميل الوحدة">
      <div className="h-38 bg-primary-dark lg:h-46" />
      <div className="shell grid gap-14 py-14 lg:grid-cols-[1.25fr_1fr]">
        <div className="skeleton aspect-4/3" />
        <div className="space-y-5"><div className="skeleton h-10 w-3/4 rounded" /><div className="skeleton h-14 w-1/2 rounded" /><div className="skeleton h-40" /><div className="skeleton h-14 rounded" /></div>
      </div>
    </div>
  )
}
