import { queueOfflineAssetWarm } from './registerServiceWorker.js'

export const DEFAULT_THEME = 'islamic'

export const THEME_FONT_HREF = {
  light: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;700&display=swap',
  dark: 'https://fonts.googleapis.com/css2?family=Roboto:wght@400;700&display=swap',
  islamic: 'https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@400;700&display=swap',
  sufi: 'https://fonts.googleapis.com/css2?family=El+Messiri:wght@400..700&display=swap',
  ottoman: 'https://fonts.googleapis.com/css2?family=Prata&display=swap',
  seljuk: 'https://fonts.googleapis.com/css2?family=Faculty+Glyphic&display=swap',
  andalus: 'https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&display=swap',
  digital: 'https://fonts.googleapis.com/css2?family=VT323&display=swap',
  ssg: 'https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600&display=swap',
  dune: 'https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@400;500;600&display=swap'
}

const STYLESHEET_ID = 'theme-font-stylesheet'
const PRELOAD_ID = 'theme-font-preload'
const SETTINGS_PREVIEW_ID = 'theme-font-settings-preview'

const THEME_LABEL_TEXT = 'ModernDarkIslamicSufiOttomanSeljukAndalusDigitalSSGDune'

const SETTINGS_FONT_FAMILIES = [
  'Inter:wght@700',
  'Roboto:wght@700',
  'Aref+Ruqaa:wght@700',
  'El+Messiri:wght@700',
  'Prata',
  'Faculty+Glyphic',
  'Amiri:wght@700',
  'VT323',
  'Poppins:wght@600',
  'Chakra+Petch:wght@600'
]

export function getThemeFontHref(theme) {
  const href = THEME_FONT_HREF[theme] || THEME_FONT_HREF[DEFAULT_THEME]
  return href
}

export function applyThemeFont(theme) {
  let result = false
  const href = getThemeFontHref(theme)

  if (typeof document !== 'undefined') {
    let preload = document.getElementById(PRELOAD_ID)
    if (!preload) {
      preload = document.createElement('link')
      preload.id = PRELOAD_ID
      preload.rel = 'preload'
      preload.as = 'style'
      document.head.appendChild(preload)
    }
    preload.href = href

    let stylesheet = document.getElementById(STYLESHEET_ID)
    if (!stylesheet) {
      stylesheet = document.createElement('link')
      stylesheet.id = STYLESHEET_ID
      stylesheet.rel = 'stylesheet'
      document.head.appendChild(stylesheet)
    }
    if (stylesheet.getAttribute('href') !== href) {
      stylesheet.href = href
    }

    result = true
    queueOfflineAssetWarm({ delayMs: 500, extraUrls: [href] })
  }

  return result
}

export function getSettingsThemeFontHref() {
  const familyQuery = SETTINGS_FONT_FAMILIES.map((family) => `family=${family}`).join('&')
  const href =
    `https://fonts.googleapis.com/css2?${familyQuery}` +
    `&text=${encodeURIComponent(THEME_LABEL_TEXT)}&display=swap`
  return href
}

export function loadSettingsThemeFonts() {
  let result = false

  if (typeof document !== 'undefined') {
    let stylesheet = document.getElementById(SETTINGS_PREVIEW_ID)
    if (!stylesheet) {
      stylesheet = document.createElement('link')
      stylesheet.id = SETTINGS_PREVIEW_ID
      stylesheet.rel = 'stylesheet'
      stylesheet.href = getSettingsThemeFontHref()
      document.head.appendChild(stylesheet)
    }
    result = true
  }

  return result
}
