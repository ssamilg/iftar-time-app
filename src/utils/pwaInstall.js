import { getPreviewDemoMode, isPreviewDemoEnabled } from './previewDemo.js'
import { isStandaloneDisplay } from './pwaDisplay.js'
import {
  captureInstallPromptEarly,
  promptInstall,
  subscribeInstallPrompt
} from './installPromptEarly.js'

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

export function getSafariMajorVersion(userAgent = '') {
  const match = String(userAgent).match(/Version\/(\d+)/)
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
        getSafariMajorVersion(ua) >= 26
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
  forceIosDemo = false,
  awaitingBip = false
} = {}) {
  let mode = 'hidden'
  let showButton = false
  let reserveSlot = false

  if (standalone) {
    mode = 'hidden'
  } else if (forceIosDemo || iosVariant) {
    mode = 'ios'
    showButton = true
  } else if (canPromptAndroid) {
    mode = 'android'
    showButton = true
  } else if (awaitingBip) {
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
  matchStandalone = () => isStandaloneDisplay()
} = {}) {
  captureInstallPromptEarly()

  let installed = matchStandalone()

  return {
    subscribe(listener) {
      return subscribeInstallPrompt((snapshot) => {
        if (snapshot.installed || matchStandalone()) {
          installed = true
        }

        listener({
          canPrompt: !installed && snapshot.canPrompt,
          installed,
          awaitingBip: !installed && snapshot.awaitingBip
        })
      })
    },
    prompt() {
      return promptInstall()
    },
    dispose() {}
  }
}
