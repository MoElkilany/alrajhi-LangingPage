import { Counter, LitText, Reveal } from './ui'
import { useApi } from '../lib/api'

const FIGURES = [
  { value: 18, suffix: '+', label: 'سنة خبرة' },
  { value: 150, suffix: '+', label: 'مشروع منجز' },
  { value: 1000, suffix: '+', label: 'وحدة سكنية' },
]

export default function Introduction() {
  const { pagination } = useApi('units/filter?status=available&per_page=1')

  return (
    <section aria-label="الراجحي في أرقام" className="bg-white pt-20 md:pt-32">
      <div className="shell">
        <LitText
          text="تأسست شركة الراجحي في مصر عام 2009م، ومنذ ذلك الحين نحن رواد في مجال التطوير العقاري بمدينة الشروق"
          className="max-w-5xl text-3xl leading-[1.6] font-bold text-primary-dark text-pretty md:text-5xl md:leading-[1.55]"
        />
        <dl className="mt-14 grid grid-cols-2 gap-x-8 gap-y-10 md:mt-24 lg:grid-cols-4">
          {[...FIGURES, { value: pagination?.total, suffix: '', label: 'وحدة متاحة الآن' }].map((figure, index) => (
            <Reveal key={figure.label} delay={index * 0.08} className="flex flex-col-reverse justify-end border-t border-primary-dark/20 pt-5">
              <dt className="mt-2 text-lg text-text-muted">{figure.label}</dt>
              <dd className="min-h-[1.1em] text-6xl leading-[1.1] font-light text-primary-dark md:text-7xl">{figure.value !== undefined && <Counter value={figure.value} suffix={figure.suffix} />}</dd>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  )
}
