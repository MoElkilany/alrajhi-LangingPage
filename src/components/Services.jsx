import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { EASE, SectionHead } from './ui'

const SERVICES = [
  { title: 'تطوير عقاري', description: 'نقوم بتطوير مشاريع سكنية وتجارية متكاملة تجمع بين الجودة العالية والتصميم العصري' },
  { title: 'استثمار عقاري', description: 'نقدم استشارات استثمارية متخصصة لتحقيق أعلى عوائد على المدى الطويل' },
  { title: 'إدارة العقارات', description: 'إدارة شاملة للعقارات تضمن الحفاظ على قيمة الممتلكات وتضاعف العائد' },
  { title: 'استشارات عقارية', description: 'خبرة متعمقة في سوق العقارات لتوجيهك نحو القرارات الأمثل' },
  { title: 'تقييم عقاري', description: 'تقييم دقيق ومهني للعقارات بناءً على معايير السوق الحالية والبيانات المحلية' },
  { title: 'دعم قانوني', description: 'مساعدة قانونية متكاملة في جميع إجراءات البيع والشراء والتوثيق' },
]

export default function Services() {
  const [open, setOpen] = useState(0)

  return (
    <section id="services" className="section bg-white">
      <div className="shell grid grid-cols-1 gap-x-20 lg:grid-cols-[1fr_1.25fr]">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <SectionHead title="نوفر لك أفضل الخدمات العقارية">
            نوفر لك مجموعة شاملة من الخدمات العقارية المصممة لتلبية جميع احتياجاتك تحت سقف واحد
          </SectionHead>
        </div>
        <ul>
          {SERVICES.map((service, index) => {
            const isOpen = open === index
            return (
              <li key={service.title} className="border-b border-primary-dark/15 first:border-t">
                <h3>
                  <button type="button" aria-expanded={isOpen} aria-controls={`service-${index}`} onClick={() => setOpen(isOpen ? -1 : index)} className="group flex w-full cursor-pointer items-center justify-between gap-6 py-6 text-start md:py-8">
                    <span className={`text-2xl font-bold transition-colors duration-300 md:text-4xl ${isOpen ? 'text-primary-dark' : 'text-primary-dark/55 group-hover:text-primary-dark'}`}>{service.title}</span>
                    <span aria-hidden="true" className="relative size-6 shrink-0">
                      <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-accent" />
                      <span className={`absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-accent transition-transform duration-500 ease-(--ease-brand) ${isOpen ? 'rotate-0' : 'rotate-90'}`} />
                    </span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div id={`service-${index}`} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.5, ease: EASE }} className="overflow-hidden">
                      <p className="max-w-xl pb-8 text-lg leading-[1.9] text-text-muted">{service.description}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
