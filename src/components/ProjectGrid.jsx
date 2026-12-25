import { ProjectCard, ProjectFeature } from './ProjectCard'

/** How many projects stand in each row, so that no row is ever left half empty. */
const ROWS = {
  1: [1], 2: [2], 3: [1, 2], 4: [1, 3], 5: [2, 3], 6: [1, 3, 2], 7: [1, 3, 3], 8: [3, 2, 3], 9: [1, 3, 2, 3], 10: [1, 3, 2, 3, 1],
}
const SPANS = { 2: ['lg:col-span-7', 'lg:col-span-5'], 3: ['lg:col-span-4', 'lg:col-span-4', 'lg:col-span-4'] }

export const GRID = 'grid grid-cols-1 gap-x-7 gap-y-14 sm:grid-cols-2 lg:grid-cols-12 lg:gap-y-20'

/** `even` keeps up to three projects in one row of equals. */
export default function ProjectGrid({ projects, even = false }) {
  const rows = even ? [projects.length] : ROWS[projects.length] ?? []
  return (
    <div className={GRID}>
      {rows.map((size, row) => {
        const start = rows.slice(0, row).reduce((sum, n) => sum + n, 0)
        return projects.slice(start, start + size).map((project, index) => (size === 1
          ? <ProjectFeature key={project.uuid} project={project} flip={row > 0} eager={row === 0} />
          : <ProjectCard key={project.uuid} project={project} index={index} wide={size === 2} className={SPANS[size][index]} />))
      })}
    </div>
  )
}

export function ProjectGridSkeleton() {
  return (
    <div aria-hidden="true" className={GRID}>
      <div className="col-span-full grid grid-cols-1 items-end gap-x-12 gap-y-6 lg:grid-cols-12">
        <div className="skeleton aspect-4/3 sm:aspect-16/9 lg:col-span-8 lg:aspect-auto lg:h-[33rem]" />
        <div className="space-y-4 lg:col-span-4"><div className="skeleton h-5 w-1/2" /><div className="skeleton h-20 w-2/3" /><div className="skeleton h-5" /><div className="skeleton h-14" /></div>
      </div>
      {[1, 2, 3].map((n) => (
        <div key={n} className="lg:col-span-4">
          <div className="skeleton aspect-4/3" /><div className="skeleton mt-5 h-5 w-1/2" /><div className="skeleton mt-3 h-14 w-2/5" /><div className="skeleton mt-5 h-12" />
        </div>
      ))}
    </div>
  )
}
