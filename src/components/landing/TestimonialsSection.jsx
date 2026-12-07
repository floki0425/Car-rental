function TestimonialsSection({ testimonials, title }) {
  return (
    <section className="bg-[var(--brand-light)] px-4 py-24 sm:px-6 lg:px-8 lg:py-28">
      <div className="mx-auto max-w-7xl">
        <div className="text-center">
          <h2 className="text-[clamp(2rem,1.5rem+2vw,3.25rem)] font-bold tracking-[-0.035em] text-[var(--brand-dark)]">{title || 'What our clients say'}</h2>
          <p className="mt-4 text-sm text-gray-600">Sample testimonials for layout preview; replace with verified reviews before publishing.</p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {testimonials.map((testimonial) => (
            <blockquote
              key={testimonial.name}
              className="relative flex flex-col overflow-hidden rounded-[24px] bg-white p-7 shadow-[0_10px_28px_rgba(17,27,47,0.05)] sm:p-8"
            >
              <div className="relative text-sm font-bold text-[var(--brand-accent-ink)]">5.0 / 5 · Sample rating</div>
              <p className="relative mt-6 text-base leading-8 tracking-[-0.01em] text-[var(--brand-dark)]">"{testimonial.quote}"</p>
              <footer className="relative mt-auto flex items-center gap-3 pt-8">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-orange-50 text-xs font-semibold text-[var(--brand-accent-ink)]">
                  {testimonial.name
                    .split(' ')
                    .map((part) => part[0])
                    .join('')}
                </span>
                <span>
                  <span className="block text-sm font-semibold text-gray-950">{testimonial.name}</span>
                  <span className="text-xs text-gray-500">{testimonial.type}</span>
                </span>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  )
}

export default TestimonialsSection
