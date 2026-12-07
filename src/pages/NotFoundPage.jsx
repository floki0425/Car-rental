import { Link } from 'react-router-dom'

function NotFoundPage() {
  return (
    <section className="bg-white px-4 py-24 text-[var(--brand-dark)] sm:px-6 sm:py-32 lg:px-8">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-semibold text-[var(--brand-accent-ink)]">404</p>
        <h1 className="mt-4 text-[clamp(2.5rem,2rem+2.5vw,4.25rem)] font-bold leading-[1.05] tracking-[-0.04em] [text-wrap:balance]">
          This page took a wrong turn.
        </h1>
        <p className="mx-auto mt-6 max-w-[48ch] text-base leading-8 text-slate-600 sm:text-lg">
          The page you are looking for does not exist or has moved.
        </p>
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/" className="primary-button">Back to home</Link>
          <Link to="/cars" className="inline-flex min-h-12 items-center justify-center rounded-full border border-slate-300 px-6 text-sm font-semibold transition-colors hover:bg-slate-50">Browse vehicles</Link>
        </div>
      </div>
    </section>
  )
}

export default NotFoundPage
