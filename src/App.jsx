import { Route, Routes } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import WhatsAppButton from './components/WhatsAppButton'
import ScrollToTop from './components/ScrollToTop'
import TrackingProvider from './components/TrackingProvider'
import { SiteContentProvider } from './lib/siteContent'

import LandingPage from './pages/LandingPage'
import CarsPage from './pages/CarsPage'
import CarDetailsPage from './pages/CarDetailsPage'
import BookingPage from './pages/BookingPage'
import ThankYouPage from './pages/ThankYouPage'
import BookingAdminPage from './pages/BookingAdminPage'
import RequirementsPage from './pages/RequirementsPage'
import AboutPage from './pages/AboutPage'
import ServicesPage from './pages/ServicesPage'
import ContactPage from './pages/ContactPage'
import PrivacyPage from './pages/PrivacyPage'
import TermsPage from './pages/TermsPage'
import NotFoundPage from './pages/NotFoundPage'

function App() {
  return (
    <SiteContentProvider>
    <div className="min-h-screen bg-gray-50 text-gray-950">
      <ScrollToTop />
      <TrackingProvider />
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/cars" element={<CarsPage />} />
          <Route path="/cars/:id" element={<CarDetailsPage />} />
          <Route path="/requirements" element={<RequirementsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/booking/:carId" element={<BookingPage />} />
          <Route path="/thank-you" element={<ThankYouPage />} />
          <Route path="/booking-admin" element={<BookingAdminPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
    </SiteContentProvider>
  )
}

export default App
