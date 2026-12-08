import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import {
  DEFAULT_PICKUP_LOCATION,
  DEFAULT_RENTAL_DURATION,
  PICKUP_CITY_GROUPS,
  PICKUP_LOCATION_VALUES,
  getPickupCity,
  normalizePickupLocation,
  normalizeRentalDuration,
} from '../../lib/pricing'
import { cleanTripDetails, getTodayInManila, getTripDetailsSearch } from '../../lib/utils'
import LandingIcon from './LandingIcon'

const pickupTimes = [
  '08:00',
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
]

const timeWheelOptionHeight = 44

const formatLocalDate = (date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

const getLocalDateString = (daysToAdd = 0) => {
  const [year, month, day] = getTodayInManila().split('-').map(Number)
  const date = new Date(year, month - 1, day)
  date.setDate(date.getDate() + daysToAdd)

  return formatLocalDate(date)
}

const getLocalDateAfter = (dateString, daysToAdd = 1) => {
  const [year, month, day] = String(dateString || '')
    .split('-')
    .map(Number)
  const date = new Date(year, month - 1, day)

  if (Number.isNaN(date.getTime())) {
    return getLocalDateString(daysToAdd)
  }

  date.setDate(date.getDate() + daysToAdd)

  return formatLocalDate(date)
}

const hasTripDetail = (details, field) =>
  Object.prototype.hasOwnProperty.call(details, field)

const parseLocalDateString = (dateString) => {
  const [year, month, day] = String(dateString || '')
    .split('-')
    .map(Number)
  const date = new Date(year, month - 1, day)

  return Number.isNaN(date.getTime()) ? new Date() : date
}

const compareLocalDateStrings = (firstDate, secondDate) =>
  parseLocalDateString(firstDate).getTime() -
  parseLocalDateString(secondDate).getTime()

const getDurationDaysFromReturnDate = (pickupDate, returnDate) => {
  const dayInMs = 24 * 60 * 60 * 1000
  const durationDays = Math.round(
    (parseLocalDateString(returnDate).getTime() -
      parseLocalDateString(pickupDate).getTime()) /
      dayInMs,
  )

  return Math.max(1, durationDays)
}

const normalizeDurationDays = (durationDays) => {
  const numericDuration = Number(durationDays || 1)

  return Number.isFinite(numericDuration) ? Math.max(1, numericDuration) : 1
}

const normalizeAddHalfDay = (value) =>
  value === true || String(value).trim().toLowerCase() === 'true' || value === '1'

const formatDateLabel = (dateString) =>
  new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(parseLocalDateString(dateString))

const formatTimeLabel = (time) => {
  const [hour, minute] = time.split(':').map(Number)
  const date = new Date()
  date.setHours(hour, minute, 0, 0)

  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

const getDateTimeFromDateAndTime = (dateString, time) => {
  const [hour, minute] = String(time || '09:00')
    .split(':')
    .map(Number)
  const date = parseLocalDateString(dateString)

  date.setHours(
    Number.isNaN(hour) ? 9 : hour,
    Number.isNaN(minute) ? 0 : minute,
    0,
    0,
  )

  return date
}

const getComputedReturnDateTime = (
  pickupDate,
  pickupTime,
  durationDays,
  addHalfDay,
) => {
  const returnDateTime = getDateTimeFromDateAndTime(pickupDate, pickupTime)

  returnDateTime.setDate(
    returnDateTime.getDate() + Math.max(1, durationDays),
  )

  if (addHalfDay) {
    returnDateTime.setHours(returnDateTime.getHours() + 12)
  }

  return returnDateTime
}

const formatReturnDateTimeLabel = (date) => {
  const dateLabel = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
  const timeLabel = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)

  return `${dateLabel} at ${timeLabel}`
}

const getCalendarDays = (monthDate) => {
  const year = monthDate.getFullYear()
  const month = monthDate.getMonth()
  const firstDay = new Date(year, month, 1)
  const calendarStart = new Date(year, month, 1 - firstDay.getDay())

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(calendarStart)
    date.setDate(calendarStart.getDate() + index)

    return date
  })
}

function ModalLayer({ children, onCancel, labelledBy, className = '' }) {
  const dialogRef = useRef(null)
  const onCancelRef = useRef(onCancel)

  useEffect(() => {
    onCancelRef.current = onCancel
  }, [onCancel])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return undefined

    const handleClose = () => onCancelRef.current()
    dialog.addEventListener('close', handleClose)
    if (!dialog.open) dialog.showModal()

    return () => {
      dialog.removeEventListener('close', handleClose)
    }
  }, [])

  if (typeof document === 'undefined') {
    return children
  }

  return createPortal(
    <dialog
      ref={dialogRef}
      aria-labelledby={labelledBy}
      closedby="any"
      className={`m-auto max-h-[85dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-2xl border-0 bg-white p-0 shadow-2xl ${className}`}
    >
      {children}
    </dialog>,
    document.body,
  )
}

function FieldChevron() {
  return (
    <svg
      className="h-4 w-4 shrink-0 text-gray-700"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

function PickupDateField({ value, pickupTime, onOpen }) {
  return (
    <label className="grid gap-3">
      <span className="text-xs font-semibold text-slate-600">
        Pickup Date
      </span>

      <button
        type="button"
        onClick={onOpen}
        className="flex min-h-14 items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 text-left transition-colors hover:border-slate-400 focus-visible:outline-[var(--brand-accent)]"
      >
        <LandingIcon name="calendar" className="h-5 w-5 shrink-0 text-gray-700" />
        <span className="min-w-0 flex-1 truncate text-sm font-semibold text-gray-900">
          {formatDateLabel(value)} · {formatTimeLabel(pickupTime)}
        </span>
        <FieldChevron />
      </button>

      <input type="hidden" name="pickup_date" value={value} readOnly />
    </label>
  )
}

function ReturnDateField({ value, durationDays, addHalfDay, onOpen }) {
  return (
    <label className="grid gap-3">
      <span className="text-xs font-semibold text-slate-600">
        Rental Duration
      </span>

      <button
        type="button"
        onClick={onOpen}
        className="flex min-h-14 items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 text-left transition-colors hover:border-slate-400 focus-visible:outline-[var(--brand-accent)]"
      >
        <LandingIcon name="calendar" className="h-5 w-5 shrink-0 text-gray-700" />
        <span className="min-w-0 flex-1 text-sm font-semibold text-gray-900">
          {durationDays} {durationDays === 1 ? 'day' : 'days'}{addHalfDay ? ' + 12 hours' : ''}
        </span>
        <FieldChevron />
      </button>

      <input type="hidden" name="return_date" value={value} readOnly />
    </label>
  )
}

function PickupLocationField({ value, onChange }) {
  return (
    <label className="grid gap-3">
      <span className="text-xs font-semibold text-slate-600">
        Pickup City
      </span>

      <span className="flex min-h-14 items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 transition-colors focus-within:border-orange-600 focus-within:ring-2 focus-within:ring-orange-200">
        <LandingIcon name="location" className="h-5 w-5 shrink-0 text-gray-700" />

        <select
          name="pickup_city"
          value={value || ''}
          onChange={onChange}
          className="min-w-0 flex-1 appearance-none bg-transparent text-sm font-semibold text-gray-900 outline-none"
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

        <FieldChevron />
      </span>
    </label>
  )
}

function PickupTimeWheel({ value, onChange }) {
  const wheelRef = useRef(null)
  const scrollTimerRef = useRef(null)
  const selectedIndex = Math.max(0, pickupTimes.indexOf(value))

  useEffect(() => {
    wheelRef.current?.scrollTo({
      top: selectedIndex * timeWheelOptionHeight,
      behavior: 'auto',
    })
  }, [selectedIndex])

  useEffect(
    () => () => {
      if (scrollTimerRef.current) {
        clearTimeout(scrollTimerRef.current)
      }
    },
    [],
  )

  const handleScroll = () => {
    if (scrollTimerRef.current) {
      clearTimeout(scrollTimerRef.current)
    }

    scrollTimerRef.current = setTimeout(() => {
      const wheel = wheelRef.current

      if (!wheel) return

      const nextIndex = Math.min(
        pickupTimes.length - 1,
        Math.max(0, Math.round(wheel.scrollTop / timeWheelOptionHeight)),
      )
      const nextTime = pickupTimes[nextIndex]

      if (nextTime && nextTime !== value) {
        onChange(nextTime)
      }

      wheel.scrollTo({
        top: nextIndex * timeWheelOptionHeight,
        behavior: 'smooth',
      })
    }, 120)
  }

  return (
    <div className="relative mx-auto mt-3 w-full max-w-xs">
      <div
        className="pointer-events-none absolute inset-x-0 top-1/2 z-10 h-11 -translate-y-1/2 rounded-md border-y border-gray-200 bg-gray-50/80"
        aria-hidden="true"
      />
      <div
        ref={wheelRef}
        onScroll={handleScroll}
        className="relative h-52 snap-y snap-mandatory overflow-y-auto overscroll-contain py-[82px] scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-label="Pickup time"
      >
        {pickupTimes.map((time, index) => {
          const isSelected = time === value
          const distanceFromSelected = Math.abs(index - selectedIndex)

          return (
            <button
              key={time}
              type="button"
              onClick={() => onChange(time)}
              className={[
                'relative z-20 flex h-11 w-full snap-center items-center justify-center rounded-md text-center transition',
                isSelected
                  ? 'text-lg font-black text-gray-900'
                  : distanceFromSelected === 1
                    ? 'text-base font-bold text-gray-500'
                    : 'text-sm font-semibold text-gray-300',
              ].join(' ')}
            >
              {formatTimeLabel(time)}
            </button>
          )
        })}
      </div>
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-gray-100/90 to-transparent"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-gray-100/90 to-transparent"
        aria-hidden="true"
      />
    </div>
  )
}

function PickupDatePicker({
  draftDate,
  onCancel,
  onConfirm,
  onSelectDate,
  pickupTime,
  setPickupTime,
  setVisibleMonth,
  visibleMonth,
}) {
  const calendarDays = useMemo(() => getCalendarDays(visibleMonth), [visibleMonth])
  const today = getLocalDateString()
  const currentMonth = parseLocalDateString(today)
  const isPreviousMonthDisabled =
    visibleMonth.getFullYear() < currentMonth.getFullYear() ||
    (visibleMonth.getFullYear() === currentMonth.getFullYear() &&
      visibleMonth.getMonth() <= currentMonth.getMonth())
  const monthLabel = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
  }).format(visibleMonth)
  const selectedDate = parseLocalDateString(draftDate)
  const selectedYear = selectedDate.getFullYear()
  const selectedDayLabel = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(selectedDate)

  const changeMonth = (offset) => {
    setVisibleMonth((currentMonth) => {
      const nextMonth = new Date(currentMonth)
      nextMonth.setMonth(currentMonth.getMonth() + offset)

      return nextMonth
    })
  }

  return (
    <ModalLayer onCancel={onCancel} labelledBy="pickup-date-picker-title" className="max-w-4xl">
          <div className="grid grid-cols-1 md:grid-cols-[1.15fr_0.85fr]">
            <div className="border-b border-gray-200 p-4 sm:p-5 md:border-r md:border-b-0">
              <div className="rounded-lg bg-gray-900 px-4 py-3 text-white">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h1
                      id="pickup-date-picker-title"
                      className="text-lg font-black tracking-tight"
                    >
                      Select Pickup Date
                    </h1>
                    <p className="mt-1 text-xs font-bold uppercase tracking-[0.18em] text-gray-300">
                      {selectedYear}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onCancel}
                    autoFocus
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-white/20 text-base font-black text-white transition hover:bg-white hover:text-gray-900"
                    aria-label="Close pickup date picker"
                  >
                    x
                  </button>
                </div>

                <p className="mt-3 text-2xl font-black tracking-tight">
                  {selectedDayLabel}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-b border-gray-200 pb-3">
                <button
                  type="button"
                  onClick={() => changeMonth(-1)}
                  disabled={isPreviousMonthDisabled}
                  className="flex h-9 w-9 items-center justify-center rounded-md border border-gray-200 text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Show previous month"
                >
                  <span aria-hidden="true">&lt;</span>
                </button>
                <p className="text-sm font-black uppercase tracking-[0.18em] text-gray-800">
                  {monthLabel}
                </p>
                <button
                  type="button"
                  onClick={() => changeMonth(1)}
                  className="flex h-9 w-9 items-center justify-center rounded-md border border-gray-200 text-gray-700 transition hover:bg-gray-100"
                  aria-label="Show next month"
                >
                  <span aria-hidden="true">&gt;</span>
                </button>
              </div>

              <div className="mt-3 grid grid-cols-7 text-center text-[0.64rem] font-black uppercase tracking-[0.12em] text-gray-500">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((dayName) => (
                  <span key={dayName}>{dayName}</span>
                ))}
              </div>

              <div className="mt-2 grid grid-cols-7 gap-1 rounded-lg border border-gray-200 bg-white p-1">
                {calendarDays.map((date) => {
                  const dateString = formatLocalDate(date)
                  const isCurrentMonth = date.getMonth() === visibleMonth.getMonth()
                  const isSelected = dateString === draftDate
                  const isPastDate = dateString < today

                  return (
                    <button
                      key={dateString}
                      type="button"
                      disabled={isPastDate}
                      onClick={() => onSelectDate(dateString)}
                      className={[
                        'flex aspect-square items-center justify-center rounded-md border border-gray-100 text-xs font-bold transition sm:text-sm disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-300',
                        isSelected
                          ? 'bg-gray-900 text-white'
                          : 'bg-white text-gray-700 hover:bg-gray-100',
                        !isCurrentMonth && !isSelected ? 'text-gray-300' : '',
                      ].join(' ')}
                      aria-label={new Intl.DateTimeFormat('en-US', { dateStyle: 'full' }).format(date)}
                    >
                      {date.getDate()}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="flex flex-col p-4 sm:p-5">
              <div className="rounded-lg border border-gray-200 bg-gray-100/90 p-4">
                <p className="text-[0.68rem] font-black uppercase tracking-[0.2em] text-gray-500">
                  Pickup Time
                </p>
                <PickupTimeWheel value={pickupTime} onChange={setPickupTime} />
              </div>

              <div className="mt-4 flex flex-col gap-3 sm:flex-row md:mt-auto md:pt-4">
                <button
                  type="button"
                  onClick={onCancel}
                  className="inline-flex h-11 flex-1 items-center justify-center rounded-md border border-gray-200 bg-white px-5 text-sm font-black text-gray-800 transition hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={onConfirm}
                  className="inline-flex h-11 flex-1 items-center justify-center rounded-md bg-gray-900 px-5 text-sm font-black text-white transition hover:bg-gray-700"
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
    </ModalLayer>
  )
}

function DurationPicker({
  addHalfDay,
  durationDays,
  onCancel,
  onConfirm,
  pickupDate,
  pickupLocation,
  pickupTime,
  setAddHalfDay,
  setDurationDays,
}) {
  const isAnyPointOfLuzon =
    normalizePickupLocation(pickupLocation) ===
    PICKUP_LOCATION_VALUES.anyPointLuzon
  const effectiveAddHalfDay = isAnyPointOfLuzon ? false : addHalfDay
  const computedReturnDateTime = getComputedReturnDateTime(
    pickupDate,
    pickupTime,
    durationDays,
    effectiveAddHalfDay,
  )
  const durationLabel = `${durationDays} ${
    durationDays === 1 ? 'DAY' : 'DAYS'
  }`

  useEffect(() => {
    if (isAnyPointOfLuzon && addHalfDay) {
      setAddHalfDay(false)
    }
  }, [addHalfDay, isAnyPointOfLuzon, setAddHalfDay])

  const decreaseDuration = () => {
    setDurationDays((currentDuration) => Math.max(1, currentDuration - 1))
  }

  const increaseDuration = () => {
    setDurationDays((currentDuration) => currentDuration + 1)
  }

  return (
    <ModalLayer onCancel={onCancel} labelledBy="duration-picker-title" className="max-w-2xl">
        <div className="border-b border-gray-200 px-5 py-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1
                id="duration-picker-title"
                className="text-lg font-black tracking-tight text-gray-900"
              >
                Set Duration
              </h1>
              <p className="mt-1 text-sm leading-6 text-gray-500">
                Please set how many days would you like to rent the vehicle?
              </p>
            </div>
            <button
              type="button"
              onClick={onCancel}
              autoFocus
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-gray-200 text-lg font-black text-gray-700 transition hover:bg-gray-100"
              aria-label="Close duration picker"
            >
              x
            </button>
          </div>
        </div>

        <div className="p-5">
          <div className="rounded-lg border border-gray-300 bg-gray-100/90 p-4">
            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={decreaseDuration}
                disabled={durationDays <= 1}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md border border-gray-300 bg-white text-2xl font-black text-gray-700 transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Decrease rental duration"
              >
                -
              </button>

              <p className="min-w-0 flex-1 text-center text-3xl font-black tracking-tight text-gray-900">
                {durationLabel}
              </p>

              <button
                type="button"
                onClick={increaseDuration}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md border border-gray-300 bg-white text-2xl font-black text-gray-700 transition hover:bg-gray-200"
                aria-label="Increase rental duration"
              >
                +
              </button>
            </div>
          </div>

          <label
            className={[
              'mt-4 flex items-center justify-between gap-4 rounded-md border border-gray-200 bg-white p-4',
              isAnyPointOfLuzon ? 'opacity-60' : '',
            ].join(' ')}
          >
            <span className="text-sm font-bold text-gray-700">
              Add 12 hours to the duration.
            </span>
            <input
              type="checkbox"
              checked={effectiveAddHalfDay}
              disabled={isAnyPointOfLuzon}
              onChange={(event) => {
                if (!isAnyPointOfLuzon) {
                  setAddHalfDay(event.target.checked)
                }
              }}
              className="sr-only"
            />
            <span
              className={[
                'flex h-7 w-12 shrink-0 items-center rounded-md p-1 transition',
                effectiveAddHalfDay
                  ? 'bg-gray-900'
                  : isAnyPointOfLuzon
                    ? 'bg-gray-200'
                    : 'bg-gray-300',
              ].join(' ')}
              aria-hidden="true"
            >
              <span
                className={[
                  'h-5 w-5 rounded-sm bg-white shadow transition',
                  effectiveAddHalfDay ? 'translate-x-5' : 'translate-x-0',
                ].join(' ')}
              />
            </span>
          </label>

          {isAnyPointOfLuzon ? (
            <p className="mt-2 text-sm font-semibold leading-6 text-gray-500">
              Any Point of Luzon is fixed for 24 hours only. Add 12 hours is not available.
            </p>
          ) : null}

          <div className="my-5 border-t border-gray-200" />

          <div>
            <p className="text-[0.68rem] font-black uppercase tracking-[0.2em] text-gray-500">
              You return on
            </p>
            <p className="mt-3 text-2xl font-black leading-tight text-gray-900">
              {formatReturnDateTimeLabel(computedReturnDateTime)}
            </p>
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex h-11 items-center justify-center rounded-md border border-gray-200 bg-white px-5 text-sm font-black text-gray-800 transition hover:bg-gray-100"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="inline-flex h-11 items-center justify-center rounded-md bg-gray-900 px-5 text-sm font-black text-white transition hover:bg-gray-700"
            >
              Confirm
            </button>
          </div>
        </div>
    </ModalLayer>
  )
}

function PlanRentalSection({ tripDetails, setTripDetails }) {
  const navigate = useNavigate()
  const [isPickupPickerOpen, setIsPickupPickerOpen] = useState(false)
  const [isReturnPickerOpen, setIsReturnPickerOpen] = useState(false)
  const [draftPickupDate, setDraftPickupDate] = useState('')
  const [draftDurationDays, setDraftDurationDays] = useState(1)
  const [addHalfDay, setAddHalfDay] = useState(false)
  const [pickupTime, setPickupTime] = useState(() => tripDetails?.pickup_time || '09:00')
  const [draftPickupTime, setDraftPickupTime] = useState('09:00')
  const [visibleMonth, setVisibleMonth] = useState(() =>
    parseLocalDateString(getLocalDateString(0)),
  )

  const effectiveTripDetails = useMemo(() => {
    const details = tripDetails || {}
    const requestedPickupDate = hasTripDetail(details, 'pickup_date') && details.pickup_date
      ? details.pickup_date
      : getLocalDateString(0)
    const pickupDate =
      requestedPickupDate < getLocalDateString(0)
        ? getLocalDateString(0)
        : requestedPickupDate
    const pickupLocation = normalizePickupLocation(
      hasTripDetail(details, 'pickup_location')
        ? details.pickup_location
        : DEFAULT_PICKUP_LOCATION,
    )
    const rentalDuration = normalizeRentalDuration(
      hasTripDetail(details, 'rental_duration')
        ? details.rental_duration
        : DEFAULT_RENTAL_DURATION,
      pickupLocation,
    )
    const requestedReturnDate =
      hasTripDetail(details, 'return_date') && details.return_date
        ? details.return_date
        : getLocalDateAfter(pickupDate, 1)
    const returnDate =
      compareLocalDateStrings(requestedReturnDate, pickupDate) <= 0
        ? getLocalDateAfter(pickupDate, 1)
        : requestedReturnDate
    const durationDays = hasTripDetail(details, 'duration_days')
      ? normalizeDurationDays(details.duration_days)
      : getDurationDaysFromReturnDate(pickupDate, returnDate)
    const addHalfDay =
      pickupLocation === PICKUP_LOCATION_VALUES.anyPointLuzon
        ? false
        : hasTripDetail(details, 'add_half_day') &&
          normalizeAddHalfDay(details.add_half_day)

    return {
      ...details,
      pickup_location: pickupLocation,
      pickup_date: pickupDate,
      rental_duration: rentalDuration,
      duration_days: durationDays,
      add_half_day: addHalfDay,
      return_date: returnDate,
    }
  }, [tripDetails])

  const cleanDetails = useMemo(
    () => cleanTripDetails({ ...effectiveTripDetails, pickup_time: pickupTime }),
    [effectiveTripDetails, pickupTime],
  )
  const tripSearch = useMemo(
    () => getTripDetailsSearch({ ...effectiveTripDetails, pickup_time: pickupTime }),
    [effectiveTripDetails, pickupTime],
  )
  const tripState = useMemo(() => ({ tripDetails: cleanDetails }), [cleanDetails])

  const openPickupPicker = () => {
    const requestedPickupDate = effectiveTripDetails.pickup_date || getLocalDateString(0)
    const pickupDate =
      requestedPickupDate < getLocalDateString(0)
        ? getLocalDateString(0)
        : requestedPickupDate

    setIsReturnPickerOpen(false)
    setDraftPickupDate(pickupDate)
    setDraftPickupTime(pickupTime)
    setVisibleMonth(parseLocalDateString(pickupDate))
    setIsPickupPickerOpen(true)
  }

  const openReturnPicker = () => {
    const pickupDate = effectiveTripDetails.pickup_date || getLocalDateString(0)
    const returnDate =
      effectiveTripDetails.return_date || getLocalDateAfter(pickupDate, 1)

    setIsPickupPickerOpen(false)
    setDraftDurationDays(
      normalizeDurationDays(effectiveTripDetails.duration_days) ||
        getDurationDaysFromReturnDate(pickupDate, returnDate),
    )
    setAddHalfDay(
      effectiveTripDetails.pickup_location === PICKUP_LOCATION_VALUES.anyPointLuzon
        ? false
        : normalizeAddHalfDay(effectiveTripDetails.add_half_day),
    )
    setIsReturnPickerOpen(true)
  }

  const confirmPickupDate = () => {
    const requestedPickupDate = draftPickupDate || getLocalDateString(0)
    const pickupDate =
      requestedPickupDate < getLocalDateString(0)
        ? getLocalDateString(0)
        : requestedPickupDate
    const minimumReturnDate = getLocalDateAfter(pickupDate, 1)

    setTripDetails((prev) => {
      const currentDetails = prev || {}
      const pickupLocation = normalizePickupLocation(
        currentDetails.pickup_location || effectiveTripDetails.pickup_location,
      )
      const rentalDuration = normalizeRentalDuration(
        currentDetails.rental_duration || effectiveTripDetails.rental_duration,
        pickupLocation,
      )
      const durationDays = normalizeDurationDays(
        currentDetails.duration_days || effectiveTripDetails.duration_days,
      )
      const safeAddHalfDay =
        pickupLocation === PICKUP_LOCATION_VALUES.anyPointLuzon
          ? false
          : normalizeAddHalfDay(
              hasTripDetail(currentDetails, 'add_half_day')
                ? currentDetails.add_half_day
                : effectiveTripDetails.add_half_day,
            )
      const currentReturnDate =
        currentDetails.return_date || effectiveTripDetails.return_date
      const returnDate =
        !currentReturnDate ||
        compareLocalDateStrings(currentReturnDate, pickupDate) <= 0
          ? minimumReturnDate
          : currentReturnDate

      return {
        ...currentDetails,
        pickup_location: pickupLocation,
        pickup_date: pickupDate,
        pickup_time: draftPickupTime,
        rental_duration: rentalDuration,
        duration_days: durationDays,
        add_half_day: safeAddHalfDay,
        return_date: returnDate,
      }
    })

    setPickupTime(draftPickupTime)
    setIsPickupPickerOpen(false)
  }

  const confirmReturnDate = () => {
    const pickupDate = effectiveTripDetails.pickup_date || getLocalDateString(0)
    const pickupLocation = normalizePickupLocation(
      effectiveTripDetails.pickup_location,
    )
    const rentalDuration = normalizeRentalDuration(
      effectiveTripDetails.rental_duration,
      pickupLocation,
    )
    const isAnyPointOfLuzon =
      pickupLocation === PICKUP_LOCATION_VALUES.anyPointLuzon
    const safeAddHalfDay = isAnyPointOfLuzon ? false : addHalfDay
    const computedReturnDate = formatLocalDate(
      getComputedReturnDateTime(
        pickupDate,
        pickupTime,
        draftDurationDays,
        safeAddHalfDay,
      ),
    )
    const safeReturnDate =
      compareLocalDateStrings(computedReturnDate, pickupDate) <= 0
        ? getLocalDateAfter(pickupDate, 1)
        : computedReturnDate

    setTripDetails((prev) => ({
      ...(prev || {}),
      pickup_location: pickupLocation,
      pickup_date: pickupDate,
      rental_duration: rentalDuration,
      duration_days: normalizeDurationDays(draftDurationDays),
      add_half_day: safeAddHalfDay,
      return_date: safeReturnDate,
    }))

    if (isAnyPointOfLuzon) {
      setAddHalfDay(false)
    }

    setIsReturnPickerOpen(false)
  }

  const handleTripChange = (event) => {
    const { value } = event.target
    // Choosing a city also sets its rate zone; everything else prices from the zone.
    const isCity = event.target.name === 'pickup_city'
    const name = isCity ? 'pickup_location' : event.target.name
    const city = isCity ? getPickupCity(value) : null

    setTripDetails((prev) => {
      const currentDetails = prev || {}
      const nextValue =
        name === 'pickup_location'
          ? city?.zone || normalizePickupLocation(currentDetails.pickup_location)
          : value
      const nextDetails = {
        ...currentDetails,
        [name]: nextValue,
      }
      if (isCity) nextDetails.pickup_city = city?.value || ''

      if (name === 'pickup_location') {
        nextDetails.rental_duration = normalizeRentalDuration(
          nextDetails.rental_duration || DEFAULT_RENTAL_DURATION,
          nextValue,
        )

        if (nextValue === PICKUP_LOCATION_VALUES.anyPointLuzon) {
          nextDetails.add_half_day = false
          setAddHalfDay(false)
        }
      }

      return nextDetails
    })
  }

  const handleTripSearch = (event) => {
    event.preventDefault()

    navigate(
      {
        pathname: '/',
        search: tripSearch ? `?${tripSearch}` : '',
        hash: '#popular-cars',
      },
      { state: tripState },
    )

    window.requestAnimationFrame(() => {
      document
        .getElementById('popular-cars')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  return (
    <section
      id="plan-rental"
      className="relative z-20 w-full scroll-mt-28 px-0 py-0 text-gray-900"
    >
      <div className="mx-auto w-full max-w-6xl rounded-[24px] bg-white px-5 py-6 shadow-[0_18px_50px_rgba(5,13,31,0.16)] sm:px-7 sm:py-7 lg:px-8">
        <form
          onSubmit={handleTripSearch}
          className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-[1.1fr_1.2fr_0.9fr_auto] lg:items-end lg:justify-center"
        >
          <PickupLocationField
            value={effectiveTripDetails.pickup_city}
            onChange={handleTripChange}
          />

          <PickupDateField
            value={effectiveTripDetails.pickup_date}
            pickupTime={pickupTime}
            onOpen={openPickupPicker}
          />

          <ReturnDateField
            value={effectiveTripDetails.return_date}
            durationDays={effectiveTripDetails.duration_days}
            addHalfDay={effectiveTripDetails.add_half_day}
            onOpen={openReturnPicker}
          />

          <button
            type="submit"
            className="inline-flex min-h-14 w-full items-center justify-center gap-2.5 rounded-full bg-[var(--brand-accent)] px-7 text-sm font-bold text-[var(--brand-dark)] transition-colors hover:bg-orange-300 md:col-span-2 lg:col-span-1 lg:w-auto lg:min-w-[170px]"
          >
            <LandingIcon name="search" className="h-4 w-4 shrink-0" />
            <span className="whitespace-nowrap">Explore Cars</span>
          </button>
        </form>
      </div>

      {isPickupPickerOpen ? (
        <PickupDatePicker
          draftDate={draftPickupDate}
          onCancel={() => setIsPickupPickerOpen(false)}
          onConfirm={confirmPickupDate}
          onSelectDate={setDraftPickupDate}
          pickupTime={draftPickupTime}
          setPickupTime={setDraftPickupTime}
          setVisibleMonth={setVisibleMonth}
          visibleMonth={visibleMonth}
        />
      ) : null}

      {isReturnPickerOpen ? (
        <DurationPicker
          addHalfDay={addHalfDay}
          durationDays={draftDurationDays}
          onCancel={() => setIsReturnPickerOpen(false)}
          onConfirm={confirmReturnDate}
          pickupDate={effectiveTripDetails.pickup_date}
          pickupLocation={effectiveTripDetails.pickup_location}
          pickupTime={pickupTime}
          setAddHalfDay={setAddHalfDay}
          setDurationDays={setDraftDurationDays}
        />
      ) : null}
    </section>
  )
}

export default PlanRentalSection
