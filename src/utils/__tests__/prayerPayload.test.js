import { describe, expect, it } from 'vitest'
import { canShowCountdown, hasUsablePrayerPayload, stripTimingOffset } from '../prayerPayload.js'

const usable = {
  data: {
    timings: {
      Fajr: '05:30',
      Maghrib: '18:10'
    }
  }
}

describe('hasUsablePrayerPayload', () => {
  it('rejects null, empty, and missing Maghrib/Fajr', () => {
    expect(hasUsablePrayerPayload(null)).toBe(false)
    expect(hasUsablePrayerPayload({})).toBe(false)
    expect(hasUsablePrayerPayload({ data: { timings: { Fajr: '05:30' } } })).toBe(false)
    expect(hasUsablePrayerPayload({ data: { timings: { Maghrib: '18:10' } } })).toBe(false)
  })

  it('accepts a payload with Fajr and Maghrib', () => {
    expect(hasUsablePrayerPayload(usable)).toBe(true)
  })
})

describe('canShowCountdown', () => {
  it('must not allow a countdown when times are missing', () => {
    expect(canShowCountdown(null, null)).toBe(false)
    expect(canShowCountdown(usable, null)).toBe(false)
    expect(canShowCountdown(null, usable)).toBe(false)
  })

  it('allows a countdown only when today and tomorrow are usable', () => {
    expect(canShowCountdown(usable, usable)).toBe(true)
  })
})

describe('stripTimingOffset', () => {
  it('removes Aladhan timezone suffixes from clock strings', () => {
    expect(stripTimingOffset('17:31 (+03)')).toBe('17:31')
    expect(stripTimingOffset('06:50')).toBe('06:50')
  })
})
