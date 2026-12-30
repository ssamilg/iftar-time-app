import { shouldRegisterServiceWorker } from './pwaDisplay.js'

const FONT_HOSTS = new Set(['fonts.googleapis.com', 'fonts.gstatic.com'])
const WARM_DELAYS_MS = [0, 1000, 3000, 8000]

let queuedWarmTimer = null

function resolveWarmUrl(urlString) {
  let resolved = null

  try {
    if (typeof window !== 'undefined' && window.location?.origin) {
      resolved = new URL(urlString, window.location.origin)
    } else {
      resolved = new URL(urlString)
    }
  } catch {
    resolved = null
  }

  return resolved
}

function isWarmableUrl(urlString) {
  let warmable = false
  const url = resolveWarmUrl(urlString)

  if (url) {
    const isAsset =
      typeof window !== 'undefined' &&
      url.origin === window.location.origin &&
      url.pathname.startsWith('/assets/')
    const isFont = FONT_HOSTS.has(url.hostname)
    warmable = isAsset || isFont
  }

  return warmable
}

function collectWarmUrls() {
  const urls = new Set()

  if (typeof performance !== 'undefined' && typeof performance.getEntriesByType === 'function') {
    for (const entry of performance.getEntriesByType('resource')) {
      if (isWarmableUrl(entry.name)) {
        urls.add(entry.name)
      }
    }
  }

  if (typeof document !== 'undefined') {
    const links = document.querySelectorAll(
      'link[rel="stylesheet"], link[rel="preload"][as="style"], link[rel="preload"][as="font"]'
    )
    links.forEach((link) => {
      if (link.href) {
        urls.add(link.href)
      }
    })
  }

  return [...urls]
}

export function extractFontFileUrls(cssText) {
  const urls = []
  const matches = String(cssText).matchAll(/url\((['"]?)(https?:\/\/[^)'"]+)\1\)/g)

  for (const match of matches) {
    if (match[2] && !urls.includes(match[2])) {
      urls.push(match[2])
    }
  }

  return urls
}

async function warmUrl(urlString, fetchImpl) {
  let warmed = false
  const parsed = resolveWarmUrl(urlString)

  if (!parsed) {
    return warmed
  }

  const requestUrl = parsed.href
  const isGoogleCss =
    parsed.hostname === 'fonts.googleapis.com' && parsed.pathname.startsWith('/css')

  try {
    const response = await fetchImpl(requestUrl, {
      mode: 'cors',
      credentials: 'omit'
    })

    if (response && (response.ok || response.type === 'opaque')) {
      warmed = true
    }

    if (isGoogleCss && response && response.ok) {
      const cssText = await response.clone().text()
      const fontFiles = extractFontFileUrls(cssText)
      await Promise.all(fontFiles.map((fontUrl) => warmUrl(fontUrl, fetchImpl)))
    }
  } catch {
    warmed = false
  }

  return warmed
}

export async function waitForServiceWorkerController(
  serviceWorker = typeof navigator !== 'undefined' ? navigator.serviceWorker : null,
  timeoutMs = 8000
) {
  let ready = false

  if (serviceWorker?.controller) {
    ready = true
  } else if (serviceWorker) {
    ready = await new Promise((resolve) => {
      let settled = false

      const finish = (value) => {
        if (!settled) {
          settled = true
          serviceWorker.removeEventListener('controllerchange', onChange)
          clearTimeout(timer)
          resolve(value)
        }
      }

      const onChange = () => {
        finish(!!serviceWorker.controller)
      }

      const timer = setTimeout(() => {
        finish(!!serviceWorker.controller)
      }, timeoutMs)

      serviceWorker.addEventListener('controllerchange', onChange)
    })
  }

  return ready
}

export async function warmVisitedAssetCaches({
  serviceWorker = typeof navigator !== 'undefined' ? navigator.serviceWorker : null,
  fetchImpl = typeof fetch === 'function' ? fetch : null,
  extraUrls = []
} = {}) {
  let warmed = 0

  if (serviceWorker?.controller && fetchImpl) {
    const urls = new Set(collectWarmUrls())
    for (const url of extraUrls) {
      if (url && isWarmableUrl(url)) {
        urls.add(url)
      }
    }

    for (const url of urls) {
      const ok = await warmUrl(url, fetchImpl)
      if (ok) {
        warmed += 1
      }
    }
  }

  return warmed
}

export function queueOfflineAssetWarm({
  delayMs = 400,
  serviceWorker = typeof navigator !== 'undefined' ? navigator.serviceWorker : null,
  fetchImpl = typeof fetch === 'function' ? fetch : null,
  extraUrls = []
} = {}) {
  if (queuedWarmTimer) {
    clearTimeout(queuedWarmTimer)
  }

  queuedWarmTimer = setTimeout(() => {
    queuedWarmTimer = null
    waitForServiceWorkerController(serviceWorker)
      .then((hasController) => {
        let result = 0
        if (hasController) {
          result = warmVisitedAssetCaches({ serviceWorker, fetchImpl, extraUrls })
        }
        return result
      })
      .catch(() => {})
  }, delayMs)
}

export function scheduleOfflineAssetWarm({
  serviceWorker = typeof navigator !== 'undefined' ? navigator.serviceWorker : null,
  fetchImpl = typeof fetch === 'function' ? fetch : null,
  delaysMs = WARM_DELAYS_MS
} = {}) {
  const timers = []

  if (serviceWorker && fetchImpl) {
    const run = async () => {
      const hasController = await waitForServiceWorkerController(serviceWorker)
      if (hasController) {
        await warmVisitedAssetCaches({ serviceWorker, fetchImpl })
      }
    }

    for (const delay of delaysMs) {
      timers.push(
        setTimeout(() => {
          run().catch(() => {})
        }, delay)
      )
    }
  }

  return () => {
    for (const timer of timers) {
      clearTimeout(timer)
    }
  }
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
        scheduleOfflineAssetWarm({ serviceWorker })
        return registration
      })
      .catch((error) => {
        console.error('Service worker registration failed:', error)
        return null
      })
  }

  return registrationPromise
}
