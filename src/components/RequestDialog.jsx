import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import Facade from './Facade'
import { EASE, Icon } from './ui'
import { sendRequest } from '../lib/api'

/**
 * Asks about a unit or a project; the answer comes by phone. `about` is what the API needs to know which one.
 * Where the prices are hidden people ask for the price, elsewhere for the details.
 */
export function useRequest({ about, name, project, isPriceHidden }) {
  const [open, setOpen] = useState(false)
  const [sent, setSent] = useState(false)
  const title = isPriceHidden ? 'اعرف السعر' : 'اطلب التفاصيل'

  return {
    sent,
    label: sent ? 'تم إرسال طلبك' : title,
    icon: sent ? 'check_circle' : 'call',
    ask: () => setOpen(true),
    dialog: open && (
      <RequestDialog
        request={{ ...about, type: isPriceHidden ? 'price' : 'details' }}
        title={title}
        name={name}
        project={project}
        onSent={() => setSent(true)}
        onClose={() => setOpen(false)}
      />
    ),
  }
}

function Field({ id, label, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-bold text-primary">{label}</label>
      {children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': error ? `${id}-error` : undefined, className: `field ${error ? 'border-red-700' : ''}` })}
      {error && <p id={`${id}-error`} className="mt-1.5 text-sm font-semibold text-red-700">{error}</p>}
    </div>
  )
}

function RequestDialog({ request, title, name, project, onSent, onClose }) {
  const dialog = useRef(null)
  const first = useRef(null)
  const [form, setForm] = useState({ name: '', phone: '', message: '' })
  const [state, setState] = useState({})
  const { sending, sent, errors = {}, failure } = state

  // The browser's own dialog keeps the keyboard inside and closes on Escape.
  useEffect(() => {
    dialog.current.showModal()
    first.current.focus()
    document.documentElement.style.overflow = 'hidden'
    return () => { document.documentElement.style.overflow = '' }
  }, [])

  const bind = (field) => ({
    value: form[field],
    disabled: sending,
    onChange: (event) => {
      setForm({ ...form, [field]: event.target.value })
      if (errors[field]) setState({ ...state, errors: { ...errors, [field]: undefined } })
    },
  })

  const send = async (event) => {
    event.preventDefault()
    if (sending) return
    setState({ sending: true })
    try {
      await sendRequest({ ...form, ...request })
      setState({ sent: true })
      onSent()
    } catch (error) {
      const wrong = error.fields ?? {}
      const shown = ['name', 'phone', 'message'].some((field) => wrong[field])
      setState({ errors: wrong, failure: shown ? undefined : error.message })
    }
  }

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(event) => event.target === dialog.current && dialog.current.close()}
      aria-labelledby="request-title"
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto bg-white p-0 text-text backdrop:bg-primary-dark/75"
    >
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: EASE }} className="relative p-6 md:p-8">
        <button type="button" onClick={() => dialog.current.close()} aria-label="إغلاق" className="absolute end-3 top-3 flex size-12 cursor-pointer items-center justify-center rounded text-2xl text-text-muted transition-colors hover:bg-surface-dark hover:text-primary"><Icon name="close" /></button>
        {sent ? (
          <Thanks phone={form.phone} onClose={() => dialog.current.close()} />
        ) : (
          <form onSubmit={send} noValidate>
            <h2 id="request-title" className="pe-12 text-3xl font-extrabold text-primary">{title}</h2>
            <p className="mt-2 leading-relaxed text-text-muted">اكتب اسمك ورقمك، وسيتصل بك فريق المبيعات بالسعر والتفاصيل.</p>
            <div className="mt-5 border-s-3 border-accent bg-surface-dark px-4 py-3">
              <p className="font-bold text-primary">{name}</p>
              {project && <p className="text-sm text-text-muted">{project}</p>}
            </div>
            <div className="mt-5 space-y-4">
              <Field id="request-name" label="الاسم" error={errors.name?.[0]}>
                {(props) => <input ref={first} type="text" autoComplete="name" {...props} {...bind('name')} />}
              </Field>
              <Field id="request-phone" label="رقم الموبايل" error={errors.phone?.[0]}>
                {(props) => <input type="tel" dir="ltr" autoComplete="tel" placeholder="01xxxxxxxxx" {...props} {...bind('phone')} />}
              </Field>
              <Field id="request-message" label="رسالتك (اختياري)" error={errors.message?.[0]}>
                {(props) => <textarea maxLength={2000} rows={2} placeholder="مثال: أفضل الاتصال مساءً" {...props} {...bind('message')} />}
              </Field>
            </div>
            <p role="alert" className="mt-4 font-semibold text-red-700 empty:hidden">{failure}</p>
            <button type="submit" disabled={sending} className="btn btn-accent mt-6 min-h-14 w-full text-lg disabled:opacity-60">{sending ? 'جارٍ الإرسال…' : 'إرسال الطلب'}</button>
            <p className="mt-3 text-center text-sm text-text-muted">نستخدم رقمك للرد على طلبك فقط.</p>
          </form>
        )}
      </motion.div>
    </dialog>
  )
}

function Thanks({ phone, onClose }) {
  return (
    <div role="status" className="py-4 text-center">
      <Facade className="mx-auto w-full max-w-72 text-primary/65" />
      <motion.svg viewBox="0 0 80 80" aria-hidden="true" className="mx-auto mt-5 size-14" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <motion.circle cx="40" cy="40" r="36" strokeWidth="3" className="stroke-accent" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8, ease: EASE }} />
        <motion.path d="M25 41l10.5 10.5L56 30" strokeWidth="5" className="stroke-primary" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay: 0.45, ease: EASE }} />
      </motion.svg>
      <h2 id="request-title" className="mt-4 text-3xl font-extrabold text-primary">وصلنا طلبك</h2>
      <p className="mt-2 leading-relaxed text-text-muted">سيتواصل معك فريق المبيعات في أقرب وقت على <bdi dir="ltr" className="font-bold whitespace-nowrap text-primary">{phone}</bdi></p>
      <button type="button" onClick={onClose} className="btn btn-primary mt-8 min-h-14 w-full">تم</button>
    </div>
  )
}
