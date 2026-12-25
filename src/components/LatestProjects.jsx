import ProjectGrid, { ProjectGridSkeleton } from './ProjectGrid'
import { LoadError, MoreLink, SectionHead } from './ui'
import { useApi } from '../lib/api'

export default function LatestProjects() {
  const { data, error, retry } = useApi('projects/filters?type=residential&per_page=4')

  return (
    <section id="projects" className="section bg-white">
      <div className="shell">
        <SectionHead title="أحدث مشاريعنا السكنية" action={<MoreLink to="/projects">كل المشاريع</MoreLink>}>
          تصفح المشاريع والوحدات المتاحة بأسعارها وأنظمة سدادها، وتواصل معنا مباشرة.
        </SectionHead>
        {error ? <LoadError retry={retry} /> : data ? <ProjectGrid projects={data} /> : <ProjectGridSkeleton />}
      </div>
    </section>
  )
}
