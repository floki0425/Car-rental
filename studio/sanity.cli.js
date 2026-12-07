import { defineCliConfig } from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID || 'fujp6y2s',
    dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  },
})
