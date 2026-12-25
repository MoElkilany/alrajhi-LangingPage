import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { motion } from 'framer-motion'
import { EASE } from './ui'

/** The parts of a long page, in a bar that stays in reach and marks where the reader is. */
export default function SectionNav({ sections, children }) {
  const { search } = useLocation()
  const [current, setCurrent] = useState('')
  const ids = sections.map((section) => section.id).join()

  useEffect(() => {
    const watcher = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setCurrent(entry.target.id)),
      { rootMargin: '-35% 0px -60%' },
    )
    ids.split(',').forEach((id) => { const part = document.getElementById(id); if (part) watcher.observe(part) })
    return () => watcher.disconnect()
  }, [ids])

  return (
    <div className="sticky top-(--header) z-30 hidden border-b border-border bg-white transition-[top] duration-300 lg:block">
      <div className="shell flex h-17 items-center justify-between gap-8">
        <nav aria-label="أقسام الصفحة" className="flex h-full gap-9">
          {sections.map(({ id, label }) => (
            <Link key={id} to={{ search, hash: id }} replace aria-current={current === id ? 'location' : undefined} className={`relative flex h-full items-center transition-colors ${current === id ? 'font-bold text-primary-dark' : 'font-medium text-text-muted hover:text-primary'}`}>
              {label}
              {current === id && <motion.span layoutId="section" transition={{ duration: 0.5, ease: EASE }} className="absolute inset-x-0 -bottom-px h-0.5 bg-accent" />}
            </Link>
          ))}
        </nav>
        {children}
      </div>
    </div>
  )
}
