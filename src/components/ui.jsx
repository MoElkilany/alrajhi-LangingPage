import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { animate, motion, useInView, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { asset } from '../lib/site'
import { number, unitStatus } from '../lib/format'

export const EASE = [0.16, 1, 0.3, 1]

/** The site's signature move: a picture uncovered along the 45° slope of the logo's letters. */
export const WIPE = {
  hidden: 'polygon(0% 0%, 0% 0%, -45% 100%, -45% 100%)',
  shown: 'polygon(0% 0%, 145% 0%, 100% 100%, -45% 100%)',
}

export function Wipe({ delay = 0, className = '', children }) {
  const still = useReducedMotion()
  // The watched box itself is never clipped, or the browser would call it out of sight.
  return (
    <motion.div initial={still ? false : 'hidden'} whileInView="shown" viewport={{ once: true, margin: '-80px' }} className={className}>
      <motion.div variants={{ hidden: { clipPath: WIPE.hidden }, shown: { clipPath: WIPE.shown } }} transition={{ duration: 1.2, delay, ease: EASE }} className="size-full overflow-hidden rounded-[inherit]">
        {children}
      </motion.div>
    </motion.div>
  )
}

/** Words that rise from behind a line, one after the other: on arrival, or once scrolled to. */
export function WordsUp({ text, delay = 0, inView = false, className = '' }) {
  const start = inView ? { whileInView: 'shown', viewport: { once: true, margin: '-60px' } } : { animate: 'shown' }
  return (
    <motion.span initial="hidden" {...start} className="block">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className={`flex flex-wrap gap-x-[0.24em] ${className}`}>
        {text.split(' ').map((word, index) => (
          <span key={index} className="-my-[0.3em] overflow-hidden py-[0.3em]">
            <motion.span variants={{ hidden: { y: '150%' }, shown: { y: 0 } }} transition={{ duration: 1, delay: delay + index * 0.07, ease: EASE }} className="block">{word}</motion.span>
          </span>
        ))}
      </span>
    </motion.span>
  )
}

/** Its content drifts slower than the page. The parent sets the size. */
export function Parallax({ amount = 50, className = '', children }) {
  const ref = useRef(null)
  const still = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], still ? [0, 0] : [-amount, amount])
  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.div style={{ y, top: -amount, bottom: -amount }} className="absolute inset-x-0">{children}</motion.div>
    </div>
  )
}

/** Text that lights up word by word as it is scrolled through. */
export function LitText({ text, className = '' }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.5'] })
  const words = text.split(' ')
  return (
    <p ref={ref} className={className}>
      {words.map((word, index) => <LitWord key={index} progress={scrollYProgress} from={index / words.length} to={(index + 1) / words.length}>{word}</LitWord>)}
    </p>
  )
}

function LitWord({ progress, from, to, children }) {
  const still = useReducedMotion()
  const opacity = useTransform(progress, [from, to], still ? [1, 1] : [0.25, 1])
  return <><motion.span style={{ opacity }}>{children}</motion.span>{' '}</>
}

export function Icon({ name, className = '' }) {
  return <span aria-hidden="true" className={`icon ${className}`}><span className="material-symbols-outlined">{name}</span></span>
}

/** Rises into place once, the first time it is scrolled to. */
export function Reveal({ as = 'div', delay = 0, y = 24, ...props }) {
  const Tag = motion[as]
  return (
    <Tag
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, delay, ease: EASE }}
      {...props}
    />
  )
}

export function SectionHead({ title, children, action, dark = false }) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-x-12 gap-y-6 md:mb-16">
      <div className="max-w-3xl">
        <h2 className={`title ${dark ? 'text-white' : 'text-primary-dark'}`}><WordsUp inView text={title} /></h2>
        {children && <Reveal as="p" delay={0.15} className={`mt-5 max-w-2xl text-lg leading-[1.85] text-pretty ${dark ? 'text-white/75' : 'text-text-muted'}`}>{children}</Reveal>}
      </div>
      {action}
    </div>
  )
}

/** A text link that leads somewhere bigger. */
export function MoreLink({ to, children, dark = false }) {
  return (
    <Link to={to} className={`group inline-flex min-h-12 items-center gap-3 text-lg font-bold ${dark ? 'text-white' : 'text-primary'}`}>
      <span className="link-line pb-1">{children}</span>
      <Icon name="arrow_back" className={`transition-transform duration-500 ease-(--ease-brand) group-hover:-translate-x-2 ${dark ? 'text-accent-light' : 'text-accent-dark'}`} />
    </Link>
  )
}

/** Smaller copies come from /img/{width}/...; anything else is shown as it is. */
export const resized = (url, width) => url.replace(/^.*\/storage\/uploads\/(projects\/images|units)\//, `/img/${width}/$1/`)

/** Floor plans are drawn on white paper; photographs hardly ever are. */
export function isFloorPlan(image) {
  try {
    const canvas = Object.assign(document.createElement('canvas'), { width: 24, height: 24 })
    const context = canvas.getContext('2d')
    context.drawImage(image, 0, 0, 24, 24)
    const { data } = context.getImageData(0, 0, 24, 24)
    let white = 0
    for (let i = 0; i < data.length; i += 4) if (Math.min(data[i], data[i + 1], data[i + 2]) > 225) white += 1
    return white / 576 > 0.35
  } catch {
    return false // A picture from another site cannot be read; treat it as a photograph.
  }
}

export const sources = (src) => (resized(src, 480) === src ? undefined : [480, 960, 1200, 1600].map((w) => `${resized(src, w)} ${w}w`).join(', '))

export function Photo({ src, alt, sizes = '100vw', eager = false, fit = 'object-cover', onShape, className = '' }) {
  const [state, setState] = useState({})
  const { loaded, failed } = state.src === src ? state : {}

  if (!src || failed) {
    return (
      <div role="img" aria-label={alt} className={`flex items-center justify-center bg-surface-dark ${className}`}>
        <img src={asset('logoSVG.svg')} alt="" className="h-1/2 max-h-32 w-auto opacity-15" />
      </div>
    )
  }
  return (
    <img
      src={resized(src, 960)}
      srcSet={sources(src)}
      sizes={sizes}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
      draggable={false}
      onLoad={({ target }) => {
        setState({ src, loaded: true })
        onShape?.(target.naturalWidth / target.naturalHeight, target)
      }}
      onError={() => setState({ src, failed: true })}
      className={`${fit} transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'} ${className}`}
    />
  )
}

/** Fills its frame. A tall picture, often a poster with text, is mounted whole like a print on a wall. */
export function Cover({ className = '', ...photo }) {
  const [tall, setTall] = useState(false)
  return (
    <div className={`relative size-full overflow-hidden bg-[#e7e1d5] ${className}`}>
      <Photo {...photo} fit={tall ? 'object-contain p-[5%]' : 'object-cover'} onShape={(ratio) => setTall(ratio < 0.95)} className="relative size-full" />
    </div>
  )
}

const STATUS_DOT = { available: 'bg-emerald-500', reserved: 'bg-amber-500', sold: 'bg-slate-400' }

export function UnitStatus({ status, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2 text-sm font-bold whitespace-nowrap ${status === 'sold' ? 'text-text-muted' : 'text-primary'} ${className}`}>
      <span className={`size-2 rounded-full ${STATUS_DOT[status] ?? STATUS_DOT.available}`} />
      {unitStatus(status).label}
    </span>
  )
}

export const Offer = ({ discount, className = '' }) =>
  discount > 0 && (
    <span className={`inline-flex items-center bg-accent px-3 py-1 text-sm font-extrabold whitespace-nowrap text-primary-dark ${className}`}>
      خصم {number(discount)}%
    </span>
  )

export function Counter({ value, suffix = '', plain = false }) {
  const ref = useRef(null)
  const seen = useInView(ref, { once: true })
  const still = useReducedMotion()
  const show = (n) => (plain ? String(Math.round(n)) : number(Math.round(n)))

  useEffect(() => {
    if (!seen || still) return undefined
    const run = animate(plain ? value - 40 : 0, value, {
      duration: 1.6,
      ease: EASE,
      onUpdate: (n) => { if (ref.current) ref.current.textContent = show(n) },
    })
    return () => run.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen, still, value])

  return <span dir="ltr" className="tabular-nums"><span ref={ref}>{show(value)}</span>{suffix}</span>
}

export function Breadcrumb({ items, light = false }) {
  return (
    <nav aria-label="مسار الصفحة">
      <ol className={`flex flex-wrap items-center gap-x-2 gap-y-1 ${light ? 'text-text-muted' : 'text-white/75'}`}>
        {items.map(({ label, to }, index) => (
          <li key={label} className="flex items-center gap-2">
            {index > 0 && <Icon name="chevron_left" className="opacity-60" />}
            {to ? <Link to={to} className="py-1 transition-colors hover:text-accent">{label}</Link> : <span aria-current="page" className={light ? 'text-primary-dark' : 'text-white'}>{label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  )
}

/** One choice out of a few, with a gold line sliding under the chosen one. */
export function Choices({ id, label, options, value, onChange }) {
  return (
    <div role="group" aria-label={label} className="no-scrollbar -mx-5 flex gap-6 overflow-x-auto px-5 sm:mx-0 sm:px-0">
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={`relative min-h-12 shrink-0 cursor-pointer whitespace-nowrap transition-colors duration-300 ${active ? 'font-bold text-primary' : 'font-medium text-text-muted hover:text-primary'}`}
          >
            {option.label}{option.count !== undefined && <span className="ms-1.5 text-sm font-medium text-text-muted">{option.count}</span>}
            {active && <motion.span layoutId={id} transition={{ duration: 0.5, ease: EASE }} className="absolute inset-x-0 bottom-1 h-0.5 bg-accent" />}
          </button>
        )
      })}
    </div>
  )
}

export function Message({ icon, title, children, action }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center px-4 py-20 text-center">
      <Icon name={icon} className="mb-5 text-5xl text-accent" />
      <h2 className="text-2xl font-extrabold text-primary">{title}</h2>
      <p className="mt-3 max-w-md leading-relaxed text-text-muted">{children}</p>
      {action && <div className="mt-7">{action}</div>}
    </motion.div>
  )
}

export function LoadError({ retry }) {
  return (
    <div role="alert">
      <Message icon="wifi_off" title="تعذر تحميل البيانات" action={<button type="button" onClick={retry} className="btn btn-primary"><Icon name="refresh" />إعادة المحاولة</button>}>
        تأكد من اتصالك بالإنترنت ثم أعد المحاولة.
      </Message>
    </div>
  )
}

export function TextBlocks({ blocks }) {
  return blocks.map((block, index) => {
    if (block.type === 'heading') return <h3 key={index} className="mt-8 mb-3 text-lg font-bold text-primary first:mt-0">{block.text}</h3>
    if (block.type === 'text') return <p key={index} className="mb-4 max-w-[68ch] leading-[1.95] text-text">{block.text}</p>
    return (
      <ul key={index} className="mb-5 max-w-[68ch] space-y-2.5">
        {block.items.map((item, n) => (
          <li key={n} className="flex gap-3 leading-relaxed"><span className="mt-[0.7em] size-1.5 shrink-0 bg-accent" />{item}</li>
        ))}
      </ul>
    )
  })
}
