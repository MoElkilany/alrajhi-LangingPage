/** Areas as people ask for them. The end of one is the start of the next, so it belongs to the next only. */
export const AREAS = [
  { value: '0-100', label: 'أقل من 100 م²' },
  { value: '100-200', label: '100 - 200 م²' },
  { value: '200-250', label: '200 - 250 م²' },
  { value: '250-300', label: '250 - 300 م²' },
  { value: '300-', label: '300 م² أو أكثر' },
]
export const FILTERS = ['city', 'type', 'area', 'rooms']
export const NO_FILTERS = Object.fromEntries(FILTERS.map((key) => [key, '']))

/** The page's own short names in the address. */
export function addressOf(filters) {
  const query = new URLSearchParams(FILTERS.filter((key) => filters[key]).map((key) => [key, filters[key]]))
  return `/units${query.size ? `?${query}` : ''}`
}

/** What the API calls them. Only units that can still be bought. */
export function apiQuery({ city, type, area, rooms }) {
  const query = new URLSearchParams({ status: 'available' })
  if (city) query.set('city_id', city)
  if (type) query.set('unit_type_id', type)
  if (rooms) query.set('bedrooms', rooms)
  if (AREAS.some(({ value }) => value === area)) {
    const [from, to] = area.split('-').map(Number)
    if (from) query.set('min_area', from)
    if (to) query.set('max_area', to - 0.01)
  }
  return query
}
