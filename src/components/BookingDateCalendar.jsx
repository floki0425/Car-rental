import { useState } from 'react'
import { getTodayInManila } from '../lib/utils'

const toDate = (value) => {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

const toDateString = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

function BookingDateCalendar({ pickupDate, returnDate, reservations, onChange, disabled = false, allowSameDay = false }) {
  const today = getTodayInManila()
  const [month, setMonth] = useState(() => {
    const date = toDate(pickupDate >= today ? pickupDate : today)
    return new Date(date.getFullYear(), date.getMonth(), 1)
  })
  const [selectingReturn, setSelectingReturn] = useState(false)
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1)
  const calendarStart = new Date(month.getFullYear(), month.getMonth(), 1 - firstDay.getDay())
  const days = Array.from({ length: 42 }, (_, index) => {
    const date = new Date(calendarStart)
    date.setDate(calendarStart.getDate() + index)
    return date
  })
  const monthLabel = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(month)
  const previousMonthDisabled = toDateString(month).slice(0, 7) <= today.slice(0, 7)

  const isBlocked = (date) => reservations.some((block) =>
    block.pickup_date <= date && block.return_date >= date)
  const crossesBlock = (endDate) => reservations.some((block) =>
    block.pickup_date <= endDate && block.return_date >= pickupDate)

  const chooseDate = (date) => {
    if (selectingReturn && pickupDate && (date > pickupDate || (allowSameDay && date === pickupDate))) {
      onChange(pickupDate, date)
      setSelectingReturn(false)
    } else {
      onChange(date, '')
      setSelectingReturn(true)
    }
  }

  const moveMonth = (offset) => setMonth((current) =>
    new Date(current.getFullYear(), current.getMonth() + offset, 1))

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <button type="button" onClick={() => moveMonth(-1)} disabled={previousMonthDisabled} aria-label="Previous month" className="min-h-11 min-w-11 rounded-lg border border-gray-200 disabled:cursor-not-allowed disabled:opacity-40">‹</button>
        <h3 className="text-sm font-black text-gray-950">{monthLabel}</h3>
        <button type="button" onClick={() => moveMonth(1)} aria-label="Next month" className="min-h-11 min-w-11 rounded-lg border border-gray-200">›</button>
      </div>
      <p role="status" className="mt-3 text-sm text-gray-600">
        {disabled ? 'Checking live availability.' : selectingReturn ? 'Choose a return date.' : 'Choose a pickup date.'} Booked dates are unavailable.
      </p>
      <div className="mt-4 grid grid-cols-7 text-center text-xs font-bold text-gray-500">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => <span key={day}>{day}</span>)}
      </div>
      <div className="mt-2 grid grid-cols-7 gap-1">
        {days.map((date) => {
          const value = toDateString(date)
          const outsideMonth = date.getMonth() !== month.getMonth()
          const isDisabled = disabled || value < today || isBlocked(value) ||
            (selectingReturn && pickupDate && ((allowSameDay ? value < pickupDate : value <= pickupDate) || crossesBlock(value)))
          const selected = value === pickupDate || value === returnDate
          return (
            <button
              key={value}
              type="button"
              disabled={isDisabled}
              onClick={() => chooseDate(value)}
              aria-label={new Intl.DateTimeFormat('en-US', { dateStyle: 'full' }).format(date)}
              aria-pressed={selected}
              className={`aspect-square min-h-10 rounded-lg text-sm font-bold transition sm:min-h-11 ${selected ? 'bg-[var(--brand-dark)] text-white' : 'text-gray-800 hover:bg-orange-50'} ${outsideMonth ? 'opacity-50' : ''} disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400 disabled:opacity-60`}
            >
              {date.getDate()}
            </button>
          )
        })}
      </div>
      <div className="mt-4 grid gap-2 text-sm text-gray-700 sm:grid-cols-2">
        <p><span className="font-bold">Pickup:</span> {pickupDate || 'Select a date'}</p>
        <p><span className="font-bold">Return:</span> {returnDate || 'Select a date'}</p>
      </div>
    </div>
  )
}

export default BookingDateCalendar
