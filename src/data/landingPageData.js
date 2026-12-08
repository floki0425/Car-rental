import carsData from './fallbackCars'
import bydEmaxInterior from './byd-emax-inside-1.webp'

export const heroImage = '/hero-bg.webp'
export const whyImage = bydEmaxInterior

export const services = [
  {
    title: 'Self-Drive Rentals',
    text: 'Private daily rentals for city drives, errands, and weekend trips.',
    icon: 'car',
  },
  {
    title: 'Flexible Trips',
    text: 'Choose a vehicle for business travel, family outings, or weekend trips.',
    icon: 'car',
  },
  {
    title: 'Airport & Hotel Delivery',
    text: 'Arrange pickup of your rental vehicle at the airport or hotel.',
    icon: 'location',
  },
  {
    title: 'Booking Support',
    text: 'Fast assistance for availability, requirements, and custom rental needs.',
    icon: 'headset',
  },
]

export const categories = [
  { name: 'Electric MPV', count: '1 Model', image: carsData[0].image_url },
  { name: 'MPV', count: '2 Models', image: carsData[1].image_url },
]

export const whyChooseUs = [
  {
    title: 'Best Prices',
    text: 'Competitive rates with no hidden fees or surprise charges.',
    icon: 'price',
  },
  {
    title: 'Well Maintained',
    text: 'Clean, inspected, and road-ready vehicles for every trip.',
    icon: 'shield',
  },
  {
    title: 'Easy Booking',
    text: 'Send your trip details and get help confirming the right rental.',
    icon: 'headset',
  },
  {
    title: '24/7 Support',
    text: 'Round-the-clock road and booking assistance.',
    icon: 'headset',
  },
]

export const testimonials = [
  {
    quote: 'Super easy booking process and smooth ride. The vehicle was in showroom condition.',
    name: 'Robert Jenkins',
    type: 'Business Traveler',
  },
  {
    quote: 'Great value and very clean vehicles. We used an SUV for our family trip and it was perfect.',
    name: 'Sarah Miller',
    type: 'Family Travel',
  },
  {
    quote: 'Customer support was fast and helpful. They adjusted my booking within minutes when my flight was delayed.',
    name: 'Michael Chen',
    type: 'Frequent Flyer',
  },
]

export const faqs = [
  {
    question: 'What documents do I need to rent a car?',
    answer: 'You will need a valid government ID, a valid driver’s license, and a refundable security deposit.',
  },
  {
    question: 'Are rates fixed for every booking?',
    answer: 'Daily rates are shown as a starting guide. Final pricing may vary based on rental duration, delivery location, and add-ons.',
  },
  {
    question: 'How fast will you respond to my inquiry?',
    answer: 'Our team reviews every inquiry as soon as possible and will contact you by phone, email, or WhatsApp to confirm the details.',
  },
]

export const heroHighlights = [
  { title: 'Best Prices', text: 'No hidden charges', icon: 'price' },
  { title: 'Well Maintained', text: 'Safe and clean cars', icon: 'car' },
  { title: '24/7 Support', text: 'We are here to help', icon: 'headset' },
]

export const conciergeStandards = [
  'Inspected vehicles',
  'Transparent rates',
  'Responsive support',
]

// Rental terms shown beside the booking summary. Fill these in here, or in Sanity Studio
// (Homepage → Rental terms), which overrides this file. Empty items stay hidden on the live site.
export const rentalPolicies = {
  rateIncludes: [], // e.g. 'Comprehensive insurance', 'Unlimited mileage within Luzon'
  securityDeposit: '', // e.g. '₱5,000, refunded within 3 days of return'
  paymentMethods: [], // e.g. 'GCash', 'Bank transfer', 'Cash on pickup'
  cancellationPolicy: '', // e.g. 'Free cancellation up to 48 hours before pickup'
}
