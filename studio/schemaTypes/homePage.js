import { defineArrayMember, defineField, defineType } from 'sanity'

const textCard = (name, title, fields) => defineField({
  name, title, type: 'array',
  of: [defineArrayMember({ type: 'object', fields })],
})

export const homePageType = defineType({
  name: 'homePage',
  title: 'Homepage',
  type: 'document',
  fields: [
    defineField({ name: 'heroEyebrow', title: 'Hero label', type: 'string' }),
    defineField({ name: 'heroTitle', title: 'Hero title', type: 'string' }),
    defineField({ name: 'heroText', title: 'Hero description', type: 'text', rows: 3 }),
    defineField({ name: 'heroImage', title: 'Hero image', type: 'image', options: { hotspot: true } }),
    defineField({ name: 'whyImage', title: 'Why choose us image', type: 'image', options: { hotspot: true } }),
    defineField({ name: 'servicesTitle', title: 'Services heading', type: 'string' }),
    defineField({ name: 'servicesText', title: 'Services introduction', type: 'text', rows: 2 }),
    defineField({ name: 'whyTitle', title: 'Why choose us heading', type: 'string' }),
    defineField({ name: 'whyText', title: 'Why choose us introduction', type: 'text', rows: 3 }),
    defineField({ name: 'testimonialsTitle', title: 'Testimonials heading', type: 'string' }),
    defineField({ name: 'faqTitle', title: 'FAQ heading', type: 'string' }),
    defineField({ name: 'faqText', title: 'FAQ introduction', type: 'text', rows: 2 }),
    defineField({ name: 'ctaTitle', title: 'Final call to action heading', type: 'string' }),
    defineField({ name: 'ctaText', title: 'Final call to action text', description: 'Text in [square brackets] is a placeholder: it stays hidden on the website until you replace it.', type: 'text', rows: 2 }),
    defineField({ name: 'footerDescription', title: 'Footer description', type: 'text', rows: 2 }),
    textCard('heroHighlights', 'Hero highlights', [
      defineField({ name: 'title', type: 'string' }),
      defineField({ name: 'text', type: 'string' }),
      defineField({ name: 'icon', type: 'string' }),
    ]),
    defineField({ name: 'conciergeStandards', title: 'Service assurances', type: 'array', of: [defineArrayMember({ type: 'string' })] }),
    textCard('services', 'Services', [
      defineField({ name: 'title', type: 'string' }),
      defineField({ name: 'text', type: 'text', rows: 2 }),
      defineField({ name: 'icon', type: 'string' }),
    ]),
    textCard('whyChooseUs', 'Why choose us', [
      defineField({ name: 'title', type: 'string' }),
      defineField({ name: 'text', type: 'text', rows: 2 }),
      defineField({ name: 'icon', type: 'string' }),
    ]),
    { ...textCard('testimonials', 'Testimonials', [
      defineField({ name: 'quote', type: 'text', rows: 3 }),
      defineField({ name: 'name', type: 'string' }),
      defineField({ name: 'type', title: 'Customer type', type: 'string' }),
    ]), description: 'Use real customer reviews only. Reviews with a name or quote in [square brackets] stay hidden on the website.' },
    textCard('faqs', 'FAQs', [
      defineField({ name: 'question', type: 'string' }),
      defineField({ name: 'answer', type: 'text', rows: 3 }),
    ]),
    defineField({
      name: 'rentalPolicies',
      title: 'Rental terms',
      description: 'Shown beside the booking summary on car and booking pages. Empty fields and text in [square brackets] stay hidden on the website until you replace them.',
      type: 'object',
      options: { collapsible: true },
      fields: [
        defineField({ name: 'rateIncludes', title: 'What the rate includes', type: 'array', of: [defineArrayMember({ type: 'string' })] }),
        defineField({ name: 'securityDeposit', title: 'Security deposit', description: 'Amount and when it is returned', type: 'string' }),
        defineField({ name: 'paymentMethods', title: 'Payment methods', type: 'array', of: [defineArrayMember({ type: 'string' })] }),
        defineField({ name: 'cancellationPolicy', title: 'Cancellation policy', type: 'text', rows: 2 }),
      ],
    }),
    defineField({ name: 'contactEmail', title: 'Public contact email', type: 'email' }),
    defineField({ name: 'contactPhone', title: 'Public contact phone', type: 'string' }),
    defineField({ name: 'whatsAppNumber', title: 'WhatsApp number with country code', type: 'string' }),
  ],
  preview: { prepare: () => ({ title: 'Homepage' }) },
})
