import { cloneElement, useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import BookingDateCalendar from '../components/BookingDateCalendar'
import RentalPolicies from '../components/RentalPolicies'
import { useSiteContent } from '../lib/siteContent'
import {
  DEFAULT_PICKUP_LOCATION,
  DEFAULT_RENTAL_DURATION,
  PICKUP_CITY_GROUPS,
  PICKUP_LOCATION_OPTIONS,
  RENTAL_DURATION_OPTIONS,
  getAvailableRentalDurationOptions,
  getExpectedReturnDate,
  getPickupCity,
  getRentalEstimate,
  normalizePickupLocation,
  normalizeRentalDuration,
} from '../lib/pricing'
import { getWhatsAppUrl } from '../lib/contact'
import { getEstimatedRentalTotal } from '../lib/rentalPricing'
import { trackLeadEvent } from '../lib/tracking'
import { formatPHP, getTodayInManila, getTripDetailsFromNavigation } from '../lib/utils'

const initialState = {
  full_name: '',
  email: '',
  phone: '',
  pickup_date: '',
  pickup_time: '09:00',
  return_date: '',
  pickup_city: '',
  pickup_location: DEFAULT_PICKUP_LOCATION,
  pickup_address: '',
  rental_duration: DEFAULT_RENTAL_DURATION,
  duration_days: '',
  add_half_day: false,
  message: '',
}

// In form order: the first missing field gets focus on submit.
const requiredFieldMessages = {
  full_name: 'Enter your full name.',
  email: 'Enter your email address.',
  phone: 'Enter a phone number we can reach you on.',
  pickup_city: 'Choose your pickup city.',
  pickup_address: 'Enter the pickup address.',
  rental_duration: 'Choose a rental duration.',
  pickup_date: 'Choose your pickup and return dates.',
  return_date: 'Choose your return date.',
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const backendErrorMessages = {
  'Invalid email format': 'Please enter a valid email address.',
  'Invalid pickup time': 'Please select a pickup time between 8 AM and 5 PM.',
  'Invalid rental_option value': 'Self-drive rentals are temporarily unavailable.',
  'Return date cannot be earlier than pickup date':
    'Return date cannot be earlier than pick-up date.',
  'Client funnel not found or inactive':
    'Booking form is temporarily unavailable. Please contact support.',
}

const fallbackErrorMessage =
  'Something went wrong while sending your inquiry. Please try again.'

function normalizeFormState(values = {}) {
  // The chosen city decides the rate zone.
  const city = getPickupCity(values.pickup_city)
  const pickupLocation = city?.zone || normalizePickupLocation(
    values.pickup_location || DEFAULT_PICKUP_LOCATION,
  )
  const rentalDuration = normalizeRentalDuration(
    values.rental_duration || DEFAULT_RENTAL_DURATION,
    pickupLocation,
  )

  return {
    full_name: values.full_name || '',
    email: values.email || '',
    phone: values.phone || '',
    pickup_date: values.pickup_date || '',
    pickup_time: values.pickup_time || '09:00',
    return_date: values.return_date || '',
    pickup_city: city?.value || '',
    pickup_location: pickupLocation,
    pickup_address: values.pickup_address || '',
    rental_duration: rentalDuration,
    duration_days: values.duration_days || '',
    add_half_day: values.add_half_day === true || values.add_half_day === 'true',
    message: values.message || '',
  }
}

function hasDateMismatch(form) {
  const expected = getExpectedReturnDate(form)
  return Boolean(form.return_date && expected && expected !== form.return_date)
}

function getFieldError(name, form) {
  const value = String(form[name] || '').trim()
  if (!value) return requiredFieldMessages[name] || ''
  if (name === 'email' && !EMAIL_PATTERN.test(value)) return 'Enter a valid email address, like name@example.com.'
  return ''
}

function getFieldErrors(form) {
  return Object.fromEntries(
    Object.keys(requiredFieldMessages)
      .map((name) => [name, getFieldError(name, form)])
      .filter(([, message]) => message),
  )
}

function mapBookingErrorMessage(errorMessage) {
  if (!errorMessage) return fallbackErrorMessage

  const missingField = errorMessage.match(/^Missing required field:\s*(\w+)$/i)?.[1]

  if (missingField && requiredFieldMessages[missingField]) {
    return requiredFieldMessages[missingField]
  }

  return backendErrorMessages[errorMessage] || fallbackErrorMessage
}

function FormSection({ title, children }) {
  return (
    <fieldset className="grid gap-4 border-t border-gray-200 pt-8 first:border-t-0 first:pt-0">
      <legend className="float-left w-full text-xl font-black text-gray-950">{title}</legend>
      {children}
    </fieldset>
  )
}

function Field({ label, error, children }) {
  const { name } = children.props
  const errorId = `${name}-error`
  return (
    <div className="grid gap-2">
      <label htmlFor={name} className="text-sm font-semibold text-gray-700">{label}</label>
      {cloneElement(children, {
        id: name,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': error ? errorId : undefined,
      })}
      {error ? <p id={errorId} className="text-sm font-semibold text-red-700">{error}</p> : null}
    </div>
  )
}

function BookingPage() {
  const { cars: carsData, home } = useSiteContent()
  const { carId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const today = getTodayInManila()

  const car = useMemo(
    () => carsData.find((item) => item.id === carId || item.slug === carId) || null,
    [carsData, carId],
  )

  const tripDetails = useMemo(() => getTripDetailsFromNavigation(location), [location])

  const [form, setForm] = useState(() =>
    normalizeFormState({
      ...initialState,
      ...tripDetails,
    }),
  )

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const errorCount = Object.values(fieldErrors).filter(Boolean).length
  const [reservations, setReservations] = useState([])
  const [availabilityError, setAvailabilityError] = useState(false)
  const [loadedSlug, setLoadedSlug] = useState(null)
  const availabilityLoading = loadedSlug !== car?.slug

  useEffect(() => {
    if (!car?.slug) return undefined
    const controller = new AbortController()
    fetch(`/api/availability?car=${encodeURIComponent(car.slug)}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error('Availability request failed')
        return response.json()
      })
      .then((data) => { setReservations(data.reservations || []); setAvailabilityError(false); setLoadedSlug(car.slug) })
      .catch((fetchError) => { if (fetchError.name !== 'AbortError') { setAvailabilityError(true); setLoadedSlug(car.slug) } })
    return () => controller.abort()
  }, [car?.slug])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Keep deep-link trip details synced without clearing contact fields.
    setForm((prev) =>
      normalizeFormState({
        ...prev,
        ...tripDetails,
      }),
    )
  }, [tripDetails])

  const isInvalidDates = useMemo(() => {
    if (!form.pickup_date || !form.return_date) return false

    return form.pickup_date < today || form.return_date < form.pickup_date
  }, [form.pickup_date, form.return_date, today])

  const availableDurationOptions = useMemo(
    () => getAvailableRentalDurationOptions(form.pickup_location),
    [form.pickup_location],
  )

  const pricing = useMemo(
    () =>
      getRentalEstimate(
        car,
        form.pickup_location,
        form.rental_duration,
        form.pickup_date,
        form.return_date,
      ),
    [
      car,
      form.pickup_date,
      form.pickup_location,
      form.rental_duration,
      form.return_date,
    ],
  )

  const tripEstimate = form.duration_days && pricing.duration === '24_hours'
    ? getEstimatedRentalTotal(car, form)
    : null
  const estimatedTotal = isInvalidDates ? 0 : (tripEstimate?.total ?? pricing.total)
  const selectedCity = getPickupCity(form.pickup_city)
  const isBooked = Boolean(form.pickup_date && form.return_date && reservations.some((block) =>
    block.pickup_date <= form.return_date && block.return_date >= form.pickup_date))

  const getInquiryWhatsAppUrl = () => {
    const locationLabel = PICKUP_LOCATION_OPTIONS.find(
      (option) => option.value === form.pickup_location,
    )?.label || form.pickup_location

    return getWhatsAppUrl([
      'Hello Hoppins, I would like to inquire about a self-drive rental.',
      `Vehicle: ${car?.name || 'Selected car'}`,
      `Pickup: ${form.pickup_date} at ${form.pickup_time}`,
      `Return: ${form.return_date}`,
      `Pickup city: ${getPickupCity(form.pickup_city)?.label || '-'}`,
      `Rate area: ${locationLabel}`,
      `Pickup address: ${form.pickup_address.trim()}`,
      `Rental duration: ${pricing.durationLabel}`,
      `Name: ${form.full_name.trim()}`,
      `Phone: ${form.phone.trim()}`,
      `Email: ${form.email.trim()}`,
      form.message.trim() ? `Request: ${form.message.trim()}` : '',
    ].filter(Boolean).join('\n'), home.whatsAppNumber)
  }

  const handleChange = (event) => {
    const { name, value } = event.target

    setForm((prev) => {
      const nextValue =
        name === 'pickup_location' ? normalizePickupLocation(value) : value

      const next = normalizeFormState({
        ...prev,
        [name]: nextValue,
      })
      // A new pickup time or duration can make the picked dates impossible; make the customer pick again.
      return hasDateMismatch(next)
        ? { ...next, pickup_date: '', return_date: '', duration_days: '', add_half_day: false }
        : next
    })

    if (error) setError('')
    // Duration and time can reset the dates, so their error clears with them.
    const clears = ['rental_duration', 'pickup_time'].includes(name) ? [name, 'dates'] : [name]
    if (clears.some((key) => fieldErrors[key])) {
      setFieldErrors((current) => Object.fromEntries(Object.entries(current).filter(([key]) => !clears.includes(key))))
    }
  }

  // Format problems (a mistyped email) show on leaving the field; empty fields wait for submit.
  const handleBlur = (event) => {
    const { name, value } = event.target
    if (!value.trim()) return
    const message = getFieldError(name, { [name]: value })
    if (message) setFieldErrors((current) => ({ ...current, [name]: message }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    const { pickup_date: pickupDateError, return_date: returnDateError, ...errors } = getFieldErrors(form)
    let datesError = pickupDateError || returnDateError
    if (!datesError && isInvalidDates) {
      datesError = form.pickup_date < today
        ? 'Choose today or a later pickup date.'
        : mapBookingErrorMessage('Return date cannot be earlier than pickup date')
    }
    if (!datesError && hasDateMismatch(form)) {
      datesError = 'These dates no longer match the pickup time and rental duration. Choose your dates again.'
    }
    if (!datesError && isBooked) {
      datesError = 'This car is booked for the selected dates. Choose different dates.'
    }
    if (datesError) errors.dates = datesError

    setFieldErrors(errors)
    const firstInvalid = [...Object.keys(requiredFieldMessages), 'dates'].find((name) => errors[name])
    if (firstInvalid) {
      document.getElementById(firstInvalid === 'dates' ? 'booking-dates' : firstInvalid)?.focus()
      return
    }

    if (!car) {
      setError('Please select a car before sending an inquiry.')
      return
    }

    setSubmitting(true)

    try {
      const payload = {
        car_slug: car.slug,
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        pickup_date: form.pickup_date,
        pickup_time: form.pickup_time,
        return_date: form.return_date,
        pickup_city: form.pickup_city,
        pickup_location: form.pickup_location,
        pickup_address: form.pickup_address.trim(),
        rental_duration: pricing.duration,
        duration_days: form.duration_days || undefined,
        add_half_day: form.add_half_day,
        message: form.message.trim(),
        website: event.currentTarget.elements.namedItem('website')?.value || '',
      }

      const response = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await response.json()
      if (!response.ok || !data.ok) throw new Error(data.error || fallbackErrorMessage)

      trackLeadEvent({
        carName: car?.name,
        value: estimatedTotal,
      })

      // Router state survives a reload of the thank-you page, so the summary isn't lost on refresh.
      navigate('/thank-you', {
        state: {
          inquiry: {
            reference: data.reference || '',
            carName: car.name,
            pickupDate: form.pickup_date,
            pickupTime: form.pickup_time,
            returnDate: form.return_date,
            pickupCity: selectedCity?.label || '',
            pickupAddress: form.pickup_address.trim(),
            estimatedTotal,
            email: form.email.trim(),
          },
        },
      })
    } catch (err) {
      setError(err.message || fallbackErrorMessage)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="bg-gray-50">
      <div className="container-shell py-12 sm:py-16">
        <div className="max-w-3xl">
          <h1 className="section-title">Complete Your Inquiry</h1>

          <p className="mt-4 text-base leading-8 text-gray-600">
            {car
              ? `Please provide your details below to finalize your booking request for the ${car.name}.`
              : 'Complete the form below to continue.'}
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] xl:grid-cols-[minmax(0,1fr)_420px]">
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-gray-200 bg-white p-5 shadow-[0_20px_60px_rgba(0,0,0,0.06)] sm:p-8"
            noValidate
          >
            <div aria-hidden="true" className="absolute -left-[9999px]">
              <label>Website<input name="website" tabIndex="-1" autoComplete="off" /></label>
            </div>
            {/* On small screens the full summary sits below the form; keep the chosen car in view while filling it in. */}
            {car ? (
              <div className="mb-8 flex items-center gap-4 rounded-xl bg-[var(--brand-light)] p-3 lg:hidden">
                {car.image_url ? <img src={car.image_url} alt="" className="h-14 w-20 shrink-0 rounded-lg object-cover" /> : null}
                <div className="min-w-0">
                  <p className="truncate text-base font-black text-gray-950">{car.name}</p>
                  <p className="text-sm text-gray-600">{formatPHP(pricing.rate)} · {pricing.durationLabel}</p>
                </div>
              </div>
            ) : null}
            <div className="grid gap-8">
              <FormSection title="Personal Information">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Full Name" error={fieldErrors.full_name}>
                    <input
                      required
                      name="full_name"
                      value={form.full_name}
                      onChange={handleChange}
                      autoComplete="name"
                      placeholder="Juan Dela Cruz"
                      className="premium-input"
                    />
                  </Field>

                  <Field label="Email Address" error={fieldErrors.email}>
                    <input
                      required
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      autoComplete="email"
                      placeholder="you@example.com"
                      className="premium-input"
                    />
                  </Field>
                </div>

                <Field label="Phone Number" error={fieldErrors.phone}>
                  <input
                    required
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    autoComplete="tel"
                    placeholder="+63 900 000 0000"
                    className="premium-input"
                  />
                </Field>
              </FormSection>

              <FormSection title="Trip Details">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Pickup City" error={fieldErrors.pickup_city}>
                    <select
                      required
                      name="pickup_city"
                      value={form.pickup_city}
                      onChange={handleChange}
                      className="premium-input"
                    >
                      <option value="">Select a city</option>
                      {PICKUP_CITY_GROUPS.map((group) => (
                        <optgroup key={group.label} label={group.label}>
                          {group.cities.map((city) => (
                            <option key={city.value} value={city.value}>{city.label}</option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </Field>

                  <Field label="Pickup Address" error={fieldErrors.pickup_address}>
                    <input
                      required
                      name="pickup_address"
                      value={form.pickup_address}
                      onChange={handleChange}
                      maxLength={200}
                      autoComplete="street-address"
                      placeholder="e.g. NAIA Terminal 3, Pasay"
                      className="premium-input"
                    />
                  </Field>
                </div>

                {/* Duration and time come before the dates: they decide which dates can be picked. */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Rental Duration" error={fieldErrors.rental_duration}>
                    <select
                      required
                      name="rental_duration"
                      value={pricing.duration}
                      onChange={handleChange}
                      className="premium-input"
                    >
                      {RENTAL_DURATION_OPTIONS.map((option) => (
                        <option
                          key={option.value}
                          value={option.value}
                          disabled={!availableDurationOptions.some((durationOption) => durationOption.value === option.value)}
                        >
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </Field>

                  <Field label="Pickup Time">
                    <select
                      name="pickup_time"
                      value={form.pickup_time}
                      onChange={handleChange}
                      className="premium-input"
                    >
                      {Array.from({ length: 10 }, (_, index) => {
                        const hour = index + 8
                        const value = `${String(hour).padStart(2, '0')}:00`
                        const label = `${hour > 12 ? hour - 12 : hour}:00 ${hour >= 12 ? 'PM' : 'AM'}`

                        return <option key={value} value={value}>{label}</option>
                      })}
                    </select>
                  </Field>
                </div>

                <div
                  id="booking-dates"
                  tabIndex={-1}
                  role="group"
                  aria-labelledby="booking-dates-label"
                  aria-describedby={fieldErrors.dates ? 'booking-dates-error' : undefined}
                  className="grid gap-2 rounded-xl focus:outline-none"
                >
                  <p id="booking-dates-label" className="text-sm font-semibold text-gray-700">Pickup and Return Dates</p>
                  <BookingDateCalendar
                    pickupDate={form.pickup_date}
                    returnDate={form.return_date}
                    reservations={reservations}
                    disabled={availabilityLoading}
                    allowSameDay={form.rental_duration === '12_hours' && Number(form.pickup_time.slice(0, 2)) < 12}
                    onChange={(pickupDate, returnDate) => {
                      if (fieldErrors.dates) setFieldErrors((current) => ({ ...current, dates: '' }))
                      setForm((current) => ({
                      ...current,
                      pickup_date: pickupDate,
                      return_date: returnDate,
                      duration_days: returnDate
                        ? Math.max(1, Math.round((Date.parse(returnDate) - Date.parse(pickupDate)) / 86400000))
                        : '',
                      add_half_day: false,
                    }))
                    }}
                  />
                  {fieldErrors.dates ? <p id="booking-dates-error" className="text-sm font-semibold text-red-700">{fieldErrors.dates}</p> : null}
                </div>
                {availabilityError ? <p role="status" className="text-sm leading-6 text-amber-800">We couldn’t check live availability right now. You can still choose your dates; our team will confirm them with you.</p> : null}
                {isBooked ? <p role="alert" className="text-sm font-bold text-red-700">This car is booked for the selected dates. Choose another date range.</p> : null}
              </FormSection>

              <FormSection title="Special Requests">
                <Field label="Message">
                  <textarea
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    rows="5"
                    placeholder="Mention child seats, extra stops, mileage needs, or delivery notes..."
                    className="premium-input resize-y"
                  />
                </Field>
              </FormSection>
            </div>

            {error ? (
              <div role="alert" className="mt-6 rounded-2xl border border-gray-300 bg-gray-50 p-4 text-sm font-semibold text-gray-800">
                <p>{error}</p>
                <a href={getInquiryWhatsAppUrl()} className="mt-2 inline-block font-bold underline underline-offset-2">
                  Send your inquiry on WhatsApp
                </a>
              </div>
            ) : null}

            {errorCount ? (
              <p role="alert" className="mt-6 text-sm font-semibold text-red-700">
                Check the highlighted {errorCount === 1 ? 'field' : 'fields'} above.
              </p>
            ) : null}

            {/* On small screens the summary sits below the form, so repeat the total beside the action. */}
            <div className="mt-8 flex items-baseline justify-between gap-4 border-t border-gray-200 pt-5 lg:hidden">
              <span className="text-sm font-semibold text-gray-600">Estimated Total</span>
              <span className="text-xl font-black tabular-nums text-gray-950">{formatPHP(estimatedTotal)}</span>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="primary-button mt-4 w-full lg:mt-8 py-4 text-base disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitting ? 'Sending…' : 'Send Booking Inquiry'}
            </button>
            <p className="mt-3 text-center text-sm leading-6 text-gray-600">
              No payment now. This doesn’t reserve the car yet: our team confirms availability and the final rate with you first.
            </p>
            <p className="mt-3 text-center text-xs leading-5 text-gray-500">
              By sending this inquiry, you agree to our <Link to="/terms" className="underline">Rental Terms</Link> and
              acknowledge our <Link to="/privacy" className="underline">Privacy Policy</Link>.
            </p>
          </form>

          <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-[0_20px_60px_rgba(0,0,0,0.10)]">
              {car?.image_url ? (
                <img
                  src={car.image_url}
                  alt={car.name}
                  className="h-56 w-full object-cover"
                />
              ) : null}

              <div className="p-6">
                <h2 className="text-3xl font-black tracking-tight text-gray-950">
                  {car?.name || 'Selected Car'}
                </h2>

                <div className="mt-4 flex flex-wrap gap-3 text-sm font-semibold text-gray-600">
                  <span>{car?.seats || '-'} Seats</span>
                  <span>{car?.transmission || 'Transmission'}</span>
                  <span>{car?.fuel_type || 'Fuel'}</span>
                </div>

                <div className="my-5 border-t border-gray-200" />

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between gap-4">
                    <span className="text-gray-500">Selected Rate</span>
                    <span className="font-black text-gray-950">
                      {formatPHP(pricing.rate)}
                    </span>
                  </div>

                  {selectedCity ? (
                    <div className="flex justify-between gap-4">
                      <span className="text-gray-500">Pickup City</span>
                      <span className="text-right font-black text-gray-950">{selectedCity.label}</span>
                    </div>
                  ) : null}

                  {pricing.isDynamic ? (
                    <div className="flex justify-between gap-4">
                      <span className="text-gray-500">Rate Area</span>
                      <span className="text-right font-black text-gray-950">
                        {pricing.locationLabel}
                      </span>
                    </div>
                  ) : null}

                  <div className="flex justify-between gap-4">
                    <span className="text-gray-500">Rental Duration</span>
                    <span className="font-black text-gray-950">
                      {pricing.durationLabel}
                      {(tripEstimate?.durationDays || pricing.periods) > 1 ? ` x ${tripEstimate?.durationDays || pricing.periods}` : ''}
                      {tripEstimate?.addHalfDay ? ' + 12 hours' : ''}
                    </span>
                  </div>

                  <div className="flex justify-between gap-4 border-t border-dashed border-gray-200 pt-3">
                    <span className="text-lg font-black text-gray-950">
                      Estimated Total
                    </span>
                    <span className="text-lg font-black text-[var(--brand-dark)]">
                      {formatPHP(estimatedTotal)}
                    </span>
                  </div>
                </div>

                <p className="mt-5 rounded-xl bg-[var(--brand-light)] p-4 text-sm leading-6 text-gray-600">
                  Pricing includes a basic estimate only. Our team will confirm final
                  rates, availability, and options.
                </p>
              </div>
            </div>

            <RentalPolicies />

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-gray-200 bg-white p-5 text-center text-sm font-black text-gray-700 shadow-sm">
                Insured
              </div>

              <div className="rounded-2xl border border-gray-200 bg-white p-5 text-center text-sm font-black text-gray-700 shadow-sm">
                24/7 Support
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}

export default BookingPage
