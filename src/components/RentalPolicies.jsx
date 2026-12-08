import { useSiteContent } from '../lib/siteContent'
import { isFilled } from '../lib/utils'

const formatList = (items) => (items || []).filter(isFilled).map((item) => String(item).trim()).join(' · ')
const formatText = (value) => (isFilled(value) ? String(value).trim() : '')

// Each fact is shown only once the business has filled it in. In local development the empty
// ones appear as dashed placeholders, so the owner can see where they will go.
function RentalPolicies({ className = '' }) {
  const { home } = useSiteContent()
  const policies = home.rentalPolicies || {}
  const rows = [
    ['What the rate includes', formatList(policies.rateIncludes)],
    ['Security deposit', formatText(policies.securityDeposit)],
    ['Payment methods', formatList(policies.paymentMethods)],
    ['Cancellation', formatText(policies.cancellationPolicy)],
  ].filter(([, value]) => value || import.meta.env.DEV)

  if (!rows.length) return null

  return (
    <section aria-labelledby="rental-terms-heading" className={`rounded-2xl border border-gray-200 bg-white p-6 shadow-sm ${className}`}>
      <h2 id="rental-terms-heading" className="text-lg font-black text-gray-950">Rental terms</h2>
      <dl className="mt-4 grid gap-4 text-sm">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt className="font-semibold text-gray-500">{label}</dt>
            {value ? (
              <dd className="mt-1 leading-6 text-gray-950">{value}</dd>
            ) : (
              <dd className="mt-1 rounded-lg border border-dashed border-orange-400 bg-orange-50 px-3 py-2 text-xs font-semibold text-[var(--brand-accent-ink)]">
                To fill in: src/data/landingPageData.js or Sanity → Homepage → Rental terms (hidden on the live site until set)
              </dd>
            )}
          </div>
        ))}
      </dl>
    </section>
  )
}

export default RentalPolicies
