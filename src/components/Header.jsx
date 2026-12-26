import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import FacebookIcon from './FacebookIcon'
import { EASE, Icon, WIPE } from './ui'
import { COMPANY, EMAIL, FACEBOOK, asset } from '../lib/site'

const LINKS = [
  { to: '/projects', label: 'مشاريعنا' },
  { to: '/units', label: 'الوحدات' },
  { to: '/#services', label: 'خدماتنا' },
  {
    label: 'الشركة',
    links: [
      { to: '/#about-company', label: 'من نحن', icon: 'apartment' },
      { to: '/#company', label: 'قيمنا', icon: 'verified' },
      { to: '/#about', label: 'المدير التنفيذي', icon: 'person' },
    ],
  },
  { to: '/#app', label: 'التطبيق' },
]
const CONTACT = '/#contact'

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

/** The logo's three towers, rising from the bottom of the bar under the link that is pointed at. */
function Towers({ up }) {
  return (
    <span aria-hidden="true" className="absolute inset-x-0 bottom-0 flex h-4 items-end justify-center gap-0.5 overflow-hidden">
      {['h-2', 'h-4', 'h-3'].map((height, index) => (
        <span key={height} style={{ transitionDelay: `${index * 45}ms` }} className={`w-1.5 bg-accent transition-transform duration-400 ease-(--ease-brand) [clip-path:polygon(0_0,100%_0.375rem,100%_100%,0_100%)] ${height} ${up ? '' : 'translate-y-full group-hover:translate-y-0 group-focus-visible:translate-y-0'}`} />
      ))}
    </span>
  )
}

const LINK = 'group relative flex h-full cursor-pointer items-center gap-1 px-3.5 text-lg font-bold text-primary xl:px-6'

/** Opens under the mouse, or by a press for a finger and the keyboard. */
function Group({ label, links }) {
  const [open, setOpen] = useState(false)
  return (
    <div
      className="relative h-full"
      onPointerEnter={(event) => event.pointerType === 'mouse' && setOpen(true)}
      onPointerLeave={(event) => event.pointerType === 'mouse' && setOpen(false)}
      onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setOpen(false)}
      onKeyDown={(event) => event.key === 'Escape' && setOpen(false)}
    >
      <button type="button" aria-expanded={open} onClick={(event) => setOpen(event.nativeEvent.pointerType === 'mouse' ? true : !open)} className={LINK}>
        {label}<Icon name="expand_more" className={`text-accent-dark transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
        <Towers up={open} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25, ease: EASE }} className="absolute start-0 top-full w-60 border-t-2 border-accent bg-white py-2 shadow-[0_18px_40px_-16px_rgba(15,31,51,0.45)]">
            {links.map((link) => (
              <li key={link.to}><Link to={link.to} onClick={() => setOpen(false)} className="flex min-h-12 items-center gap-3 px-5 font-semibold text-primary transition-colors hover:bg-surface-dark"><Icon name={link.icon} className="text-2xl text-accent-dark" />{link.label}</Link></li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}

/** A white plate that floats over the page's first picture, and becomes a plain bar once the page is scrolled. */
export default function Header() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [focused, setFocused] = useState(false)
  const { scrolled, hidden: wantsHidden } = useScrollState()
  const hidden = wantsHidden && !open && !focused
  const close = () => setOpen(false)

  useEffect(() => {
    document.documentElement.style.setProperty('--header', hidden ? '0px' : '4.5rem')
  }, [hidden])

  useEffect(() => {
    if (!open) return undefined
    const onKey = (event) => event.key === 'Escape' && setOpen(false)
    // The menu is only for narrow windows; one that grows must not stay locked behind it.
    const wide = window.matchMedia('(min-width: 64rem)')
    const onWide = () => wide.matches && setOpen(false)
    window.addEventListener('keydown', onKey)
    wide.addEventListener('change', onWide)
    document.documentElement.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      wide.removeEventListener('change', onWide)
      document.documentElement.style.overflow = ''
    }
  }, [open])

  const isActive = (to) => pathname === to || pathname.startsWith(`${to}/`)

  return (
    <header
      onFocus={(event) => setFocused(event.target.matches(':focus-visible'))}
      onBlur={() => setFocused(false)}
      className={`fixed inset-x-0 top-0 z-50 transition-transform duration-300 ${hidden ? '-translate-y-full' : ''}`}
    >
      <AnimatePresence>{open && <Menu isActive={isActive} close={close} />}</AnimatePresence>
      <div aria-hidden="true" className={`absolute inset-0 border-b border-border bg-white transition-opacity duration-300 ${scrolled && !open ? 'opacity-100' : 'opacity-0'}`} />

      <div className={`relative mx-auto max-w-7xl px-3 transition-[padding] duration-300 sm:px-6 lg:px-8 ${scrolled ? 'pt-0' : 'pt-3 lg:pt-5'}`}>
        <div className="flex h-18 items-stretch justify-between bg-white">
          <Link to="/" onClick={close} className="flex shrink-0 items-center ps-4 lg:ps-6" aria-label={`${COMPANY}، الصفحة الرئيسية`}>
            <img src={asset('logoSVG.svg')} alt="" width="60" height="60" className="h-15 w-auto" />
          </Link>

          <nav aria-label="القائمة الرئيسية" className="hidden items-stretch lg:flex">
            {LINKS.map((link) => (link.links ? <Group key={link.label} {...link} /> : (
              <Link key={link.to} to={link.to} aria-current={isActive(link.to) ? 'page' : undefined} className={LINK}>{link.label}<Towers up={isActive(link.to)} /></Link>
            )))}
          </nav>

          {/* Its edge is cut along the 45° slope of the logo's letters. */}
          <Link to={CONTACT} className="group relative hidden items-center gap-3 overflow-hidden bg-accent ps-24 pe-8 text-lg font-bold text-primary-dark [clip-path:polygon(0_0,calc(100%-4.5rem)_0,100%_100%,0_100%)] focus-visible:underline lg:flex">
            <span aria-hidden="true" className="sweep absolute inset-0 bg-primary" />
            <span className="relative transition-colors duration-300 group-hover:text-white group-focus-visible:text-white">تواصل معنا</span>
            <Icon name="arrow_back" className="relative transition-[color,transform] duration-300 group-hover:-translate-x-1 group-hover:text-white group-focus-visible:text-white" />
          </Link>

          <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? 'إغلاق القائمة' : 'فتح القائمة'} className="flex w-18 cursor-pointer items-center justify-center bg-accent text-3xl text-primary-dark lg:hidden">
            <Icon name={open ? 'close' : 'menu'} />
          </button>
        </div>
      </div>
    </header>
  )
}

function Menu({ isActive, close }) {
  const still = useReducedMotion()
  const links = LINKS.flatMap((link) => link.links ?? link)
  return (
    <motion.nav
      aria-label="قائمة الموبايل"
      initial={still ? { opacity: 0 } : { clipPath: WIPE.hidden }}
      animate={still ? { opacity: 1 } : { clipPath: WIPE.shown }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
      transition={{ duration: still ? 0.2 : 0.7, ease: EASE }}
      className="fixed inset-x-0 top-0 h-dvh overflow-y-auto bg-primary-dark text-white lg:hidden"
    >
      <div className="shell flex min-h-full flex-col pt-28 pb-8">
        {links.map(({ to, label }, index) => (
          <motion.div key={to} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, delay: 0.12 + index * 0.045, ease: EASE }}>
            <Link to={to} onClick={close} aria-current={isActive(to) ? 'page' : undefined} className={`flex items-center ${index === 0 ? 'min-h-18 text-4xl font-bold' : 'min-h-14 text-2xl font-light'} ${isActive(to) ? 'text-accent-light' : ''}`}>{label}</Link>
          </motion.div>
        ))}
        <div className="mt-auto pt-8">
          <Link to={CONTACT} onClick={close} className="btn btn-accent min-h-14 w-full text-lg">تواصل معنا</Link>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 text-white/75">
            <a href={`mailto:${EMAIL}`} className="flex min-h-11 items-center gap-2"><Icon name="mail" /><span dir="ltr">{EMAIL}</span></a>
            <a href={FACEBOOK} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center gap-2"><FacebookIcon />فيسبوك</a>
          </div>
        </div>
      </div>
    </motion.nav>
  )
}
