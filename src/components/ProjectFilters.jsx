import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Choices, EASE, Icon } from './ui'
import { projects as countProjects } from '../lib/format'

const TYPES = [{ value: '', label: 'الكل' }, { value: 'residential', label: 'سكني' }, { value: 'commercial', label: 'تجاري' }]
const STATUSES = [{ value: '', label: 'كل الحالات' }, { value: '0', label: 'جاري الإنشاء' }, { value: '1', label: 'تم الإنشاء' }]
const labelOf = (options, value) => options.find((option) => option.value === value)?.label

/** `filters` is what the address says; `update` writes to it. */
export default function ProjectFilters({ filters, update, clear, total, loading }) {
  const { type, status, search, offer } = filters
  const [open, setOpen] = useState(false)
  const trigger = useRef(null)

  const active = [
    search && { key: 'q', label: `"${search}"` },
    type && { key: 'type', label: labelOf(TYPES, type) },
    status && { key: 'status', label: labelOf(STATUSES, status) },
    offer && { key: 'offer', label: 'العروض' },
  ].filter((chip) => chip?.label)
  const chosen = active.filter((chip) => chip.key !== 'q').length

  return (
    <>
      <div className="sticky top-(--header) z-30 border-b border-border bg-white transition-[top] duration-300">
        <div className="shell flex items-center gap-4 xl:gap-10">
          <SearchBox search={search} update={update} />

          <div className="hidden items-center gap-10 xl:flex">
            <Choices id="type" label="نوع المشروع" options={TYPES} value={type} onChange={(value) => update({ type: value })} />
            <span className="h-6 w-px bg-border" />
            <Choices id="status" label="حالة المشروع" options={STATUSES} value={status} onChange={(value) => update({ status: value })} />
            <span className="h-6 w-px bg-border" />
            <button type="button" role="switch" aria-checked={offer} onClick={() => update({ offer: offer ? '' : '1' })} className="group flex min-h-12 cursor-pointer items-center gap-3 font-medium text-primary">
              <span className={`flex h-6 w-11 items-center rounded-full p-0.5 transition-colors duration-300 ${offer ? 'justify-end bg-accent' : 'justify-start bg-primary/20 group-hover:bg-primary/35'}`}>
                <motion.span layout transition={{ duration: 0.35, ease: EASE }} className="size-5 rounded-full bg-white" />
              </span>
              العروض فقط
            </button>
          </div>

          <button ref={trigger} type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" className="flex min-h-12 shrink-0 cursor-pointer items-center gap-2 border-s border-border ps-4 font-bold text-primary xl:hidden">
            <Icon name="tune" className="text-2xl" />الفلاتر
            {chosen > 0 && <span className="flex size-6 items-center justify-center rounded-full bg-accent text-sm text-primary-dark">{chosen}</span>}
          </button>
        </div>
        {loading && <span aria-hidden="true" className="absolute inset-x-0 -bottom-px h-0.5 overflow-hidden"><span className="block h-full animate-[load-line_1.1s_ease-in-out_infinite] bg-accent" /></span>}
      </div>

      <div className="shell flex min-h-20 flex-wrap items-center gap-x-3 gap-y-2 py-4">
        <p role="status" className="me-3 text-text-muted">{total === undefined ? '\u00a0' : <><span className="text-lg font-bold text-primary">{countProjects(total)}</span></>}</p>
        <AnimatePresence initial={false}>
          {active.map((chip) => (
            <motion.button
              key={chip.key}
              layout="position"
              type="button"
              onClick={() => update({ [chip.key]: '' })}
              aria-label={`إزالة الفلتر ${chip.label}`}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.25, ease: EASE }}
              className="flex min-h-10 cursor-pointer items-center gap-2 bg-primary ps-4 pe-3 text-[0.95rem] font-semibold text-white transition-colors hover:bg-primary-dark"
            >
              {chip.label}<Icon name="close" className="text-accent-light" />
            </motion.button>
          ))}
          {active.length > 0 && (
            <motion.button key="clear" layout="position" type="button" onClick={clear} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="min-h-10 cursor-pointer px-2 font-bold text-primary underline decoration-accent decoration-2 underline-offset-8">مسح الكل</motion.button>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence onExitComplete={() => trigger.current?.focus()}>
        {open && <Sheet {...{ filters, update, clear, total, chosen }} onClose={() => setOpen(false)} />}
      </AnimatePresence>
    </>
  )
}

function SearchBox({ search, update }) {
  const [typed, setTyped] = useState(search)
  const [lastSearch, setLastSearch] = useState(search)
  if (search !== lastSearch) {
    // The address changed from outside the box: Back, a removed chip, or "clear all".
    setLastSearch(search)
    if (search !== typed.trim()) setTyped(search)
  }
  useEffect(() => {
    if (typed.trim() === search) return undefined
    const timer = setTimeout(() => update({ q: typed.trim() }, { replace: true }), 350)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typed])

  return (
    <label className="group relative flex min-w-0 flex-1 items-center gap-3">
      <Icon name="search" className="text-2xl text-accent-dark" />
      <input type="search" value={typed} onChange={(event) => setTyped(event.target.value)} aria-label="ابحث عن مشروع" placeholder="الحي أو رقم القطعة" className="h-17 w-full min-w-0 bg-transparent text-lg text-primary outline-none placeholder:text-text-muted" />
      <span className="absolute inset-x-0 bottom-0 h-0.5 origin-right scale-x-0 bg-accent transition-transform duration-500 ease-(--ease-brand) group-focus-within:scale-x-100" />
    </label>
  )
}

/** The filters on a phone or tablet. The list behind it updates with every choice. */
function Sheet({ filters, update, clear, total, chosen, onClose }) {
  const ref = useRef(null)
  const change = (changes) => update(changes, { replace: true })

  useEffect(() => {
    ref.current.showModal()
    document.documentElement.style.overflow = 'hidden'
    return () => { document.documentElement.style.overflow = '' }
  }, [])

  return (
    <motion.dialog
      ref={ref}
      aria-label="الفلاتر"
      onCancel={(event) => { event.preventDefault(); onClose() }}
      onClick={(event) => event.target === ref.current && onClose()}
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      transition={{ duration: 0.45, ease: EASE }}
      className="m-0 mt-auto max-h-[88dvh] w-full max-w-none overflow-y-auto bg-white text-text"
    >
      <div className="mx-auto max-w-2xl px-5 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-primary">الفلاتر</h2>
          <button type="button" onClick={onClose} aria-label="إغلاق" className="-me-3 flex size-12 cursor-pointer items-center justify-center text-2xl text-primary"><Icon name="close" /></button>
        </div>
        <Options title="نوع المشروع" options={TYPES} value={filters.type} onChange={(value) => change({ type: value })} />
        <Options title="حالة المشروع" options={STATUSES} value={filters.status} onChange={(value) => change({ status: value })} />
        <Options title="العروض" options={[{ value: '', label: 'كل المشاريع' }, { value: '1', label: 'العروض فقط' }]} value={filters.offer ? '1' : ''} onChange={(value) => change({ offer: value })} />
        <div className="mt-8 flex gap-3">
          <button type="button" onClick={onClose} className="btn btn-primary min-h-14 flex-1">{total ? `عرض ${countProjects(total)}` : 'لا توجد نتائج'}</button>
          {chosen > 0 && <button type="button" onClick={clear} className="btn btn-outline min-h-14 text-primary">مسح الكل</button>}
        </div>
      </div>
    </motion.dialog>
  )
}

function Options({ title, options, value, onChange }) {
  return (
    <fieldset className="mt-6">
      <legend className="mb-3 font-bold text-text-muted">{title}</legend>
      <div className="flex gap-2">
        {options.map((option) => {
          const active = option.value === value
          return (
            <button key={option.value} type="button" aria-pressed={active} onClick={() => onChange(option.value)} className={`min-h-13 flex-1 cursor-pointer border px-2 font-bold transition-colors duration-300 ${active ? 'border-primary bg-primary text-white' : 'border-border text-primary hover:border-primary'}`}>
              {option.label}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}
