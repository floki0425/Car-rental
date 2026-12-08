import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import CategoriesSection from '../components/landing/CategoriesSection'
import FaqSection from '../components/landing/FaqSection'
import FinalCtaSection from '../components/landing/FinalCtaSection'
import HeroSection from '../components/landing/HeroSection'
import PlanRentalSection from '../components/landing/PlanRentalSection'
import PopularCarsSection from '../components/landing/PopularCarsSection'
import ServicesSection from '../components/landing/ServicesSection'
import TestimonialsSection from '../components/landing/TestimonialsSection'
import WhyChooseUsSection from '../components/landing/WhyChooseUsSection'
import { useSiteContent } from '../lib/siteContent'
import { isCarBooked, useReservations } from '../lib/availability'
import { getTripDetailsFromNavigation, isFilled } from '../lib/utils'
import {
  categories,
  conciergeStandards,
  faqs,
  heroHighlights,
  heroImage,
  services,
  testimonials,
  whyChooseUs,
  whyImage,
} from '../data/landingPageData'

function LandingPage() {
  const location = useLocation()
  const [tripDetails, setTripDetails] = useState(() => getTripDetailsFromNavigation(location))
  const { cars, home } = useSiteContent()
  const reservations = useReservations()
  const {
    categories: publishedCategories = categories,
    conciergeStandards: publishedStandards = conciergeStandards,
    faqs: publishedFaqs = faqs,
    heroHighlights: publishedHighlights = heroHighlights,
    heroImage: publishedHeroImage = heroImage,
    services: publishedServices = services,
    testimonials: publishedTestimonials = testimonials,
    whyChooseUs: publishedWhyChooseUs = whyChooseUs,
    whyImage: publishedWhyImage = whyImage,
    heroTitle,
    heroText,
  } = home
  const realTestimonials = publishedTestimonials === testimonials
    ? []
    : (publishedTestimonials || []).filter((item) => isFilled(item.quote) && isFilled(item.name))
  const hasSearched = location.hash === '#popular-cars' && Boolean(location.search)
  const displayedTripDetails = hasSearched
    ? getTripDetailsFromNavigation(location)
    : tripDetails
  const popularCars = cars.filter((car) => !isCarBooked(
    reservations, car.slug, displayedTripDetails.pickup_date, displayedTripDetails.return_date,
  )).slice(0, 3)

  return (
    <>
      <HeroSection heroImage={publishedHeroImage} heroHighlights={publishedHighlights} title={heroTitle} description={heroText}>
        <PlanRentalSection tripDetails={tripDetails} setTripDetails={setTripDetails} />
      </HeroSection>
      <PopularCarsSection
        cars={popularCars}
        tripDetails={displayedTripDetails}
        hasSearched={hasSearched}
      />
      <ServicesSection services={publishedServices} conciergeStandards={publishedStandards} title={home.servicesTitle} description={home.servicesText} />

      <CategoriesSection categories={publishedCategories} />
      <WhyChooseUsSection items={publishedWhyChooseUs} whyImage={publishedWhyImage} title={home.whyTitle} description={home.whyText} />
      {/* The bundled testimonials are placeholders; show the section only once real reviews are published in Sanity. */}
      {realTestimonials.length ? (
        <TestimonialsSection testimonials={realTestimonials} title={home.testimonialsTitle} />
      ) : null}
      <FaqSection faqs={publishedFaqs} title={home.faqTitle} description={home.faqText} />
      <FinalCtaSection title={home.ctaTitle} description={home.ctaText} />
    </>
  )
}

export default LandingPage
