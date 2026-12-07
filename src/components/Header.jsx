import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import brandLogo from '../../references/logo-reference.jpg'
import { cx } from '../lib/utils'

const navItems = [
  { to: '/', label: 'Home', type: 'route', end: true },
  { to: '/cars', label: 'Vehicles', type: 'route' },
  { to: '/services', label: 'Services', type: 'route' },
  { to: '/#destinations', hash: '#destinations', label: 'Car Types', type: 'anchor' },
  { to: '/requirements', label: 'Requirements', type: 'route' },
  { to: '/about', label: 'About', type: 'route' },
  { to: '/#concierge', hash: '#concierge', label: 'Contact', type: 'anchor' },
]

const sectionHashes = ['#destinations', '#concierge']

function CalendarIcon() {
  return (
    <svg
      className="h-4 w-4 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7 3v4M17 3v4M4 9h16M6 5h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z" />
    </svg>
  )
}

function Header() {
  const [isOpen, setIsOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [visibleSection, setVisibleSection] = useState('')
  const location = useLocation()

  useEffect(() => {
    let frame = 0

    const updateNavigation = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        setIsScrolled(window.scrollY > 24)

        if (location.pathname !== '/') {
          setVisibleSection('')
          return
        }

        const position = Math.min(window.innerHeight * 0.42, 340)
        const section = sectionHashes.find((hash) => {
          const element = document.getElementById(hash.slice(1))
          if (!element) return false
          const bounds = element.getBoundingClientRect()
          return bounds.top <= position && bounds.bottom > position
        })

        setVisibleSection(section || (window.scrollY < 120 ? 'home' : ''))
      })
    }

    updateNavigation()
    window.addEventListener('scroll', updateNavigation, { passive: true })
    window.addEventListener('resize', updateNavigation)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', updateNavigation)
      window.removeEventListener('resize', updateNavigation)
    }
  }, [location.pathname, location.hash])

  useEffect(() => {
    if (!isOpen) return undefined
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setIsOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [isOpen])

  const closeMenu = () => setIsOpen(false)
  const isItemActive = (item) => {
    if (item.type === 'route' && item.to !== '/') {
      return location.pathname === item.to || (item.to === '/cars' && location.pathname.startsWith('/cars/'))
    }
    if (location.pathname !== '/') return false
    if (item.to === '/') return visibleSection === 'home'
    return visibleSection === item.hash
  }

  const handleLogoClick = () => {
    closeMenu()
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    })
  }

  const desktopLinkClass = (active) => cx(
    'inline-flex h-10 items-center justify-center rounded-full px-2 text-[0.76rem] font-semibold whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white xl:px-3 xl:text-[0.82rem]',
    active
      ? 'bg-white/12 text-white'
      : 'text-white/75 hover:bg-white/8 hover:text-white',
  )

  const mobileLinkClass = (active) => cx(
    'flex min-h-11 items-center rounded-xl px-4 py-2 text-sm font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white',
    active
      ? 'bg-white/12 text-white'
      : 'text-white/75 hover:bg-white/8 hover:text-white',
  )

  return (
    <header className="sticky top-0 z-50 bg-transparent px-3 pb-3 pt-4 sm:px-6 lg:px-8">
      <div className={cx(
        'relative flex h-16 w-full items-center justify-between gap-2 rounded-full border border-white/20 px-3 shadow-[0_16px_38px_rgba(6,12,24,0.18)] backdrop-blur-[24px] transition-shadow duration-200 sm:px-5 lg:grid lg:h-[72px] lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:px-6',
        isScrolled
          ? 'bg-[linear-gradient(110deg,rgba(40,50,69,0.78)_0%,rgba(15,24,42,0.76)_27%,rgba(17,26,44,0.78)_73%,rgba(40,50,69,0.78)_100%)] shadow-[0_18px_42px_rgba(6,12,24,0.23)]'
          : 'bg-[linear-gradient(110deg,rgba(40,50,69,0.72)_0%,rgba(15,24,42,0.68)_27%,rgba(17,26,44,0.70)_73%,rgba(40,50,69,0.72)_100%)]',
      )}>
        <Link
          to={{ pathname: '/', search: '', hash: '' }}
          onClick={handleLogoClick}
          className="flex min-w-0 items-center gap-2 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:gap-3 lg:justify-self-start"
          aria-label="Hoppin With Shawn's Car Rental home"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white sm:h-10 sm:w-10">
            <img
              src={brandLogo}
              alt=""
              className="h-full w-full object-contain"
            />
          </span>
          <span className="min-w-0 leading-none">
            <span className="block truncate text-[0.8rem] font-bold tracking-[0.18em] text-white sm:text-base">
              HOPPINS
            </span>
            <span className="mt-1 hidden text-[0.62rem] font-medium tracking-[0.07em] text-white/70 sm:block">
              Car Rental by Shawn
            </span>
          </span>
        </Link>

        <nav className="hidden lg:block lg:justify-self-center" aria-label="Primary navigation">
          <ul className="flex items-center gap-0 xl:gap-1">
            {navItems.map((item) => {
              const active = isItemActive(item)
              return (
                <li key={item.label}>
                  {item.type === 'route' ? (
                    <Link
                      to={item.to}
                      onClick={closeMenu}
                      className={desktopLinkClass(active)}
                      aria-current={active ? 'page' : undefined}
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <a
                      href={item.to}
                      onClick={closeMenu}
                      className={desktopLinkClass(active)}
                      aria-current={active ? 'location' : undefined}
                    >
                      {item.label}
                    </a>
                  )}
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-2 lg:justify-self-end">
          <a
            href="/#plan-rental"
            onClick={closeMenu}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[var(--brand-accent)] px-3 text-xs font-bold whitespace-nowrap text-[var(--brand-dark)] transition-colors duration-200 hover:bg-orange-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-5 lg:h-11 lg:px-6"
          >
            <CalendarIcon />
            <span className="sm:hidden">Book</span>
            <span className="hidden sm:inline">Book Now</span>
          </a>

          <button
            type="button"
            aria-label={isOpen ? 'Close navigation' : 'Open navigation'}
            aria-expanded={isOpen}
            aria-controls="mobile-navigation"
            onClick={() => setIsOpen((open) => !open)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/8 text-white transition-colors duration-200 hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:hidden"
          >
            <span className="relative h-4 w-5">
              <span className={cx(
                'absolute left-0 top-0 h-0.5 w-5 bg-current transition-transform duration-200',
                isOpen && 'translate-y-2 rotate-45',
              )} />
              <span className={cx(
                'absolute left-0 top-2 h-0.5 w-5 bg-current transition-opacity duration-200',
                isOpen && 'opacity-0',
              )} />
              <span className={cx(
                'absolute left-0 top-4 h-0.5 w-5 bg-current transition-transform duration-200',
                isOpen && '-translate-y-2 -rotate-45',
              )} />
            </span>
          </button>
        </div>
      </div>

      {isOpen ? (
        <nav
          id="mobile-navigation"
          className="absolute left-3 right-3 top-[calc(100%-4px)] rounded-[24px] border border-white/20 bg-[rgba(17,26,44,0.76)] p-2 shadow-[0_18px_42px_rgba(6,12,24,0.23)] backdrop-blur-[24px] sm:left-6 sm:right-6 lg:hidden"
          aria-label="Mobile navigation"
        >
          {navItems.map((item) => {
            const active = isItemActive(item)
            return item.type === 'route' ? (
              <Link
                key={item.label}
                to={item.to}
                onClick={closeMenu}
                className={mobileLinkClass(active)}
                aria-current={active ? 'page' : undefined}
              >
                {item.label}
              </Link>
            ) : (
              <a
                key={item.label}
                href={item.to}
                onClick={closeMenu}
                className={mobileLinkClass(active)}
                aria-current={active ? 'location' : undefined}
              >
                {item.label}
              </a>
            )
          })}
        </nav>
      ) : null}
    </header>
  )
}

export default Header
