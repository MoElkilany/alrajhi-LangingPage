import { plotOf } from '../lib/format'

const SIZES = {
  sm: { label: 'text-lg', number: 'text-6xl', name: 'text-5xl' },
  hero: { label: 'text-lg lg:text-xl', number: 'text-5xl lg:text-[5.5rem]', name: 'text-4xl lg:text-6xl' },
  lg: { label: 'text-2xl', number: 'text-7xl xl:text-8xl', name: 'text-6xl xl:text-7xl' },
  xl: { label: 'text-2xl md:text-4xl', number: 'text-[6.5rem] md:text-[11rem]', name: 'text-6xl md:text-[8.5rem]' },
}

/** The site's typographic mark: "قطعة" small beside a very large, light "135". A mall has a name instead. */
export default function PlateName({ name, size = 'sm', light = false }) {
  const { label, number, rest, title } = plotOf(name)
  const { label: small, number: large, name: words } = SIZES[size]
  const main = light ? 'text-white' : 'text-primary-dark'
  const side = `font-semibold ${light ? 'text-white/85' : 'text-primary'} ${small}`

  // On the hero's plate the word stands above the number, and a range such as "167 - 169" is set smaller to stay on one line.
  if (number && size === 'hero') {
    return (
      <span className="block">
        <span className={`block ${side}`}>{[label, rest].filter(Boolean).join(' ')}</span>
        <span className={`flex h-13 items-center leading-none font-light whitespace-nowrap tabular-nums lg:h-22 ${main} ${number.length > 6 ? 'text-[2.1rem] lg:text-6xl' : large}`}>{number}</span>
      </span>
    )
  }
  if (!number) return <span dir="auto" className={`block text-start leading-[1.1] font-light ${main} ${words}`}>{title}</span>
  return (
    <span className="flex flex-wrap items-baseline gap-x-3 md:gap-x-4">
      {label && <span className={side}>{label}</span>}
      <span className={`leading-none font-light tabular-nums ${main} ${large}`}>{number}</span>
      {rest && <span className={side}>{rest}</span>}
    </span>
  )
}
