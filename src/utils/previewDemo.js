export function isPreviewDemoEnabled() {
  return import.meta.env.DEV === true || import.meta.env.VITE_ENABLE_DEBUG_FLAGS === 'true'
}

export function getPreviewDemoMode(search = '') {
  let mode = null

  if (isPreviewDemoEnabled()) {
    const query = search || (typeof window !== 'undefined' ? window.location.search : '')
    const demo = new URLSearchParams(query).get('demo')

    if (demo === 'error' || demo === 'fallback') {
      mode = demo
    }
  }

  return mode
}
