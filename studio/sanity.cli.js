import { defineCliConfig } from 'sanity/cli'

export default defineCliConfig({
  studioHost: 'hoppins',
  deployment: { appId: 'a4h27446o69jnin92stesl1w' },
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID || 'fujp6y2s',
    dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  },
})
