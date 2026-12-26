import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { motion } from 'framer-motion'
import { isCalm, isSpecialClick } from '../lib/flight'
import { NAV_LINKS } from '../lib/site'

const PAGES = { '/': 'الرئيسية', '/projects': 'مشاريعنا', '/units': 'الوحدات' }

// The middle leads, so the skyline is uneven like the logo.
const DELAYS = [0.08, 0.03, 0, 0.05, 0.015]
const LAYERS = [{ color: 'bg-accent', delay: 0 }, { color: 'bg-primary-dark', delay: 0.09 }]
const MOVE = 0.3
const EASE_IN_OUT = [0.65, 0, 0.35, 1]
const COVER_MS = (MOVE + 0.09 + 0.08) * 1000
const LEAVE_MS = (MOVE + 0.08) * 1000

const wait = (ms) => new Promise((done) => setTimeout(done, ms))

/**
 * Between the home page, the projects and the units, the logo's towers rise over the old page, say where we are going, and leave
 * through the top. Every other move, and Back, stays quick.
 */
export default function Towers() {
  const navigate = useNavigate()
  const go = useRef(navigate)
  const busy = useRef(false)
  const [move, setMove] = useState(null)

  useEffect(() => { go.current = navigate }, [navigate])

  useEffect(() => {
    // Before the link itself sees the click, so links need not know about this.
    const onClick = async (event) => {
      const link = event.target.closest?.('a[href]')
      if (!link || link.target || link.origin !== window.location.origin || isSpecialClick(event) || isCalm()) return
      const { pathname, search, hash } = link
      const from = window.location.pathname
      if (!PAGES[pathname] || !PAGES[from] || pathname === from) return

      event.preventDefault()
      if (busy.current) return
      busy.current = true
      const label = NAV_LINKS.find(({ to }) => to === pathname + hash)?.label ?? PAGES[pathname]
      // One tower's width: its top is cut at 45°, so it must climb this much further.
      const travel = window.innerHeight + window.innerWidth / DELAYS.length
      setMove({ label, travel })
      await wait(COVER_MS)
      go.current(pathname + search + hash)
      await wait(90)
      setMove({ label, travel, leaving: true })
      await wait(LEAVE_MS)
      setMove(null)
      busy.current = false
    }
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [])

  if (!move) return null
  const { label, travel, leaving } = move
  return (
    <div aria-hidden="true" className="fixed inset-0 z-60 overflow-hidden [--cut:20vw]">
      {LAYERS.map((layer) => DELAYS.map((delay, index) => (
        <motion.div
          key={`${layer.color}-${index}`}
          initial={{ y: travel }}
          animate={{ y: leaving ? -travel : 0 }}
          transition={{ duration: MOVE, delay: delay + (leaving ? 0 : layer.delay), ease: EASE_IN_OUT }}
          // A pixel of overlap hides the seams between neighbours.
          style={{ left: `${index * 20}%`, width: 'calc(20% + 1px)' }}
          className={`absolute -top-(--cut) h-[calc(100%+2*var(--cut))] [clip-path:polygon(0_0,100%_var(--cut),100%_100%,0_calc(100%-var(--cut)))] ${layer.color}`}
        />
      )))}
      <motion.p
        initial={{ opacity: 0, y: 18 }}
        animate={leaving ? { opacity: 0, y: -40 } : { opacity: 1, y: 0 }}
        transition={{ duration: leaving ? 0.14 : 0.2, delay: leaving ? 0 : 0.26 }}
        className="absolute inset-0 flex items-center justify-center text-4xl font-extrabold text-white md:text-6xl"
      >
        {label}
      </motion.p>
    </div>
  )
}
