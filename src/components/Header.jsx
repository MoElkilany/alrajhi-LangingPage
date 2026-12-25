import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import FacebookIcon from './FacebookIcon'
import { EASE, Icon } from './ui'
import { COMPANY, FACEBOOK, NAV_LINKS, PHONE, asset, whatsappLink } from '../lib/site'

/** Steps aside while reading down, comes back on the way up. `--header` tells sticky bars how much room it takes. */
function useScrollState() {
  const [state, setState] = useState({ scrolled: false, hidden: false })
  const lastY = useRef(0)

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      const moved = y - lastY.current
      if (Math.abs(moved) < 6 && y > 40) return
      lastY.current = y
      const next = { scrolled: y > 40, hidden: moved > 0 && y > 320 }
      setState((current) => (current.scrolled === next.scrolled && current.hidden === next.hidden ? current : next))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return state
}

export default function Header() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [focused, setFocused] = useState(false)
  const { scrolled, hidden: wantsHidden } = useScrollState()
  const hidden = wantsHidden && !open && !focused

  useEffect(() => {
    document.documentElement.style.setProperty('--header', hidden ? '0px' : '4.5rem')
  }, [hidden])

  useEffect(() => {
    if (!open) return undefined
    const onKey = (event) => event.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    document.documentElement.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = ''
    }
  }, [open])

  const light = scrolled && !open
  const isActive = (to) => to === '/projects' && /^\/(projects|units)/.test(pathname)
  const quiet = light ? 'text-primary hover:text-accent-dark' : 'text-white/85 hover:text-accent-light'

  return (
    <header
      onFocus={(event) => setFocused(event.target.matches(':focus-visible'))}
      onBlur={() => setFocused(false)}
      className={`fixed inset-x-0 top-0 z-50 transition-transform duration-300 ${hidden ? '-translate-y-full' : ''}`}
    >
      <div className={`absolute inset-0 border-b transition-colors duration-300 ${open ? 'border-white/10 bg-primary-dark' : light ? 'border-border bg-white' : 'border-white/15 bg-transparent'}`} />

      <div className={`shell relative flex items-center justify-between gap-8 transition-[height] duration-300 ${scrolled ? 'h-18' : 'h-20 lg:h-26'}`}>
        <Link to="/" onClick={() => setOpen(false)} className="shrink-0" aria-label={`${COMPANY}، الصفحة الرئيسية`}>
          <img src={asset('logoSVG.svg')} alt="" width="80" height="80" className={`w-auto transition-all duration-300 ${scrolled ? 'h-14' : 'h-16 lg:h-20'} ${light ? '' : 'brightness-0 invert'}`} />
        </Link>

        <nav aria-label="القائمة الرئيسية" className="hidden items-center gap-7 xl:flex">
          {NAV_LINKS.map(({ to, label }, index) => (
            <Link
              key={to}
              to={to}
              aria-current={isActive(to) ? 'page' : undefined}
              className={`group relative py-3 transition-colors ${index === 0 ? 'text-lg font-bold' : 'text-[0.95rem] font-medium'} ${light ? 'text-primary' : 'text-white'} ${index && !isActive(to) ? 'opacity-85 hover:opacity-100' : ''}`}
            >
              {label}
              <span className={`absolute inset-x-0 bottom-1.5 h-0.5 origin-right bg-accent transition-transform duration-500 ease-(--ease-brand) ${isActive(to) ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`} />
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <a href={FACEBOOK} target="_blank" rel="noopener noreferrer" aria-label="فيسبوك" className={`hidden size-11 items-center justify-center transition-colors md:flex ${quiet}`}><FacebookIcon /></a>
          <a href={`tel:${PHONE}`} aria-label="اتصل بنا" className={`flex size-11 items-center justify-center text-xl transition-colors ${quiet}`}><Icon name="call" /></a>
          <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="btn btn-accent ms-3 hidden min-h-11 px-6 py-2 sm:inline-flex">تواصل واتساب</a>
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-label={open ? 'إغلاق القائمة' : 'فتح القائمة'}
            className={`-me-2 flex size-12 cursor-pointer items-center justify-center text-3xl xl:hidden ${light ? 'text-primary' : 'text-white'}`}
          >
            <Icon name={open ? 'close' : 'menu'} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            aria-label="قائمة الموبايل"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="absolute inset-x-0 top-full h-[calc(100dvh-4.5rem)] overflow-y-auto bg-primary-dark text-white xl:hidden"
          >
            <div className="shell flex min-h-full flex-col pt-4 pb-10">
              {NAV_LINKS.map(({ to, label }, index) => (
                <motion.div key={to} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, delay: 0.05 + index * 0.045, ease: EASE }}>
                  <Link to={to} onClick={() => setOpen(false)} aria-current={isActive(to) ? 'page' : undefined} className={`flex min-h-14 items-center gap-4 ${index === 0 ? 'py-3 text-4xl font-bold' : 'text-2xl font-light'} ${isActive(to) ? 'text-accent-light' : ''}`}>
                    {label}
                  </Link>
                </motion.div>
              ))}
              <div className="mt-auto grid grid-cols-2 gap-3 pt-8">
                <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="btn btn-accent col-span-2 min-h-14">تواصل واتساب</a>
                <a href={`tel:${PHONE}`} className="btn btn-outline"><Icon name="call" />اتصل بنا</a>
                <a href={FACEBOOK} target="_blank" rel="noopener noreferrer" className="btn btn-outline"><FacebookIcon />فيسبوك</a>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
