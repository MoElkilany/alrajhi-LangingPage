import { Icon, Reveal, SectionHead } from './ui'

const STRENGTHS = [
  { icon: 'verified', title: 'جودة بلا مساومة', description: 'كل مشروع يخضع لأعلى معايير الجودة والإتقان، من التصميم الأولي وحتى التسليم النهائي.' },
  { icon: 'location_on', title: 'مواقع استراتيجية', description: 'اختيار مواقع متميزة بعناية فائقة تضمن سهولة الوصول والقيمة الاستثمارية المستدامة.' },
  { icon: 'architecture', title: 'تصميم عصري', description: 'معمار عصري يستلهم أحدث الاتجاهات العالمية مع مراعاة احتياجات السوق المحلي وتطلعات عملائنا.' },
  { icon: 'trending_up', title: 'قيمة استثمارية', description: 'مشاريع تحافظ على رأس المال وتحقق عوائد مستدامة على المدى الطويل، لأن استثمارك يستحق الأفضل.' },
]

export default function CompanySection() {
  return (
    <section id="company" className="section bg-surface-dark">
      <div className="shell">
        <SectionHead title="نبني مجتمعات تليق بمستقبلك">
          شركة الراجحي للمشروعات العمرانية من الأسماء الراسخة في التطوير العقاري المصري. نقدم مشاريع سكنية وتجارية متكاملة تجمع بين الابتكار في التصميم وجودة التنفيذ والالتزام التام بمواعيد التسليم.
        </SectionHead>
        <ul className="grid sm:grid-cols-2">
          {STRENGTHS.map((strength, index) => (
            <li key={strength.title} className="border-t border-primary-dark/15 sm:odd:border-e sm:odd:pe-10 sm:even:ps-10">
              <Reveal delay={(index % 2) * 0.1} className="flex h-full flex-col py-9 md:min-h-72 md:py-12">
                <Icon name={strength.icon} className="text-4xl text-accent-deep" />
                <h3 className="mt-8 text-3xl font-bold text-primary-dark md:mt-auto md:text-4xl">{strength.title}</h3>
                <p className="mt-3 max-w-md text-lg leading-[1.85] text-text-muted">{strength.description}</p>
              </Reveal>
            </li>
          ))}
        </ul>
        <Reveal as="p" className="border-t border-primary-dark/15 pt-12 text-2xl leading-[1.7] font-bold text-primary text-pretty md:text-3xl md:leading-[1.7]">
          مع الراجحي، أنت لا تستثمر في عقار فحسب، بل تختار شريكًا يضع ثقتك وراحتك فوق كل اعتبار.
        </Reveal>
      </div>
    </section>
  )
}
