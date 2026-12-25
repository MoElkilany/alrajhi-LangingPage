import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import PlateName from './PlateName'
import { EASE, Icon, Photo, WIPE, WordsUp, resized, sources } from './ui'
import { plotOf, price } from '../lib/format'
import { useApi } from '../lib/api'

const SLIDE_MS = 6500

/** The projects whose picture is wide: posters with text on them do not survive the crop. */
function useWide(projects) {
  const [wide, setWide] = useState([])

  useEffect(() => {
    if (!projects) return undefined
    let current = true
    const check = (project) => new Promise((done) => {
      if (!project.image) return done(null)
      const image = new Image()
      image.onload = () => done(image.naturalWidth / image.naturalHeight > 1.4 ? project : null)
      image.onerror = () => done(null)
      image.src = resized(project.image, 480)
    })
    Promise.all(projects.map(check)).then((checked) => current && setWide(checked.filter(Boolean).slice(0, 4)))
    return () => { current = false }
  }, [projects])

  return wide
}

const rise = (delay) => ({
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.9, delay, ease: EASE },
})

export default function Hero() {
  const { data } = useApi('projects/filters?per_page=7')
  const slides = useWide(data)
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const still = useReducedMotion()
  const playing = !paused && !still && slides.length > 1
  const active = index % (slides.length || 1)
  const slide = slides[active]

  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const imageY = useTransform(scrollYProgress, [0, 1], still ? ['0%', '0%'] : ['0%', '16%'])
  const textY = useTransform(scrollYProgress, [0, 1], still ? [0, 0] : [0, -110])
  const textOpacity = useTransform(scrollYProgress, [0, 0.65], [1, still ? 1 : 0])

  useEffect(() => {
    const next = slides[(active + 1) % slides.length]
    if (next) Object.assign(new Image(), { sizes: '100vw', srcset: sources(next.image) ?? '' })
    if (!playing) return undefined
    const timer = setTimeout(() => setIndex((n) => n + 1), SLIDE_MS)
    return () => clearTimeout(timer)
  }, [playing, index, active, slides])

  // Always forward, so the new picture is always the one on top.
  const show = (n) => n !== active && setIndex(index + ((n - active + slides.length) % slides.length))

  return (
    <section ref={ref} className="relative flex min-h-[44rem] flex-col overflow-hidden bg-primary-dark pt-18 text-white lg:h-svh lg:max-h-[70rem] lg:min-h-[42rem] lg:pt-20">
      <motion.div style={{ y: imageY }} className="absolute inset-x-0 top-18 isolate h-[58%] lg:top-20 lg:h-[calc(100%-5rem)]">
        <AnimatePresence initial={false}>
          {slide && (
            <motion.div
              key={index}
              style={{ zIndex: index }}
              initial={still ? { opacity: 0 } : { clipPath: WIPE.hidden }}
              animate={still ? { opacity: 1 } : { clipPath: WIPE.shown }}
              exit={{ opacity: 0.99, transition: { duration: 1.5 } }}
              transition={{ duration: 1.4, ease: [0.76, 0, 0.24, 1] }}
              className="absolute inset-0"
            >
              <motion.div initial={{ scale: 1.12 }} animate={{ scale: 1.01 }} transition={{ duration: 8, ease: 'easeOut' }} className="size-full origin-top">
                <Photo src={slide.image} alt={slide.name} eager className="size-full object-[50%_12%]" />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* The building stays in daylight; only the ground under the words is darkened. */}
      <div className="absolute inset-0 bg-linear-to-t from-primary-dark from-42% via-primary-dark/65 via-57% to-transparent to-76% lg:from-10% lg:via-primary-dark/75 lg:via-38% lg:to-72%" />

      <motion.div style={{ y: textY, opacity: textOpacity }} className="shell relative z-10 mt-auto grid grid-cols-1 items-end gap-x-16 gap-y-8 pt-64 pb-8 lg:grid-cols-[1fr_24rem] lg:pt-0 lg:pb-14">
        <div>
          <h1 className="text-[clamp(3rem,6.6vw,6.25rem)] leading-[1.18] font-bold">
            <WordsUp text="نبني مستقبلك" delay={0.25} />
            <WordsUp text="على أرض الواقع" delay={0.4} />
          </h1>
          <motion.p {...rise(0.75)} className="mt-4 max-w-xl text-lg leading-[1.85] text-white/85 lg:mt-6">
            رائدون في التطوير العقاري المصري، نصمم مشاريع سكنية وتجارية تجمع بين الابتكار والجودة والإتقان
          </motion.p>
          <motion.div {...rise(0.9)} className="mt-7 flex gap-3 lg:mt-9">
            <Link to="/projects" className="btn btn-accent group min-h-14 flex-1 px-4 sm:flex-none sm:px-9">
              اكتشف مشاريعنا<Icon name="arrow_back" className="transition-transform duration-500 ease-(--ease-brand) group-hover:-translate-x-1.5" />
            </Link>
            <Link to="/#contact" className="btn btn-outline min-h-14 flex-1 px-4 sm:flex-none sm:px-9">تواصل معنا</Link>
          </motion.div>
        </div>

        {slide && <Plate {...{ slide, active, index, playing, paused, setPaused, show, still }} total={slides.length} />}
      </motion.div>
    </section>
  )
}

/** The project in the picture, on a white plate like the one fixed to the building itself. */
function Plate({ slide, active, index, total, playing, paused, setPaused, show, still }) {
  const { place } = plotOf(slide.name)
  const control = 'flex size-12 cursor-pointer items-center justify-center text-2xl text-primary transition-colors hover:bg-surface-dark'

  return (
    <motion.div {...rise(1.05)} className="bg-white text-primary-dark [clip-path:polygon(1.75rem_0,100%_0,100%_100%,0_100%,0_1.75rem)]">
      <div className="h-1 bg-surface-dark">
        <motion.div key={`${index}-${playing}`} initial={{ scaleX: playing ? 0 : 1 }} animate={{ scaleX: 1 }} transition={{ duration: playing ? SLIDE_MS / 1000 : 0, ease: 'linear' }} className="h-full origin-right bg-accent" />
      </div>
      <Link to={`/projects/${slide.uuid}`} className="group block px-6 pt-5 pb-5 lg:px-8 lg:pt-7">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={slide.uuid} initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18, transition: { duration: 0.25 } }} transition={{ duration: 0.6, ease: EASE }} className="flex min-h-28 items-end justify-between gap-4 lg:min-h-56 lg:flex-col lg:items-stretch">
            <div>
              <p className="text-lg font-bold text-primary lg:text-xl">{place || 'مشروع تجاري'}</p>
              <PlateName name={slide.name} size="hero" />
            </div>
            <p className="shrink-0 text-text-muted lg:mt-5 lg:flex lg:items-baseline lg:justify-between lg:border-t lg:border-border lg:pt-4">
              <span className="block text-sm lg:text-base">{slide.min_price > 0 ? 'تبدأ من' : 'الحالة'}</span>
              <span className="block text-lg font-bold whitespace-nowrap text-primary-dark lg:text-xl">{slide.min_price > 0 ? price(slide.min_price) : slide.status_name}</span>
            </p>
          </motion.div>
        </AnimatePresence>
      </Link>
      {total > 1 && (
        <div className="flex items-center justify-between border-t border-border ps-6 lg:ps-8">
          <p dir="ltr" className="text-text-muted tabular-nums">{active + 1} / {total}</p>
          <div className="flex">
            {!still && <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? 'تشغيل العرض' : 'إيقاف العرض'} className={control}><Icon name={paused ? 'play_arrow' : 'pause'} /></button>}
            <button type="button" onClick={() => show((active - 1 + total) % total)} aria-label="المشروع السابق" className={control}><Icon name="arrow_forward" /></button>
            <button type="button" onClick={() => show((active + 1) % total)} aria-label="المشروع التالي" className={control}><Icon name="arrow_back" /></button>
          </div>
        </div>
      )}
    </motion.div>
  )
}
