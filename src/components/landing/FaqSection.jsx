function FaqSection({ faqs, title, description }) {
  return (
    <section id="faq" className="scroll-mt-24 bg-white px-4 py-24 sm:px-6 lg:px-8 lg:py-28">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
        <div>
          <h2 className="text-[clamp(2rem,1.5rem+2vw,3.25rem)] font-bold tracking-[-0.035em] text-[var(--brand-dark)] [text-wrap:balance]">{title || 'Frequently asked questions'}</h2>
          <p className="mt-5 max-w-md text-base leading-7 text-gray-600">
            {description || 'Quick answers about requirements, booking options, rates, and confirmation steps before you reserve your ride.'}
          </p>
        </div>

        <div className="divide-y divide-slate-200 border-y border-slate-200">
          {faqs.map((faq) => (
            <details
              key={faq.question}
              className="group px-1 py-5"
            >
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold text-gray-950 marker:hidden">
                {faq.question}
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--brand-light)] text-[var(--brand-dark)] transition group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 max-w-[65ch] pr-8 text-sm leading-7 text-gray-600">{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

export default FaqSection
