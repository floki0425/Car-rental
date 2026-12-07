import { Link } from 'react-router-dom'
import LandingIcon from './LandingIcon'

function ServiceCard({ service }) {
  return (
    <article className="group rounded-[24px] bg-white p-7 shadow-[0_10px_28px_rgba(17,27,47,0.05)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_38px_rgba(17,27,47,0.09)]">
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-orange-50 text-[var(--brand-accent-ink)] transition-colors group-hover:bg-[var(--brand-accent)] group-hover:text-[var(--brand-dark)]">
        <LandingIcon name={service.icon} />
      </div>
      <h3 className="mt-6 text-lg font-bold tracking-[-0.02em] text-gray-950">{service.title}</h3>
      <p className="mt-3 text-sm leading-7 text-gray-600">{service.text}</p>
    </article>
  )
}

function ServicesSection({ services, conciergeStandards, title, description }) {
  return (
    <section id="services" className="scroll-mt-28 bg-[var(--brand-light)] px-4 py-24 sm:px-6 lg:px-8 lg:py-28">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-[clamp(2rem,1.5rem+2vw,3.25rem)] font-bold tracking-[-0.035em] text-[var(--brand-dark)] [text-wrap:balance]">{title || 'Simple rental options, handled with care'}</h2>
          <p className="mt-5 text-base leading-7 text-gray-600">
            {description || 'Choose the service that fits your trip. We keep the process clear, prepared, and easy from inquiry to pickup.'}
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service) => <ServiceCard key={service.title} service={service} />)}
        </div>

        <div className="mt-6 flex flex-col gap-5 rounded-[24px] bg-white p-6 shadow-[0_10px_28px_rgba(17,27,47,0.05)] sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div className="flex flex-wrap gap-3">
            {conciergeStandards.map((item) => (
              <span key={item} className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-sm font-medium text-[var(--brand-dark)]">
                <LandingIcon name="check" className="h-4 w-4 text-gray-700" />
                {item}
              </span>
            ))}
          </div>
          <Link
            to="/cars"
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--brand-dark)] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-700"
          >
            View Fleet
          </Link>
        </div>
      </div>
    </section>
  )
}

export default ServicesSection
