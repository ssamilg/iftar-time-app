import { shouldRegisterServiceWorker } from './pwaDisplay.js'

function collectWarmUrls() {
  const urls = new Set()

  if (typeof performance !== 'undefined' && typeof performance.getEntriesByType === 'function') {
    for (const entry of performance.getEntriesByType('resource')) {
      try {
        const url = new URL(entry.name)
        const isAsset = url.origin === window.location.origin && url.pathname.startsWith('/assets/')
        const isFont =
          url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com'

        if (isAsset || isFont) {
          urls.add(entry.name)
        }
      } catch {
        // ignore invalid resource URLs
      }
    }
  }

  if (typeof document !== 'undefined') {
    document
      .querySelectorAll('link[rel="stylesheet"], link[rel="preload"][as="style"]')
      .forEach((link) => {
        if (link.href) {
          urls.add(link.href)
        }
      })
  }

  return [...urls]
}

export async function warmVisitedAssetCaches({
  serviceWorker = typeof navigator !== 'undefined' ? navigator.serviceWorker : null,
  fetchImpl = typeof fetch === 'function' ? fetch : null
} = {}) {
  let warmed = 0

  if (serviceWorker?.controller && fetchImpl) {
    const urls = collectWarmUrls()
    await Promise.all(
      urls.map(async (url) => {
        try {
          await fetchImpl(url, { credentials: 'same-origin', mode: 'cors' })
          warmed += 1
        } catch {
          // best-effort warm for offline
        }
      })
    )
  }

  return warmed
}

export function registerProductionServiceWorker({
  hostname = typeof window !== 'undefined' ? window.location.hostname : '',
  serviceWorker = typeof navigator !== 'undefined' ? navigator.serviceWorker : null
} = {}) {
  let registrationPromise = null

  if (shouldRegisterServiceWorker(hostname) && serviceWorker) {
    registrationPromise = serviceWorker
      .register('/sw.js')
      .then(async (registration) => {
        await serviceWorker.ready
        await warmVisitedAssetCaches({ serviceWorker })
        return registration
      })
      .catch((error) => {
        console.error('Service worker registration failed:', error)
        return null
      })
  }

  return registrationPromise
}
