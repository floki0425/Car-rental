import LandingIcon from './LandingIcon'

function WhyChooseUsSection({ items, whyImage, title, description }) {
  return (
    <section id="why" className="scroll-mt-24 overflow-hidden bg-[var(--brand-dark)] px-4 py-24 text-white sm:px-6 lg:px-8 lg:py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[0.95fr_1.05fr]">
        <div>
          <h2 className="text-[clamp(2.25rem,1.6rem+2.4vw,3.75rem)] font-bold tracking-[-0.035em] text-white [text-wrap:balance]">{title || 'Why choose Hoppins'}</h2>
          <p className="mt-6 max-w-xl text-base leading-8 text-slate-200">
            {description || 'We focus on comfort, transparent pricing, and dependable service to help you get on the road with confidence. Our commitment to excellence defines every mile of your journey.'}
          </p>

          <div className="mt-11 grid gap-7 sm:grid-cols-2">
            {items.map((item) => (
              <div key={item.title} className="flex gap-4">
                <span className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-[var(--brand-accent)]">
                  <LandingIcon name={item.icon} className="h-4 w-4" />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-white">{item.title}</span>
                  <span className="mt-1 block text-sm leading-6 text-slate-300">{item.text}</span>
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative pb-10 sm:pb-0">
          <img
            src={whyImage}
            alt="Interior of the BYD EMAX 7 rental vehicle"
            className="relative h-[380px] w-full rounded-[28px] object-cover shadow-[0_24px_60px_rgba(0,0,0,0.22)] sm:h-[470px]"
            loading="lazy"
          />
          <div className="absolute bottom-0 left-4 rounded-[20px] bg-white px-5 py-4 text-[var(--brand-dark)] shadow-[0_16px_36px_rgba(0,0,0,0.18)] sm:-bottom-7 sm:left-7">
            <p className="text-2xl font-semibold tracking-tight">4.9/5 <span className="text-sm font-medium">rating</span></p>
            <p className="mt-1 text-xs text-slate-600">Sample content for client review</p>
          </div>
        </div>
      </div>
    </section>
  )
}

export default WhyChooseUsSection
