import { Link, useParams } from 'react-router'
import { motion } from 'framer-motion'
import NotFound from './NotFound'
import ContactBar from '../components/ContactBar'
import Gallery from '../components/Gallery'
import PlateName from '../components/PlateName'
import UnitCard from '../components/UnitCard'
import { Breadcrumb, Cover, EASE, Icon, LoadError, Offer, Parallax, Reveal, SectionHead, TextBlocks, UnitStatus } from '../components/ui'
import { useApi } from '../lib/api'
import { isEmpty, keepDashes, number, plotOf, price, textBlocks, usePageTitle } from '../lib/format'
import { whatsappLink } from '../lib/site'

export default function Unit() {
  const { uuid } = useParams()
  const { data: unit, error, retry } = useApi(`units/${uuid}`)
  usePageTitle(unit && `${unit.name} | ${unit.project_name}`)

  if (error?.notFound) return <NotFound title="الوحدة غير موجودة" />
  if (error) return <div className="pt-26"><LoadError retry={retry} /></div>
  if (!unit) return <Loading />
  return <Details key={uuid} unit={unit} />
}

const metres = (value) => (Number.isNaN(Number(value)) ? { text: value } : { text: number(value), after: 'م²' })

function Details({ unit }) {
  const sold = unit.status === 'sold'
  const { data: project } = useApi(`projects/${unit.project_uuid}`)

  const specs = [
    { label: 'المساحة', value: unit.area, ...metres(unit.area) },
    { label: 'غرف النوم', value: unit.bedrooms, text: unit.bedrooms },
    { label: 'الحمامات', value: unit.bathrooms, text: unit.bathrooms },
    { label: 'الجنينة', value: unit.garden_area, ...metres(unit.garden_area) },
    { label: 'المساحة الخارجية', value: unit.outdoor_space, ...metres(unit.outdoor_space) },
    { label: 'الاتجاه', value: unit.view_direction, text: unit.view_direction, word: true },
  ].filter((spec) => !isEmpty(spec.value))
  const details = unit.unit_informations.filter((info) => !isEmpty(info.value))
  const blocks = textBlocks(unit.description)
  const similar = (project?.units ?? [])
    .filter((other) => other.uuid !== unit.uuid && other.status === 'available')
    .sort((a, b) => Math.abs(a.area - unit.area) - Math.abs(b.area - unit.area) || a.price - b.price)
    .slice(0, 3)

  const contact = whatsappLink(
    `السلام عليكم، أرغب في الاستفسار عن هذه الوحدة:\nالمشروع: ${unit.project_name}\nالوحدة: ${unit.name}\n${window.location.origin}/units/${unit.uuid}`,
    unit.whatsapp,
  )
  const rise = (delay) => ({ initial: { opacity: 0, y: 28 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, delay, ease: EASE } })

  return (
    <div className={sold ? '' : 'pb-20 lg:pb-0'}>
      {/* The picture takes its side of the screen edge to edge; the facts stand beside it. */}
      <section className="grid grid-cols-1 bg-white pt-18 lg:min-h-svh lg:grid-cols-[1.45fr_1fr] lg:pt-20">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.9 }} className="min-w-0 lg:sticky lg:top-(--header) lg:h-[calc(100svh-5rem)] lg:self-start">
          <Gallery images={unit.images.length ? unit.images : ['']} alt={unit.name} sizes="(min-width: 1024px) 60vw, 100vw" className="h-[22rem] sm:h-[34rem] lg:h-full" />
        </motion.div>

        <div className="flex flex-col justify-center px-5 py-10 sm:px-6 lg:ps-12 lg:pe-[max(2rem,calc((100vw-80rem)/2+2rem))] xl:ps-16">
          <motion.div {...rise(0.1)}>
            <Breadcrumb light items={[{ label: 'مشاريعنا', to: '/projects' }, { label: unit.project_name, to: `/projects/${unit.project_uuid}` }]} />
            <h1 className="mt-6 text-3xl leading-[1.4] font-bold text-primary-dark text-balance md:text-4xl md:leading-[1.4]">{keepDashes(unit.name)}</h1>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2"><UnitStatus status={unit.status} className="text-lg" /><span className="text-lg text-text-muted">{unit.unit_type}</span></div>
          </motion.div>

          <motion.div {...rise(0.2)} className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-3">
            <p className={`text-5xl leading-tight font-light whitespace-nowrap xl:text-6xl ${sold ? 'text-text-muted line-through decoration-1' : 'text-primary-dark'}`}>{price(unit.price)}</p>
            <Offer discount={unit.discount} className="tag px-6 py-2 text-lg" />
          </motion.div>

          <motion.dl {...rise(0.3)} className="mt-9 grid grid-cols-2 gap-x-8 border-b border-primary-dark/15">
            {specs.map((spec) => (
              <div key={spec.label} className="flex flex-col-reverse justify-end border-t border-primary-dark/15 py-5">
                <dd className={`mt-1 text-primary-dark ${spec.word ? 'text-2xl leading-[2.1] font-semibold' : 'text-5xl leading-tight font-light'}`}>{spec.text}{spec.after && <span className="ms-1.5 text-xl font-semibold">{spec.after}</span>}</dd>
                <dt className="text-text-muted">{spec.label}</dt>
              </div>
            ))}
          </motion.dl>

          <motion.div {...rise(0.4)} className="mt-9 flex flex-col gap-3">
            {sold ? (
              <div className="bg-surface-dark p-6">
                <p className="text-xl font-bold text-primary-dark">تم بيع هذه الوحدة</p>
                <Link to={`/projects/${unit.project_uuid}?status=available#units`} className="group mt-3 inline-flex min-h-11 items-center gap-2 font-bold text-primary"><span className="link-line pb-0.5">شاهد الوحدات المتاحة في المشروع</span><Icon name="arrow_back" className="text-accent-dark" /></Link>
              </div>
            ) : (
              <a href={contact} target="_blank" rel="noopener noreferrer" className="btn btn-accent min-h-16 text-lg">استفسر عن الوحدة على واتساب</a>
            )}
            {unit.brochure && <a href={unit.brochure} target="_blank" rel="noopener noreferrer" className="btn btn-outline min-h-14 text-primary"><Icon name="download" />تحميل البروشور</a>}
          </motion.div>
        </div>
      </section>

      <Payment cash={unit.cash_payment_system} instalments={unit.installment_payment_system} />

      {(blocks.length > 0 || details.length > 0) && (
        <section className="section bg-white">
          <div className="shell grid grid-cols-1 gap-x-20 gap-y-16 lg:grid-cols-[1.1fr_1fr]">
            {blocks.length > 0 && <div><h2 className="mb-8 text-3xl font-bold text-primary-dark md:text-4xl">وصف الوحدة</h2><Reveal className="text-lg"><TextBlocks blocks={blocks} /></Reveal></div>}
            {details.length > 0 && (
              <div>
                <h2 className="mb-6 text-3xl font-bold text-primary-dark md:text-4xl">تفاصيل إضافية</h2>
                <Reveal as="dl">
                  {details.map((info, index) => (
                    <div key={index} className="flex justify-between gap-6 border-t border-primary-dark/15 py-4 text-lg"><dt className="text-text-muted">{info.label}</dt><dd className="text-end font-bold text-primary-dark">{info.value}</dd></div>
                  ))}
                </Reveal>
              </div>
            )}
          </div>
        </section>
      )}

      {project && (
        <Link to={`/projects/${project.uuid}`} className="group relative block overflow-hidden bg-primary-dark text-white">
          <Parallax amount={70} className="h-[32rem] md:h-[40rem]">
            <Cover src={project.images[0]?.path} alt="" sizes="100vw" className="scale-[1.015] transition-transform duration-[1.6s] ease-(--ease-brand) group-hover:scale-[1.04]" />
          </Parallax>
          <div className="absolute inset-0 bg-linear-to-t from-primary-dark from-10% via-primary-dark/55 via-45% to-transparent" />
          <div className="shell absolute inset-x-0 bottom-0 pb-12 md:pb-16">
            <p className="text-lg text-white/80">الوحدة ضمن مشروع</p>
            {plotOf(project.name).place && <p className="mt-2 text-3xl font-bold md:text-4xl">{plotOf(project.name).place}</p>}
            <div className="flex flex-wrap items-end justify-between gap-6">
              <PlateName light size="lg" name={project.name} />
              <span className="inline-flex items-center gap-3 text-lg font-bold"><span className="link-line pb-1">اكتشف المشروع</span><Icon name="arrow_back" className="text-accent-light transition-transform duration-500 ease-(--ease-brand) group-hover:-translate-x-2" /></span>
            </div>
          </div>
        </Link>
      )}

      {similar.length > 0 && (
        <section className="section bg-surface-dark">
          <div className="shell">
            <SectionHead title="وحدات مشابهة متاحة" />
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">{similar.map((other, index) => <UnitCard key={other.uuid} unit={other} index={index} />)}</ul>
          </div>
        </section>
      )}

      {!sold && <ContactBar label={unit.discount > 0 ? `خصم ${number(unit.discount)}%` : ''} value={price(unit.price)} href={contact} />}
    </div>
  )
}

/** The figure a buyer looks for first, taken out of the sentence it was written in. The sentence stays beside it. */
const downPayment = (text) => text.match(/مقدم\s*(\d+)\s*%|(\d+)\s*%\s*مقدم/)?.slice(1).find(Boolean)
const cashDiscount = (text) => text.match(/خصم\s*(\d+)\s*%/)?.[1]

function Payment({ cash, instalments }) {
  const plans = [
    ...(cash?.trim() ? [{ text: cash.trim(), figure: cashDiscount(cash), label: 'خصم الكاش', kind: 'كاش' }] : []),
    ...(instalments ?? '').split('|').map((plan) => plan.trim()).filter(Boolean).map((text) => ({ text, figure: downPayment(text), label: 'مقدم', kind: 'تقسيط' })),
  ]
  if (!plans.length) return null

  return (
    <section className="section bg-primary-dark text-white">
      <div className="shell">
        <SectionHead dark title="أنظمة السداد" />
        <ul>
          {plans.map((plan, index) => (
            <Reveal as="li" key={index} delay={index * 0.06} className="grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-2 border-t border-white/20 py-7 md:grid-cols-[8rem_14rem_1fr] md:gap-x-10 md:py-9">
              <p className="col-span-2 font-semibold text-accent-light md:col-span-1">{plan.kind}</p>
              {plan.figure ? <p className="text-6xl leading-none font-light whitespace-nowrap md:text-7xl">{plan.figure}%<span className="ms-2 text-base font-semibold text-white/75">{plan.label}</span></p> : <span className="hidden md:block" />}
              <p className={`text-lg leading-relaxed font-semibold md:text-xl ${plan.figure ? 'col-span-2 md:col-span-1' : 'col-span-2 md:col-span-1'}`}>{plan.text}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Loading() {
  return (
    <div aria-busy="true" aria-label="جاري تحميل الوحدة" className="grid grid-cols-1 pt-18 lg:min-h-svh lg:grid-cols-[1.45fr_1fr] lg:pt-20">
      <div className="skeleton h-[22rem] sm:h-[34rem] lg:h-[calc(100svh-5rem)]" />
      <div className="space-y-6 px-5 py-10 lg:px-16 lg:py-24"><div className="skeleton h-10 w-3/4" /><div className="skeleton h-16 w-2/3" /><div className="skeleton h-56" /><div className="skeleton h-16" /></div>
    </div>
  )
}
