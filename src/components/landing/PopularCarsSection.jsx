import { Link } from 'react-router-dom'
import { formatPeso, getEstimatedRentalTotal, getFromRate } from '../../lib/rentalPricing'
import { PICKUP_LOCATION_OPTIONS, getPickupCity } from '../../lib/pricing'
import { cleanTripDetails, getTripDetailsSearch } from '../../lib/utils'
import LandingIcon from './LandingIcon'

function PopularCarCard({ car, tripSearch = '', tripState }) {
  const tripDetails = tripState?.tripDetails || {}
  const estimate = getEstimatedRentalTotal(car, tripDetails)
  const hasPickupLocation = Boolean(tripDetails.pickup_location)

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[26px] bg-white shadow-[0_12px_32px_rgba(17,27,47,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_20px_42px_rgba(17,27,47,0.10)]">
      <div className="relative aspect-[16/10] overflow-hidden bg-[#eef0f3]">
        <img
          src={car.image_url}
          alt={car.name}
          className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
          loading="lazy"
        />
      </div>

      <div className="flex flex-1 flex-col">
        <div className="p-7">
          <h3 className="text-[1.35rem] font-bold tracking-[-0.025em] text-[var(--brand-dark)]">{car.name}</h3>

          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium text-gray-600">
            <span className="inline-flex items-center gap-2">
              <LandingIcon name="seat" className="h-3.5 w-3.5 text-gray-700" />
              {car.seats} Seats
            </span>
            <span className="inline-flex items-center gap-2">
              <LandingIcon name="gear" className="h-3.5 w-3.5 text-gray-700" />
              {car.transmission}
            </span>
          </div>
        </div>

        <div className="mt-auto flex items-center justify-between gap-4 border-t border-gray-100 px-7 py-6">
          <p>
            {hasPickupLocation && estimate ? (
              <>
                <span className="block text-xs font-medium text-gray-500">
                  Estimated Total
                </span>
                <span className="text-xl font-bold tracking-tight text-[var(--brand-dark)]">
                  {formatPeso(estimate.total)}
                </span>
                <span className="block text-xs font-semibold text-gray-500">
                  Based on selected location and duration
                </span>
              </>
            ) : (
              <>
                <span className="block text-xs font-medium text-gray-500">From</span>
                <span className="text-xl font-bold tracking-tight tabular-nums text-[var(--brand-dark)]">
                  {formatPeso(getFromRate(car))}
                </span>
                <span className="ml-1 text-xs font-semibold text-gray-500">
                  / 24 hours
                </span>
              </>
            )}
          </p>
          <Link
            to={{ pathname: `/booking/${car.id}`, search: tripSearch }}
            state={tripState}
            className="inline-flex min-h-11 min-w-24 items-center justify-center rounded-full bg-[var(--brand-accent)] px-5 text-sm font-bold text-[var(--brand-dark)] transition-colors hover:bg-orange-300"
          >
            Book Now
          </Link>
        </div>
      </div>
    </article>
  )
}

function PopularCarsSection({ cars, tripDetails = {}, hasSearched = false }) {
  const cleanDetails = cleanTripDetails(tripDetails)
  const search = getTripDetailsSearch(tripDetails)
  const tripSearch = search ? `?${search}` : ''
  const tripState = { tripDetails: cleanDetails }
  const pickupLocation = getPickupCity(cleanDetails.pickup_city)?.label || PICKUP_LOCATION_OPTIONS.find(
    (option) => option.value === cleanDetails.pickup_location,
  )?.label
  const [pickupHour = '09'] = String(cleanDetails.pickup_time || '09:00').split(':')
  const hour = Number(pickupHour)
  const pickupTimeLabel = `${hour > 12 ? hour - 12 : hour}:00 ${hour >= 12 ? 'PM' : 'AM'}`

  return (
    <section id="popular-cars" className="scroll-mt-24 bg-[var(--brand-light)] px-4 pb-24 pt-20 sm:px-6 lg:px-8 lg:py-28">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
           
            <h2 className="text-[clamp(2rem,1.5rem+2vw,3.25rem)] font-bold tracking-[-0.035em] text-[var(--brand-dark)]">
              {hasSearched ? 'Cars for your trip' : 'Explore our cars'}
            </h2>
          </div>
          <Link
            to={{ pathname: '/cars', search: tripSearch }}
            state={tripState}
            className="inline-flex min-h-11 items-center gap-2 self-start text-sm font-semibold text-[var(--brand-accent-ink)] underline-offset-4 transition hover:gap-3 hover:underline sm:self-auto"
          >
            Browse all <LandingIcon name="arrow" className="h-4 w-4" />
          </Link>
        </div>

        {hasSearched ? (
          <div role="status" className="mt-5 rounded-xl bg-white px-5 py-4 text-sm text-gray-700 shadow-sm">
            <p className="font-bold text-gray-950">
              {pickupLocation || 'Your pickup'} · {cleanDetails.pickup_date} at {pickupTimeLabel} to {cleanDetails.return_date}
            </p>
            <p className="mt-1">These vehicles are suggestions for your trip. We confirm availability after your booking inquiry.</p>
          </div>
        ) : null}

        <div className="mt-9 grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
          {cars.map((car) => (
            <PopularCarCard key={car.id} car={car} tripSearch={tripSearch} tripState={tripState} />
          ))}
        </div>
        {!cars.length ? <p className="mt-6 rounded-xl bg-white p-6 text-sm text-gray-700">No cars are available for those dates. Try another date range.</p> : null}
      </div>
    </section>
  )
}

export default PopularCarsSection
