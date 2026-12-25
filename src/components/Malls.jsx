import { useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Cover, EASE, Icon, MoreLink, SectionHead, WIPE } from './ui'
import { useApi } from '../lib/api'
import { price, units } from '../lib/format'

/** The malls by name. Pointing at a name uncovers its building. */
export default function Malls() {
  const { data } = useApi('projects/filters?type=commercial&per_page=6')
  const [active, setActive] = useState(0)
  const still = useReducedMotion()
  if (!data?.length) return null
  const mall = data[active]

  return (
    <section id="malls" className="section bg-surface-dark">
      <div className="shell">
        <SectionHead title="مولات تجارية وإدارية" action={<MoreLink to="/projects?type=commercial">المشاريع التجارية</MoreLink>} />
        <div className="grid grid-cols-1 gap-x-16 lg:grid-cols-[1fr_1.35fr]">
          <ul className="flex flex-col justify-center gap-10 lg:gap-0">
            {data.map((project, index) => {
              const current = index === active
              return (
                <li key={project.uuid} className="lg:border-b lg:border-primary-dark/15 lg:first:border-t">
                  <Link to={`/projects/${project.uuid}`} onMouseEnter={() => setActive(index)} onFocus={() => setActive(index)} className="group block lg:py-9">
                    <div className="mb-5 aspect-4/3 overflow-hidden lg:hidden"><Cover src={project.image} alt={project.name} sizes="100vw" className="scale-[1.015]" /></div>
                    <span className="flex items-center justify-between gap-5">
                      <span dir="auto" className={`text-5xl leading-[1.15] font-light transition-colors duration-500 lg:text-6xl ${current ? 'text-primary-dark' : 'text-primary-dark lg:text-primary-dark/55'}`}>{project.name}</span>
                      <Icon name="arrow_back" className={`text-3xl text-accent-dark transition-[opacity,translate] duration-500 ${current ? 'lg:opacity-100' : 'lg:translate-x-4 lg:opacity-0'}`} />
                    </span>
                    <span className="mt-3 flex flex-wrap gap-x-5 text-text-muted">
                      <span>{project.status_name}</span>
                      {project.available_units_count > 0 && <span>{units(project.available_units_count)}، تبدأ من <strong className="text-primary">{price(project.min_price)}</strong></span>}
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
          <Link to={`/projects/${mall.uuid}`} tabIndex={-1} aria-hidden="true" className="relative isolate hidden h-[36rem] overflow-hidden bg-primary-dark lg:block">
            <AnimatePresence initial={false}>
              <motion.span
                key={mall.uuid}
                initial={still ? { opacity: 0 } : { clipPath: WIPE.hidden, zIndex: 1 }}
                animate={still ? { opacity: 1 } : { clipPath: WIPE.shown, zIndex: 1 }}
                exit={{ opacity: 0.99, zIndex: 0, transition: { duration: 1 } }}
                transition={{ duration: 0.95, ease: EASE }}
                className="absolute inset-0"
              >
                <Cover src={mall.image} alt="" sizes="720px" className="scale-[1.015]" />
              </motion.span>
            </AnimatePresence>
          </Link>
        </div>
      </div>
    </section>
  )
}
