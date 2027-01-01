import { useEffect, useRef } from 'react'
import { animate, motion } from 'framer-motion'
import { EASE, Icon, WIPE, WordsUp } from '../components/ui'
import { area, count, number, plotOf, units as countUnits } from '../lib/format'
import { asset, COMPANY } from '../lib/site'

/* Sizes are in em, which follows the screen's width, so a television and a laptop show the same picture. */

const COLUMNS = 6

/** Columns that rise side by side with their tops cut at 45°, as the letters of the logo are. */
function columns(time, ratio) {
  const cut = (100 / COLUMNS) * ratio
  const points = ['0% 100%']
  for (let i = 0; i < COLUMNS; i++) {
    const own = Math.min(1, Math.max(0, time * 1.75 - (COLUMNS - 1 - i) * 0.15))
    const top = 100 - (1 - (1 - own) ** 4) * (100 + cut)
    const [left, right] = [(i * 100) / COLUMNS, ((i + 1) * 100) / COLUMNS + 0.05]
    points.push(`${left}% ${top + cut}%`, `${right}% ${top}%`)
  }
  return `polygon(${points.join(',')},100% 100%)`
}

/** How every scene arrives over the one before it. */
export function Rise({ children, order }) {
  const ref = useRef(null)
  useEffect(() => {
    const element = ref.current
    const ratio = element.clientWidth / element.clientHeight
    const playing = animate(0, 1, {
      duration: 1.7,
      ease: 'linear',
      onUpdate: (time) => { element.style.clipPath = time === 1 ? 'none' : columns(time, ratio) },
    })
    return () => playing.stop()
  }, [])
  // The leaving scene stays in place underneath until it is covered.
  return <motion.section ref={ref} exit={{ opacity: 0.99 }} transition={{ duration: 1.8 }} style={{ zIndex: order, clipPath: 'inset(100% 0 0 0)' }} className="absolute inset-0 overflow-hidden">{children}</motion.section>
}

/** A still picture, filmed: the camera moves slowly across it. */
function Shot({ src, seconds = 9, from = { scale: 1.02, x: '0%' }, to = { scale: 1.16, x: '-2%' }, position = '50% 40%' }) {
  return <motion.img src={src} alt="" decoding="sync" initial={from} animate={to} transition={{ duration: seconds + 2, ease: 'linear' }} style={{ objectPosition: position }} className="absolute inset-0 size-full object-cover will-change-transform" />
}

function CountUp({ to, delay = 0.9 }) {
  const ref = useRef(null)
  useEffect(() => {
    const playing = animate(0, to, { duration: 1.6, delay, ease: EASE, onUpdate: (value) => { ref.current.textContent = number(Math.round(value)) } })
    return () => playing.stop()
  }, [to, delay])
  // The final number holds the width, so nothing beside it moves.
  return <span className="relative inline-block tabular-nums"><span className="invisible">{number(to)}</span><span ref={ref} className="absolute inset-0 text-center">0</span></span>
}

const Up = ({ delay, className = '', children }) => (
  <motion.div initial={{ opacity: 0, y: '1.5em' }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay, ease: EASE }} className={className}>{children}</motion.div>
)

const Uncover = ({ delay, className = '', children }) => (
  <motion.div initial={{ clipPath: WIPE.hidden }} animate={{ clipPath: WIPE.shown }} transition={{ duration: 1.2, delay, ease: EASE }} className={className}>{children}</motion.div>
)

const nameOf = ({ name }) => {
  const { place, label, title, number: plot, rest } = plotOf(name)
  return { place, title: plot ? [label, plot.replace(/\s*[&-]\s*/g, '-'), rest].filter(Boolean).join(' ') : title }
}

/** Says whose scene this is, in the same corner all through a project. */
const Signature = ({ project, className = '' }) => {
  const { place, title } = nameOf(project)
  return <p className={`text-[1.5em] font-bold ${className}`}>{title}{place && <span className="font-medium opacity-75"> - {place}</span>}</p>
}

const Logo = ({ className }) => <img src={asset('logoSVG.svg')} alt={COMPANY} className={`brightness-0 invert ${className}`} />

function Opening({ scene: { photos, seconds } }) {
  const shown = Array.from({ length: COLUMNS }, (_, index) => photos[index % photos.length])
  return (
    <div className="size-full bg-primary-dark text-white">
      {shown.map((src, index) => (
        <motion.div key={index} initial={{ y: index % 2 ? '-101%' : '101%' }} animate={{ y: 0 }} transition={{ duration: 1.5, delay: 0.3 + index * 0.11, ease: EASE }} style={{ insetInlineStart: `${(index * 100) / COLUMNS}%`, width: `${100 / COLUMNS + 0.1}%` }} className="absolute inset-y-0 overflow-hidden">
          <Shot src={src} seconds={seconds} position={`${30 + (index % 3) * 20}% 50%`} />
        </motion.div>
      ))}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2, delay: 2.1 }} className="absolute inset-0 bg-primary-dark/80" />
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <Up delay={2.4}><Logo className="h-[11em] w-auto" /></Up>
        <WordsUp text="نبني مستقبلك" delay={2.9} className="mt-[0.25em] justify-center text-[6.6em] leading-[1.3] font-extrabold" />
        <WordsUp text="على أرض الواقع" delay={3.25} className="justify-center text-[6.6em] leading-[1.3] font-extrabold text-accent-light" />
      </div>
    </div>
  )
}

function Hero({ scene: { project, photos, stone, delivery, free, seconds } }) {
  const { place, title } = nameOf(project)
  const points = [stone && 'واجهة حجر هاشمي', delivery && `تسليم خلال ${delivery}`].filter(Boolean)
  return (
    <div className="size-full bg-primary-dark text-white">
      <Shot src={photos[0]} seconds={seconds} />
      <div className="absolute inset-0 bg-linear-to-t from-primary-dark via-primary-dark/35 via-45% to-transparent" />
      <div className="absolute inset-x-[5%] bottom-[7%] flex items-end justify-between gap-[3em] portrait:flex-col portrait:items-start">
        <div>
          <Up delay={1.1}><p className="text-[2.3em] font-bold text-accent-light">{place || project.address?.split(/\s+[-–_]\s+/)[0]}</p></Up>
          <WordsUp text={title} delay={1.3} className={`${/^[A-Za-z]/.test(title) ? 'flex-row-reverse justify-end ' : ''}leading-[1.2] font-extrabold ${title.length > 16 ? 'text-[5.2em]' : 'text-[8.5em]'}`} />
        </div>
        <div className="flex shrink-0 flex-col items-start gap-[0.7em] pb-[1.3em] text-[1.9em] font-bold">
          {points.map((point, index) => <Up key={point} delay={2.1 + index * 0.2}>{point}</Up>)}
          <Uncover delay={2.5} className="bg-accent px-[0.9em] py-[0.35em] text-primary-dark">{left(free)}</Uncover>
        </div>
      </div>
    </div>
  )
}

/** What is left is the news when it is little. */
const left = (free) => {
  if (free === 1) return 'آخر وحدة متاحة'
  if (free === 2) return 'آخر وحدتين'
  return free <= 5 ? `آخر ${countUnits(free)}` : `${countUnits(free)} متاحة الآن`
}

function Offer({ scene: { project, photos, offer, seconds } }) {
  const { main, rest } = offer
  const words = <span className="text-[6em] leading-[1.25] font-extrabold">{main.text}</span>
  return (
    <div className="size-full bg-accent text-primary-dark">
      {/* Three columns of the picture stand at the far side, cut like the logo. */}
      {[0, 1, 2].map((index) => (
        <motion.div key={index} initial={{ y: '101%' }} animate={{ y: 0 }} transition={{ duration: 1.5, delay: 0.7 + index * 0.16, ease: EASE }} style={{ insetInlineEnd: `${index * 12.5}%`, height: `${[100, 82, 58][index]}%`, clipPath: 'polygon(0 12.5vw, 100% 0, 100% 100%, 0 100%)' }} className="absolute bottom-0 w-[12%] overflow-hidden">
          <Shot src={photos[index % photos.length]} seconds={seconds} position={['28%', '50%', '72%'][index]} from={{ scale: 1.25, x: '0%' }} to={{ scale: 1.05, x: '0%' }} />
        </motion.div>
      ))}
      <div className="absolute inset-y-0 start-[5%] flex w-[56%] flex-col justify-center portrait:w-[90%] portrait:justify-start portrait:pt-[14%]">
        <Up delay={0.9}><Signature project={project} /></Up>
        <div className="mt-[0.5em]">
          {main.before && <Up delay={1}>{words}</Up>}
          <Up delay={1.1}><p dir="ltr" className="text-end text-[19em] leading-[0.95] font-black"><CountUp to={main.number} /><span className="text-[0.55em]">{main.unit}</span></p></Up>
          {!main.before && <Up delay={1.3}>{words}</Up>}
        </div>
        <div className="mt-[1.8em] flex flex-col items-start gap-[0.6em]">
          {rest.map((line, index) => <Uncover key={line.text} delay={1.9 + index * 0.35} className="bg-primary-dark px-[0.8em] py-[0.3em] text-[2.7em] font-bold text-white">{line.text}{line.number && ` ${number(line.number)}${line.unit}`}</Uncover>)}
        </div>
      </div>
    </div>
  )
}

function Sizes({ scene: { project, photos, from, to, types, free, seconds } }) {
  return (
    <div className="size-full bg-surface text-primary-dark">
      <div className="absolute inset-y-0 end-0 w-[54%] overflow-hidden portrait:inset-x-0 portrait:top-0 portrait:bottom-auto portrait:h-[50%] portrait:w-full" style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 15em 100%, 0 calc(100% - 15em))' }}>
        <Shot src={photos[1] ?? photos[0]} seconds={seconds} from={{ scale: 1.5, x: '8%' }} to={{ scale: 1.5, x: '-8%' }} />
      </div>
      <div className="absolute inset-y-0 start-[5%] flex w-[39%] flex-col justify-center portrait:inset-y-auto portrait:bottom-[6%] portrait:w-[90%]">
        <Up delay={0.9}><Signature project={project} className="text-accent-dark" /></Up>
        <WordsUp text={from === to ? 'مساحة' : 'مساحات من'} delay={1.1} className="mt-[0.4em] text-[4em] leading-[1.3] font-extrabold" />
        <Up delay={1.2}><p className="text-[10.5em] leading-[1.05] font-black"><CountUp to={from} /><span className="ms-[0.15em] text-[0.35em] font-bold">م²</span></p></Up>
        {from !== to && <Up delay={1.5}><p className="mt-[0.15em] text-[3.7em] leading-[1.3] font-bold">حتى {area(to)}</p></Up>}
        <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.2, delay: 1.8, ease: EASE }} className="my-[1.8em] h-[0.3em] w-[11em] origin-right bg-accent" />
        <Up delay={2}><p className="text-[2.1em] font-bold">{types.join('، ')}</p></Up>
        <Up delay={2.2}><p className="mt-[0.3em] text-[2.1em] font-medium text-text-muted">{left(free)}</p></Up>
      </div>
    </div>
  )
}

function Unit({ scene: { project, photos, kind, mall, seconds } }) {
  const { unit, plan, place, floors } = kind
  const garden = Math.max(Number(unit.garden_area) || 0, Number(unit.outdoor_space) || 0)
  const facts = [
    unit.bedrooms > 0 && { icon: 'bed', text: count(Number(unit.bedrooms), ['غرفة نوم', 'غرفتا نوم', 'غرف نوم', 'غرفة نوم']) },
    unit.bathrooms > 0 && { icon: 'bathtub', text: count(Number(unit.bathrooms), ['حمام', 'حمامان', 'حمامات', 'حمامًا']) },
    garden > 0 && { icon: 'yard', text: `مساحة خارجية ${area(garden)}` },
    floors.length > 0 && { icon: 'stairs', text: floors.length > 1 ? `الأدوار: ${floors.join('، ')}` : `الدور ${floors[0]}` },
  ].filter(Boolean)
  return (
    <div className="size-full bg-primary-dark text-white">
      <Uncover delay={0.8} className="absolute inset-y-[7%] end-[4%] w-[50%] portrait:inset-x-[5%] portrait:top-[4%] portrait:bottom-auto portrait:h-[52%] portrait:w-auto">
        {plan
          ? <div className="size-full bg-white p-[1.5em]"><motion.img src={plan.src} alt="" decoding="sync" initial={{ scale: 0.94 }} animate={{ scale: 1 }} transition={{ duration: seconds + 1, ease: 'easeOut' }} className="size-full object-contain" /></div>
          : <div className="relative size-full overflow-hidden"><Shot src={photos[2] ?? photos[0]} seconds={seconds} from={{ scale: 1.75, x: '-6%' }} to={{ scale: 1.45, x: '4%' }} /></div>}
      </Uncover>
      <div className="absolute inset-y-0 start-[5%] flex w-[37%] flex-col justify-center portrait:inset-y-auto portrait:bottom-[6%] portrait:w-[90%]">
        <Up delay={0.9}><Signature project={project} className="text-accent-light" /></Up>
        <WordsUp text={[unit.unit_type, place].filter(Boolean).join(' ')} delay={1.1} className="mt-[0.4em] text-[3.9em] leading-[1.3] font-extrabold" />
        <Up delay={1.2}><p className="text-[10.5em] leading-[1.1] font-black text-accent-light"><CountUp to={Number(unit.area)} /><span className="ms-[0.15em] text-[0.35em] font-bold">م²</span></p></Up>
        <ul className="mt-[1.1em] flex flex-col gap-[0.5em] text-[2em] font-bold">
          {facts.map(({ icon, text }, index) => <li key={icon}><Up delay={1.7 + index * 0.15} className="flex items-center gap-[0.6em]"><Icon name={icon} className="text-accent-light" />{text}</Up></li>)}
        </ul>
        {!plan && !mall && <Up delay={2.5}><p className="mt-[1.5em] text-[1.6em] text-white/75">اسأل فريق المبيعات عن تقسيم الوحدة</p></Up>}
      </div>
    </div>
  )
}

function Closing({ scene: { photos, whatsapp, seconds } }) {
  const phone = String(whatsapp ?? '').replace(/^\+?20(?=1)/, '0')
  return (
    <div className="size-full bg-primary-dark text-white">
      <Shot src={photos.at(-1)} seconds={seconds} />
      <div className="absolute inset-0 bg-primary-dark/85" />
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <WordsUp text="بيتك الجاي هنا" delay={1} className="justify-center text-[8em] leading-[1.3] font-extrabold" />
        <Up delay={1.7}><p className="mt-[0.3em] text-[2.7em] font-medium">فريق المبيعات جاهز يساعدك تختار</p></Up>
        {phone && <Uncover delay={2.3} className="mt-[1em] bg-accent px-[0.9em] py-[0.25em] text-[3.6em] font-extrabold text-primary-dark"><span dir="ltr">{phone}</span></Uncover>}
        <Up delay={2.8}><Logo className="mt-[3em] h-[9em] w-auto" /></Up>
      </div>
    </div>
  )
}

export const SCENES = { opening: Opening, hero: Hero, offer: Offer, sizes: Sizes, unit: Unit, closing: Closing }
