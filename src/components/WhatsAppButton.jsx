import { matchPath, useLocation } from 'react-router-dom'
import { getWhatsAppUrl } from '../lib/contact'
import { useSiteContent } from '../lib/siteContent'

function WhatsAppButton() {
  const { home } = useSiteContent()
  // Car details has a fixed mobile booking bar; sit above it there.
  const aboveBookBar = Boolean(matchPath('/cars/:id', useLocation().pathname))
  return (
    <a
      href={getWhatsAppUrl('', home.whatsAppNumber)}
      target="_blank"
      rel="noreferrer"
      className={`fixed ${aboveBookBar ? 'bottom-24 lg:bottom-5' : 'bottom-4 sm:bottom-5'} right-4 z-50 inline-flex h-12 w-12 items-center sm:right-5 sm:h-14 sm:w-14 justify-center rounded-full bg-[var(--brand-accent)] text-[var(--brand-dark)] shadow-[0_12px_30px_rgba(17,27,47,0.20)] transition hover:-translate-y-1 hover:bg-orange-300`}
      aria-label="Message us on WhatsApp"
    >
      <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M8.6 10.2c.4 1.4 1.7 2.8 3.2 3.2l1.1-1.1c.2-.2.5-.3.8-.2 1 .3 2 .4 3 .4.4 0 .8.4.8.8v1.8c0 .4-.4.8-.8.8A10.7 10.7 0 0 1 6 5.3c0-.4.4-.8.8-.8h1.8c.4 0 .8.4.8.8 0 1 .1 2 .4 3 .1.3 0 .6-.2.8l-1 1.1Z" />
        <path d="M12 21a9 9 0 1 0-7.8-4.5L3 21l4.5-1.2A9 9 0 0 0 12 21Z" />
      </svg>
    </a>
  )
}

export default WhatsAppButton
