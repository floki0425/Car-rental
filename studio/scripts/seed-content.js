import { createReadStream } from 'node:fs'
import { resolve } from 'node:path'
import { createClient } from '@sanity/client'

const projectId = process.env.SANITY_STUDIO_PROJECT_ID
const dataset = process.env.SANITY_STUDIO_DATASET || 'production'
const token = process.env.SANITY_API_TOKEN
if (!projectId || !token) {
  throw new Error('Set SANITY_STUDIO_PROJECT_ID and SANITY_API_TOKEN before seeding.')
}

const client = createClient({ projectId, dataset, token, apiVersion: '2025-02-19', useCdn: false })
const sourcePath = (...parts) => resolve(import.meta.dirname, '..', '..', ...parts)

const upload = async (path) => {
  const asset = await client.assets.upload('image', createReadStream(sourcePath(path)), {
    filename: path.split('/').at(-1),
  })
  return { _type: 'image', asset: { _type: 'reference', _ref: asset._id } }
}

const cars = [
  {
    slug: 'byd-emax-7', name: 'BYD EMAX 7', type: 'Electric MPV', transmission: 'Automatic', fuelType: 'Electric', seats: 7, doors: 4,
    dailyRate: 3200, main: 'src/data/byd-emax.webp', gallery: ['src/data/byd-emax-inside-1.webp', 'src/data/byd-emax-inside-2.webp', 'src/data/byd-emax-inside-3.webp'],
    overview: 'Comfortable electric MPV ideal for family trips, airport pickups, and eco-friendly city travel.',
    features: ['100% Electric', 'Automatic', 'Cold AC'], requirements: ['Valid ID', 'Driver License', 'Security Deposit'],
    rates: { withinNcr: { twelveHours: 2000, twentyFourHours: 2600 }, outsideNcr: { twelveHours: 2400, twentyFourHours: 3100 }, anyPointLuzon: { twentyFourHours: 3500 } },
  },
  {
    slug: 'xpander', name: 'Xpander', type: 'MPV', transmission: 'Automatic', fuelType: 'Diesel', seats: 7, doors: 5,
    dailyRate: 2800, main: 'src/data/xpander.webp', gallery: ['src/data/xpander-inside-1.webp', 'src/data/xpander-inside-2.webp', 'src/data/xpander-inside-3.webp'],
    overview: 'Reliable and spacious MPV for group travel, family errands, and flexible daily rentals.',
    features: ['Fuel Efficient', 'Automatic', 'Cold AC'], requirements: ['Valid ID', 'Driver License', 'Security Deposit'],
    rates: { withinNcr: { twelveHours: 1800, twentyFourHours: 2500 }, outsideNcr: { twelveHours: 2300, twentyFourHours: 3000 }, anyPointLuzon: { twentyFourHours: 3300 } },
  },
  {
    slug: 'sealion-6', name: 'Sealion 6', type: 'MPV', transmission: 'Automatic', fuelType: 'Electric', seats: 5, doors: 4,
    dailyRate: 1800, main: 'src/data/SEALION-6.webp', gallery: ['src/data/Sealion-6-inside-1.webp', 'src/data/sealion-6-inside-2.webp', 'src/data/Sealion-6-inside-3.webp'],
    overview: 'Clean and efficient sedan for city drives, errands, meetings, and comfortable daily use.',
    features: ['Fuel Efficient', 'Automatic', 'Cold AC'], requirements: ['Valid ID', 'Driver License', 'Security Deposit'],
    rates: {},
  },
]

for (const [index, car] of cars.entries()) {
  const id = `car-${car.slug}`
  if (await client.getDocument(id)) {
    console.log(`Skipped existing ${id}`)
    continue
  }
  const mainImage = await upload(car.main)
  const gallery = await Promise.all(car.gallery.map(async (path, imageIndex) => ({
    ...(await upload(path)), _key: `gallery-${imageIndex + 1}`,
  })))
  const fields = { ...car }
  delete fields.main
  delete fields.gallery
  await client.createIfNotExists({
    _id: id, _type: 'car', ...fields,
    slug: { _type: 'slug', current: car.slug }, mainImage, gallery,
    isListed: true, sortOrder: index,
  })
  console.log(`Created ${id}`)
}

if (!(await client.getDocument('homePage'))) {
  await client.createIfNotExists({
    _id: 'homePage', _type: 'homePage',
    heroEyebrow: 'Elevated travel experience',
    heroTitle: 'Drive comfortably. Arrive confidently.',
    heroText: 'Choose a self-drive car for business trips, family travel, or the days in between. Set your trip details and explore the fleet.',
    servicesTitle: 'Simple rental options, handled with care',
    servicesText: 'Choose the service that fits your trip. We keep the process clear, prepared, and easy from inquiry to pickup.',
    whyTitle: 'Why choose Hoppins',
    whyText: 'We focus on comfort, transparent pricing, and dependable service to help you get on the road with confidence. Our commitment to excellence defines every mile of your journey.',
    testimonialsTitle: 'What our clients say',
    faqTitle: 'Frequently asked questions',
    faqText: 'Quick answers about requirements, booking options, rates, and confirmation steps before you reserve your ride.',
    ctaTitle: 'Ready to book your ride?',
    ctaText: 'Join thousands of satisfied travelers who choose Hoppins for their premium transport needs.',
    footerDescription: 'Premium car rentals in the Philippines, built for business trips, family travel, and special occasions.',
    heroImage: await upload('public/hero-bg.webp'),
    whyImage: await upload('src/data/byd-emax-inside-1.webp'),
    whatsAppNumber: '639636139556',
    contactPhone: '+63 963 613 9556',
    heroHighlights: [
      ['Best Prices', 'No hidden charges', 'price'],
      ['Well Maintained', 'Safe and clean cars', 'car'],
      ['24/7 Support', 'We are here to help', 'headset'],
    ].map(([title, text, icon], index) => ({ _key: `highlight-${index + 1}`, title, text, icon })),
    conciergeStandards: ['Inspected vehicles', 'Transparent rates', 'Responsive support'],
    services: [
      ['Self-Drive Rentals', 'Private daily rentals for city drives, errands, and weekend trips.', 'car'],
      ['Flexible Trips', 'Choose a vehicle for business travel, family outings, or weekend trips.', 'car'],
      ['Airport & Hotel Delivery', 'Arrange pickup of your rental vehicle at the airport or hotel.', 'location'],
      ['Booking Support', 'Fast assistance for availability, requirements, and custom rental needs.', 'headset'],
    ].map(([title, text, icon], index) => ({ _key: `service-${index + 1}`, title, text, icon })),
    whyChooseUs: [
      ['Best Prices', 'Competitive rates with no hidden fees or surprise charges.', 'price'],
      ['Well Maintained', 'Clean, inspected, and road-ready vehicles for every trip.', 'shield'],
      ['Easy Booking', 'Send your trip details and get help confirming the right rental.', 'headset'],
      ['24/7 Support', 'Round-the-clock road and booking assistance.', 'headset'],
    ].map(([title, text, icon], index) => ({ _key: `reason-${index + 1}`, title, text, icon })),
    testimonials: [
      ['Super easy booking process and smooth ride. The vehicle was in showroom condition.', 'Robert Jenkins', 'Business Traveler'],
      ['Great value and very clean vehicles. We used an SUV for our family trip and it was perfect.', 'Sarah Miller', 'Family Travel'],
      ['Customer support was fast and helpful. They adjusted my booking within minutes when my flight was delayed.', 'Michael Chen', 'Frequent Flyer'],
    ].map(([quote, name, type], index) => ({ _key: `testimonial-${index + 1}`, quote, name, type })),
    faqs: [
      ['What documents do I need to rent a car?', 'You will need a valid government ID, a valid driver’s license, and a refundable security deposit.'],
      ['Are rates fixed for every booking?', 'Daily rates are shown as a starting guide. Final pricing may vary based on rental duration, delivery location, and add-ons.'],
      ['How fast will you respond to my inquiry?', 'Our team reviews every inquiry as soon as possible and will contact you to confirm the details.'],
    ].map(([question, answer], index) => ({ _key: `faq-${index + 1}`, question, answer })),
  })
  console.log('Created homePage')
}

console.log('Seed complete. Review documents and images in Studio before connecting the live site.')
