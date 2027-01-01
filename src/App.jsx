import { lazy, Suspense, useEffect, useLayoutEffect, useRef } from 'react'
import { Route, Routes, useLocation, useNavigationType } from 'react-router'
import { MotionConfig, motion } from 'framer-motion'
import Header from './components/Header'
import Footer from './components/Footer'
import Flight from './components/Flight'
import Towers from './components/Towers'
import Home from './pages/Home'
import Projects from './pages/Projects'
import Project from './pages/Project'
import Unit from './pages/Unit'
import Units from './pages/Units'
import NotFound from './pages/NotFound'
import { countVisit } from './lib/visits'

// Only the screens of the company's lobby download this.
const Display = lazy(() => import('./pages/Display'))

/** Stays at a section while what is above it is still loading, until the visitor moves or three seconds pass. */
function holdAt(id) {
  const go = () => document.getElementById(id)?.scrollIntoView()
  const watcher = new ResizeObserver(go)
  const stop = () => watcher.disconnect()
  go()
  watcher.observe(document.body)
  const moves = ['wheel', 'touchstart', 'keydown', 'pointerdown']
  moves.forEach((type) => window.addEventListener(type, stop, { once: true, passive: true }))
  const timer = setTimeout(stop, 3000)
  return () => {
    stop()
    clearTimeout(timer)
    moves.forEach((type) => window.removeEventListener(type, stop))
  }
}

/** New pages open at the top, #links go to their section, and Back returns to where the visitor was. */
function useScroll() {
  const { pathname, hash, key } = useLocation()
  const navigation = useNavigationType()
  const lastPath = useRef(null)

  useLayoutEffect(() => {
    const samePage = lastPath.current === pathname
    lastPath.current = pathname
    if (hash) {
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const id = hash.slice(1)
      if (!samePage || calm) return holdAt(id)
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    } else if (navigation !== 'POP' && !samePage) {
      window.scrollTo(0, 0)
    }
    return undefined
    // `key` changes even when the same #link is pressed twice.
  }, [pathname, hash, key, navigation])
}

export default function App() {
  return (
    <Routes>
      <Route path="/display/:uuid?" element={<Suspense fallback={<div className="h-dvh bg-primary-dark" />}><Display /></Suspense>} />
      <Route path="*" element={<Site />} />
    </Routes>
  )
}

function Site() {
  const { pathname, key } = useLocation()
  useScroll()
  useEffect(() => countVisit(pathname), [pathname])

  // The first page appears at once; only moves between pages fade ('default' is the router's first entry).
  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="sr-only z-60 bg-accent px-5 py-3 font-bold text-primary-dark focus:not-sr-only focus:fixed focus:start-4 focus:top-4">انتقل إلى المحتوى</a>
      <Header />
      <motion.main id="main" key={pathname} initial={key === 'default' ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:uuid" element={<Project />} />
          <Route path="/units" element={<Units />} />
          <Route path="/units/:uuid" element={<Unit />} />
          <Route path="*" element={<NotFound>تأكد من الرابط، أو ابدأ من صفحة المشاريع.</NotFound>} />
        </Routes>
      </motion.main>
      <Footer />
      <Flight />
      <Towers />
    </MotionConfig>
  )
}
