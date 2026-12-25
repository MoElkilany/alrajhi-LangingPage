import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import FacebookIcon from './FacebookIcon'
import { EASE, Icon, WIPE } from './ui'
import { COMPANY, EMAIL, FACEBOOK, NAV_LINKS, PHONE, asset, whatsappLink } from '../lib/site'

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

const INLINE = ['/projects', '/#about-company', '/#contact']

export default function Header() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [focused, setFocused] = useState(false)
  const { scrolled, hidden: wantsHidden } = useScrollState()
  const hidden = wantsHidden && !open && !focused

  useEffect(() => {
    document.documentElement.style.setProperty('--header', hidden ? '0px' : '4.5rem')
  }, [hidden])

  // Unit pages open on their picture, so there the bar is white from the start.
  const light = (scrolled || pathname.startsWith('/units/')) && !open
  const isActive = (to) => to === '/projects' && /^\/(projects|units)/.test(pathname)
  const tone = light ? 'text-primary hover:text-accent-dark' : 'text-white hover:text-accent-light'

  return (
    <header
      onFocus={(event) => setFocused(event.target.matches(':focus-visible'))}
      onBlur={() => setFocused(false)}
      className={`fixed inset-x-0 top-0 z-50 transition-transform duration-300 ${hidden ? '-translate-y-full' : ''}`}
    >
      <div className={`relative z-10 border-b transition-colors duration-300 ${light ? 'border-border bg-white' : 'border-transparent bg-primary-dark'}`}>
        <div className={`shell grid grid-cols-[1fr_auto_1fr] items-center transition-[height] duration-300 ${scrolled ? 'h-18' : 'h-18 lg:h-20'}`}>
          <div className="flex items-center gap-8">
            <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="site-menu" className={`group -ms-2 flex min-h-12 cursor-pointer items-center gap-3.5 px-2 font-bold transition-colors ${tone}`}>
              <span aria-hidden="true" className="relative block h-3.5 w-7">
                <span className={`absolute start-0 h-0.5 bg-current transition-all duration-500 ease-(--ease-brand) ${open ? 'top-1.5 w-7 rotate-45' : 'top-0 w-7'}`} />
                <span className={`absolute start-0 h-0.5 bg-current transition-all duration-500 ease-(--ease-brand) ${open ? 'top-1.5 w-7 -rotate-45' : 'top-3 w-4 group-hover:w-7'}`} />
              </span>
              <span className="max-sm:sr-only">{open ? 'إغلاق' : 'القائمة'}</span>
            </button>
            <nav aria-label="روابط سريعة" className="hidden items-center gap-8 lg:flex">
              {NAV_LINKS.filter(({ to }) => INLINE.includes(to)).map(({ to, label }) => (
                <Link key={to} to={to} onClick={() => setOpen(false)} aria-current={isActive(to) ? 'page' : undefined} className={`group relative py-3 font-medium transition-colors ${tone}`}>
                  {label}
                  <span className={`absolute inset-x-0 bottom-1.5 h-0.5 origin-right bg-accent transition-transform duration-500 ease-(--ease-brand) ${isActive(to) ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`} />
                </Link>
              ))}
            </nav>
          </div>

          {/* The white name plate fixed to every building in the project pictures, hung from the bar. */}
          <Link to="/" onClick={() => setOpen(false)} aria-label={`${COMPANY}، الصفحة الرئيسية`} className="relative block h-full w-24 lg:w-32">
            <span className={`absolute inset-x-0 top-0 flex items-center justify-center bg-white transition-[height,clip-path] duration-500 ease-(--ease-brand) ${light ? 'h-full [clip-path:polygon(0_0,100%_0,100%_100%,0%_100%,0_100%)]' : 'h-24 [clip-path:polygon(0_0,100%_0,100%_100%,1.25rem_100%,0_calc(100%-1.25rem))] lg:h-32'}`}>
              <img src={asset('logoSVG.svg')} alt="" width="112" height="112" className={`w-auto transition-[height] duration-500 ease-(--ease-brand) ${light ? 'h-16' : 'h-20 lg:h-28'}`} />
            </span>
          </Link>

          <div className="flex items-center justify-end gap-6">
            <a href={`tel:${PHONE}`} aria-label="اتصل بنا" className={`-me-2 flex min-h-12 items-center gap-2.5 px-2 font-medium transition-colors md:me-0 ${tone}`}>
              <Icon name="call" className="text-xl" /><span dir="ltr" className="hidden tabular-nums xl:inline">0100 251 0710</span>
            </a>
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="btn btn-accent hidden min-h-11 px-6 py-2 md:inline-flex">تواصل واتساب</a>
          </div>
        </div>
      </div>

      <AnimatePresence>{open && <Menu isActive={isActive} onClose={() => setOpen(false)} />}</AnimatePresence>
    </header>
  )
}

function Menu({ isActive, onClose }) {
  const still = useReducedMotion()

  useEffect(() => {
    const onKey = (event) => event.key === 'Escape' && onClose()
    // The page behind can be neither scrolled nor tabbed into.
    const behind = [document.getElementById('main'), document.querySelector('footer')]
    window.addEventListener('keydown', onKey)
    document.documentElement.style.overflow = 'hidden'
    behind.forEach((part) => { part.inert = true })
    return () => {
      window.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = ''
      behind.forEach((part) => { part.inert = false })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <motion.div
      id="site-menu"
      initial={still ? { opacity: 0 } : { clipPath: WIPE.hidden }}
      animate={still ? { opacity: 1 } : { clipPath: WIPE.shown }}
      exit={{ opacity: 0, transition: { duration: 0.25 } }}
      transition={{ duration: 0.8, ease: EASE }}
      className="absolute inset-x-0 top-0 h-dvh overflow-y-auto bg-primary-dark text-white"
    >
      <div className="shell grid min-h-full grid-cols-1 content-between gap-x-20 gap-y-6 pt-26 pb-8 lg:grid-cols-[1.7fr_1fr] lg:content-center lg:items-end lg:pt-40 lg:pb-16">
        <nav aria-label="القائمة الرئيسية" className="group/list lg:columns-2 lg:gap-x-16">
          {NAV_LINKS.map(({ to, label }, index) => (
            <motion.div key={to} initial={{ opacity: 0, y: 36 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2 + index * 0.05, ease: EASE }} className="break-inside-avoid">
              <Link to={to} onClick={onClose} aria-current={isActive(to) ? 'page' : undefined} className={`block border-b border-white/15 py-2.5 text-[1.7rem] leading-[1.5] font-light transition-[opacity,color] duration-300 group-hover/list:opacity-50 hover:text-accent-light hover:opacity-100! md:py-5 lg:text-[2.75rem] ${isActive(to) ? 'text-accent-light' : ''}`}>{label}</Link>
            </motion.div>
          ))}
        </nav>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.55 }} className="space-y-1 text-lg">
          <a href={`tel:${PHONE}`} className="flex min-h-11 items-center gap-3 text-white/85 hover:text-accent-light"><Icon name="call" /><span dir="ltr">0100 251 0710</span></a>
          <a href={`mailto:${EMAIL}`} className="flex min-h-11 items-center gap-3 text-white/85 hover:text-accent-light"><Icon name="mail" /><span dir="ltr">{EMAIL}</span></a>
          <a href={FACEBOOK} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center gap-3 text-white/85 hover:text-accent-light"><FacebookIcon />فيسبوك</a>
          <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="btn btn-accent mt-5 min-h-14 w-full">تواصل واتساب</a>
        </motion.div>
      </div>
    </motion.div>
  )
}
