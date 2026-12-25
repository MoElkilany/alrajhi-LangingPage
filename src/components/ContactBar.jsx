/** On phones the price and the way to ask about it stay under the thumb. */
export default function ContactBar({ label, value, href }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 border-t border-border bg-white px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
      <p className="min-w-0 leading-tight">
        {label && <span className="block text-sm text-text-muted">{label}</span>}
        <span className="block truncate text-lg font-bold text-primary-dark">{value}</span>
      </p>
      <a href={href} target="_blank" rel="noopener noreferrer" className="btn btn-accent shrink-0 px-6">استفسر على واتساب</a>
    </div>
  )
}
