import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Cover, EASE, Icon, Photo, isFloorPlan } from './ui'

const slide = {
  enter: (direction) => ({ opacity: 0, x: direction * 60 }),
  center: { opacity: 1, x: 0 },
  exit: (direction) => ({ opacity: 0, x: direction * -60 }),
}

/** One picture with arrows and swiping. In RTL the next picture comes from the left. */
function Stage({ images, index, go, alt, sizes, fit, onOpen, eager }) {
  const [wide, setWide] = useState({})
  const shape = fit ?? (wide[images[index]] ? 'object-cover' : 'object-contain p-4 md:p-10')
  const measure = (ratio, image) => setWide((known) => ({ ...known, [images[index]]: ratio >= 1.3 && !isFloorPlan(image) }))
  const [direction, setDirection] = useState(-1)
  const dragged = useRef(false)
  const many = images.length > 1
  const move = (step) => {
    setDirection(-step)
    go((index + step + images.length) % images.length)
  }

  return (
    <div
      className="relative size-full overflow-hidden"
      onKeyDown={(event) => {
        if (!many) return
        if (event.key === 'ArrowLeft') move(1)
        if (event.key === 'ArrowRight') move(-1)
      }}
    >
      <AnimatePresence initial={false} custom={direction}>
        <motion.div
          key={index}
          custom={direction}
          variants={slide}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.45, ease: EASE }}
          drag={many ? 'x' : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.25}
          onPointerDown={() => { dragged.current = false }}
          onDragStart={() => { dragged.current = true }}
          onDragEnd={(_, { offset }) => {
            if (offset.x > 60) move(1)
            else if (offset.x < -60) move(-1)
          }}
          className="absolute inset-0 touch-pan-y"
        >
          {onOpen ? (
            <button type="button" onClick={() => !dragged.current && onOpen()} aria-label={`تكبير صورة ${alt}`} className="size-full cursor-zoom-in">
              <Photo src={images[index]} alt={`${alt}، صورة ${index + 1}`} fit={shape} onShape={measure} sizes={sizes} eager={eager} className="size-full" />
            </button>
          ) : <Photo src={images[index]} alt={`${alt}، صورة ${index + 1}`} fit={shape} sizes={sizes} eager className="size-full" />}
        </motion.div>
      </AnimatePresence>
      {many && (
        <>
          <button type="button" onClick={() => move(-1)} aria-label="الصورة السابقة" className="absolute start-3 top-1/2 flex size-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded bg-primary-dark/80 text-2xl text-white transition-colors hover:bg-primary-dark"><Icon name="chevron_right" /></button>
          <button type="button" onClick={() => move(1)} aria-label="الصورة التالية" className="absolute end-3 top-1/2 flex size-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded bg-primary-dark/80 text-2xl text-white transition-colors hover:bg-primary-dark"><Icon name="chevron_left" /></button>
          <p dir="ltr" className="pointer-events-none absolute end-3 bottom-3 rounded bg-primary-dark/80 px-2.5 py-1 text-sm font-bold text-white tabular-nums">{index + 1} / {images.length}</p>
        </>
      )}
    </div>
  )
}

export function Lightbox({ onClose, ...stage }) {
  const ref = useRef(null)

  // The browser's own dialog keeps the keyboard inside and closes on Escape.
  useEffect(() => {
    ref.current.showModal()
    document.documentElement.style.overflow = 'hidden'
    return () => { document.documentElement.style.overflow = '' }
  }, [])

  return (
    <dialog ref={ref} onClose={onClose} aria-label={`صور ${stage.alt}`} className="m-0 h-dvh max-h-none w-screen max-w-none bg-primary-dark text-white">
      <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35, ease: EASE }} className="flex size-full flex-col p-3 md:p-6">
        <button type="button" onClick={() => ref.current.close()} aria-label="إغلاق" className="mb-3 flex size-12 shrink-0 cursor-pointer items-center justify-center self-end rounded text-2xl hover:bg-white/10"><Icon name="close" /></button>
        <div className="min-h-0 flex-1"><Stage {...stage} fit="object-contain" sizes="100vw" /></div>
      </motion.div>
    </dialog>
  )
}

/** The unit's pictures, as large as the page allows. Floor plans are shown whole, photographs fill the frame. */
export default function Gallery({ images, alt, sizes, className = '' }) {
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const shared = { images, index, go: setIndex, alt }

  return (
    <div className={`flex min-w-0 flex-col ${className}`}>
      <div className="relative min-h-0 flex-1 bg-surface-dark">
        <Stage {...shared} sizes={sizes} eager onOpen={() => setOpen(true)} />
      </div>
      {images.length > 1 && (
        <div className="no-scrollbar flex gap-2 overflow-x-auto bg-surface-dark p-2">
          {images.map((image, n) => (
            <button key={image} type="button" onClick={() => setIndex(n)} aria-label={`الصورة ${n + 1}`} aria-current={n === index} className="group relative h-18 w-26 shrink-0 cursor-pointer overflow-hidden bg-white">
              <Photo src={image} alt="" sizes="104px" className={`size-full transition-opacity duration-300 ${n === index ? '' : 'opacity-60 group-hover:opacity-100'}`} />
              {n === index && <motion.span layoutId="thumb" transition={{ duration: 0.45, ease: EASE }} className="absolute inset-x-0 bottom-0 h-1 bg-accent" />}
            </button>
          ))}
        </div>
      )}
      {open && <Lightbox {...shared} onClose={() => setOpen(false)} />}
    </div>
  )
}

/** How the pictures share the wall: column spans of a 12-column grid, by how many there are. */
const WALL = {
  1: ['col-span-full'],
  2: ['md:col-span-7', 'md:col-span-5'],
  3: ['md:col-span-8 md:row-span-2', 'md:col-span-4', 'md:col-span-4'],
  4: ['md:col-span-7', 'md:col-span-5', 'md:col-span-5', 'md:col-span-7'],
  5: ['md:col-span-8 md:row-span-2', 'md:col-span-4', 'md:col-span-4', 'md:col-span-5', 'md:col-span-7'],
}

/** `all` is what opens large; the wall starts from its picture number `from`. */
export function PhotoWall({ all, from = 0, alt }) {
  const [index, setIndex] = useState(null)
  const shown = all.slice(from, from + 5)
  const spans = WALL[shown.length] ?? []
  const hidden = all.length - from - shown.length

  return (
    <>
      <ul className="grid grid-cols-2 gap-2 md:auto-rows-[17rem] md:grid-cols-12 md:gap-3 lg:auto-rows-[21rem]">
        {shown.map((image, n) => (
          <motion.li
            key={image}
            initial={{ opacity: 0, y: 36 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.85, delay: (n % 3) * 0.1, ease: EASE }}
            className={`${n === 0 || (shown.length % 2 === 0 && n === shown.length - 1) ? 'col-span-2 aspect-4/3' : 'aspect-square'} md:aspect-auto ${spans[n]}`}
          >
            <button type="button" onClick={() => setIndex(from + n)} aria-label={`تكبير صورة ${from + n + 1} من ${alt}`} className="group relative size-full cursor-zoom-in overflow-hidden">
              <Cover src={image} alt={`${alt}، صورة ${from + n + 1}`} sizes={n === 0 ? '(min-width: 768px) 66vw, 100vw' : '(min-width: 768px) 40vw, 50vw'} className="scale-[1.015] transition-transform duration-[1.4s] ease-(--ease-brand) group-hover:scale-[1.05]" />
              {hidden > 0 && n === shown.length - 1 && <span className="absolute inset-0 flex items-center justify-center bg-primary-dark/65 text-4xl font-light text-white md:text-6xl" dir="ltr">+{hidden}</span>}
            </button>
          </motion.li>
        ))}
      </ul>
      {index !== null && <Lightbox images={all} index={index} go={setIndex} alt={alt} onClose={() => setIndex(null)} />}
    </>
  )
}
