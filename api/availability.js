import { getReservations, json } from '../server/booking.js'

export async function GET(request) {
  try {
    const carSlug = new URL(request.url).searchParams.get('car') || ''
    if (carSlug && !/^[a-z0-9-]+$/.test(carSlug)) return json({ error: 'Invalid car' }, 400)
    return json({ reservations: await getReservations(carSlug) })
  } catch (error) {
    console.error('Availability lookup failed', error)
    return json({ error: 'Availability is temporarily unavailable' }, 503)
  }
}
