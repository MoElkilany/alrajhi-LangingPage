import { useRef } from 'react'
import { useSearchParams } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import Pagination from '../components/Pagination'
import ProjectFilters from '../components/ProjectFilters'
import ProjectGrid, { ProjectGridSkeleton } from '../components/ProjectGrid'
import { Breadcrumb, Counter, EASE, LoadError, Message, WordsUp } from '../components/ui'
import { useApi } from '../lib/api'
import { usePageTitle } from '../lib/format'
import { asset } from '../lib/site'

export default function Projects() {
  usePageTitle('مشاريعنا السكنية والتجارية')
  const [params, setParams] = useSearchParams()
  const results = useRef(null)

  const filters = {
    type: params.get('type') ?? '',
    status: params.get('status') ?? '',
    search: params.get('q') ?? '',
    offer: params.get('offer') === '1',
  }
  const page = Math.max(1, Number(params.get('page')) || 1)

  /** Everything lives in the address, so a filtered list can be shared. Any new filter starts from page one. */
  const update = (changes, options) => {
    setParams((current) => {
      const next = new URLSearchParams(current)
      Object.entries({ page: '', ...changes }).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)))
      return next
    }, options)
    toResults()
  }
  const clear = () => update({ type: '', status: '', q: '', offer: '' })

  /** Back to the first result, for a visitor who is already further down the list. */
  const toResults = () => {
    if (results.current.getBoundingClientRect().top < 0) results.current.scrollIntoView()
  }

  const hrefFor = (number) => {
    const next = new URLSearchParams(params)
    if (number > 1) next.set('page', number)
    else next.delete('page')
    return `/projects${next.size ? `?${next}` : ''}`
  }

  const query = new URLSearchParams({ per_page: 10, page })
  if (filters.type) query.set('type', filters.type)
  if (filters.status) query.set('status', filters.status)
  if (filters.search) query.set('search', filters.search)
  if (filters.offer) query.set('is_offer', 1)
  const { data, pagination, error, loading, retry } = useApi(`projects/filters?${query}`, { keep: true })

  const outOfRange = data?.length === 0 && pagination?.total > 0

  return (
    <>
      <Intro />
      <div ref={results} className="scroll-mt-18 bg-white">
        <ProjectFilters {...{ filters, update, clear, loading }} total={pagination?.total} />
        <section aria-label="المشاريع" aria-busy={loading} className="shell min-h-[80svh] pt-4 pb-20 md:pb-28">
          {error ? <LoadError retry={retry} /> : !data ? <ProjectGridSkeleton /> : (
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={data.map((project) => project.uuid).join() || 'none'}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: loading ? 0.4 : 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.18 } }}
                transition={{ duration: 0.45, ease: EASE }}
              >
                {data.length > 0 ? <ProjectGrid projects={data} /> : (
                  <Message icon="domain_disabled" title={outOfRange ? 'هذه الصفحة غير موجودة' : 'لا توجد مشاريع بهذه المواصفات'} action={<button type="button" onClick={outOfRange ? () => update({}) : clear} className="btn btn-primary">{outOfRange ? 'العودة لأول صفحة' : 'عرض كل المشاريع'}</button>}>
                    {outOfRange ? 'رقم الصفحة أكبر من عدد الصفحات المتاحة.' : 'جرّب اسم حي آخر أو اختر عددًا أقل من الفلاتر.'}
                  </Message>
                )}
              </motion.div>
            </AnimatePresence>
          )}
          {!error && data?.length > 0 && <Pagination page={page} last={pagination.last_page} hrefFor={hrefFor} onMove={toResults} />}
        </section>
      </div>
    </>
  )
}

function Intro() {
  const { pagination: all } = useApi('projects/filters?per_page=1')
  const { pagination: free } = useApi('units/filter?status=available&per_page=1')
  const rise = (delay) => ({ initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay, ease: EASE } })

  return (
    <section className="relative overflow-hidden bg-primary-dark text-white">
      {/* The logo itself, enlarged until only its rising bars are left. */}
      <motion.img
        src={asset('logoSVG.svg')}
        alt=""
        initial={{ opacity: 0, y: 60 }}
        animate={{ opacity: 0.055, y: 0 }}
        transition={{ duration: 1.6, ease: EASE }}
        className="pointer-events-none absolute -top-10 left-[-12%] w-[52rem] max-w-none brightness-0 invert lg:-top-40 lg:left-[4%] lg:w-[64rem]"
      />
      <div className="shell relative pt-26 pb-10 lg:pt-36 lg:pb-14">
        <Breadcrumb items={[{ label: 'الرئيسية', to: '/' }, { label: 'مشاريعنا' }]} />
        <div className="mt-6 grid items-end gap-x-16 gap-y-8 lg:grid-cols-[1.7fr_1fr]">
          <div>
            <h1 aria-label="اكتشف مشروعاتنا" className="text-[clamp(2.4rem,6vw,5rem)] leading-[1.25] font-extrabold"><WordsUp text="اكتشف مشروعاتنا" delay={0.1} /></h1>
            <motion.p {...rise(0.3)} className="mt-4 max-w-xl text-lg leading-[1.85] text-white/80">
              عمارات سكنية ومولات تجارية في أحياء مدينة الشروق. لكل مشروع وحداته وأسعارها ومساحاتها وأنظمة سدادها.
            </motion.p>
          </div>
          <motion.dl {...rise(0.42)} className="flex gap-10 lg:justify-end lg:gap-14">
            {[{ total: all?.total, label: 'مشروع' }, { total: free?.total, label: 'وحدة متاحة الآن' }].map(({ total, label }) => (
              <div key={label} className="flex flex-col-reverse">
                <dt className="text-white/75">{label}</dt>
                <dd className="min-h-[1.2em] text-5xl leading-[1.2] font-light text-accent-light lg:text-6xl">{total !== undefined && <Counter value={total} />}</dd>
              </div>
            ))}
          </motion.dl>
        </div>
      </div>
    </section>
  )
}
