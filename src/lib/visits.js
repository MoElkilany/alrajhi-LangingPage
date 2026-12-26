// Tells the dashboard how many people open the website. The visitor is a random number kept in this browser and nothing
// else: no name, no address, and only the name of the site they came from.
const KEY = 'alrajhi-visitor'
const PAGES = [
  [/^\/$/, 'home'], [/^\/projects\/?$/, 'projects'], [/^\/units\/?$/, 'units'],
  [/^\/projects\/([\w-]+)$/, 'project'], [/^\/units\/([\w-]+)$/, 'unit'],
]

let visitor = null
let last = null

function newId() {
  if (crypto.randomUUID) return crypto.randomUUID()
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 15) | 64
  bytes[8] = (bytes[8] & 63) | 128
  const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('')
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5')
}

function visitorId() {
  if (visitor) return visitor
  try {
    visitor = localStorage.getItem(KEY)
    if (!/^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/.test(visitor ?? '')) {
      visitor = newId()
      localStorage.setItem(KEY, visitor)
    }
  } catch {
    // A browser that keeps nothing is a new visitor each time.
    visitor ??= newId()
  }
  return visitor
}

/** Another site's name, for the first page only: after that they come from here. */
function cameFrom() {
  try {
    const { hostname } = new URL(document.referrer)
    return hostname === window.location.hostname ? undefined : hostname
  } catch {
    return undefined
  }
}

export function countVisit(pathname) {
  // React runs effects twice while developing.
  if (navigator.webdriver || pathname === last) return
  const isFirst = last === null
  last = pathname
  const [pattern, page] = PAGES.find(([path]) => path.test(pathname)) ?? []
  if (!page) return
  const body = {
    visitor: visitorId(),
    page,
    uuid: pathname.match(pattern)[1],
    referrer: isFirst ? cameFrom() : undefined,
    campaign: isFirst ? new URLSearchParams(window.location.search).get('utm_source')?.slice(0, 100) : undefined,
  }
  // Counting must never get in a visitor's way.
  fetch('/api/visits', { method: 'POST', keepalive: true, headers: { Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => {})
}
