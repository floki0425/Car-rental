import { Link } from 'react-router-dom'
import LandingIcon from '../components/landing/LandingIcon'
import { heroImage, services } from '../data/landingPageData'
import { useSiteContent } from '../lib/siteContent'

function ServicesPage() {
  const { home } = useSiteContent()
  const serviceItems = home.services?.length ? home.services : services
  const serviceImage = home.heroImage || heroImage

  return (
    <div className="bg-white text-[var(--brand-dark)]">
      <section className="px-4 pb-16 pt-16 sm:px-6 sm:pb-20 sm:pt-20 lg:px-8 lg:pt-24">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-center lg:gap-16">
          <div>
            <h1 className="max-w-[12ch] text-[clamp(2.7rem,2rem+3vw,5rem)] font-bold leading-[1.05] tracking-[-0.04em] [text-wrap:balance]">
              Drive on your terms.
            </h1>
            <p className="mt-6 max-w-[52ch] text-base leading-8 text-slate-600 sm:text-lg">
              Choose a self-drive rental for everyday plans, family travel, or time away. Hoppins helps you arrange the vehicle, trip details, and pickup that fit your schedule.
            </p>
            <Link
              to="/cars"
              className="mt-8 inline-flex min-h-12 items-center justify-center rounded-full bg-[var(--brand-accent)] px-6 text-sm font-bold text-[var(--brand-dark)] transition-colors hover:bg-orange-300"
            >
              Explore vehicles
            </Link>
          </div>
          <img
            src={serviceImage}
            alt="Hoppins rental vehicle"
            className="h-[320px] w-full rounded-[28px] object-cover object-[58%_center] shadow-[0_24px_60px_rgba(17,27,47,0.12)] sm:h-[440px] lg:h-[560px]"
            loading="eager"
          />
        </div>
      </section>

      <section className="bg-[var(--brand-light)] px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24" aria-labelledby="services-heading">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] lg:gap-16">
            <h2 id="services-heading" className="max-w-[15ch] text-3xl font-bold tracking-[-0.035em] sm:text-4xl">
              {home.servicesTitle || 'Simple rental options, handled with care'}
            </h2>
            <p className="max-w-[58ch] text-base leading-8 text-slate-600">
              {home.servicesText || 'Choose the service that fits your trip. We keep the process clear, prepared, and easy from inquiry to pickup.'}
            </p>
          </div>

          <div className="mt-14 border-t border-slate-300">
            {serviceItems.map((service, index) => (
              <article
                key={service.title}
                className="grid gap-4 border-b border-slate-300 py-8 sm:grid-cols-[4rem_minmax(0,0.75fr)_minmax(0,1fr)] sm:gap-8 sm:py-10"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[var(--brand-accent-ink)]">
                  <LandingIcon name={service.icon} className="h-5 w-5" />
                </span>
                <div>
                  <span className="text-xs font-semibold tabular-nums text-[var(--brand-accent-ink)]">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <h3 className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">{service.title}</h3>
                </div>
                <p className="max-w-[52ch] text-sm leading-7 text-slate-600 sm:pt-7 sm:text-base">{service.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[var(--brand-dark)] px-4 py-16 text-white sm:px-6 sm:py-20 lg:px-8" aria-labelledby="services-cta-heading">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 id="services-cta-heading" className="text-3xl font-bold tracking-[-0.035em] sm:text-4xl">Find your next drive.</h2>
            <p className="mt-4 max-w-[52ch] text-base leading-7 text-slate-300">
              Explore the fleet, choose your trip details, and send an inquiry when you are ready.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link to="/cars" className="inline-flex min-h-12 items-center justify-center rounded-full bg-[var(--brand-accent)] px-6 text-sm font-bold text-[var(--brand-dark)] transition-colors hover:bg-orange-300">Browse vehicles</Link>
            <Link to="/requirements" className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/30 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/10">Rental requirements</Link>
          </div>
        </div>
      </section>
    </div>
  )
}

export default ServicesPage
