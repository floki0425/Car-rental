import { GET as getAvailability } from './api/availability.js'
import { POST as postInquiry } from './api/inquiry.js'
import { json } from './server/booking.js'

const routes = {
  '/api/availability': { GET: getAvailability },
  '/api/inquiry': { POST: postInquiry },
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url)
    const route = routes[pathname]
    if (route) {
      const handler = route[request.method]
      return handler ? handler(request, env) : json({ error: 'Method not allowed' }, 405)
    }
    if (pathname.startsWith('/api/')) return json({ error: 'Not found' }, 404)
    return env.ASSETS.fetch(request)
  },
}
