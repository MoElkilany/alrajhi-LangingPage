// The picture that travels between a project's card and its page. Only one is ever in the air.
let flight = null
const listeners = new Set()

const set = (next) => {
  flight = next
  listeners.forEach((listener) => listener())
}

export const getFlight = () => flight
export const endFlight = (ended) => ended === flight && set(null)
export const watchFlight = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const isCalm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** A click the browser should handle itself, such as opening a new tab. */
export const isSpecialClick = (event) =>
  event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey

function start(uuid, frame, back) {
  // The logo shown in place of a missing picture has an empty alt.
  const image = frame?.querySelector('img:not([alt=""])')
  if (!image?.naturalWidth || isCalm()) return
  // Tall posters are not cropped into the page's wide picture, so there is nothing to grow into.
  if (image.naturalWidth / image.naturalHeight < 0.95) return
  const { left, top, width, height, bottom } = frame.getBoundingClientRect()
  if (bottom <= 0 || top >= window.innerHeight) return
  set({ uuid, back, src: image.currentSrc, from: { left, top, width, height } })
}

/** For the click on a project's card. Give the `frame` when its picture stands outside the link. */
export function takeOff(event, uuid, frame = event.currentTarget.querySelector('[data-photo]')) {
  if (!isSpecialClick(event)) start(uuid, frame, false)
}

// Back from a project to a list: the picture returns to its card. The address has already changed here, the page has not.
window.addEventListener('popstate', (event) => {
  const hero = document.querySelector('[data-hero]')
  // Some browsers slide the page themselves when it is swiped back.
  if (!hero || event.hasUAVisualTransition || !['/', '/projects'].includes(window.location.pathname)) return
  start(hero.dataset.hero, hero, true)
})
