import assert from 'node:assert/strict'
import test from 'node:test'
import { isCarBooked } from '../src/lib/availability.js'
import { PICKUP_CITY_GROUPS, getExpectedReturnDate, getPickupCity, getRentalEstimate } from '../src/lib/pricing.js'
import { createInquiryReference, isValidDate, toReservations } from '../server/booking.js'
import { isFilled } from '../src/lib/utils.js'

const reservations = [
  { car_slug: 'sealion-6', pickup_date: '2026-12-06', return_date: '2026-12-20' },
]

test('confirmed dates block only the booked car and overlapping days', () => {
  assert.equal(isCarBooked(reservations, 'sealion-6', '2026-12-10', '2026-12-12'), true)
  assert.equal(isCarBooked(reservations, 'sealion-6', '2026-12-20', '2026-12-21'), true)
  assert.equal(isCarBooked(reservations, 'sealion-6', '2026-12-21', '2026-12-22'), false)
  assert.equal(isCarBooked(reservations, 'xpander', '2026-12-10', '2026-12-12'), false)
})

test('published Sanity rates override local fallback rates', () => {
  const car = {
    slug: 'xpander', contentSource: 'sanity', price_per_day: 2900,
    rates: { withinNcr: { twelveHours: 2300, twentyFourHours: 3400 } },
  }
  assert.equal(getRentalEstimate(car, 'within_ncr', '24_hours', '2026-12-21', '2026-12-23').total, 6800)
})

test('inquiry reference is dated and readable', () => {
  const reference = createInquiryReference('2026-12-09')
  assert.match(reference, /^HOP-261209-[A-HJKMNP-Z2-9]{4}$/)
})

test('bracketed Sanity text counts as an unfilled placeholder', () => {
  assert.equal(isFilled('[Replace with the deposit amount]'), false)
  assert.equal(isFilled('  '), false)
  assert.equal(isFilled(null), false)
  assert.equal(isFilled('₱5,000 [refundable]'), true)
})

test('Sanity booked dates become inclusive reservations for the asked range', () => {
  const cars = [
    { slug: 'xpander', bookedDates: [{ start: '2026-12-10', end: '2026-12-12' }, { start: '2026-12-20', end: '2026-12-21' }] },
    { slug: 'sealion-6', bookedDates: null },
    { slug: 'byd-emax', bookedDates: [{ start: '2026-12-01', end: null }] },
  ]
  assert.deepEqual(toReservations(cars, '2026-12-12', '2026-12-15'), [{ car_slug: 'xpander', pickup_date: '2026-12-10', return_date: '2026-12-12' }])
  assert.equal(toReservations(cars, '2026-12-13', '2026-12-19').length, 0)
  assert.equal(toReservations(cars, '2026-12-01').length, 2)
})

test('invalid calendar dates are rejected', () => {
  assert.equal(isValidDate('2026-02-30'), false)
  assert.equal(isValidDate('2026-12-20'), true)
})

test('expected return date follows pickup time and duration', () => {
  const trip = { pickup_date: '2026-12-10', pickup_time: '09:00' }
  assert.equal(getExpectedReturnDate({ ...trip, rental_duration: '12_hours' }), '2026-12-10')
  assert.equal(getExpectedReturnDate({ ...trip, pickup_time: '14:00', rental_duration: '12_hours' }), '2026-12-11')
  assert.equal(getExpectedReturnDate({ ...trip, rental_duration: '24_hours', duration_days: 3 }), '2026-12-13')
  assert.equal(getExpectedReturnDate({ ...trip, pickup_time: '14:00', rental_duration: '24_hours', duration_days: '2', add_half_day: true }), '2026-12-13')
  assert.equal(getExpectedReturnDate({ ...trip, rental_duration: '24_hours', duration_days: '' }), null)
})

test('inquiry requires a pickup address', async () => {
  const { POST } = await import('../api/inquiry.js')
  const body = {
    full_name: 'Juan', email: 'juan@example.com', phone: '0900', car_slug: 'xpander',
    pickup_city: 'makati', rental_duration: '24_hours', pickup_address: '  ',
  }
  const response = await POST(new Request('http://x/api/inquiry', { method: 'POST', body: JSON.stringify(body) }), {})
  assert.equal(response.status, 400)
  assert.match((await response.json()).error, /pickup address/)
})

test('pickup cities map to the existing rate zones', () => {
  const cities = PICKUP_CITY_GROUPS.flatMap((group) => group.cities)
  assert.equal(new Set(cities.map((city) => city.value)).size, cities.length)
  assert.equal(getPickupCity('makati').zone, 'within_ncr')
  assert.equal(getPickupCity('antipolo').zone, 'outside_ncr')
  assert.equal(getPickupCity('baguio').zone, 'any_point_luzon')
  assert.equal(getPickupCity('within_ncr'), null)
})

test('inquiry rejects an unknown city and 12 hours in Luzon', async () => {
  const { POST } = await import('../api/inquiry.js')
  const send = (extra) => POST(new Request('http://x/api/inquiry', { method: 'POST', body: JSON.stringify({
    full_name: 'Juan', email: 'juan@example.com', phone: '0900', car_slug: 'xpander',
    pickup_location: 'within_ncr', rental_duration: '24_hours', pickup_address: 'NAIA', ...extra,
  }) }), {})
  assert.equal((await send({ pickup_city: 'atlantis' })).status, 400)
  assert.equal((await send({ pickup_city: 'baguio', rental_duration: '12_hours' })).status, 400)
})
