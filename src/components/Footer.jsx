import { Link } from 'react-router'
import FacebookIcon from './FacebookIcon'
import { Icon } from './ui'
import { COMPANY, EMAIL, FACEBOOK, NAV_LINKS, PHONE, asset, whatsappLink } from '../lib/site'

export default function Footer() {
  return (
    <footer className="bg-primary-dark text-white">
      <div className="shell grid gap-12 py-16 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <img src={asset('logoSVG.svg')} alt={COMPANY} width="112" height="112" loading="lazy" className="h-28 w-auto brightness-0 invert" />
          <p className="mt-5 max-w-xs leading-relaxed text-white/65">مشاريع سكنية وتجارية بمدينة الشروق منذ عام 2009.</p>
        </div>
        <nav aria-label="روابط الموقع" className="grid grid-cols-2 content-start gap-x-6">
          {NAV_LINKS.map(({ to, label }) => (
            <Link key={to} to={to} className="py-2 text-white/75 transition-colors hover:text-accent">{label}</Link>
          ))}
        </nav>
        <div className="space-y-1">
          <a href={`tel:${PHONE}`} className="flex items-center gap-3 py-2 text-white/75 transition-colors hover:text-accent"><Icon name="call" /><span dir="ltr">+20 100 251 0710</span></a>
          <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 py-2 text-white/75 transition-colors hover:text-accent"><Icon name="chat" />واتساب</a>
          <a href={`mailto:${EMAIL}`} className="flex items-center gap-3 py-2 text-white/75 transition-colors hover:text-accent"><Icon name="mail" /><span dir="ltr">{EMAIL}</span></a>
          <a href={FACEBOOK} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 py-2 text-white/75 transition-colors hover:text-accent"><FacebookIcon />فيسبوك</a>
        </div>
      </div>
      <p className="shell border-t border-white/10 py-6 text-sm text-white/60">© 2026 {COMPANY}. جميع الحقوق محفوظة.</p>
    </footer>
  )
}
