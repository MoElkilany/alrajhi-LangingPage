import { useState } from 'react'
import { Icon, Reveal } from './ui'
import { EMAIL, PHONE, whatsappLink } from '../lib/site'

const MAP = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3449.560324146079!2d31.6306109764432!3d30.1639840748636!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14581d2e97c8b561%3A0x904834f24bde7d39!2z2KfZhNix2KfYrNit2Yog2YTZhNmF2LTYsdmI2LnYp9iqINin2YTYudmF2LHYp9mG2YrYqQ!5e0!3m2!1sen!2seg!4v1778091819308!5m2!1sen!2seg'

const WAYS = [
  { icon: 'call', label: 'الهاتف', value: '+20 100 251 0710', dir: 'ltr', href: `tel:${PHONE}` },
  { icon: 'mail', label: 'البريد', value: EMAIL, dir: 'ltr', href: `mailto:${EMAIL}` },
  { icon: 'location_on', label: 'الموقع', value: 'الشروق، القاهرة', href: 'https://www.google.com/maps?client=safari&rls=en&oe=UTF-8&um=1&ie=UTF-8&fb=1&gl=eg&sa=X&geocode=KWG1yJcuHVgUMTl93kvyNEiQ&daddr=El+Shorouk,+Cairo+Governorate+4932513' },
]

export default function Contact() {
  const [form, setForm] = useState({ name: '', phone: '', message: '' })
  const bind = (name) => ({ name, value: form[name], onChange: (event) => setForm({ ...form, [name]: event.target.value }) })

  const send = (event) => {
    event.preventDefault()
    const message = `🧭 رسالة من موقع الراجحي للمشروعات العمرانية

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
👤 الاسم: ${form.name}
📞 رقم الهاتف: ${form.phone}
💬 الرسالة: ${form.message}`
    window.open(whatsappLink(message), '_blank', 'noopener')
  }

  return (
    <section id="contact" className="section bg-white">
      <div className="shell grid gap-14 lg:grid-cols-2 lg:gap-20">
        <div>
          <Reveal>
            <h2 className="title text-primary">ابدأ <span className="text-accent-deep">رحلتك العقارية</span></h2>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-text-muted">جاهز لمناقشة خطوتك التالية؟ اكتب لنا وسنرد عليك على واتساب.</p>
          </Reveal>
          <ul className="mt-8">
            {WAYS.map(({ icon, label, value, dir, href }) => (
              <li key={label} className="border-t border-border">
                <a href={href} {...(href.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })} className="group flex items-center gap-4 py-5">
                  <Icon name={icon} className="text-2xl text-accent-dark" />
                  <span className="w-16 shrink-0 text-text-muted">{label}</span>
                  <span dir={dir} className="min-w-0 font-bold break-words text-primary"><span className="link-line pb-0.5">{value}</span></span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <Reveal as="form" onSubmit={send} className="space-y-5 bg-surface-dark p-6 md:p-10">
          <div>
            <label htmlFor="contact-name" className="mb-2 block font-bold text-primary">الاسم الكامل</label>
            <input id="contact-name" className="field" type="text" autoComplete="name" required {...bind('name')} />
          </div>
          <div>
            <label htmlFor="contact-phone" className="mb-2 block font-bold text-primary">رقم الهاتف</label>
            <input id="contact-phone" className="field text-start" dir="ltr" type="tel" autoComplete="tel" placeholder="+20" required {...bind('phone')} />
          </div>
          <div>
            <label htmlFor="contact-message" className="mb-2 block font-bold text-primary">الرسالة</label>
            <textarea id="contact-message" className="field h-32 resize-none" placeholder="كيف يمكننا مساعدتك؟" {...bind('message')} />
          </div>
          <button type="submit" className="btn btn-primary min-h-14 w-full"><Icon name="chat" />إرسال عبر واتساب</button>
        </Reveal>

        <div className="h-80 overflow-hidden bg-surface-dark md:h-[26rem] lg:col-span-2">
          <iframe src={MAP} title="موقع شركة الراجحي على الخريطة" loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade" className="block size-full border-0" />
        </div>
      </div>
    </section>
  )
}
