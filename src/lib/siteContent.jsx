/* eslint-disable react-refresh/only-export-components -- The provider and hook share one context. */
import { createContext, useContext, useEffect, useState } from 'react'
import fallbackCars from '../data/fallbackCars'
import * as fallbackHome from '../data/landingPageData'

const SiteContentContext = createContext({ cars: fallbackCars, home: fallbackHome, loading: false })
const projectId = import.meta.env.VITE_SANITY_PROJECT_ID
const dataset = import.meta.env.VITE_SANITY_DATASET || 'production'

const carQuery = `*[_type == "car" && !(_id in path("drafts.**")) && isListed != false] | order(sortOrder asc, name asc) {
  "id": slug.current, "slug": slug.current, "contentSource": "sanity", name, type, transmission,
  "fuel_type": fuelType, seats, doors, "price_per_day": dailyRate,
  "image_url": mainImage.asset->url, "gallery": gallery[].asset->url,
  overview, features, requirements, rates
}`
const homeQuery = `*[_id == "homePage"][0] {
  heroEyebrow, heroTitle, heroText, heroHighlights, servicesTitle, servicesText,
  whyTitle, whyText, testimonialsTitle, faqTitle, faqText, ctaTitle, ctaText,
  footerDescription, conciergeStandards, "heroImage": heroImage.asset->url,
  "whyImage": whyImage.asset->url, services, whyChooseUs, testimonials,
  faqs, contactEmail, contactPhone, whatsAppNumber, rentalPolicies
}`

// Sanity's CDN resizes and serves WebP/AVIF when asked; raw asset URLs are full-size originals.
const optimizeImage = (url) => (url ? `${url}?auto=format&w=1600&q=80` : url)

async function querySanity(query, signal) {
  const url = new URL(`https://${projectId}.apicdn.sanity.io/v2025-02-19/data/query/${dataset}`)
  url.searchParams.set('query', query)
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error(`Sanity request failed: ${response.status}`)
  const data = await response.json()
  return data.result
}

export function SiteContentProvider({ children }) {
  const [content, setContent] = useState({ cars: fallbackCars, home: fallbackHome, loading: Boolean(projectId) })

  useEffect(() => {
    if (!projectId) return undefined
    const controller = new AbortController()

    Promise.all([
      querySanity(carQuery, controller.signal),
      querySanity(homeQuery, controller.signal),
    ]).then(([cars, home]) => {
      setContent({
        cars: (cars || []).map((car) => ({
          ...car,
          image_url: optimizeImage(car.image_url),
          gallery: car.gallery?.map(optimizeImage),
        })),
        home: {
          ...fallbackHome,
          ...(home || {}),
          heroImage: optimizeImage(home?.heroImage) || fallbackHome.heroImage,
          whyImage: optimizeImage(home?.whyImage) || fallbackHome.whyImage,
          services: home?.services || fallbackHome.services,
          heroHighlights: home?.heroHighlights || fallbackHome.heroHighlights,
          conciergeStandards: home?.conciergeStandards || fallbackHome.conciergeStandards,
          whyChooseUs: home?.whyChooseUs || fallbackHome.whyChooseUs,
          testimonials: home?.testimonials || fallbackHome.testimonials,
          faqs: home?.faqs || fallbackHome.faqs,
          rentalPolicies: { ...fallbackHome.rentalPolicies, ...(home?.rentalPolicies || {}) },
          categories: Object.values((cars || []).reduce((groups, car) => {
            const type = car.type || 'Cars'
            if (!groups[type]) groups[type] = { name: type, count: 0, image: optimizeImage(car.image_url) }
            groups[type].count += 1
            return groups
          }, {})).map((item) => ({ ...item, count: `${item.count} ${item.count === 1 ? 'Model' : 'Models'}` })),
        },
        loading: false,
      })
    }).catch((error) => {
      if (error.name !== 'AbortError') {
        console.error('Could not load published Sanity content', error)
        setContent({ cars: fallbackCars, home: fallbackHome, loading: false })
      }
    })

    return () => controller.abort()
  }, [])

  return <SiteContentContext.Provider value={content}>{children}</SiteContentContext.Provider>
}

export const useSiteContent = () => useContext(SiteContentContext)
