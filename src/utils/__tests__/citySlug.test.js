import { describe, expect, it } from 'vitest'
import { cities } from '../../data/cities.js'
import {
  cityPageMeta,
  findCityBySlug,
  getCityPath,
  parseCitySlugFromPath,
  toCitySlug
} from '../citySlug.js'

describe('toCitySlug', () => {
  it('normalizes Turkish letters to ASCII slugs', () => {
    expect(toCitySlug('İstanbul')).toBe('istanbul')
    expect(toCitySlug('Şanlıurfa')).toBe('sanliurfa')
    expect(toCitySlug('Iğdır')).toBe('igdir')
    expect(toCitySlug('Çanakkale')).toBe('canakkale')
  })
})

describe('findCityBySlug', () => {
  it('resolves all 81 provinces', () => {
    expect(cities).toHaveLength(81)

    for (const city of cities) {
      expect(findCityBySlug(toCitySlug(city.name))?.name).toBe(city.name)
    }
  })

  it('returns null for unknown slugs', () => {
    expect(findCityBySlug('not-a-city')).toBeNull()
    expect(findCityBySlug('')).toBeNull()
  })
})

describe('parseCitySlugFromPath', () => {
  it('reads a single-segment city path', () => {
    expect(parseCitySlugFromPath('/istanbul')).toBe('istanbul')
    expect(parseCitySlugFromPath('/istanbul/')).toBe('istanbul')
    expect(parseCitySlugFromPath('/istanbul.html')).toBe('istanbul')
    expect(parseCitySlugFromPath('/')).toBeNull()
    expect(parseCitySlugFromPath('/a/b')).toBeNull()
  })
})

describe('getCityPath and cityPageMeta', () => {
  it('builds no-trailing-slash path and SEO copy for a city', () => {
    expect(getCityPath('İstanbul')).toBe('/istanbul')

    const meta = cityPageMeta('İstanbul')
    expect(meta.heading).toBe('İstanbul iftar vakti')
    expect(meta.title).toContain('İstanbul iftar vakti')
    expect(meta.canonical).toBe('https://iftar.app/istanbul')
    expect(meta.htmlFileName).toBe('istanbul.html')
    expect(meta.path.endsWith('/')).toBe(false)
  })
})
