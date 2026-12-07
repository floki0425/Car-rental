import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { schemaTypes } from './schemaTypes/index.js'

export default defineConfig({
  name: 'hoppins',
  title: 'Hoppins Website',
  projectId: process.env.SANITY_STUDIO_PROJECT_ID || 'replace-me',
  dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  plugins: [structureTool({
    structure: (S) => S.list().title('Website content').items([
      S.listItem().title('Homepage').id('homePage').child(
        S.document().schemaType('homePage').documentId('homePage'),
      ),
      S.documentTypeListItem('car').title('Cars'),
    ]),
  })],
  schema: {
    types: schemaTypes,
    // The homepage is a single fixed document; editors open it from the list, never create another.
    templates: (templates) => templates.filter((template) => template.schemaType !== 'homePage'),
  },
})
