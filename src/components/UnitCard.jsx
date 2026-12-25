import { useState } from 'react'
import { Link } from 'react-router'
import { motion } from 'framer-motion'
import { EASE, Icon, Offer, isFloorPlan, Photo, UnitStatus } from './ui'
import { isEmpty, keepDashes, number, price } from '../lib/format'

/** What tells one unit from the next is its area, so that is what is set large. */
export default function UnitCard({ unit, index = 0 }) {
  const [plan, setPlan] = useState(true)
  const sold = unit.status === 'sold'
  const rooms = [unit.bedrooms > 0 && { icon: 'bed', label: 'غرف النوم', text: unit.bedrooms }, unit.bathrooms > 0 && { icon: 'bathtub', label: 'الحمامات', text: unit.bathrooms }].filter(Boolean)

  return (
    <motion.li layout="position" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.15 } }} transition={{ duration: 0.6, delay: Math.min(index, 8) * 0.05, ease: EASE }}>
      <Link to={`/units/${unit.uuid}`} className="group flex h-full flex-col bg-white">
        <div className={`relative aspect-3/2 overflow-hidden ${sold ? 'opacity-55 grayscale' : ''}`}>
          <Offer discount={unit.discount} className="tag absolute end-0 top-0 z-10 px-5 py-2" />
          <Photo src={unit.image} alt="" fit={plan ? 'object-contain p-4' : 'object-cover'} onShape={(ratio, image) => setPlan(ratio < 1.3 || isFloorPlan(image))} sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" className="size-full transition-[transform,opacity] duration-[1.2s] ease-(--ease-brand) group-hover:scale-[1.05]" />
        </div>
        <span className="draw" />
        <div className="flex flex-1 flex-col p-6">
          <div className="flex items-center justify-between gap-3"><UnitStatus status={unit.status} /><span className="text-sm text-text-muted">{[unit.unit_type, unit.view_direction].filter(Boolean).join('، ')}</span></div>
          <div className="mt-4 flex items-end justify-between gap-4">
            {!isEmpty(unit.area) && <p className={`text-6xl leading-none font-light ${sold ? 'text-text-muted' : 'text-primary-dark'}`}><span className="sr-only">المساحة </span>{Number.isNaN(Number(unit.area)) ? unit.area : number(unit.area)}<span className="ms-1.5 text-xl font-semibold">م²</span></p>}
            <ul className="flex gap-4 pb-1 text-lg font-semibold text-primary">
              {rooms.map((room) => <li key={room.label} className="flex items-center gap-1.5"><Icon name={room.icon} className="text-text-muted" /><span className="sr-only">{room.label}</span>{room.text}</li>)}
            </ul>
          </div>
          <h3 className={`mt-4 mb-6 leading-relaxed font-semibold ${sold ? 'text-text-muted' : 'text-primary'}`}>{keepDashes(unit.name)}</h3>
          <div className="mt-auto flex items-center justify-between gap-4 border-t border-border pt-4">
            <p className={`text-2xl font-bold whitespace-nowrap ${sold ? 'text-text-muted' : 'text-primary-dark'}`}>{price(unit.price)}</p>
            <Icon name="arrow_back" className="text-2xl text-accent-dark transition-transform duration-500 ease-(--ease-brand) group-hover:-translate-x-2" />
          </div>
        </div>
      </Link>
    </motion.li>
  )
}
