import { Link } from 'react-router'
import { Counter, Icon, Reveal } from './ui'
import { useApi } from '../lib/api'

const STATS = [
  { value: 18, suffix: '+', label: 'سنة خبرة' },
  { value: 150, suffix: '+', label: 'مشروع منجز' },
  { value: 1000, suffix: '+', label: 'وحدة سكنية' },
]
const NUMBER = 'text-[2.6rem] leading-none font-light sm:text-6xl xl:text-7xl'

export default function Stats() {
  const { pagination } = useApi('units/filter?status=available&per_page=1')

  return (
    <section aria-label="الراجحي في أرقام" className="bg-white">
      {/* Hairlines between the numbers: down the middle on a phone, between all four on a computer. */}
      <ul className="shell grid grid-cols-2 pt-6 lg:grid-cols-4 lg:pt-20 lg:[&>*+*]:border-s lg:[&>*+*]:ps-8 max-lg:[&>*:nth-child(even)]:border-s max-lg:[&>*:nth-child(even)]:ps-5 max-lg:[&>*:nth-child(-n+2)]:border-b">
        {STATS.map((stat, index) => (
          <Reveal as="li" key={stat.label} delay={index * 0.08} className="border-border py-7 lg:py-3">
            <p className={`text-primary-dark ${NUMBER}`}><Counter value={stat.value} suffix={stat.suffix} /></p>
            <p className="mt-3 text-text-muted lg:text-lg">{stat.label}</p>
          </Reveal>
        ))}
        <Reveal as="li" delay={STATS.length * 0.08} className="border-border py-7 lg:py-3">
          <Link to="/units" className="group block">
            <span className={`block text-accent-deep ${NUMBER}`}>{pagination?.total ? <Counter value={pagination.total} /> : '…'}</span>
            <span className="mt-3 flex items-center gap-2 font-bold text-primary lg:text-lg"><span className="link-line pb-0.5">متاحة الآن</span><Icon name="arrow_back" className="text-accent-dark transition-transform duration-500 ease-(--ease-brand) group-hover:-translate-x-1.5" /></span>
          </Link>
        </Reveal>
      </ul>
    </section>
  )
}
