import { Link } from 'react-router-dom'
import LegalPage from '../components/LegalPage'
import { useSiteContent } from '../lib/siteContent'

function PrivacyPage() {
  const { home } = useSiteContent()
  const contact = home.contactEmail
    ? <a className="font-semibold underline" href={`mailto:${home.contactEmail}`}>{home.contactEmail}</a>
    : 'our WhatsApp line'

  const sections = [
    {
      title: 'What we collect',
      body: (
        <>
          <p>When you send a booking inquiry, we collect your full name, email address, phone number, the car you chose, your pickup and return dates, pickup time and location, rental duration, and any message you write.</p>
          <p>During rental confirmation, we may also ask to see your government ID and driver’s license, as listed on our <Link className="font-semibold underline" to="/requirements">Requirements</Link> page.</p>
        </>
      ),
    },
    {
      title: 'How we use it',
      body: <p>We use your details only to answer your inquiry, check car availability, confirm pricing and requirements, arrange pickup and return, and contact you about your rental. We do not sell your personal information.</p>,
    },
    {
      title: 'Services that handle your data',
      body: (
        <>
          <p>Inquiries are sent to our team by email through Resend, an email delivery service. Confirmed rental dates are stored in our booking calendar, hosted by Supabase. If you contact us on WhatsApp, your messages are handled under WhatsApp’s own terms.</p>
          <p>We may use Google Analytics and the Meta Pixel to understand how visitors use this website. These tools use cookies and similar technology. You can block them in your browser settings.</p>
        </>
      ),
    },
    {
      title: 'How long we keep it',
      body: <p>We keep inquiry and rental records only as long as needed to handle your rental, resolve any issues, and meet our legal and accounting obligations. After that, we delete them.</p>,
    },
    {
      title: 'Your rights',
      body: <p>Under the Data Privacy Act of 2012 (Republic Act No. 10173), you can ask what personal data we hold about you, ask us to correct it, object to its use, or ask us to delete it. You can also file a complaint with the National Privacy Commission.</p>,
    },
    {
      title: 'Contact us',
      body: <p>For any privacy question or request, contact us at {contact}{home.contactPhone ? <> or call <a className="font-semibold underline" href={`tel:${home.contactPhone}`}>{home.contactPhone}</a></> : null}.</p>,
    },
  ]

  return (
    <LegalPage
      title="Privacy Policy"
      intro="This page explains what personal information Hoppin With Shawn’s Car Rental collects through this website, why we collect it, and how you can control it."
      updated="December 7, 2026"
      sections={sections}
    />
  )
}

export default PrivacyPage
