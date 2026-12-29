import { motion } from 'framer-motion'
import { EASE } from './ui'

// Uneven like a street, and the same as in the app.
const HEIGHTS = [52, 70, 60, 84, 72, 94, 78, 100, 86, 96]

/** How far the building has come, as the app draws it: the logo's towers rise one after another, a tenth of the work each. */
export default function BuildProgress({ percent }) {
  return (
    <div className="mt-7 flex items-end gap-5">
      <p className="shrink-0 leading-none">
        <span className="block text-white/85">تم تنفيذ</span>
        <span className="mt-2 block text-4xl font-light tabular-nums md:text-5xl"><bdi dir="ltr">{percent}%</bdi></span>
      </p>
      <div aria-hidden="true" className="flex h-16 w-full max-w-72 items-end gap-1 md:h-18">
        {HEIGHTS.map((height, index) => {
          const done = Math.min(Math.max(percent / 10 - index, 0), 1)
          return (
            <span key={index} style={{ height: `${height}%` }} className="relative flex-1 bg-white/25 [clip-path:polygon(0_0,100%_0.75rem,100%_100%,0_100%)]">
              {done > 0 && <motion.span initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.45, delay: 0.7 + index * 0.1, ease: EASE }} style={{ height: `${done * 100}%` }} className="absolute inset-x-0 bottom-0 origin-bottom bg-accent" />}
            </span>
          )
        })}
      </div>
    </div>
  )
}
