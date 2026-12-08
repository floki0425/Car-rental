export const formatPHP = (value) =>
  new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    maximumFractionDigits: 0,
  }).format(Number(value || 0))

// Sanity text in [square brackets] is a placeholder for the client to replace; the site treats it as empty.
export const isFilled = (value) => {
  const text = String(value ?? '').trim()
  return Boolean(text) && !text.startsWith('[')
}

export const cx = (...classes) => classes.filter(Boolean).join(' ')

export const getTodayInManila = () => {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Manila',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]))

  return `${values.year}-${values.month}-${values.day}`
}

export const tripDetailFields = [
  'pickup_city',
  'pickup_location',
  'pickup_date',
  'pickup_time',
  'return_date',
  'rental_duration',
  'duration_days',
  'add_half_day',
]

export const cleanTripDetails = (details = {}) =>
  tripDetailFields.reduce((cleaned, field) => {
    const value = String(details[field] || '').trim()
    if (value) cleaned[field] = value
    return cleaned
  }, {})

export const getTripDetailsSearch = (details = {}) => {
  const params = new URLSearchParams()
  const cleanDetails = cleanTripDetails(details)

  tripDetailFields.forEach((field) => {
    if (cleanDetails[field]) params.set(field, cleanDetails[field])
  })

  return params.toString()
}

export const getTripDetailsFromSearch = (search = '') => {
  const params = new URLSearchParams(search)

  return cleanTripDetails({
    pickup_city: params.get('pickup_city'),
    pickup_location: params.get('pickup_location'),
    pickup_date: params.get('pickup_date'),
    pickup_time: params.get('pickup_time'),
    return_date: params.get('return_date'),
    rental_duration: params.get('rental_duration'),
    duration_days: params.get('duration_days'),
    add_half_day: params.get('add_half_day'),
  })
}

export const getTripDetailsFromNavigation = (location) =>
  cleanTripDetails({
    ...(location?.state?.tripDetails || {}),
    ...getTripDetailsFromSearch(location?.search),
  })

