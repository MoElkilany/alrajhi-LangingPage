import { Counter, Reveal } from './ui'
import { useApi } from '../lib/api'

const STATS = [
  { value: 18, suffix: '+', label: 'سنة خبرة' },
  { value: 150, suffix: '+', label: 'مشروع منجز' },
  { value: 1000, suffix: '+', label: 'وحدة سكنية' },
]

export default function Stats() {
  const { pagination } = useApi('units/filter?status=available&per_page=1')
  const live = { value: pagination?.total ?? 0, suffix: '', label: 'وحدة متاحة الآن', live: true }

  return (
    <section aria-label="الراجحي في أرقام" className="bg-primary text-white">
      <dl className="shell grid grid-cols-2 gap-x-6 py-4 lg:grid-cols-4 lg:py-6">
        {[...STATS, live].map((stat, index) => (
          <Reveal key={stat.label} delay={index * 0.1} className="flex flex-col-reverse justify-end py-6 md:py-9">
            <dt className="mt-1 flex items-center gap-2.5 text-white/75">
              {stat.live && <span className="relative flex size-2.5"><span className="absolute inset-0 animate-ping rounded-full bg-emerald-400 opacity-70" /><span className="relative size-2.5 rounded-full bg-emerald-400" /></span>}
              {stat.label}
            </dt>
            <dd className={`text-5xl font-extrabold md:text-6xl ${stat.live ? 'text-accent-light' : ''}`}>{stat.value ? <Counter value={stat.value} suffix={stat.suffix} /> : '…'}</dd>
          </Reveal>
        ))}
      </dl>
    </section>
  )
}
