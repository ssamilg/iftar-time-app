export const STANDALONE_CITY_READY_KEY = 'pwaStandaloneCityReady'

function readStandaloneMediaMatch() {
  let matches = false

  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    matches = window.matchMedia('(display-mode: standalone)').matches
  }

  return matches
}

function readIosStandalone() {
  return typeof navigator !== 'undefined' && navigator.standalone === true
}

export function isStandaloneDisplay(
  mediaMatches = readStandaloneMediaMatch(),
  iosStandalone = readIosStandalone()
) {
  return mediaMatches === true || iosStandalone === true
}

export function shouldPromptStandaloneCity(
  storage = typeof localStorage !== 'undefined' ? localStorage : null,
  standalone = isStandaloneDisplay()
) {
  let shouldPrompt = false

  if (standalone && storage) {
    shouldPrompt = storage.getItem(STANDALONE_CITY_READY_KEY) !== '1'
  }

  return shouldPrompt
}

export function markStandaloneCityReady(
  storage = typeof localStorage !== 'undefined' ? localStorage : null,
  standalone = isStandaloneDisplay()
) {
  if (storage && standalone) {
    storage.setItem(STANDALONE_CITY_READY_KEY, '1')
  }
}

export function shouldRegisterServiceWorker(
  hostname = typeof window !== 'undefined' ? window.location.hostname : ''
) {
  return hostname === 'iftar.app'
}
