import { Icon, Reveal, TextBlocks } from './ui'

/** What people ask first, as numbers. A figure has a `value` and its `unit`, or a `text`. */
export function Figures({ label, figures }) {
  if (figures.length === 0) return null
  return (
    <section aria-label={label} className="bg-white">
      <dl className={`shell flex flex-wrap gap-x-10 gap-y-7 py-9 md:py-12 ${figures.length > 3 ? 'md:gap-x-14 lg:justify-between xl:gap-x-8' : 'md:gap-x-24'}`}>
        {figures.map((figure, index) => (
          <Reveal key={figure.label} delay={index * 0.07} className="flex flex-col-reverse justify-end">
            {figure.share && <span aria-hidden="true" className="mt-2 block h-1 bg-surface-dark"><span style={{ width: `${figure.share}%` }} className="block h-full bg-accent" /></span>}
            <dd className="flex items-baseline gap-2 whitespace-nowrap text-primary-dark">
              <span className="text-4xl leading-tight font-light tabular-nums md:text-[2.75rem]">{figure.text ?? figure.value}</span>
              {figure.unit && <span className="text-lg text-text-muted">{figure.unit}</span>}
            </dd>
            <dt className="mb-1 text-text-muted">{figure.label}</dt>
          </Reveal>
        ))}
      </dl>
    </section>
  )
}

/** Things that are simply there, each with its icon. */
export function Features({ title, items }) {
  if (items.length === 0) return null
  return (
    <Reveal>
      <h2 className="mb-6 text-2xl font-extrabold text-primary md:text-3xl">{title}</h2>
      <ul className="flex flex-wrap gap-x-12 gap-y-6 text-lg font-bold text-primary">
        {items.map((item) => (
          <li key={`${item.label}${item.text}`} className="flex items-center gap-3">
            <Icon name={item.icon} className="text-4xl text-accent-dark" />
            <span>{item.label && <span className="block text-sm font-medium text-text-muted">{item.label}</span>}{item.text}</span>
          </li>
        ))}
      </ul>
    </Reveal>
  )
}

/** The long text is there for whoever wants it, and for search engines. */
export function More({ title, blocks, children }) {
  if (blocks.length === 0 && !children) return null
  return (
    <details className="group shell py-6">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold text-primary [&::-webkit-details-marker]:hidden">
        {title}<Icon name="expand_more" className="text-3xl text-accent-dark transition-transform duration-300 group-open:rotate-180" />
      </summary>
      <div className="pt-4 pb-8"><TextBlocks blocks={blocks} />{children}</div>
    </details>
  )
}
