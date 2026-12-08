import { Link } from 'react-router-dom'
import { getWhatsAppUrl } from '../../lib/contact'
import { useSiteContent } from '../../lib/siteContent'
import { isFilled } from '../../lib/utils'

function FinalCtaSection({ title, description }) {
  const { home } = useSiteContent()
  return (
    <section id="concierge" className="scroll-mt-24 bg-white px-4 pb-24 sm:px-6 lg:px-8 lg:pb-28">
      <div className="mx-auto max-w-7xl">
        <div className="overflow-hidden rounded-[30px] bg-[var(--brand-dark)] px-6 py-16 text-center text-white sm:px-10 sm:py-20 lg:px-16">
          <h2 className="text-[clamp(2.25rem,1.6rem+2.4vw,3.75rem)] font-bold tracking-[-0.035em] [text-wrap:balance]">{title || 'Ready to book your ride?'}</h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-slate-200">
            {(isFilled(description) && description) || 'Pick a car and your dates. Our team confirms availability and the final rate with you on WhatsApp before anything is reserved.'}
          </p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/cars"
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-[var(--brand-accent)] px-7 py-3.5 text-sm font-bold text-[var(--brand-dark)] transition-colors hover:bg-orange-300"
            >
              Explore Cars
            </Link>
            <a
              href={getWhatsAppUrl('', home.whatsAppNumber)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/50 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-[var(--brand-dark)]"
            >
              Ask on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

export default FinalCtaSection
