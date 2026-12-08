import { Link } from 'react-router-dom'
import { useSiteContent } from '../lib/siteContent'
import { getWhatsAppUrl } from '../lib/contact'
import { isFilled } from '../lib/utils'

const essentials = [
  {
    number: '01',
    title: 'Government ID',
    description: 'Have a valid government ID ready for the rental review.',
  },
  {
    number: '02',
    title: 'Driver’s license',
    description: 'A valid driver’s license is required for a self-drive rental.',
  },
  {
    number: '03',
    title: 'Security deposit',
    description: 'A refundable security deposit is required. Our team will confirm the amount and return details for your trip.',
  },
]

function RequirementsPage() {
  const { home } = useSiteContent()

  return (
    <div className="bg-white text-[var(--brand-dark)]">
      <section className="px-4 pb-16 pt-16 sm:px-6 sm:pb-20 sm:pt-20 lg:px-8 lg:pt-24">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.7fr)] lg:items-end">
          <div>
            <h1 className="max-w-[13ch] text-[clamp(2.7rem,2rem+3vw,5rem)] font-bold leading-[1.05] tracking-[-0.04em] [text-wrap:balance]">
              Ready for the road.
            </h1>
            <p className="mt-6 max-w-[58ch] text-base leading-8 text-slate-600 sm:text-lg">
              Here is what to prepare for a Hoppins self-drive rental. Send your trip details first; our team will confirm availability, pricing, and the next steps.
            </p>
          </div>
          <div className="border-t border-slate-200 pt-6 lg:border-l lg:border-t-0 lg:pb-2 lg:pl-10 lg:pt-0">
            <p className="text-sm font-semibold text-[var(--brand-accent-ink)]">Before you inquire</p>
            <p className="mt-3 max-w-[34ch] text-lg leading-8 text-slate-700">
              Choose your vehicle, pickup date, rental duration, and location. We will review the details before confirming the rental.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-[var(--brand-light)] px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24" aria-labelledby="requirements-heading">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <h2 id="requirements-heading" className="text-3xl font-bold tracking-[-0.035em] sm:text-4xl">What to have ready</h2>
            <p className="mt-4 text-base leading-7 text-slate-600">These are the essentials listed for a rental inquiry.</p>
          </div>
          <div className="mt-10 border-t border-slate-300">
            {essentials.map((item) => (
              <div key={item.number} className="grid gap-3 border-b border-slate-300 py-7 sm:grid-cols-[5rem_minmax(0,0.65fr)_minmax(0,1fr)] sm:gap-6 sm:py-9">
                <span className="text-sm font-semibold tabular-nums text-[var(--brand-accent-ink)]">{item.number}</span>
                <h3 className="text-xl font-semibold tracking-tight sm:text-2xl">{item.title}</h3>
                <p className="max-w-[58ch] text-sm leading-7 text-slate-600 sm:text-base">
                  {item.title === 'Security deposit' && isFilled(home.rentalPolicies?.securityDeposit)
                    ? `A refundable security deposit is required: ${home.rentalPolicies.securityDeposit.replace(/\.$/, '')}.`
                    : item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24" aria-labelledby="next-steps-heading">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] lg:gap-20">
          <div>
            <h2 id="next-steps-heading" className="max-w-[15ch] text-3xl font-bold tracking-[-0.035em] sm:text-4xl">From inquiry to pickup</h2>
            <p className="mt-5 max-w-[48ch] text-base leading-8 text-slate-600">
              Submitting an inquiry starts the conversation. Your vehicle and trip are confirmed after our team reviews the details with you.
            </p>
          </div>
          <ol className="space-y-8 border-l border-slate-200 pl-6 sm:pl-8">
            <li>
              <h3 className="text-lg font-semibold">Choose your trip</h3>
              <p className="mt-2 text-sm leading-7 text-slate-600">Browse the fleet and select your dates, duration, and pickup location.</p>
            </li>
            <li>
              <h3 className="text-lg font-semibold">Send an inquiry</h3>
              <p className="mt-2 text-sm leading-7 text-slate-600">Share your contact details and any special requests through the booking form.</p>
            </li>
            <li>
              <h3 className="text-lg font-semibold">Confirm the details</h3>
              <p className="mt-2 text-sm leading-7 text-slate-600">Our team will confirm availability, final pricing, and deposit details before pickup.</p>
            </li>
          </ol>
        </div>
      </section>

      <section className="bg-[var(--brand-dark)] px-4 py-16 text-white sm:px-6 sm:py-20 lg:px-8" aria-labelledby="requirements-cta-heading">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 id="requirements-cta-heading" className="text-3xl font-bold tracking-[-0.035em] sm:text-4xl">Have your plans in mind?</h2>
            <p className="mt-4 max-w-[52ch] text-base leading-7 text-slate-300">Explore available cars or ask us about a requirement before sending your inquiry.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link to="/cars" className="inline-flex min-h-12 items-center justify-center rounded-full bg-[var(--brand-accent)] px-6 text-sm font-bold text-[var(--brand-dark)] transition-colors hover:bg-orange-300">Browse vehicles</Link>
            <a href={getWhatsAppUrl('', home.whatsAppNumber)} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/30 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/10">Ask on WhatsApp</a>
          </div>
        </div>
      </section>
    </div>
  )
}

export default RequirementsPage
