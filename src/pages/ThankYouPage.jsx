import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { getWhatsAppUrl } from '../lib/contact'
import { useSiteContent } from '../lib/siteContent'
import { formatPHP } from '../lib/utils'

const steps = [
  ['Inquiry Review', 'Our team validates your details and selected vehicle requirements.'],
  ['Availability Confirmation', 'We verify the unit, schedule, and rental option for your trip.'],
  ['Final Booking Link', 'You receive the next steps to confirm payment and delivery details.'],
]

const formatDate = (value) => (value
  ? new Intl.DateTimeFormat('en-PH', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(`${value}T00:00:00Z`))
  : '')

const formatTime = (value = '') => {
  const hour = Number(value.slice(0, 2))
  return Number.isFinite(hour) && value ? `${hour % 12 || 12}:00 ${hour >= 12 ? 'PM' : 'AM'}` : ''
}

function InquirySummary({ inquiry }) {
  const [copied, setCopied] = useState(false)
  const rows = [
    ['Car', inquiry.carName],
    ['Pickup', [formatDate(inquiry.pickupDate), formatTime(inquiry.pickupTime)].filter(Boolean).join(' at ')],
    ['Return', formatDate(inquiry.returnDate)],
    ['Pickup city', inquiry.pickupCity],
    ['Pickup address', inquiry.pickupAddress],
  ].filter(([, value]) => value)

  const copyReference = async () => {
    try {
      await navigator.clipboard.writeText(inquiry.reference)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard can be blocked; the code is still visible and selectable.
    }
  }

  return (
    <div className="mx-auto mt-10 max-w-3xl overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-[0_20px_60px_rgba(0,0,0,0.06)]">
      {inquiry.reference ? (
        <div className="flex flex-col gap-4 bg-[var(--brand-light)] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <p className="text-sm font-semibold text-gray-600">Your inquiry reference</p>
            <p className="mt-1 text-2xl font-black tabular-nums tracking-[0.04em] text-[var(--brand-dark)] sm:text-3xl">{inquiry.reference}</p>
            <p className="mt-2 text-sm leading-6 text-gray-600">Mention it when you message or call us, so we can find your request quickly.</p>
          </div>
          <button type="button" onClick={copyReference} className="secondary-button shrink-0" aria-live="polite">
            {copied ? 'Copied' : 'Copy reference'}
          </button>
        </div>
      ) : null}

      <div className="p-6 sm:p-8">
        <h2 className="text-xl font-black text-gray-950">What you sent us</h2>
        <dl className="mt-5 divide-y divide-gray-100 text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr] sm:gap-4">
              <dt className="text-gray-500">{label}</dt>
              <dd className="font-semibold text-gray-950">{value}</dd>
            </div>
          ))}
          {inquiry.estimatedTotal ? (
            <div className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr] sm:gap-4">
              <dt className="text-gray-500">Estimated total</dt>
              <dd className="text-lg font-black tabular-nums text-[var(--brand-dark)]">{formatPHP(inquiry.estimatedTotal)}</dd>
            </div>
          ) : null}
        </dl>
        <p className="mt-4 rounded-xl bg-[var(--brand-light)] p-4 text-sm leading-6 text-gray-600">
          No payment has been taken and the car isn’t reserved yet. Our team will confirm availability and the final rate
          {inquiry.email ? <> by replying to <span className="font-semibold text-gray-950">{inquiry.email}</span></> : null}.
        </p>
      </div>
    </div>
  )
}

function ThankYouPage() {
  const { home } = useSiteContent()
  const inquiry = useLocation().state?.inquiry
  const whatsAppMessage = inquiry?.reference
    ? `Hello Hoppins, I'm following up on my booking inquiry ${inquiry.reference}${inquiry.carName ? ` for the ${inquiry.carName}` : ''}.`
    : ''
  return (
    <section className="bg-gray-50">
      <div className="container-shell py-16 sm:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gray-100 text-gray-800 shadow-[0_0_55px_rgba(0,0,0,0.12)]" aria-hidden="true">
            <svg className="h-14 w-14" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
              <path d="M8 12.5 10.7 15.2 16.5 9.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h1 className="mt-8 text-4xl font-black tracking-tight text-gray-950 sm:text-5xl">Thank You! Your Inquiry is Submitted</h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-8 text-gray-600">
            Our team will review your request and get back to you soon. Your premium rental experience is just around the corner.
          </p>
        </div>

        {inquiry ? <InquirySummary inquiry={inquiry} /> : null}

        <div className="mx-auto mt-8 max-w-3xl rounded-2xl border border-gray-200 bg-white p-6 shadow-[0_20px_60px_rgba(0,0,0,0.06)] sm:p-8">
          <h2 className="text-2xl font-black text-gray-950">What happens next</h2>
          <div className="mt-6 grid gap-6">
            {steps.map(([title, text], index) => (
              <div key={title} className="flex gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-50 text-sm font-black text-[var(--brand-dark)] ring-1 ring-gray-200">{index + 1}</span>
                <span>
                  <span className="block text-lg font-black text-gray-950">{title}</span>
                  <span className="mt-1 block text-sm leading-6 text-gray-600">{text}</span>
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="mx-auto mt-8 grid max-w-3xl gap-4 rounded-2xl bg-[var(--brand-dark)] p-5 text-white shadow-[0_20px_60px_rgba(0,0,0,0.16)] sm:grid-cols-[1fr_auto] sm:items-center sm:p-7">
          <div>
            <h2 className="text-xl font-black">Need a faster response?</h2>
            <p className="mt-1 text-sm leading-6 text-slate-300">
              {inquiry?.reference ? 'Message our booking team on WhatsApp. Your reference is already in the message.' : 'Connect directly with our booking support through WhatsApp.'}
            </p>
          </div>
          <a href={getWhatsAppUrl(whatsAppMessage, home.whatsAppNumber)} target="_blank" rel="noreferrer" className="primary-button">
            Message on WhatsApp
          </a>
        </div>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/cars" className="primary-button">Back to Fleet</Link>
          <Link to="/" className="secondary-button">Back to Home</Link>
        </div>
      </div>
    </section>
  )
}

export default ThankYouPage
