import { useRef } from 'react'
import { useSearchParams } from 'react-router'
import Dropdown from '../components/Dropdown'
import Pagination from '../components/Pagination'
import UnitCard from '../components/UnitCard'
import UnitFinder from '../components/UnitFinder'
import { Breadcrumb, Icon, LoadError, Message, WordsUp } from '../components/ui'
import { useApi } from '../lib/api'
import { units as countUnits, usePageTitle } from '../lib/format'
import { FILTERS, apiQuery } from '../lib/unitFilters'

const PER_PAGE = 12
const SORTS = [{ value: '', label: 'الأحدث' }, { value: 'area_asc', label: 'الأصغر مساحة' }, { value: 'area_desc', label: 'الأكبر مساحة' }]

/** The units of every project that can still be bought. Everything lives in the address, so a search can be shared. */
export default function Units() {
  usePageTitle('الوحدات المتاحة')
  const [params, setParams] = useSearchParams()
  const results = useRef(null)
  const filters = Object.fromEntries(FILTERS.map((key) => [key, params.get(key) ?? '']))
  const sort = SORTS.some(({ value }) => value === params.get('sort')) ? params.get('sort') : ''
  const page = Math.max(1, Number(params.get('page')) || 1)
  const chosen = FILTERS.some((key) => filters[key])

  // Any new choice starts from page one.
  const update = (changes) => setParams((current) => {
    const next = new URLSearchParams(current)
    Object.entries({ page: '', ...changes }).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)))
    return next
  }, { replace: true })
  const clear = () => update(Object.fromEntries(FILTERS.map((key) => [key, ''])))

  const hrefFor = (number) => {
    const next = new URLSearchParams(params)
    if (number > 1) next.set('page', number)
    else next.delete('page')
    return `/units${next.size ? `?${next}` : ''}`
  }

  const query = apiQuery(filters)
  query.set('per_page', PER_PAGE)
  query.set('page', page)
  if (sort) query.set('sort_by', sort)
  const { data, pagination, error, loading, retry } = useApi(`units/filter?${query}`, { keep: true })

  return (
    <>
      <section className="bg-primary-dark text-white">
        <div className="shell pt-26 pb-8 lg:pt-34 lg:pb-10">
          <Breadcrumb items={[{ label: 'الرئيسية', to: '/' }, { label: 'الوحدات' }]} />
          <h1 aria-label="ابحث عن وحدتك" className="mt-5 text-[clamp(2.2rem,5vw,4rem)] leading-[1.25] font-extrabold"><WordsUp text="ابحث عن وحدتك" delay={0.1} /></h1>
          <div className="mt-7 max-lg:-mx-5 max-lg:sm:-mx-6">
            <UnitFinder filters={filters} onChange={update}>
              {() => (
                <button type="button" onClick={clear} disabled={!chosen} className="flex min-h-14 cursor-pointer items-center justify-center gap-2 border-t border-border px-8 font-bold text-primary transition-colors hover:bg-surface-dark disabled:cursor-default disabled:text-primary/35 disabled:hover:bg-white max-lg:disabled:hidden lg:border-t-0"><Icon name="close" />مسح الكل</button>
              )}
            </UnitFinder>
          </div>
        </div>
      </section>

      <section ref={results} aria-label="الوحدات" aria-busy={loading} className="min-h-[70svh] scroll-mt-18 bg-surface-dark pt-8 pb-20 md:pb-28">
        <div className="shell">
          {error ? <LoadError retry={retry} /> : (
            <>
              <div className="mb-7 flex min-h-12 items-center justify-between gap-5">
                <p role="status" className="text-2xl font-bold text-primary">{pagination && (pagination.total ? countUnits(pagination.total) : 'لا توجد وحدات')}</p>
                <Dropdown label="الترتيب" options={SORTS} value={sort} onChange={(value) => update({ sort: value })} align="end">
                  {(open) => <span className="flex min-h-12 items-center gap-2 text-text-muted"><span className="max-sm:hidden">الترتيب</span><b className="text-primary">{SORTS.find(({ value }) => value === sort).label}</b><Icon name="expand_more" className={`text-accent-dark transition-transform duration-300 ${open ? 'rotate-180' : ''}`} /></span>}
                </Dropdown>
              </div>
              {!data ? <Skeleton /> : data.length > 0 ? (
                <ul key={`${query}`} className={`grid gap-5 transition-opacity duration-300 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7 ${loading ? 'opacity-40' : ''}`}>
                  {data.map((unit, index) => <UnitCard key={unit.uuid} unit={unit} index={index} project />)}
                </ul>
              ) : (
                <Message icon="search_off" title="لا توجد وحدات بهذه المواصفات" action={<button type="button" onClick={clear} className="btn btn-primary">عرض كل الوحدات</button>}>جرّب حيًا آخر أو مساحة مختلفة.</Message>
              )}
              {data?.length > 0 && <Pagination label="صفحات الوحدات" page={page} last={pagination.last_page} hrefFor={hrefFor} onMove={() => results.current.scrollIntoView()} />}
            </>
          )}
        </div>
      </section>
    </>
  )
}

function Skeleton() {
  return (
    <div aria-hidden="true" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
      {Array.from({ length: 6 }, (_, n) => <div key={n} className="bg-white"><div className="skeleton aspect-16/10" /><div className="space-y-3 p-5"><div className="skeleton h-6 w-2/3" /><div className="skeleton h-5 w-1/2" /><div className="skeleton h-10" /></div></div>)}
    </div>
  )
}
