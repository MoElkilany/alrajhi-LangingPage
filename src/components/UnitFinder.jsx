import Dropdown from './Dropdown'
import { Icon } from './ui'
import { useApi } from '../lib/api'
import { AREAS, apiQuery } from '../lib/unitFilters'

function Select({ icon, label, any, options, value, onChange }) {
  const chosen = options.find((option) => option.value === value)
  return (
    <Dropdown label={label} options={[{ value: '', label: any }, ...options]} value={value} onChange={onChange} className="border-border">
      {(open) => (
        <span className={`relative flex h-19 items-center gap-3 px-3 transition-colors duration-200 lg:h-26 lg:gap-4 lg:px-5 ${open ? 'bg-surface' : 'hover:bg-surface'}`}>
          <Icon name={icon} className="text-2xl text-accent-dark" />
          <span className="min-w-0 flex-1">
            <span className="block text-sm text-text-muted">{label}</span>
            <span className={`mt-0.5 block truncate text-base lg:text-lg ${value ? 'font-bold text-primary' : 'font-semibold text-primary/75'}`}>{chosen?.label ?? any}</span>
          </span>
          <Icon name="expand_more" className={`text-accent-dark transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
          <span aria-hidden="true" className={`absolute inset-x-0 bottom-0 h-0.5 origin-right bg-accent transition-transform duration-500 ease-(--ease-brand) ${value || open ? '' : 'scale-x-0'}`} />
        </span>
      )}
    </Dropdown>
  )
}

/**
 * Where, what, how large, how many rooms. Each choice says how many units it leaves, and one that leaves none cannot be
 * chosen. `children` gets that number for the button beside them.
 */
export default function UnitFinder({ filters, onChange, children }) {
  const { data } = useApi(`units/filter-options?${apiQuery(filters)}`, { keep: true })
  const named = (list = []) => list.map(({ id, name, count }) => ({ value: String(id), label: name.split(' – ')[0], count }))
  const set = (key) => (value) => onChange({ [key]: value })

  return (
    <div className="relative z-20 flex flex-col bg-white lg:flex-row lg:items-stretch">
      <div className="grid flex-1 grid-cols-2 max-lg:[&>*:nth-child(-n+2)]:border-b max-lg:[&>*:nth-child(odd)]:border-e lg:grid-cols-[1.35fr_1fr_1.15fr_1fr] lg:[&>*]:border-e">
        <Select icon="location_on" label="الحي" any="كل الأحياء" options={named(data?.cities)} value={filters.city} onChange={set('city')} />
        <Select icon="home_work" label="نوع الوحدة" any="كل الأنواع" options={named(data?.unit_types)} value={filters.type} onChange={set('type')} />
        <Select icon="square_foot" label="المساحة" any="أي مساحة" options={AREAS} value={filters.area} onChange={set('area')} />
        <Select icon="bed" label="غرف النوم" any="أي عدد" options={(data?.bedrooms ?? []).map(({ value, count }) => ({ value: String(value), label: value >= 7 ? '7 غرف أو أكثر' : `${value} غرف`, count }))} value={filters.rooms} onChange={set('rooms')} />
      </div>
      {children(data?.total)}
    </div>
  )
}
