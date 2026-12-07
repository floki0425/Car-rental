// Shared layout for policy pages: a title block, then numbered sections.
function LegalPage({ title, intro, updated, sections }) {
  return (
    <div className="bg-white text-[var(--brand-dark)]">
      <section className="px-4 pb-12 pt-16 sm:px-6 sm:pt-20 lg:px-8 lg:pt-24">
        <div className="mx-auto max-w-4xl">
          <h1 className="text-[clamp(2.5rem,2rem+2.5vw,4.25rem)] font-bold leading-[1.05] tracking-[-0.04em] [text-wrap:balance]">
            {title}
          </h1>
          <p className="mt-6 max-w-[62ch] text-base leading-8 text-slate-600 sm:text-lg">{intro}</p>
          <p className="mt-4 text-sm font-semibold text-[var(--brand-accent-ink)]">Last updated {updated}</p>
        </div>
      </section>

      <section className="bg-[var(--brand-light)] px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-4xl border-t border-slate-300">
          {sections.map((section, index) => (
            <div key={section.title} className="grid gap-3 border-b border-slate-300 py-8 sm:grid-cols-[4rem_minmax(0,1fr)] sm:gap-6">
              <span className="text-sm font-semibold tabular-nums text-[var(--brand-accent-ink)]">
                {String(index + 1).padStart(2, '0')}
              </span>
              <div>
                <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">{section.title}</h2>
                <div className="mt-3 max-w-[68ch] space-y-3 text-sm leading-7 text-slate-600 sm:text-base">
                  {section.body}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export default LegalPage
