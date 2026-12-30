import { shouldRegisterServiceWorker } from './pwaDisplay.js'

export function registerProductionServiceWorker({
  hostname = typeof window !== 'undefined' ? window.location.hostname : '',
  serviceWorker = typeof navigator !== 'undefined' ? navigator.serviceWorker : null
} = {}) {
  let registrationPromise = null

  if (shouldRegisterServiceWorker(hostname) && serviceWorker) {
    registrationPromise = serviceWorker.register('/sw.js').catch((error) => {
      console.error('Service worker registration failed:', error)
      return null
    })
  }

  return registrationPromise
}
