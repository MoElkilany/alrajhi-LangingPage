import { useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import ProjectGrid, { ProjectGridSkeleton } from './ProjectGrid'
import { Choices, Icon, LoadError, SectionHead } from './ui'
import { useApi } from '../lib/api'

const TABS = [
  { value: '', label: 'الأحدث' },
  { value: 'type=residential', label: 'سكني' },
  { value: 'type=commercial', label: 'تجاري' },
  { value: 'is_offer=1', label: 'العروض' },
]
// The website's list page keeps offers under a shorter name in its address.
const listAddress = (tab) => `/projects${tab ? `?${tab.replace('is_offer', 'offer')}` : ''}`

export default function ProjectsSection() {
  const [tab, setTab] = useState('')
  const { data, error, retry } = useApi(`projects/filters?per_page=7${tab && `&${tab}`}`)

  return (
    <section id="projects" className="section bg-white">
      <div className="shell">
        <SectionHead title={<>اختر من <span className="text-accent-deep">مشاريعنا</span></>} action={<Choices id="home-projects" label="نوع المشاريع" options={TABS} value={tab} onChange={setTab} />}>
          تصفح المشاريع والوحدات المتاحة بأسعارها وأنظمة سدادها، وتواصل معنا مباشرة.
        </SectionHead>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={`${tab}${data ? '' : '-loading'}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            {error ? <LoadError retry={retry} /> : data ? <ProjectGrid projects={data.slice(0, 7)} /> : <ProjectGridSkeleton />}
          </motion.div>
        </AnimatePresence>

        <div className="mt-16 text-center">
          <Link to={listAddress(tab)} className="btn btn-primary group min-h-14 px-8">
            عرض كل المشاريع<Icon name="arrow_back" className="transition-transform duration-300 group-hover:-translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  )
}
