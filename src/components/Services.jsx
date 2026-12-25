import { Icon, Reveal, SectionHead } from './ui'

const SERVICES = [
  { icon: 'apartment', title: 'تطوير عقاري', description: 'نقوم بتطوير مشاريع سكنية وتجارية متكاملة تجمع بين الجودة العالية والتصميم العصري' },
  { icon: 'trending_up', title: 'استثمار عقاري', description: 'نقدم استشارات استثمارية متخصصة لتحقيق أعلى عوائد على المدى الطويل' },
  { icon: 'key', title: 'إدارة العقارات', description: 'إدارة شاملة للعقارات تضمن الحفاظ على قيمة الممتلكات وتضاعف العائد' },
  { icon: 'forum', title: 'استشارات عقارية', description: 'خبرة متعمقة في سوق العقارات لتوجيهك نحو القرارات الأمثل' },
  { icon: 'request_quote', title: 'تقييم عقاري', description: 'تقييم دقيق ومهني للعقارات بناءً على معايير السوق الحالية والبيانات المحلية' },
  { icon: 'gavel', title: 'دعم قانوني', description: 'مساعدة قانونية متكاملة في جميع إجراءات البيع والشراء والتوثيق' },
]

export default function Services() {
  return (
    <section id="services" className="section bg-white">
      <div className="shell">
        <SectionHead title={<>نوفر لك أفضل <span className="text-accent-deep">الخدمات العقارية</span></>}>
          نوفر لك مجموعة شاملة من الخدمات العقارية المصممة لتلبية جميع احتياجاتك تحت سقف واحد
        </SectionHead>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {SERVICES.map((service, index) => (
            <Reveal as="li" key={service.title} y={48} delay={(index % 3) * 0.1} className="group relative overflow-hidden bg-surface-dark p-7 md:min-h-68 md:p-9">
              <span aria-hidden="true" className="sweep absolute inset-0 bg-primary" />
              <div className="relative flex h-full flex-col">
                <Icon name={service.icon} className="text-5xl text-accent-deep transition-colors duration-500 group-hover:text-accent-light" />
                <h3 className="mt-6 text-2xl font-extrabold text-primary transition-colors duration-500 group-hover:text-white md:mt-auto">{service.title}</h3>
                <p className="mt-2 leading-relaxed text-text-muted transition-colors duration-500 group-hover:text-white/80">{service.description}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
