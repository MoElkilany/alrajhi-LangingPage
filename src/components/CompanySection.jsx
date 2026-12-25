import { Icon, Reveal } from './ui'

const STRENGTHS = [
  { icon: 'verified', title: 'جودة بلا مساومة', description: 'كل مشروع يخضع لأعلى معايير الجودة والإتقان، من التصميم الأولي وحتى التسليم النهائي.', tone: 'bg-primary text-white', mark: 'text-accent-light' },
  { icon: 'location_on', title: 'مواقع استراتيجية', description: 'اختيار مواقع متميزة بعناية فائقة تضمن سهولة الوصول والقيمة الاستثمارية المستدامة.', tone: 'bg-accent text-primary-dark', mark: 'text-primary-dark' },
  { icon: 'architecture', title: 'تصميم عصري', description: 'معمار عصري يستلهم أحدث الاتجاهات العالمية مع مراعاة احتياجات السوق المحلي وتطلعات عملائنا.', tone: 'bg-primary-dark text-white', mark: 'text-accent-light' },
  { icon: 'trending_up', title: 'قيمة استثمارية', description: 'مشاريع تحافظ على رأس المال وتحقق عوائد مستدامة على المدى الطويل، لأن استثمارك يستحق الأفضل.', tone: 'bg-white text-primary', mark: 'text-accent-deep' },
]

export default function CompanySection() {
  return (
    <section id="company" className="section bg-surface-dark">
      <div className="shell grid gap-x-16 gap-y-12 lg:grid-cols-[1fr_1.25fr]">
        <Reveal className="lg:sticky lg:top-32 lg:self-start">
          <h2 className="title text-primary">نبني مجتمعات <span className="text-accent-deep">تليق بمستقبلك</span></h2>
          <p className="mt-5 text-lg leading-[1.9] text-text-muted">
            شركة الراجحي للمشروعات العمرانية من الأسماء الراسخة في التطوير العقاري المصري. نقدم مشاريع سكنية وتجارية متكاملة تجمع بين الابتكار في التصميم وجودة التنفيذ والالتزام التام بمواعيد التسليم.
          </p>
          <p className="mt-6 text-xl leading-[1.8] font-bold text-primary text-pretty">مع الراجحي، أنت لا تستثمر في عقار فحسب، بل تختار شريكًا يضع ثقتك وراحتك فوق كل اعتبار.</p>
        </Reveal>

        {/* The cards pile up on each other as the page scrolls. */}
        <ul className="space-y-5">
          {STRENGTHS.map((strength, index) => (
            <li key={strength.title} style={{ top: `calc(6rem + ${index * 1.1}rem)` }} className={`sticky flex min-h-72 flex-col p-8 shadow-[0_-10px_30px_-12px_rgba(15,31,51,0.3)] md:min-h-84 md:p-11 ${strength.tone}`}>
              <Icon name={strength.icon} className={`text-6xl ${strength.mark}`} />
              <h3 className="mt-auto pt-8 text-3xl font-extrabold md:text-4xl">{strength.title}</h3>
              <p className="mt-3 max-w-lg text-lg leading-relaxed opacity-85">{strength.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
