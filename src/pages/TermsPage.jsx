import { Link } from 'react-router-dom'
import LegalPage from '../components/LegalPage'

const sections = [
  {
    title: 'Inquiries and confirmation',
    body: <p>Sending a booking inquiry does not reserve a car. Your rental is confirmed only after our team checks availability and confirms the final price, deposit, and pickup details with you.</p>,
  },
  {
    title: 'Prices',
    body: <p>Prices shown on this website are estimates based on your pickup location and rental duration. The final rate is the one our team confirms with you before pickup.</p>,
  },
  {
    title: 'Requirements and security deposit',
    body: <p>Renters must present a valid government ID and driver’s license and pay a refundable security deposit, as listed on our <Link className="font-semibold underline" to="/requirements">Requirements</Link> page. Our team will tell you the deposit amount and how it is returned.</p>,
  },
  {
    title: 'Pickup and return',
    body: <p>Please pick up and return the car at the agreed date, time, and location. If you need to extend your rental or will be late, contact us before your return time. Extra time is charged at the applicable rate.</p>,
  },
  {
    title: 'Use of the vehicle',
    body: <p>Only the confirmed renter may drive the car. The car must be used lawfully and returned in the same condition it was received. The renter is responsible for traffic violations, fines, and damage during the rental period.</p>,
  },
  {
    title: 'Fuel and cleanliness',
    body: <p>Return the car with the same fuel or charge level and in reasonably clean condition. Refueling, recharging, or extra cleaning may be charged if needed.</p>,
  },
  {
    title: 'Changes and cancellations',
    body: <p>To change or cancel a confirmed rental, contact us as early as possible. Our team will explain any fees that apply to your booking at confirmation.</p>,
  },
]

function TermsPage() {
  return (
    <LegalPage
      title="Rental Terms"
      intro="These terms explain how booking, pickup, use, and return work for a Hoppins self-drive rental. Our team confirms the details for your specific trip before pickup."
      updated="December 7, 2026"
      sections={sections}
    />
  )
}

export default TermsPage
