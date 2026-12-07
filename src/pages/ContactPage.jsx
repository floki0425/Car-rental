import { Link } from 'react-router-dom'
import { getWhatsAppUrl } from '../lib/contact'
import { useSiteContent } from '../lib/siteContent'

function ContactPage() {
  const { home } = useSiteContent()

  const channels = [
    {
      title: 'WhatsApp',
      text: 'The fastest way to ask about a car, dates, or requirements.',
      label: 'Chat on WhatsApp',
      href: getWhatsAppUrl('Hello Hoppins, I have a question about a rental.', home.whatsAppNumber),
      external: true,
    },
    home.contactPhone && {
      title: 'Phone',
      text: home.contactPhone,
      label: 'Call us',
      href: `tel:${home.contactPhone}`,
    },
    home.contactEmail && {
      title: 'Email',
      text: home.contactEmail,
      label: 'Send an email',
      href: `mailto:${home.contactEmail}`,
    },
  ].filter(Boolean)

  return (
    <div className="bg-white text-[var(--brand-dark)]">
      <section className="px-4 pb-14 pt-16 sm:px-6 sm:pt-20 lg:px-8 lg:pt-24">
        <div className="mx-auto max-w-7xl">
          <h1 className="max-w-[14ch] text-[clamp(2.7rem,2rem+3vw,5rem)] font-bold leading-[1.05] tracking-[-0.04em] [text-wrap:balance]">
            Talk to the Hoppins team.
          </h1>
          <p className="mt-6 max-w-[58ch] text-base leading-8 text-slate-600 sm:text-lg">
            Questions about a car, pricing, or requirements? Reach us on the channel that suits you. To request a specific car and dates, send a booking inquiry from the vehicle page.
          </p>
        </div>
      </section>

      <section className="bg-[var(--brand-light)] px-4 py-14 sm:px-6 sm:py-20 lg:px-8" aria-label="Contact channels">
        <div className="mx-auto grid max-w-7xl gap-5 md:grid-cols-3">
          {channels.map((channel) => (
            <div key={channel.title} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
              <h2 className="text-xl font-semibold tracking-tight">{channel.title}</h2>
              <p className="mt-3 flex-1 break-words text-sm leading-7 text-slate-600 sm:text-base">{channel.text}</p>
              <a
                href={channel.href}
                {...(channel.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                className="mt-6 inline-flex min-h-12 items-center justify-center rounded-full bg-[var(--brand-dark)] px-6 text-sm font-bold text-white transition-colors hover:bg-black"
              >
                {channel.label}
              </a>
            </div>
          ))}
        </div>
      </section>

      <section className="px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 border-t border-slate-200 pt-10 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-[-0.035em] sm:text-4xl">Ready to book?</h2>
            <p className="mt-4 max-w-[52ch] text-base leading-7 text-slate-600">Choose a car, pick your dates, and send an inquiry. We will confirm availability and pricing with you.</p>
          </div>
          <Link to="/cars" className="primary-button">Browse vehicles</Link>
        </div>
      </section>
    </div>
  )
}

export default ContactPage
