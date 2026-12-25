import { useRef } from 'react'
import { Link } from 'react-router'
import { motion } from 'framer-motion'
import PlateName from './PlateName'
import { Cover, EASE, Icon, MoreLink, SectionHead } from './ui'
import { useApi } from '../lib/api'
import { number, plotOf, price } from '../lib/format'

/** Projects with a discount, on a shelf that slides sideways. Nothing is shown when there are none. */
export default function Offers() {
  const { data } = useApi('projects/filters?is_offer=1&per_page=10')
  const shelf = useRef(null)
  if (!data?.length) return null

  // In a right-to-left page, forward is to the left.
  const slide = (direction) => shelf.current.scrollBy({ left: -direction * shelf.current.clientWidth * 0.7, behavior: 'smooth' })

  return (
    <section id="offers" className="section overflow-hidden bg-primary-dark text-white">
      <div className="shell">
        <SectionHead dark title="عروض سارية الآن" action={(
          <div className="flex items-center gap-6">
            <MoreLink dark to="/projects?offer=1">كل العروض</MoreLink>
            <div className="hidden gap-2 md:flex">
              {[{ step: -1, label: 'السابق', icon: 'arrow_forward' }, { step: 1, label: 'التالي', icon: 'arrow_back' }].map(({ step, label, icon }) => (
                <button key={icon} type="button" onClick={() => slide(step)} aria-label={label} className="flex size-14 cursor-pointer items-center justify-center border border-white/25 text-2xl transition-colors hover:border-accent hover:text-accent-light"><Icon name={icon} /></button>
              ))}
            </div>
          </div>
        )} />
      </div>
      <ul ref={shelf} className="no-scrollbar flex snap-x snap-mandatory scroll-ps-5 gap-6 overflow-x-auto px-5 sm:scroll-ps-6 sm:px-6 lg:scroll-ps-[max(2rem,calc((100vw-80rem)/2+2rem))] lg:gap-8 lg:px-[max(2rem,calc((100vw-80rem)/2+2rem))]">
        {data.map((project, index) => (
          <motion.li key={project.uuid} initial={{ opacity: 0, x: -60 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, delay: Math.min(index, 3) * 0.1, ease: EASE }} className="w-[84vw] max-w-[34rem] shrink-0 snap-start sm:w-[30rem] lg:w-[34rem]">
            <Link to={`/projects/${project.uuid}`} className="group block">
              <div className="aspect-3/2 overflow-hidden">
                <Cover src={project.image} alt={project.name} sizes="(min-width: 640px) 544px, 84vw" className="scale-[1.015] transition-transform duration-[1.4s] ease-(--ease-brand) group-hover:scale-[1.045]" />
              </div>
              <div className="draw" />
              <div className="mt-6 flex items-end justify-between gap-6">
                <div className="min-w-0">
                  <p className="text-lg font-bold">{plotOf(project.name).place || 'مدينة الشروق'}</p>
                  <PlateName light name={project.name} />
                </div>
                <p className="shrink-0 text-end">
                  <span className="block font-semibold text-accent-light">خصم</span>
                  <span className="block text-6xl leading-none font-light text-accent-light">{number(project.discount)}%</span>
                </p>
              </div>
              <p className="mt-5 flex justify-between gap-4 border-t border-white/20 pt-4 text-white/80">
                <span>{project.status_name}</span>
                <span>{project.min_price > 0 ? <>تبدأ من <strong className="text-white">{price(project.min_price)}</strong></> : 'لا توجد وحدات متاحة حاليًا'}</span>
              </p>
            </Link>
          </motion.li>
        ))}
      </ul>
    </section>
  )
}
