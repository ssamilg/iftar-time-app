import { describe, expect, it } from 'vitest'
import {
  formatDiyanetDay,
  getDateStr,
  hasUsableDiyanetCache,
  normalizeTurkish,
  parseHijriDate
} from '../diyanetFormat.js'
import { cities } from '../../data/cities.js'

describe('getDateStr', () => {
  it('formats dates as DD.MM.YYYY for Diyanet lookups', () => {
    expect(getDateStr(new Date(2026, 2, 9))).toBe('09.03.2026')
  })
})

describe('hasUsableDiyanetCache', () => {
  it('rejects caches that only cover today (tomorrow missing)', () => {
    const now = new Date(2026, 2, 9)
    const cache = [{ MiladiTarihKisa: '09.03.2026' }]

    expect(hasUsableDiyanetCache(cache, now)).toBe(false)
  })

  it('accepts caches that cover today and tomorrow', () => {
    const now = new Date(2026, 2, 9)
    const cache = [{ MiladiTarihKisa: '09.03.2026' }, { MiladiTarihKisa: '10.03.2026' }]

    expect(hasUsableDiyanetCache(cache, now)).toBe(true)
  })
})

describe('normalizeTurkish', () => {
  it('normalizes Turkish letters for city matching', () => {
    expect(normalizeTurkish('İstanbul')).toBe('ISTANBUL')
    expect(normalizeTurkish('Şanlıurfa')).toBe('SANLIURFA')
    expect(normalizeTurkish('Iğdır')).toBe('IGDIR')
  })
})

describe('parseHijriDate', () => {
  it('parses Diyanet short Hijri dates', () => {
    expect(parseHijriDate('01.09.1447')).toEqual({
      day: 1,
      month: { number: 9 },
      year: 1447
    })
  })

  it('returns null for missing input', () => {
    expect(parseHijriDate(null)).toBeNull()
  })
})

describe('formatDiyanetDay', () => {
  it('maps Diyanet fields onto the Aladhan-shaped timings object', () => {
    const formatted = formatDiyanetDay({
      Imsak: '05:31',
      Gunes: '07:02',
      Ogle: '13:05',
      Ikindi: '16:11',
      Aksam: '18:15',
      Yatsi: '19:45',
      HicriTarihKisa: '10.09.1447'
    })

    expect(formatted.data.timings).toEqual({
      Fajr: '05:31',
      Sunrise: '07:02',
      Dhuhr: '13:05',
      Asr: '16:11',
      Maghrib: '18:15',
      Isha: '19:45'
    })
    expect(formatted.data.date.hijri.day).toBe(10)
  })
})

describe('cities', () => {
  it('includes all 81 Turkish provinces', () => {
    expect(cities).toHaveLength(81)
    expect(cities.some((city) => city.name === 'İstanbul')).toBe(true)
  })
})
