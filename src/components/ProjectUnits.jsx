import { useSearchParams } from 'react-router'
import { AnimatePresence } from 'framer-motion'
import Building from './Building'
import UnitCard from './UnitCard'
import { Choices, Icon, Message } from './ui'
import { units as countUnits, unitStatus } from '../lib/format'
import { floorsOf } from '../lib/project'

const FIRST_UNITS = 9

/** The units as a building to look into, or as a list with filters where they have no floors to stand on. */
export default function ProjectUnits({ units }) {
  // In the address, so Back from a unit finds the list as it was.
  const [params, setParams] = useSearchParams()
  const set = (key) => (value) => setParams((current) => {
    const next = new URLSearchParams(current)
    if (value) next.set(key, value)
    else next.delete(key)
    return next
  }, { replace: true })
  if (units.length === 0) return null

  const floors = floorsOf(units)
  const asBuilding = floors && params.get('view') !== 'list'

  return (
    <section id="units" className={`section ${asBuilding ? 'bg-primary-dark text-white' : 'bg-surface-dark text-primary'}`}>
      <div className="shell">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
          <h2 className="title">اختر وحدتك</h2>
          {floors && (
            <button type="button" onClick={() => set('view')(asBuilding ? 'list' : '')} className="btn btn-outline"><Icon name={asBuilding ? 'view_list' : 'apartment'} />{asBuilding ? 'عرض كقائمة' : 'عرض العمارة'}</button>
          )}
        </div>
        {asBuilding ? <Building floors={floors} chosen={params.get('unit')} onChoose={set('unit')} /> : <List units={units} params={params} set={set} />}
      </div>
    </section>
  )
}

function List({ units, params, set }) {
  const [status, type, all] = ['status', 'type', 'all'].map((key) => params.get(key) ?? '')
  const having = (key, value) => units.filter((unit) => unit[key] === value).length
  const statuses = ['available', 'reserved', 'sold'].filter((value) => having('status', value))
  const types = [...new Set(units.map((unit) => unit.unit_type))]
  const found = units.filter((unit) => (!status || unit.status === status) && (!type || unit.unit_type === type))
  const shown = all ? found : found.slice(0, FIRST_UNITS)

  return (
    <>
      <div className="mb-8 flex flex-wrap justify-between gap-x-10 gap-y-3 empty:hidden">
        {statuses.length > 1 && <Choices id="unit-status" label="حالة الوحدة" value={status} onChange={set('status')} options={[{ value: '', label: 'الكل', count: units.length }, ...statuses.map((value) => ({ value, label: unitStatus(value).label, count: having('status', value) }))]} />}
        {types.length > 1 && <Choices id="unit-type" label="نوع الوحدة" value={type} onChange={set('type')} options={[{ value: '', label: 'كل الأنواع' }, ...types.map((value) => ({ value, label: value }))]} />}
      </div>
      {found.length === 0 ? <Message icon="search_off" title="لا توجد وحدات بهذه المواصفات">اختر حالة أو نوعًا آخر.</Message> : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7"><AnimatePresence mode="popLayout" initial={false}>{shown.map((unit, index) => <UnitCard key={unit.uuid} unit={unit} index={index >= FIRST_UNITS ? index - FIRST_UNITS : index} />)}</AnimatePresence></ul>
      )}
      {found.length > shown.length && (
        <div className="mt-9 text-center"><button type="button" onClick={() => set('all')('1')} className="btn btn-outline text-primary">عرض كل الوحدات ({countUnits(found.length)})</button></div>
      )}
    </>
  )
}
