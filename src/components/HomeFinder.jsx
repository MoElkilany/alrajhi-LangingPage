import { useState } from 'react'
import { Link } from 'react-router'
import UnitFinder from './UnitFinder'
import { Icon } from './ui'
import { units as countUnits } from '../lib/format'
import { NO_FILTERS, addressOf } from '../lib/unitFilters'

/** Stands right under the first picture, so that a visitor who knows what they want can start there. */
export default function HomeFinder() {
  const [filters, setFilters] = useState(NO_FILTERS)
  const chosen = Object.values(filters).some(Boolean)

  return (
    <section aria-label="ابحث عن وحدتك" className="relative z-20 border-b border-border bg-white">
      <div className="mx-auto max-w-7xl lg:px-8">
        <UnitFinder filters={filters} onChange={(changes) => setFilters({ ...filters, ...changes })}>
          {(total) => (total === 0 ? (
            <div className="flex min-h-18 items-center justify-center gap-4 bg-surface-dark px-6 lg:w-72">
              <span role="status" className="font-bold text-primary">لا توجد وحدات</span>
              <button type="button" onClick={() => setFilters(NO_FILTERS)} className="min-h-11 cursor-pointer font-bold text-accent-dark underline underline-offset-8">ابدأ من جديد</button>
            </div>
          ) : (
            <Link to={addressOf(filters)} className="group relative flex min-h-18 items-center justify-center gap-3 overflow-hidden bg-accent px-6 text-lg font-bold text-primary-dark focus-visible:underline lg:w-72 lg:justify-end lg:ps-26 lg:pe-8 lg:[clip-path:polygon(0_0,calc(100%-6.5rem)_0,100%_100%,0_100%)]">
              <span aria-hidden="true" className="sweep absolute inset-0 bg-primary" />
              <Icon name="search" className="relative text-2xl transition-colors duration-300 group-hover:text-white group-focus-visible:text-white" />
              <span role="status" className="relative whitespace-nowrap transition-colors duration-300 group-hover:text-white group-focus-visible:text-white">{total === undefined ? 'ابحث' : chosen ? `عرض ${countUnits(total)}` : `ابحث في ${countUnits(total)}`}</span>
            </Link>
          ))}
        </UnitFinder>
      </div>
    </section>
  )
}
