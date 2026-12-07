import { useEffect, useState } from 'react'

export const isCarBooked = (reservations, carSlug, pickupDate, returnDate) =>
  Boolean(carSlug && pickupDate && returnDate && reservations.some((block) =>
    block.car_slug === carSlug &&
    block.pickup_date <= returnDate &&
    block.return_date >= pickupDate))

export function useReservations() {
  const [reservations, setReservations] = useState([])

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/availability', { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error('Availability unavailable')
        return response.json()
      })
      .then((data) => setReservations(data.reservations || []))
      .catch((error) => {
        if (error.name !== 'AbortError') console.warn('Live availability could not be loaded')
      })
    return () => controller.abort()
  }, [])

  return reservations
}
