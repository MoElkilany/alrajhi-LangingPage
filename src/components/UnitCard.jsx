import { useState } from 'react'
import { Link } from 'react-router'
import { motion } from 'framer-motion'
import { EASE, Icon, Offer, Photo, UnitStatus } from './ui'
import { area, hasPrice, isEmpty, keepDashes, price } from '../lib/format'

/** `project` also says which one it is in, for a list from several. */
export default function UnitCard({ unit, index = 0, project = false }) {
  const [plan, setPlan] = useState(true)
  const sold = unit.status === 'sold'
  const facts = [
    !isEmpty(unit.area) && { icon: 'square_foot', label: 'المساحة', text: area(unit.area) },
    unit.bedrooms > 0 && { icon: 'bed', label: 'غرف النوم', text: unit.bedrooms },
    unit.bathrooms > 0 && { icon: 'bathtub', label: 'الحمامات', text: unit.bathrooms },
  ].filter(Boolean)

  return (
    <motion.li
      layout="position"
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.6, delay: Math.min(index, 8) * 0.06, ease: EASE }}
    >
      <Link to={`/units/${unit.uuid}`} className="group flex h-full flex-col overflow-hidden bg-white">
        <div className={`relative aspect-16/10 overflow-hidden border-b border-border bg-white ${sold ? 'opacity-60 grayscale' : ''}`}>
          {/* Floor plans are shown whole; photos fill the frame. */}
          <Photo src={unit.image} alt="" fit={plan ? 'object-contain p-3' : 'object-cover'} onShape={(ratio) => setPlan(ratio < 1.5)} sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" className="size-full transition-[transform,opacity] duration-700 ease-(--ease-brand) group-hover:scale-[1.06]" />
        </div>
        <span className="draw" />
        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-center justify-between gap-3"><UnitStatus status={unit.status} /><Offer discount={unit.discount} /></div>
          {project && <p className="mt-2 truncate font-bold text-accent-dark">{unit.project_name}</p>}
          <h3 className={`${project ? 'mt-0.5' : 'mt-2'} text-xl leading-snug font-bold ${sold ? 'text-text-muted' : 'text-primary'}`}>{keepDashes(unit.name)}</h3>
          <p className="mt-1 text-[0.95rem] text-text-muted">{[unit.unit_type, unit.view_direction].filter(Boolean).join('، ')}</p>
          <ul className="mt-4 mb-5 flex flex-wrap gap-x-5 gap-y-1 font-semibold text-text">
            {facts.map((fact) => <li key={fact.label} className="flex items-center gap-1.5"><Icon name={fact.icon} className="text-accent-dark" /><span className="sr-only">{fact.label}</span>{fact.text}</li>)}
          </ul>
          <div className="mt-auto flex items-center justify-between gap-4 border-t border-border pt-4">
            <p className={`font-bold whitespace-nowrap ${sold ? 'text-text-muted' : 'text-primary'} ${hasPrice(unit.price) ? 'text-2xl' : 'text-lg'}`}>{hasPrice(unit.price) ? price(unit.price) : 'تفاصيل الوحدة'}</p>
            <Icon name="arrow_back" className="text-2xl text-accent-dark transition-transform duration-500 ease-(--ease-brand) group-hover:-translate-x-2" />
          </div>
        </div>
      </Link>
    </motion.li>
  )
}
