let deferredPrompt = null
let installed = false
let awaitingBip = false
let bipWaitTimer = null
let captureStarted = false
const listeners = new Set()

function notify() {
  for (const listener of listeners) {
    listener(getInstallPromptSnapshot())
  }
}

export function getInstallPromptSnapshot() {
  return {
    canPrompt: !installed && deferredPrompt != null,
    installed,
    awaitingBip: awaitingBip && !installed && deferredPrompt == null
  }
}

export function isChromiumInstallCandidate(
  userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : ''
) {
  const ua = userAgent || ''
  const isIos = /iPad|iPhone|iPod/i.test(ua)
  const isChromium =
    /Chrome|Chromium|Edg|OPR|SamsungBrowser/i.test(ua) && !/CriOS|EdgiOS|FxiOS/i.test(ua)
  return !isIos && isChromium
}

export function captureInstallPromptEarly({
  addEventListener = typeof window !== 'undefined' ? window.addEventListener.bind(window) : null,
  userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : '',
  bipWaitMs = 2500
} = {}) {
  if (!addEventListener || captureStarted) {
    return
  }

  captureStarted = true

  if (isChromiumInstallCandidate(userAgent)) {
    awaitingBip = true
    bipWaitTimer = setTimeout(() => {
      awaitingBip = false
      bipWaitTimer = null
      notify()
    }, bipWaitMs)
  }

  addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    deferredPrompt = event
    awaitingBip = false
    if (bipWaitTimer) {
      clearTimeout(bipWaitTimer)
      bipWaitTimer = null
    }
    notify()
  })

  addEventListener('appinstalled', () => {
    deferredPrompt = null
    installed = true
    awaitingBip = false
    if (bipWaitTimer) {
      clearTimeout(bipWaitTimer)
      bipWaitTimer = null
    }
    notify()
  })
}

export function subscribeInstallPrompt(listener) {
  listeners.add(listener)
  listener(getInstallPromptSnapshot())

  return () => {
    listeners.delete(listener)
  }
}

export async function promptInstall() {
  let accepted = false

  if (deferredPrompt) {
    deferredPrompt.prompt()
    const choice = await deferredPrompt.userChoice
    accepted = choice?.outcome === 'accepted'
    deferredPrompt = null
    notify()
  }

  return accepted
}

export function __resetInstallPromptEarlyForTests() {
  deferredPrompt = null
  installed = false
  awaitingBip = false
  captureStarted = false
  if (bipWaitTimer) {
    clearTimeout(bipWaitTimer)
    bipWaitTimer = null
  }
  listeners.clear()
}
