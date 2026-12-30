import { describe, expect, it } from 'vitest'
import { timesTRTranslation } from '@/utils/prayerLabels'

describe('timesTRTranslation', () => {
  it('uses Turkish İmsak spelling for Fajr', () => {
    expect(timesTRTranslation.Fajr).toBe('İmsak')
    expect(timesTRTranslation.Fajr).not.toBe('Imsak')
  })
})
