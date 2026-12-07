import { useCallback, useEffect, useState } from 'react'
import { useSiteContent } from '../lib/siteContent'
import { supabase } from '../lib/supabase'
import { getTodayInManila } from '../lib/utils'

function BookingAdminPage() {
  const { cars } = useSiteContent()
  const [session, setSession] = useState(null)
  const [isStaff, setIsStaff] = useState(false)
  const [reservations, setReservations] = useState([])
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [carSlug, setCarSlug] = useState('')
  const [pickupDate, setPickupDate] = useState('')
  const [returnDate, setReturnDate] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const loadReservations = useCallback(async () => {
    if (!supabase) return
    const { data, error: queryError } = await supabase
      .from('confirmed_reservations')
      .select('id, car_slug, pickup_date, return_date, status, notes')
      .order('pickup_date', { ascending: false })
    if (queryError) throw queryError
    setReservations(data || [])
  }, [])

  useEffect(() => {
    if (!supabase) return undefined
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: listener } = supabase.auth.onAuthStateChange((_event, currentSession) => setSession(currentSession))
    return () => listener.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!session?.user || !supabase) return undefined
    let active = true
    supabase.from('booking_staff').select('user_id').eq('user_id', session.user.id).maybeSingle()
      .then(({ data, error: membershipError }) => {
        if (!active) return
        if (membershipError) setError(membershipError.message)
        setIsStaff(Boolean(data))
        if (data) loadReservations().catch((loadError) => setError(loadError.message))
      })
    return () => { active = false }
  }, [session, loadReservations])

  const signIn = async (event) => {
    event.preventDefault()
    setError('')
    setBusy(true)
    const { error: loginError } = await supabase.auth.signInWithPassword({ email, password })
    if (loginError) setError(loginError.message)
    setBusy(false)
  }

  const addReservation = async (event) => {
    event.preventDefault()
    setError('')
    if (!carSlug || !pickupDate || !returnDate || returnDate < pickupDate) {
      setError('Select a car and valid pickup and return dates.')
      return
    }
    setBusy(true)
    const { error: insertError } = await supabase.from('confirmed_reservations').insert({
      car_slug: carSlug, pickup_date: pickupDate, return_date: returnDate,
      notes: notes.trim() || null,
    })
    if (insertError) {
      setError(insertError.code === '23P01'
        ? 'That car already has a confirmed booking on these dates.'
        : insertError.message)
    } else {
      setPickupDate('')
      setReturnDate('')
      setNotes('')
      await loadReservations().catch((loadError) => setError(loadError.message))
    }
    setBusy(false)
  }

  const cancelReservation = async (id) => {
    if (!window.confirm('Cancel this confirmed booking and release its dates?')) return
    setError('')
    const { error: updateError } = await supabase.from('confirmed_reservations')
      .update({ status: 'cancelled' }).eq('id', id)
    if (updateError) setError(updateError.message)
    else await loadReservations().catch((loadError) => setError(loadError.message))
  }

  return (
    <section className="container-shell min-h-[70vh] py-12 sm:py-16">
      <p className="section-eyebrow">Private workspace</p>
      <h1 className="mt-3 section-title">Booking calendar</h1>
      <p className="mt-3 max-w-2xl text-gray-600">Add a reservation only after confirming it with the customer. Confirmed dates are blocked on the public site.</p>
      {!supabase ? <p className="mt-8 rounded-xl bg-white p-6">Supabase is not configured for booking management.</p> : null}

      {supabase && !session ? (
        <form onSubmit={signIn} className="mt-8 grid max-w-md gap-4 rounded-xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-black">Staff sign in</h2>
          <label className="grid gap-2 text-sm font-bold">Email<input className="premium-input" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
          <label className="grid gap-2 text-sm font-bold">Password<input className="premium-input" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
          <button className="primary-button" type="submit" disabled={busy}>Sign in</button>
        </form>
      ) : null}

      {session && !isStaff ? <p className="mt-8 rounded-xl bg-white p-6">This account does not have booking staff access.</p> : null}

      {session && isStaff ? (
        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,360px)_1fr]">
          <form onSubmit={addReservation} className="grid content-start gap-4 rounded-xl bg-white p-6 shadow-sm">
            <h2 className="text-xl font-black">Confirm a booking</h2>
            <label className="grid gap-2 text-sm font-bold">Car
              <select className="premium-input" required value={carSlug} onChange={(event) => setCarSlug(event.target.value)}>
                <option value="">Choose a car</option>
                {cars.map((car) => <option key={car.slug} value={car.slug}>{car.name}</option>)}
              </select>
            </label>
            <label className="grid gap-2 text-sm font-bold">Pickup date<input className="premium-input" type="date" min={getTodayInManila()} required value={pickupDate} onChange={(event) => setPickupDate(event.target.value)} /></label>
            <label className="grid gap-2 text-sm font-bold">Return date<input className="premium-input" type="date" min={pickupDate || getTodayInManila()} required value={returnDate} onChange={(event) => setReturnDate(event.target.value)} /></label>
            <label className="grid gap-2 text-sm font-bold">Internal note<textarea className="premium-input" rows="3" value={notes} onChange={(event) => setNotes(event.target.value)} /></label>
            <button className="primary-button" type="submit" disabled={busy}>Block these dates</button>
          </form>
          <section className="rounded-xl bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-black">Reservations</h2>
              <button type="button" className="text-sm font-bold underline" onClick={() => supabase.auth.signOut()}>Sign out</button>
            </div>
            {reservations.length ? (
              <ul className="mt-5 divide-y divide-gray-200">
                {reservations.map((reservation) => (
                  <li key={reservation.id} className="flex flex-wrap items-center justify-between gap-3 py-4 text-sm">
                    <div>
                      <p className="font-black">{cars.find((car) => car.slug === reservation.car_slug)?.name || reservation.car_slug}</p>
                      <p>{reservation.pickup_date} to {reservation.return_date} · {reservation.status}</p>
                      {reservation.notes ? <p className="mt-1 text-gray-500">{reservation.notes}</p> : null}
                    </div>
                    {reservation.status === 'confirmed' ? <button type="button" className="font-bold text-red-700 underline" onClick={() => cancelReservation(reservation.id)}>Cancel booking</button> : null}
                  </li>
                ))}
              </ul>
            ) : <p className="mt-5 text-gray-600">No reservations yet.</p>}
          </section>
        </div>
      ) : null}
      {error ? <p role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</p> : null}
    </section>
  )
}

export default BookingAdminPage
