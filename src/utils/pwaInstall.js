import { getPreviewDemoMode, isPreviewDemoEnabled } from './previewDemo.js'
import { isStandaloneDisplay } from './pwaDisplay.js'

const IN_APP_UA =
  /Instagram|FBAN|FBAV|FB_IAB|FBIOS|Line\/|Twitter|TikTok|Snapchat|LinkedInApp|MicroMessenger|WhatsApp|GSA\//i

export const INSTALL_VARIANTS = {
  SAFARI_CURRENT: 'safari-current',
  SAFARI_LEGACY: 'safari-legacy',
  CHROME: 'chrome',
  EDGE: 'edge',
  FIREFOX: 'firefox',
  OTHER: 'other',
  IN_APP: 'in-app'
}

export function isIosDevice(userAgent = '', platform = '', maxTouchPoints = 0) {
  const ua = userAgent || ''
  const isClassicIos = /iPad|iPhone|iPod/i.test(ua)
  const isIpadOs = platform === 'MacIntel' && maxTouchPoints > 1
  return isClassicIos || isIpadOs
}

export function getIosMajorVersion(userAgent = '') {
  const match = String(userAgent).match(/OS (\d+)[._]/)
  let version = 0

  if (match) {
    version = Number.parseInt(match[1], 10) || 0
  }

  return version
}

export function getIosInstallVariant(
  userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : '',
  platform = typeof navigator !== 'undefined' ? navigator.platform : '',
  maxTouchPoints = typeof navigator !== 'undefined' ? navigator.maxTouchPoints || 0 : 0
) {
  const ua = userAgent || ''
  let variant = null

  if (isIosDevice(ua, platform, maxTouchPoints)) {
    if (IN_APP_UA.test(ua)) {
      variant = INSTALL_VARIANTS.IN_APP
    } else if (/CriOS/i.test(ua)) {
      variant = INSTALL_VARIANTS.CHROME
    } else if (/EdgiOS|EdgiPad/i.test(ua)) {
      variant = INSTALL_VARIANTS.EDGE
    } else if (/FxiOS/i.test(ua)) {
      variant = INSTALL_VARIANTS.FIREFOX
    } else if (/Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo/i.test(ua)) {
      variant =
        getIosMajorVersion(ua) >= 18
          ? INSTALL_VARIANTS.SAFARI_CURRENT
          : INSTALL_VARIANTS.SAFARI_LEGACY
    } else {
      variant = INSTALL_VARIANTS.OTHER
    }
  }

  return variant
}

export function shouldForceIosInstallDemo(search = '') {
  return isPreviewDemoEnabled() && getPreviewDemoMode(search) === 'ios'
}

export function getInstallAriaLabel(mode) {
  let label = 'Ana ekrana ekle'

  if (mode === 'android') {
    label = 'Uygulamayı yükle'
  }

  return label
}

export function resolveInstallUiState({
  standalone = false,
  iosVariant = null,
  canPromptAndroid = false,
  forceIosDemo = false
} = {}) {
  let mode = 'hidden'
  let showButton = false
  let reserveSlot = false

  if (standalone) {
    mode = 'hidden'
  } else if (forceIosDemo || iosVariant) {
    mode = 'ios'
    showButton = true
    reserveSlot = true
  } else if (canPromptAndroid) {
    mode = 'android'
    showButton = true
    reserveSlot = true
  } else {
    reserveSlot = true
  }

  return {
    mode,
    showButton,
    reserveSlot,
    ariaLabel: getInstallAriaLabel(mode)
  }
}

export function createInstallPromptController({
  addEventListener = typeof window !== 'undefined'
    ? window.addEventListener.bind(window)
    : () => {},
  removeEventListener = typeof window !== 'undefined'
    ? window.removeEventListener.bind(window)
    : () => {},
  matchStandalone = () => isStandaloneDisplay()
} = {}) {
  let deferredPrompt = null
  let installed = matchStandalone()
  const listeners = new Set()

  const notify = () => {
    for (const listener of listeners) {
      listener({
        canPrompt: !installed && deferredPrompt != null,
        installed
      })
    }
  }

  const onBeforeInstall = (event) => {
    event.preventDefault()
    deferredPrompt = event
    notify()
  }

  const onAppInstalled = () => {
    deferredPrompt = null
    installed = true
    notify()
  }

  addEventListener('beforeinstallprompt', onBeforeInstall)
  addEventListener('appinstalled', onAppInstalled)

  return {
    subscribe(listener) {
      listeners.add(listener)
      listener({
        canPrompt: !installed && deferredPrompt != null,
        installed
      })

      return () => {
        listeners.delete(listener)
      }
    },
    async prompt() {
      let accepted = false

      if (deferredPrompt) {
        deferredPrompt.prompt()
        const choice = await deferredPrompt.userChoice
        accepted = choice?.outcome === 'accepted'
        deferredPrompt = null
        notify()
      }

      return accepted
    },
    dispose() {
      removeEventListener('beforeinstallprompt', onBeforeInstall)
      removeEventListener('appinstalled', onAppInstalled)
      listeners.clear()
    }
  }
}
