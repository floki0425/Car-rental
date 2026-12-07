import assert from 'node:assert/strict'
import test from 'node:test'
import { isCarBooked } from '../src/lib/availability.js'
import { getExpectedReturnDate, getRentalEstimate } from '../src/lib/pricing.js'
import { isValidDate } from '../server/booking.js'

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
