import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { EASE, Icon, Photo, WIPE, WordsUp, resized, sources } from './ui'
import { hasPrice, price, splitName } from '../lib/format'
import { useApi } from '../lib/api'
import { whatsappLink } from '../lib/site'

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
  const imageY = useTransform(scrollYProgress, [0, 1], still ? ['0%', '0%'] : ['0%', '22%'])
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
    <section ref={ref} className="relative flex h-svh max-h-[70rem] min-h-[42rem] flex-col overflow-hidden bg-primary-dark text-white">
      <motion.div style={{ y: imageY }} className="absolute inset-x-0 top-0 isolate h-[60%] lg:h-full">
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
              <motion.div initial={{ scale: 1.14 }} animate={{ scale: 1 }} transition={{ duration: 8, ease: 'easeOut' }} className="size-full">
                <Photo src={slide.image} alt={slide.name} eager className="size-full object-[50%_40%]" />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <div className="absolute inset-0 bg-linear-to-t from-primary-dark from-41% via-primary-dark/40 via-66% to-primary-dark/10 lg:bg-linear-to-l lg:from-primary-dark lg:from-15% lg:via-primary-dark/70 lg:via-48% lg:to-transparent" />
      <div className="absolute inset-x-0 top-0 h-48 bg-linear-to-b from-primary-dark/90 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-72 bg-linear-to-t from-primary-dark to-transparent" />

      <motion.div style={{ y: textY, opacity: textOpacity }} className="shell relative z-10 flex flex-1 flex-col justify-end pt-28 pb-8 lg:justify-center lg:pt-32 lg:pb-0">
        <motion.p {...rise(0.1)} className="flex items-center gap-4 font-bold text-accent-light">
          <motion.span initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.9, delay: 0.3, ease: EASE }} className="h-0.5 w-10 origin-right bg-accent" />
          الراجحي للمشروعات العمرانية
        </motion.p>
        <h1 aria-label="نبني مستقبلك على أرض الواقع" className="mt-3 text-[clamp(2.9rem,7.2vw,6.25rem)] leading-[1.22] font-extrabold">
          <WordsUp text="نبني مستقبلك" delay={0.25} />
          <WordsUp text="على أرض الواقع" delay={0.45} className="text-accent-light" />
        </h1>
        <motion.p {...rise(0.75)} className="mt-5 max-w-xl text-lg leading-[1.85] text-white/85 md:text-xl md:leading-[1.85]">
          رائدون في التطوير العقاري المصري، نصمم مشاريع سكنية وتجارية تجمع بين الابتكار والجودة والإتقان
        </motion.p>
        <motion.div {...rise(0.9)} className="mt-8 flex flex-wrap gap-3">
          <Link to="/projects" className="btn btn-accent group min-h-14 flex-1 px-4 sm:flex-none sm:px-8">
            اكتشف مشاريعنا<Icon name="arrow_back" className="transition-transform duration-300 group-hover:-translate-x-1" />
          </Link>
          <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="btn btn-outline min-h-14 flex-1 bg-primary-dark/30 px-4 backdrop-blur-sm sm:flex-none sm:px-8"><Icon name="chat" />تواصل معنا</a>
        </motion.div>
      </motion.div>

      <motion.div {...rise(1.1)} className="shell relative z-10 pb-6 lg:pb-9">
        <div className="flex min-h-26 items-start gap-3 lg:gap-6">
          {slides.map((item, n) => {
            const current = n === active
            return (
              <div key={item.uuid} className={`relative transition-[flex-grow] duration-700 ease-(--ease-brand) ${current ? 'min-w-0 flex-[5] lg:flex-[1.5]' : 'flex-1'}`}>
                <button type="button" onClick={() => show(n)} aria-label={`عرض ${item.name}`} aria-current={current} className="block w-full cursor-pointer py-4">
                  <span className="block h-0.5 overflow-hidden bg-white/30">
                    {current && <motion.span key={`${index}-${playing}`} initial={{ scaleX: playing ? 0 : 1 }} animate={{ scaleX: 1 }} transition={{ duration: playing ? SLIDE_MS / 1000 : 0, ease: 'linear' }} className="block h-full origin-right bg-accent" />}
                  </span>
                </button>
                <Link to={`/projects/${item.uuid}`} tabIndex={current ? 0 : -1} className={`group min-w-0 transition-opacity duration-500 ${current ? 'block' : 'hidden opacity-55 hover:opacity-100 lg:block'}`}>
                  <span className="block truncate text-sm text-white/75">{splitName(item.name).place || 'مشروع تجاري'}</span>
                  <span className="block truncate text-lg font-bold lg:text-xl"><span className="link-line pb-0.5">{splitName(item.name).title}</span></span>
                  <span className="block truncate text-sm text-accent-light">{hasPrice(item.min_price) ? `تبدأ من ${price(item.min_price)}` : hasPrice(item.min_meter_price) ? `المتر من ${price(item.min_meter_price)}` : item.status_name}</span>
                </Link>
              </div>
            )
          })}
          {!still && slides.length > 1 && (
            <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? 'تشغيل العرض' : 'إيقاف العرض'} className="flex size-11 shrink-0 cursor-pointer items-center justify-center self-center rounded-full border border-white/30 text-xl transition-colors hover:border-accent hover:text-accent">
              <Icon name={paused ? 'play_arrow' : 'pause'} />
            </button>
          )}
        </div>
      </motion.div>
    </section>
  )
}
