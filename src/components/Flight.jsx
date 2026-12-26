import { useEffect, useRef, useSyncExternalStore } from 'react'
import { animate } from 'framer-motion'
import { endFlight, getFlight, watchFlight } from '../lib/flight'

// Leaves the card gently, so that one sees where the page comes from. Same curve as the app.
const GROWTH = [0.45, 0.05, 0.1, 1]
const LANDING_MS = 600
const LOADING_MS = 4000

const frame = () => new Promise((done) => requestAnimationFrame(done))

/** Looks again on every frame until `find` answers or the time is up. */
async function waitFor(find, ms) {
  const end = performance.now() + ms
  while (performance.now() < end) {
    const found = find()
    if (found) return found
    await frame()
  }
  return null
}

const boxOf = (element) => {
  const { left, top, width, height } = element.getBoundingClientRect()
  return { left, top, width, height }
}

/** The card may still be moving to where the visitor had scrolled, so it counts only once it stands still in sight. */
function settledCard(uuid) {
  let last
  return () => {
    // The home page has a second one for the other screen size, which is not displayed.
    const card = [...document.querySelectorAll(`[data-photo="${uuid}"]`)].find((item) => item.offsetParent)
    if (!card) return null
    const box = boxOf(card)
    const settled = last && box.top === last.top && box.top < window.innerHeight && box.top + box.height > 0
    last = box
    return settled ? card : null
  }
}

const isReady = (hero) => 'ready' in hero.dataset && hero.querySelector('img')?.complete !== false

export default function Flight() {
  const flight = useSyncExternalStore(watchFlight, getFlight)
  return flight && <Plane key={`${flight.uuid}-${flight.back}`} flight={flight} />
}

function Plane({ flight }) {
  const { uuid, back, src, from } = flight
  const plane = useRef(null)
  const shade = useRef(null)

  useEffect(() => {
    let current = true
    const running = []
    const run = (...args) => {
      const animation = animate(...args)
      running.push(animation)
      return animation
    }
    const findHero = () => document.querySelector(`[data-hero="${uuid}"]`)

    const fly = async () => {
      const target = await waitFor(back ? settledCard(uuid) : findHero, LANDING_MS)
      if (!current) return
      if (target) {
        const move = { duration: back ? 0.5 : 0.65, ease: GROWTH }
        // Gone early on the way back, where it would be too heavy for a small card.
        run(shade.current, { opacity: back ? 0 : 1 }, back ? { duration: 0.2 } : move)
        await run(plane.current, boxOf(target), move)
      }
      // The picture stands in for the page's own until that has loaded. Without a page (an error) there is nothing to wait for.
      if (target && !back) await waitFor(() => !current || !findHero() || window.scrollY > 0 || isReady(findHero()), LOADING_MS)
      if (!current) return
      await run(plane.current, { opacity: 0 }, { duration: 0.35, ease: 'easeOut' })
      if (current) endFlight(flight)
    }
    fly()

    return () => {
      current = false
      running.forEach((animation) => animation.stop())
    }
  }, [flight, uuid, back])

  return (
    <div ref={plane} aria-hidden="true" style={from} className="pointer-events-none fixed z-40 overflow-hidden bg-primary-dark">
      <img src={src} alt="" className="size-full object-cover" />
      {/* The same shade as over the picture in the project's page. */}
      <div ref={shade} style={{ opacity: back ? 1 : 0 }} className="absolute inset-0">
        <div className="absolute inset-0 bg-linear-to-t from-primary-dark via-primary-dark/35 to-primary-dark/20" />
        <div className="absolute inset-x-0 top-0 h-52 bg-linear-to-b from-primary-dark from-45% to-transparent" />
      </div>
    </div>
  )
}
