import { Link } from 'react-router-dom'
import { whyImage } from '../data/landingPageData'

const principles = [
  {
    title: 'Comfort in every trip',
    description: 'Choose a vehicle that fits your plans, from everyday travel to family journeys.',
  },
  {
    title: 'Clear rental details',
    description: 'Review the trip, pricing, and requirements with our team before the rental is confirmed.',
  },
  {
    title: 'Help when you need it',
    description: 'Ask about availability, pickup, or a special request while planning your drive.',
  },
]

function AboutPage() {
  return (
    <div className="bg-white text-[var(--brand-dark)]">
      <section className="px-4 pb-16 pt-16 sm:px-6 sm:pb-20 sm:pt-20 lg:px-8 lg:pt-24">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:gap-16">
          <div>
            <h1 className="max-w-[13ch] text-[clamp(2.7rem,2rem+3vw,5rem)] font-bold leading-[1.05] tracking-[-0.04em] [text-wrap:balance]">
              The drive is yours.
            </h1>
            <p className="mt-6 max-w-[52ch] text-base leading-8 text-slate-600 sm:text-lg">
              Hoppins offers self-drive car rentals for business trips, family travel, and the days in between. We make it easier to choose a vehicle and plan a trip around your schedule.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/cars" className="inline-flex min-h-12 items-center justify-center rounded-full bg-[var(--brand-accent)] px-6 text-sm font-bold text-[var(--brand-dark)] transition-colors hover:bg-orange-300">Explore vehicles</Link>
              <Link to="/requirements" className="inline-flex min-h-12 items-center justify-center rounded-full border border-slate-300 px-6 text-sm font-semibold text-[var(--brand-dark)] transition-colors hover:bg-slate-50">Rental requirements</Link>
            </div>
          </div>
          <img
            src={whyImage}
            alt="Interior of the BYD EMAX 7 rental vehicle"
            className="h-[320px] w-full rounded-[28px] object-cover shadow-[0_24px_60px_rgba(17,27,47,0.12)] sm:h-[440px] lg:h-[560px]"
            loading="eager"
          />
        </div>
      </section>

      <section className="bg-[var(--brand-light)] px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24" aria-labelledby="about-approach-heading">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] lg:gap-16">
            <h2 id="about-approach-heading" className="max-w-[14ch] text-3xl font-bold tracking-[-0.035em] sm:text-4xl">A straightforward way to rent.</h2>
            <p className="max-w-[58ch] text-base leading-8 text-slate-600">
              Browse the fleet, choose your trip details, and send an inquiry. We review availability and confirm the final arrangement with you before pickup.
            </p>
          </div>
          <div className="mt-14 grid gap-8 border-t border-slate-300 pt-8 md:grid-cols-3">
            {principles.map((item) => (
              <div key={item.title}>
                <h3 className="text-lg font-semibold">{item.title}</h3>
                <p className="mt-3 max-w-[38ch] text-sm leading-7 text-slate-600">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[var(--brand-dark)] px-4 py-16 text-white sm:px-6 sm:py-20 lg:px-8" aria-labelledby="about-cta-heading">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 id="about-cta-heading" className="text-3xl font-bold tracking-[-0.035em] sm:text-4xl">Find the car for your next trip.</h2>
            <p className="mt-4 max-w-[52ch] text-base leading-7 text-slate-300">See the fleet, then send your dates and pickup details when you are ready.</p>
          </div>
          <Link to="/cars" className="inline-flex min-h-12 items-center justify-center rounded-full bg-[var(--brand-accent)] px-6 text-sm font-bold text-[var(--brand-dark)] transition-colors hover:bg-orange-300">Browse vehicles</Link>
        </div>
      </section>
    </div>
  )
}

export default AboutPage
