import { cities } from '@/data/cities'
import { normalizeTurkish } from '@/utils/diyanetFormat'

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

export function parseCitySlugFromPath(pathname) {
  const raw = String(pathname || '/')
  const trimmed = raw.replace(/\/+$/, '') || '/'
  let slug = null

  if (trimmed !== '/') {
    const parts = trimmed.split('/').filter(Boolean)

    if (parts.length === 1) {
      slug = parts[0].toLowerCase()
    }
  }

  return slug
}

export function cityPageMeta(cityName) {
  const title = `${cityName} iftar vakti | iftar.app`
  const description =
    `${cityName} için iftar ve imsak sayacı ile namaz vakitleri. ` +
    `Ramazan 2027 imsakiyesi ve günlük vakitler iftar.app üzerinde.`
  const path = getCityPath(cityName)
  const canonical = `https://iftar.app${path}`
  const heading = `${cityName} iftar vakti`

  return {
    title,
    description,
    path,
    canonical,
    heading
  }
}
