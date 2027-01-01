import { useEffect, useRef, useState } from 'react'
import { useParams, useSearchParams } from 'react-router'
import { AnimatePresence } from 'framer-motion'
import { loadFilm } from '../display/film'
import { Rise, SCENES } from '../display/Scenes'
import { asset } from '../lib/site'

const RETRY = 30 * 1000

/** Six in the morning, before anyone is in the office. */
function untilMorning() {
  const morning = new Date()
  morning.setHours(6, 0, 0, 0)
  if (morning <= new Date()) morning.setDate(morning.getDate() + 1)
  return morning - new Date()
}

/** The advertisement on the screens of the company's lobby: nobody touches it, and it repeats by itself. */
export default function Display() {
  const { uuid } = useParams()
  const [params] = useSearchParams()
  const [error, setError] = useState('')
  // For looking at one scene: ?scene=3 starts there, and &hold stays.
  const first = Number(params.get('scene')) || 0
  const hold = params.has('hold')
  // `turn` only ever grows, so a scene that comes back is a new one.
  const [{ film, at, turn }, setShow] = useState({ film: null, at: 0, turn: 0 })
  const fresh = useRef(null)

  // Once when it opens, then once a day. Without internet the film it has goes on.
  useEffect(() => {
    let timer
    let current = true
    const load = async () => {
      let wait = RETRY
      try {
        const [scenes] = await Promise.all([loadFilm(uuid), document.fonts.load('800 40px Cairo', 'م')])
        if (!current) return
        setError('')
        fresh.current = scenes
        setShow((show) => (show.film ? show : { film: scenes, at: first % scenes.length, turn: 0 }))
        wait = untilMorning()
      } catch (reason) {
        // A TypeError is a lost connection: the logo waits for it to return.
        if (current && !(reason instanceof TypeError)) setError(reason.message)
        // Everything was taken off the screens.
        if (current && reason.empty) setShow((show) => ({ ...show, film: null }))
      }
      if (current) timer = setTimeout(load, wait)
    }
    load()
    return () => {
      current = false
      clearTimeout(timer)
    }
  }, [uuid, first])

  const scene = film?.[at]
  useEffect(() => {
    if (!scene || hold) return undefined
    const timer = setTimeout(() => setShow((show) => {
      const over = show.at + 1 === show.film.length
      // What was loaded in the morning waits for the end, so nothing jumps.
      return { film: over ? fresh.current : show.film, at: over ? 0 : show.at + 1, turn: show.turn + 1 }
    }), scene.seconds * 1000)
    return () => clearTimeout(timer)
  }, [scene, hold, turn])

  // The screen must not sleep. Browsers drop the lock when the page is hidden.
  useEffect(() => {
    const stayAwake = () => document.visibilityState === 'visible' && navigator.wakeLock?.request('screen').catch(() => {})
    stayAwake()
    document.addEventListener('visibilitychange', stayAwake)
    return () => document.removeEventListener('visibilitychange', stayAwake)
  }, [])

  const Scene = scene && SCENES[scene.type]
  return (
    <main data-at={film ? at : undefined} data-scenes={film?.length} onDoubleClick={() => document.documentElement.requestFullscreen?.()} className="relative isolate h-dvh overflow-hidden bg-primary-dark text-[min(1vw,1.78vh)] text-white select-none portrait:text-[1.75vw]">
      {error && !film && <p className="grid size-full place-items-center p-10 text-center text-3xl font-bold">{error}</p>}
      {!film && !error && <img src={asset('logoSVG.svg')} alt="جارٍ التحميل" className="absolute inset-0 m-auto h-[14em] animate-pulse brightness-0 invert" />}
      <AnimatePresence>{Scene && <Rise key={turn} order={turn}><Scene scene={scene} /></Rise>}</AnimatePresence>
    </main>
  )
}
