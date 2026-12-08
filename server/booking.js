import { createClient } from '@supabase/supabase-js'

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

// `env` holds the Cloudflare Worker's variables and secrets.
export const getDatabase = (env) => {
  const url = env.SUPABASE_URL
  const key = env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('Booking availability is not configured')
  return createClient(url, key, { auth: { persistSession: false } })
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

export async function getReservations(env, carSlug, pickupDate, returnDate) {
  const database = getDatabase(env)
  const reservations = []
  const pageSize = 500
  for (let offset = 0; ; offset += pageSize) {
    let query = database.from('confirmed_reservations')
      .select('car_slug, pickup_date, return_date')
      .eq('status', 'confirmed')
      .gte('return_date', pickupDate || getManilaToday())
      .order('pickup_date')
      .range(offset, offset + pageSize - 1)
    if (carSlug) query = query.eq('car_slug', carSlug)
    if (returnDate) query = query.lte('pickup_date', returnDate)
    const { data, error } = await query
    if (error) throw error
    reservations.push(...(data || []))
    if (!data || data.length < pageSize) break
  }
  return reservations
}

export const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  })
