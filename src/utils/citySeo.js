import { cityPageMeta, findCityBySlug, parseCitySlugFromPath } from '@/utils/citySlug'

const HOME_TITLE = 'Iftar.app - Iftara ne kadar kaldı?'
const HOME_DESCRIPTION =
  'Ramazan için sade ve minimalist iftar ve namaz vakti takipçisi. ' +
  'Türkiye genelindeki şehirler için doğru namaz vakitlerini öğrenin.'
const HOME_CANONICAL = 'https://iftar.app'

function setMetaByName(name, content) {
  const el = document.querySelector(`meta[name="${name}"]`)

  if (el) {
    el.setAttribute('content', content)
  }
}

function setMetaByProperty(property, content) {
  const el = document.querySelector(`meta[property="${property}"]`)

  if (el) {
    el.setAttribute('content', content)
  }
}

function setCanonical(href) {
  const el = document.querySelector('link[rel="canonical"]')

  if (el) {
    el.setAttribute('href', href)
  }
}

export function applyHomeDocumentMeta() {
  document.title = HOME_TITLE
  setMetaByName('description', HOME_DESCRIPTION)
  setMetaByName('twitter:title', HOME_TITLE)
  setMetaByName('twitter:description', HOME_DESCRIPTION)
  setMetaByProperty('og:title', 'Iftar.app - İftara ne kadar kaldı?')
  setMetaByProperty('og:description', HOME_DESCRIPTION)
  setMetaByProperty('og:url', HOME_CANONICAL)
  setCanonical(HOME_CANONICAL)
}

export function applyCityDocumentMeta(cityName) {
  const meta = cityPageMeta(cityName)

  document.title = meta.title
  setMetaByName('description', meta.description)
  setMetaByName('twitter:title', meta.title)
  setMetaByName('twitter:description', meta.description)
  setMetaByProperty('og:title', meta.title)
  setMetaByProperty('og:description', meta.description)
  setMetaByProperty('og:url', meta.canonical)
  setCanonical(meta.canonical)
}

export function syncCityPath(cityName, { replace = false } = {}) {
  const nextPath = cityPageMeta(cityName).path
  const current = `${window.location.pathname}`.replace(/\/+$/, '') || '/'
  const target = nextPath.replace(/\/+$/, '') || '/'
  let changed = false

  if (current !== target) {
    const method = replace ? 'replaceState' : 'pushState'
    window.history[method]({}, '', nextPath)
    changed = true
  }

  applyCityDocumentMeta(cityName)

  return changed
}

export function isOnCityPath() {
  const slug = parseCitySlugFromPath(window.location.pathname)
  return !!findCityBySlug(slug)
}

export function syncHomePath({ replace = false } = {}) {
  const current = `${window.location.pathname}`.replace(/\/+$/, '') || '/'
  let changed = false

  if (current !== '/') {
    const method = replace ? 'replaceState' : 'pushState'
    window.history[method]({}, '', '/')
    changed = true
  }

  applyHomeDocumentMeta()

  return changed
}
