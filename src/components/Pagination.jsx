import { Link } from 'react-router'
import { motion } from 'framer-motion'
import { EASE, Icon } from './ui'

/** Every page while they are few; else the first, the last and those around the current one, with 0 for a gap. */
function pagesOf(page, last) {
  if (last <= 7) return Array.from({ length: last }, (_, n) => n + 1)
  const near = [1, page - 1, page, page + 1, last].filter((n) => n >= 1 && n <= last)
  return [...new Set(near)].flatMap((n, index, list) => (index && n - list[index - 1] > 1 ? [0, n] : [n]))
}

/** Real links, so a page can be opened in a new tab and found by search engines. */
export default function Pagination({ page, last, hrefFor, onMove, label: name = 'صفحات المشاريع' }) {
  if (!last || last < 2) return null

  const step = (to, label, icon, before) => {
    const content = <>{before && <Icon name={icon} />}<span className="hidden sm:inline">{label}</span>{!before && <Icon name={icon} />}</>
    const shape = 'flex min-h-14 min-w-14 items-center justify-center gap-3 font-bold sm:justify-start'
    return to < 1 || to > last
      ? <span aria-disabled="true" aria-label={label} className={`${shape} text-primary/30`}>{content}</span>
      : <Link to={hrefFor(to)} onClick={onMove} aria-label={label} className={`${shape} text-primary transition-colors hover:text-accent-dark`}>{content}</Link>
  }

  return (
    <nav aria-label={name} className="mt-20 flex items-center justify-between border-t border-primary/20 pt-6 md:mt-28">
      {step(page - 1, 'الصفحة السابقة', 'arrow_forward', true)}
      <ol className="flex items-center sm:gap-2">
        {pagesOf(page, last).map((number, index) => {
          if (!number) return <li key={`gap-${index}`} aria-hidden="true" className="px-1 text-text-muted">…</li>
          const current = number === page
          return (
            <li key={number}>
              <Link
                to={hrefFor(number)}
                onClick={onMove}
                aria-label={`صفحة ${number}`}
                aria-current={current ? 'page' : undefined}
                className={`relative flex h-16 min-w-12 items-center justify-center px-2 tabular-nums transition-colors duration-300 ${current ? 'text-5xl font-light text-primary-dark' : 'text-xl font-medium text-text-muted hover:text-primary'}`}
              >
                {number}
                {current && <motion.span layoutId="page" transition={{ duration: 0.6, ease: EASE }} className="absolute inset-x-1 -top-[calc(1.5rem+1px)] h-0.5 bg-accent" />}
              </Link>
            </li>
          )
        })}
      </ol>
      {step(page + 1, 'الصفحة التالية', 'arrow_back', false)}
    </nav>
  )
}
