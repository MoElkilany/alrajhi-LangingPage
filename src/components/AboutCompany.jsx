import { LitText, Parallax, Reveal, SectionHead, Wipe } from './ui'
import { asset } from '../lib/site'

const VALUES = [
  { title: 'جودة لا مثيل لها', description: 'نلتزم بأعلى معايير الجودة في كل مرحلة من مراحل التطوير' },
  { title: 'تسليم في الوقت', description: 'نضمن التسليم في الموعد المحدد دون المساس بالجودة' },
  { title: 'ابتكار مستمر', description: 'نستخدم أحدث التقنيات والتصاميم في مشاريعنا' },
  { title: 'ثقة عملائنا', description: 'نبني علاقات طويلة الأمد مع عملائنا' },
]

export default function AboutCompany() {
  return (
    <section id="about-company" className="bg-primary-dark text-white">
      <Wipe className="w-full">
        <Parallax amount={90} className="aspect-4/3 md:aspect-auto md:h-[min(46rem,82svh)]">
          <img src={asset('share.jpg')} alt="واجهة أحد مشاريع الراجحي بالحي الثالث شرق" width="1200" height="630" loading="lazy" className="size-full object-cover" />
        </Parallax>
      </Wipe>

      <div className="shell py-20 md:py-32">
        <SectionHead dark title="رؤيتنا" />
        <LitText
          text="أن نكون الشريك الأول في قطاع التطوير العقاري المصري، وتقديم مجتمعات عمرانية استثنائية تلبي تطلعات عملائنا"
          className="max-w-5xl text-3xl leading-[1.65] font-light md:text-5xl md:leading-[1.6]"
        />
        <dl className="mt-16 md:mt-28">
          {VALUES.map((value, index) => (
            <Reveal key={value.title} delay={index * 0.06} className="grid gap-x-16 gap-y-2 border-t border-white/20 py-7 md:grid-cols-[1fr_1.4fr] md:items-baseline md:py-9">
              <dt className="text-2xl font-bold md:text-3xl">{value.title}</dt>
              <dd className="text-lg leading-relaxed text-white/75">{value.description}</dd>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  )
}
