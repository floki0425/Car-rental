import { getExpectedReturnDate, getPickupCity, getRentalEstimate } from '../src/lib/pricing.js'
import { getEstimatedRentalTotal } from '../src/lib/rentalPricing.js'
import { createInquiryReference, getDatabase, getManilaToday, getPublishedCar, isValidDate, json } from '../server/booking.js'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(request, env) {
  try {
    const body = await request.json()
    if (body.website) return json({ ok: true })

    const name = String(body.full_name || '').trim().slice(0, 120)
    const email = String(body.email || '').trim().slice(0, 200)
    const phone = String(body.phone || '').trim().slice(0, 50)
    const message = String(body.message || '').trim().slice(0, 2000)
    const carSlug = String(body.car_slug || '').trim()
    const pickupAddress = String(body.pickup_address || '').trim().slice(0, 200)
    const pickupDate = String(body.pickup_date || '')
    const returnDate = String(body.return_date || '')
    const pickupTime = String(body.pickup_time || '09:00')

    if (!name || !emailPattern.test(email) || !phone || !/^[a-z0-9-]+$/.test(carSlug)) {
      return json({ error: 'Please enter your name, valid email, phone, and car.' }, 400)
    }
    // The rate zone comes from the city list, never from the browser.
    const city = getPickupCity(body.pickup_city)
    const pickupLocation = city?.zone
    if (!city || !['12_hours', '24_hours'].includes(body.rental_duration) ||
        (pickupLocation === 'any_point_luzon' && body.rental_duration !== '24_hours')) {
      return json({ error: 'Please choose a pickup city and rental duration.' }, 400)
    }
    if (!pickupAddress) return json({ error: 'Please enter the pickup address.' }, 400)
    if (!isValidDate(pickupDate) || !isValidDate(returnDate) || pickupDate < getManilaToday() || returnDate < pickupDate) {
      return json({ error: 'Please choose valid future rental dates.' }, 400)
    }
    if (!/^(0[8-9]|1[0-7]):00$/.test(pickupTime)) return json({ error: 'Please choose a pickup time between 8 AM and 5 PM.' }, 400)
    const durationDays = body.duration_days == null ? null : Number(body.duration_days)
    const addHalfDay = body.add_half_day === true || body.add_half_day === 'true'
    if (durationDays !== null && (!Number.isInteger(durationDays) || durationDays < 1 || durationDays > 365)) {
      return json({ error: 'Invalid rental duration.' }, 400)
    }
    if (addHalfDay && (body.rental_duration !== '24_hours' || pickupLocation === 'any_point_luzon')) {
      return json({ error: 'The 12-hour add-on is not available for this trip.' }, 400)
    }
    const expectedReturnDate = getExpectedReturnDate({
      pickup_date: pickupDate, pickup_time: pickupTime, rental_duration: body.rental_duration,
      duration_days: durationDays, add_half_day: addHalfDay,
    })
    if (expectedReturnDate && returnDate !== expectedReturnDate) {
      return json({ error: 'The rental dates do not match the selected duration.' }, 400)
    }

    const car = await getPublishedCar(env, carSlug)
    if (!car) return json({ error: 'This car is no longer available.' }, 404)
    const blocks = await getDatabase(env).from('confirmed_reservations')
      .select('id').eq('status', 'confirmed').eq('car_slug', carSlug)
      .lte('pickup_date', returnDate).gte('return_date', pickupDate).limit(1)
    if (blocks.error) throw blocks.error
    if (blocks.data?.length) return json({ error: 'This car is booked for the selected dates. Please choose different dates.' }, 409)

    const estimate = getRentalEstimate(car, pickupLocation, body.rental_duration, pickupDate, returnDate)
    const tripEstimate = durationDays !== null && body.rental_duration === '24_hours'
      ? getEstimatedRentalTotal(car, {
        pickup_location: pickupLocation, duration_days: durationDays, add_half_day: addHalfDay,
      })
      : null
    const estimatedTotal = tripEstimate?.total ?? estimate.total
    if (!Number.isFinite(estimatedTotal) || estimatedTotal <= 0) return json({ error: 'A rate is not available for this trip.' }, 400)

    const apiKey = env.RESEND_API_KEY
    const from = env.CONTACT_FROM_EMAIL
    const to = env.BOOKING_NOTIFICATION_EMAIL
    if (!apiKey || !from || !to) throw new Error('Booking email is not configured')

    const reference = createInquiryReference()
    const emailBody = [
      `New Hoppins booking inquiry ${reference}`, '',
      `Name: ${name}`, `Email: ${email}`, `Phone: ${phone}`,
      `Car: ${car.name}`, `Pickup: ${pickupDate} at ${pickupTime}`,
      `Return: ${returnDate}`, `Rate area: ${estimate.locationLabel}`,
      `Pickup city: ${city.label}`,
      `Pickup address: ${pickupAddress}`,
      `Duration: ${durationDays || estimate.periods} day(s)${addHalfDay ? ' + 12 hours' : ''}`,
      `Estimated total: PHP ${estimatedTotal.toLocaleString('en-PH')}`,
      `Message: ${message || '-'}`, '',
      'This is an inquiry. The car is not reserved until the team confirms it.',
    ].join('\n')
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [to], reply_to: email, subject: `Hoppins inquiry ${reference}: ${car.name} ${pickupDate}`, text: emailBody }),
    })
    if (!response.ok) throw new Error('Could not deliver the inquiry email')
    return json({ ok: true, reference })
  } catch (error) {
    console.error('Inquiry submission failed', error)
    return json({ error: 'Could not send your inquiry. Please try again or contact us on WhatsApp.' }, 503)
  }
}
