import type { MetadataRoute } from 'next'

import { NO_INDEX, SITE_URL } from '~/config/env'

const robots = (): MetadataRoute.Robots => {
  return {
    rules: [
      {
        userAgent: '*',
        ...(NO_INDEX && { disallow: '/' }),
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}

export default robots
