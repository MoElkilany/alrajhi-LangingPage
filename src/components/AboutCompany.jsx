import { Icon, LitText, Parallax, Reveal, SectionHead, Wipe } from './ui'
import Facade from './Facade'
import { asset } from '../lib/site'

const VALUES = [
  { icon: 'workspace_premium', title: 'جودة لا مثيل لها', description: 'نلتزم بأعلى معايير الجودة في كل مرحلة من مراحل التطوير' },
  { icon: 'schedule', title: 'تسليم في الوقت', description: 'نضمن التسليم في الموعد المحدد دون المساس بالجودة' },
  { icon: 'home_work', title: 'ابتكار مستمر', description: 'نستخدم أحدث التقنيات والتصاميم في مشاريعنا' },
  { icon: 'handshake', title: 'ثقة عملائنا', description: 'نبني علاقات طويلة الأمد مع عملائنا' },
]

export default function AboutCompany() {
  return (
    <section id="about-company" className="bg-primary-dark text-white">
      <div className="shell grid items-end gap-x-16 pt-20 md:pt-28 lg:grid-cols-[1fr_30rem]">
        <SectionHead dark title={<>شركة <span className="text-accent-light">الراجحي</span> للمشروعات العمرانية</>}>
          تأسست شركة الراجحي في مصر عام 2009م، ومنذ ذلك الحين نحن رواد في مجال التطوير العقاري بمدينة الشروق
        </SectionHead>
        <Facade className="mx-auto -mt-2 mb-12 w-full max-w-md text-white/60 lg:mt-0 lg:mb-14 lg:max-w-none" />
      </div>

      <Wipe className="mx-auto max-w-[100rem] sm:px-6">
        <Parallax amount={70} className="aspect-4/3 md:aspect-21/9">
          <img src={asset('share.jpg')} alt="واجهة أحد مشاريع الراجحي بالحي الثالث شرق" width="1200" height="630" loading="lazy" className="size-full object-cover" />
        </Parallax>
      </Wipe>

      <div className="shell py-20 md:py-32">
        <h3 className="text-xl font-bold text-accent-light">رؤيتنا</h3>
        <LitText
          text="أن نكون الشريك الأول في قطاع التطوير العقاري المصري، وتقديم مجتمعات عمرانية استثنائية تلبي تطلعات عملائنا"
          className="mt-4 max-w-5xl text-3xl leading-[1.65] font-extrabold md:text-5xl md:leading-[1.6]"
        />
        <ul className="mt-16 grid gap-x-10 gap-y-10 sm:grid-cols-2 md:mt-24 lg:grid-cols-4">
          {VALUES.map((value, index) => (
            <Reveal as="li" key={value.title} delay={index * 0.1} y={40}>
              <Icon name={value.icon} className="text-4xl text-accent-light" />
              <h4 className="mt-4 text-xl font-bold">{value.title}</h4>
              <p className="mt-2 leading-relaxed text-white/75">{value.description}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
