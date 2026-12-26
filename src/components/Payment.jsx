import { useState } from 'react'
import { motion } from 'framer-motion'
import { Choices, EASE, Icon, Reveal } from './ui'
import { number } from '../lib/format'

/** How the price is paid, drawn to scale. */
export function Payment({ payment }) {
  const [chosen, setChosen] = useState(0)
  const { plans, cash, cashNote, notes } = payment
  const plan = plans[chosen]
  const parts = plan ? [
    { key: 'down', share: plan.down, label: 'مقدم', tone: 'bg-accent text-primary-dark' },
    { key: 'handover', share: plan.handover, label: plan.handoverLabel ?? 'عند الاستلام', tone: 'bg-accent-light text-primary-dark' },
    { key: 'rest', share: 100 - plan.down - plan.handover, label: `${plan.upTo ? 'حتى' : 'على'} ${plan.over}`, tone: 'bg-primary text-white' },
  ].filter(({ share }) => share > 0) : []

  return (
    <Reveal>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <h2 className="title text-primary">السداد</h2>
        {cash > 0 && <p className="flex items-center gap-3 text-lg text-primary"><Icon name="payments" className="text-3xl text-accent-dark" /><span>كاش؟ <b>خصم {cash}%</b>{cashNote && <span className="block text-sm text-text-muted">{cashNote}</span>}</span></p>}
      </div>
      {plans.length > 1 && (
        <div className="mb-6"><Choices id="payment-plan" label="نظام السداد" value={chosen} onChange={setChosen} options={plans.map((item, index) => ({ value: index, label: `${item.down}% مقدم` }))} /></div>
      )}
      {parts.length > 0 && <dl className="flex h-36 md:h-44">
        {parts.map((part) => (
          <motion.div key={part.key} initial={false} animate={{ flexGrow: part.share }} transition={{ duration: 0.6, ease: EASE }} className={`flex min-w-22 basis-0 flex-col-reverse justify-between overflow-hidden p-4 md:p-6 ${part.tone}`}>
            <dt className="font-bold md:text-lg">{part.label}</dt>
            <dd className="text-4xl leading-none font-light tabular-nums md:text-6xl">{part.share}%</dd>
          </motion.div>
        ))}
      </dl>}
      {notes.map((note) => <p key={note} className="mt-4 max-w-[62ch] text-lg leading-relaxed font-semibold text-primary">{note}</p>)}
    </Reveal>
  )
}

/** Each extra with its cost, and whether the price already covers it. */
export function Extras({ extras }) {
  const sorted = [...extras].sort((a, b) => Number(b.included) - Number(a.included))
  return (
    <Reveal>
      <h2 className="mb-6 text-2xl font-extrabold text-primary md:text-3xl">الخدمات</h2>
      <ul className="grid grid-cols-2 gap-x-6 gap-y-9 lg:grid-cols-4">
        {sorted.map((extra) => (
          <li key={extra.name} className="border-t-2 border-primary pt-4">
            <Icon name={extra.icon} className="text-4xl text-accent-dark" />
            <p className="mt-3 text-lg font-bold text-primary">{extra.name}</p>
            <p className="text-text-muted">{extra.text ?? `${number(extra.cost)} ج.م`}</p>
            {/* Nothing is said where the dashboard does not say it. */}
            {extra.included && <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-emerald-700"><Icon name="check" />ضمن السعر</p>}
            {extra.optional && <p className="mt-1 text-sm font-bold text-text-muted">اختياري</p>}
          </li>
        ))}
      </ul>
    </Reveal>
  )
}
