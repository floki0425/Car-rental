export const getManilaToday = () => {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Manila', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date())
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]))
  return `${values.year}-${values.month}-${values.day}`
}

// No ambiguous characters (0/O, 1/I/L), so a customer can read the code out over the phone.
const REFERENCE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'

// shortcut: random suffix, not checked for uniqueness; inquiries live only in email, so the date part plus
// 4 characters (~920k per day) is enough to find one. Store inquiries in a table if volume grows.
export const createInquiryReference = (today = getManilaToday()) => {
  const suffix = Array.from(crypto.getRandomValues(new Uint8Array(4)), (n) => REFERENCE_ALPHABET[n % REFERENCE_ALPHABET.length]).join('')
  return `HOP-${today.slice(2).replaceAll('-', '')}-${suffix}`
}

export const isValidDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value))) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export async function getPublishedCar(env, slug) {
  const projectId = env.SANITY_PROJECT_ID
  const dataset = env.SANITY_DATASET || 'production'
  if (!projectId) throw new Error('Sanity is not configured')
  if (!/^[a-z0-9-]+$/.test(slug)) return null
  const url = new URL(`https://${projectId}.api.sanity.io/v2025-02-19/data/query/${dataset}`)
  url.searchParams.set('query', `*[_type == "car" && slug.current == "${slug}" && isListed != false && !(_id in path("drafts.**"))][0]{name, "slug":slug.current, "contentSource":"sanity", "price_per_day":dailyRate, rates}`)
  const response = await fetch(url)
  if (!response.ok) throw new Error('Could not verify the published car')
  return (await response.json()).result
}

// Booked date ranges come from each published car's "Booked dates" list in Sanity.
// Returns the overlapping ranges as { car_slug, pickup_date, return_date }, both days inclusive.
export const toReservations = (cars, fromDate, toDate) =>
  (cars || []).flatMap((car) => (car.bookedDates || [])
    .filter((range) => range?.start && range?.end && range.end >= fromDate && (!toDate || range.start <= toDate))
    .map((range) => ({ car_slug: car.slug, pickup_date: range.start, return_date: range.end })))

export async function getReservations(env, carSlug, pickupDate, returnDate) {
  const projectId = env.SANITY_PROJECT_ID
  const dataset = env.SANITY_DATASET || 'production'
  if (!projectId) throw new Error('Sanity is not configured')
  if (carSlug && !/^[a-z0-9-]+$/.test(carSlug)) return []
  const url = new URL(`https://${projectId}.api.sanity.io/v2025-02-19/data/query/${dataset}`)
  url.searchParams.set('query', '*[_type == "car" && isListed != false && !(_id in path("drafts.**")) && ($slug == "" || slug.current == $slug)]{ "slug": slug.current, bookedDates[]{ start, end } }')
  url.searchParams.set('$slug', JSON.stringify(carSlug || ''))
  const response = await fetch(url)
  if (!response.ok) throw new Error('Could not load booked dates')
  return toReservations((await response.json()).result, pickupDate || getManilaToday(), returnDate)
}

export const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  })
