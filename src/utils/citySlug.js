import { cities } from '../data/cities.js'
import { normalizeTurkish } from './diyanetFormat.js'

export const SITE_ORIGIN = 'https://iftar.app'

export function toCitySlug(cityName) {
  let slug = ''

  if (cityName) {
    slug = normalizeTurkish(String(cityName)).toLowerCase()
  }

  return slug
}

export function findCityBySlug(slug) {
  const normalized = String(slug || '')
    .replace(/^\/+|\/+$/g, '')
    .toLowerCase()
  let match = null

  if (normalized) {
    match = cities.find((city) => toCitySlug(city.name) === normalized) || null
  }

  return match
}

export function getCityPath(cityName) {
  const slug = toCitySlug(cityName)
  let path = '/'

  if (slug) {
    path = `/${slug}`
  }

  return path
}

export function getCityHtmlFileName(cityNameOrSlug) {
  const slug = toCitySlug(cityNameOrSlug) || String(cityNameOrSlug || '').toLowerCase()
  let fileName = ''

  if (slug) {
    fileName = `${slug}.html`
  }

  return fileName
}

export function parseCitySlugFromPath(pathname) {
  const raw = String(pathname || '/')
  const withoutHtml = raw.replace(/\.html$/i, '')
  const trimmed = withoutHtml.replace(/\/+$/, '') || '/'
  let slug = null

  if (trimmed !== '/') {
    const parts = trimmed.split('/').filter(Boolean)

    if (parts.length === 1) {
      slug = parts[0].toLowerCase()
    }
  }

  return slug
}

export function isCitySlugPath(pathname) {
  const slug = parseCitySlugFromPath(pathname)
  let isCity = false

  if (slug) {
    isCity = !!findCityBySlug(slug)
  }

  return isCity
}

export function cityPageMeta(cityName) {
  const slug = toCitySlug(cityName)
  const path = getCityPath(cityName)
  const title = `${cityName} iftar vakti | iftar.app`
  const description =
    `${cityName} için iftar ve imsak sayacı ile namaz vakitleri. ` +
    `Ramazan 2027 imsakiyesi ve günlük vakitler iftar.app üzerinde.`
  const canonical = `${SITE_ORIGIN}${path}`
  const heading = `${cityName} iftar vakti`

  return {
    slug,
    title,
    description,
    path,
    canonical,
    heading,
    htmlFileName: getCityHtmlFileName(slug)
  }
}

export function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export function buildCityDirectoryHtml() {
  const links = cities
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name, 'tr'))
    .map((city) => {
      const meta = cityPageMeta(city.name)
      return `<a href="${meta.path}">${escapeHtml(city.name)}</a>`
    })
    .join('\n      ')

  return `<nav class="city-seo-nav" aria-label="Türkiye şehir iftar vakitleri">
    <p class="city-seo-nav__title">Türkiye iftar vakitleri</p>
    <div class="city-seo-nav__links">
      ${links}
    </div>
  </nav>`
}
