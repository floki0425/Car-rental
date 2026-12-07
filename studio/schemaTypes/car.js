import { defineArrayMember, defineField, defineType } from 'sanity'

const rateField = (name, title) =>
  defineField({
    name,
    title,
    type: 'number',
    validation: (rule) => rule.min(0),
  })

export const carType = defineType({
  name: 'car',
  title: 'Cars',
  type: 'document',
  fields: [
    defineField({ name: 'name', title: 'Name', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'slug', title: 'URL slug', type: 'slug', options: { source: 'name' }, validation: (rule) => rule.required() }),
    defineField({ name: 'type', title: 'Category', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'transmission', title: 'Transmission', type: 'string' }),
    defineField({ name: 'fuelType', title: 'Fuel type', type: 'string' }),
    defineField({ name: 'seats', title: 'Seats', type: 'number', validation: (rule) => rule.min(1) }),
    defineField({ name: 'doors', title: 'Doors', type: 'number', validation: (rule) => rule.min(1) }),
    defineField({ name: 'overview', title: 'Overview', type: 'text', rows: 4 }),
    defineField({ name: 'features', title: 'Features', type: 'array', of: [defineArrayMember({ type: 'string' })] }),
    defineField({ name: 'requirements', title: 'Requirements', type: 'array', of: [defineArrayMember({ type: 'string' })] }),
    defineField({ name: 'mainImage', title: 'Main photo', type: 'image', options: { hotspot: true }, validation: (rule) => rule.required() }),
    defineField({ name: 'gallery', title: 'Gallery', type: 'array', of: [defineArrayMember({ type: 'image', options: { hotspot: true } })] }),
    defineField({ name: 'dailyRate', title: 'Starting daily rate (PHP)', type: 'number', validation: (rule) => rule.required().min(0) }),
    defineField({ name: 'rates', title: 'Location rates (PHP)', type: 'object', fields: [
      defineField({ name: 'withinNcr', title: 'Within NCR', type: 'object', fields: [rateField('twelveHours', '12 hours'), rateField('twentyFourHours', '24 hours')] }),
      defineField({ name: 'outsideNcr', title: 'Outside NCR', type: 'object', fields: [rateField('twelveHours', '12 hours'), rateField('twentyFourHours', '24 hours')] }),
      defineField({ name: 'anyPointLuzon', title: 'Any point of Luzon', type: 'object', fields: [rateField('twentyFourHours', '24 hours')] }),
    ] }),
    defineField({ name: 'isListed', title: 'Show on website', type: 'boolean', initialValue: true }),
    defineField({ name: 'sortOrder', title: 'Display order', type: 'number', initialValue: 0 }),
  ],
  preview: { select: { title: 'name', subtitle: 'type', media: 'mainImage' } },
})
