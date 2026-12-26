import { useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { EASE, Icon } from './ui'

const TALLEST = 416

/**
 * A list to choose one thing from, in the website's own look: under its button (or above it, where there is more room),
 * and as a sheet from the bottom on a phone. Works by keyboard like the browser's own, typing a name included.
 * `options` are { value, label, count }; one with a count of 0 cannot be chosen. `children(open)` is what the button shows.
 */
export default function Dropdown({ label, options, value, onChange, children, className = '', align = 'start' }) {
  const id = useId()
  const button = useRef(null)
  const typed = useRef({ text: '', at: 0 })
  // null while closed, else how it opens.
  const [place, setPlace] = useState(null)
  const [active, setActive] = useState(0)

  const isOff = (option) => option.count === 0 && option.value !== value
  const chosen = Math.max(0, options.findIndex((option) => option.value === value))

  const open = () => {
    const { top, bottom } = button.current.getBoundingClientRect()
    const [above, below] = [top - 88, window.innerHeight - bottom - 16]
    const up = below < Math.min(TALLEST, options.length * 48 + 16) && above > below
    setActive(chosen)
    typed.current = { text: '', at: 0 }
    setPlace({ sheet: window.matchMedia('(width < 64rem)').matches, up, height: Math.max(160, Math.min(TALLEST, up ? above : below)) })
  }
  const close = () => setPlace(null)
  const choose = (option) => {
    if (isOff(option)) return
    close()
    if (option.value !== value) onChange(option.value)
  }

  /** The next one that can be chosen from `from`, in the direction of `step`. */
  const seek = (from, step) => {
    for (let n = from; n >= 0 && n < options.length; n += step) if (!isOff(options[n])) return n
    return active
  }

  const onKeyDown = (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return
    const { key } = event
    if (!place) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(key)) {
        event.preventDefault()
        open()
      }
      return
    }
    const moves = { ArrowDown: () => seek(active + 1, 1), ArrowUp: () => seek(active - 1, -1), Home: () => seek(0, 1), End: () => seek(options.length - 1, -1) }
    if (moves[key]) {
      event.preventDefault()
      setActive(moves[key]())
    } else if (key === 'Enter' || (key === ' ' && !typed.current.text)) {
      event.preventDefault()
      choose(options[active])
    } else if (key === 'Escape') {
      event.preventDefault()
      close()
    } else if (key === 'Tab') {
      close()
    } else if (key.length === 1) {
      event.preventDefault()
      const now = Date.now()
      const text = (now - typed.current.at < 700 ? typed.current.text : '') + key
      typed.current = { text, at: now }
      const found = options.findIndex((option) => !isOff(option) && (option.label.startsWith(text) || option.label.startsWith(`ال${text}`)))
      if (found >= 0) setActive(found)
    }
  }

  const list = {
    id: `${id}-list`, label, options, value, active, isOff, choose, setActive, optionId: (index) => `${id}-${index}`,
  }

  return (
    <div className={`relative min-w-0 ${className}`}>
      <button
        ref={button}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={Boolean(place)}
        aria-controls={place ? list.id : undefined}
        aria-activedescendant={place && !place.sheet ? list.optionId(active) : undefined}
        aria-label={`${label}: ${options[chosen]?.label ?? ''}`}
        onClick={() => (place ? close() : open())}
        onKeyDown={onKeyDown}
        onBlur={() => place && !place.sheet && close()}
        className="block size-full cursor-pointer text-start"
      >
        {children(Boolean(place))}
      </button>

      <AnimatePresence>
        {place && !place.sheet && (
          <motion.div
            key="menu"
            initial={{ opacity: 0, y: place.up ? 10 : -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={{ duration: 0.28, ease: EASE }}
            // The button keeps the focus, so that the keyboard goes on working.
            onPointerDown={(event) => event.preventDefault()}
            className={`absolute z-30 w-max min-w-full border-accent bg-white shadow-[0_24px_60px_-18px_rgba(15,31,51,0.55)] ${align === 'end' ? 'end-0' : 'start-0'} ${place.up ? 'bottom-full border-b-2' : 'top-full border-t-2'}`}
          >
            <List {...list} style={{ maxHeight: place.height }} />
          </motion.div>
        )}
        {place?.sheet && <Sheet key="sheet" title={label} onClose={close} onKeyDown={onKeyDown}>{<List {...list} focusable className="max-h-[60dvh]" />}</Sheet>}
      </AnimatePresence>
    </div>
  )
}

function List({ id, label, options, value, active, isOff, choose, setActive, optionId, focusable = false, className = '', style }) {
  const ref = useRef(null)
  useEffect(() => {
    if (focusable) ref.current.focus()
  }, [focusable])
  useEffect(() => {
    // Only the list may scroll, never the page behind it.
    const [box, item] = [ref.current, ref.current.children[active]]
    if (!item) return
    if (item.offsetTop < box.scrollTop) box.scrollTop = item.offsetTop
    else if (item.offsetTop + item.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = item.offsetTop + item.offsetHeight - box.clientHeight
  }, [active])

  return (
    <ul ref={ref} id={id} role="listbox" aria-label={label} tabIndex={focusable ? 0 : -1} aria-activedescendant={focusable ? optionId(active) : undefined} style={style} className={`relative overflow-y-auto overscroll-contain py-2 outline-none [scrollbar-width:thin] ${className}`}>
      {options.map((option, index) => {
        const chosen = option.value === value
        const off = isOff(option)
        return (
          <li
            key={option.value}
            id={optionId(index)}
            role="option"
            aria-selected={chosen}
            aria-disabled={off || undefined}
            onClick={() => choose(option)}
            onPointerMove={() => !off && index !== active && setActive(index)}
            className={`relative flex min-h-12 items-center gap-3 ps-5 pe-5 text-base transition-colors duration-150 lg:text-[1.05rem] ${off ? 'cursor-default text-text-muted/50' : 'cursor-pointer'} ${!off && index === active ? 'bg-surface-dark' : ''} ${chosen ? 'font-bold text-primary' : off ? '' : 'font-medium text-primary'}`}
          >
            <span aria-hidden="true" className={`absolute inset-y-1.5 start-0 w-1 origin-center bg-accent transition-transform duration-300 ease-(--ease-brand) ${chosen ? '' : 'scale-y-0'}`} />
            <span className="flex-1 whitespace-nowrap">{option.label}</span>
            {option.count !== undefined && <span className={`min-w-9 ps-6 text-end text-sm tabular-nums ${chosen ? 'text-accent-dark' : off ? '' : 'text-text-muted'}`}>{option.count}</span>}
            <Icon name="check" className={`text-xl text-accent-dark ${chosen ? '' : 'invisible'}`} />
          </li>
        )
      })}
    </ul>
  )
}

/** The browser's own dialog keeps the keyboard inside, above everything else on the page. */
function Sheet({ title, onClose, onKeyDown, children }) {
  const ref = useRef(null)
  useEffect(() => {
    ref.current.showModal()
    document.documentElement.style.overflow = 'hidden'
    return () => { document.documentElement.style.overflow = '' }
  }, [])

  return (
    <motion.dialog
      ref={ref}
      aria-label={title}
      onCancel={(event) => { event.preventDefault(); onClose() }}
      onClick={(event) => event.target === ref.current && onClose()}
      onKeyDown={(event) => event.target.role === 'listbox' && onKeyDown(event)}
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      transition={{ duration: 0.4, ease: EASE }}
      className="m-0 mt-auto w-full max-w-none border-t-2 border-accent bg-white p-0 text-text"
    >
      <div className="mx-auto max-w-2xl pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center justify-between border-b border-border ps-5 pe-2">
          <h2 className="text-xl font-bold text-primary">{title}</h2>
          <button type="button" onClick={onClose} aria-label="إغلاق" className="flex size-14 cursor-pointer items-center justify-center text-2xl text-primary"><Icon name="close" /></button>
        </div>
        {children}
      </div>
    </motion.dialog>
  )
}
