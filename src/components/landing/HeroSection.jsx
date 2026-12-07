import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import LandingIcon from './LandingIcon'

gsap.registerPlugin(useGSAP)

function HeroSection({ children, heroImage, heroHighlights, title, description }) {
  const heroRef = useRef(null)

  useGSAP(() => {
    const motion = gsap.matchMedia()

    motion.add('(prefers-reduced-motion: no-preference)', () => {
      const entrance = gsap.timeline({ defaults: { ease: 'power2.out' } })

      entrance
        .from('[data-hero-image]', { scale: 1.04, duration: 1.2, ease: 'power1.out', clearProps: 'transform' }, 0)
        .from('[data-hero-title]', { y: 18, autoAlpha: 0, duration: 0.65, clearProps: 'transform,opacity,visibility' }, 0.1)
        .from('[data-hero-description]', { y: 12, autoAlpha: 0, duration: 0.55, clearProps: 'transform,opacity,visibility' }, 0.28)
        .from('[data-hero-highlight]', { y: 10, autoAlpha: 0, duration: 0.45, stagger: 0.08, clearProps: 'transform,opacity,visibility' }, 0.42)
    })

    return () => motion.revert()
  }, { scope: heroRef })

  return (
    <section ref={heroRef} className="bg-white px-3 pb-3 pt-3 sm:px-6 sm:pb-6 sm:pt-6 lg:px-8">
      <div className="relative isolate mx-auto max-w-[1440px] overflow-hidden rounded-[28px] bg-[var(--brand-dark)] text-white sm:rounded-[32px]">
        <img data-hero-image src={heroImage} alt="BYD EMAX 7 parked outside a modern building" className="absolute inset-0 -z-20 h-full w-full object-cover object-[58%_center] sm:object-center" fetchPriority="high" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(17,27,47,0.92)_0%,rgba(17,27,47,0.70)_38%,rgba(17,27,47,0.20)_78%,rgba(17,27,47,0.12)_100%)]" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,rgba(17,27,47,0.72)_0%,rgba(17,27,47,0.04)_62%)]" />

        <div className="container-shell relative z-10 flex min-h-[740px] flex-col justify-between pb-7 pt-16 sm:min-h-[760px] sm:pb-9 sm:pt-20 lg:min-h-[730px] lg:pt-24">
          <div className="max-w-[720px]">
          <h1 data-hero-title className="max-w-[15ch] text-[clamp(2.8rem,2rem+3.4vw,5.25rem)] font-bold leading-[1.06] tracking-[-0.04em] text-white [text-wrap:balance]">
            {title || 'Drive comfortably. Arrive confidently.'}
          </h1>
          <p data-hero-description className="mt-6 max-w-[56ch] text-base leading-7 text-slate-100 sm:text-lg sm:leading-8">
            {description || 'Choose a self-drive car for business trips, family travel, or the days in between. Set your trip details and explore the fleet.'}
          </p>

          <div className="mt-9 grid max-w-2xl gap-4 text-left sm:grid-cols-3">
            {heroHighlights.map((item) => (
              <div data-hero-highlight key={item.title} className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-white ring-1 ring-white/25">
                  <LandingIcon name={item.icon} className="h-4 w-4" />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-white">{item.title}</span>
                  <span className="block text-xs text-slate-200">{item.text}</span>
                </span>
              </div>
            ))}
          </div>
          </div>

          {children ? (
            <div className="relative z-20 mt-12 w-full">
              {children}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}

export default HeroSection
