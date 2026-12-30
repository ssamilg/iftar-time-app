import { describe, expect, it } from 'vitest'
import { getFetchErrorCopy } from '../fetchErrorCopy.js'

describe('getFetchErrorCopy', () => {
  it('uses the Diyanet-unavailable message for the online primary error', () => {
    expect(getFetchErrorCopy()).toEqual({
      title: 'Vakitler alınamadı',
      detail: 'Diyanet vakit servisine şu an ulaşılamıyor.'
    })
  })

  it('keeps the offline connection wording', () => {
    expect(getFetchErrorCopy({ isOffline: true })).toEqual({
      title: 'Bağlantı yok',
      detail: 'İnternet bağlantınızı kontrol edip tekrar deneyin.'
    })
  })

  it('does not claim only Diyanet is down when the fallback also fails', () => {
    expect(getFetchErrorCopy({ fallbackFailed: true })).toEqual({
      title: 'Vakitler alınamadı',
      detail: 'Yedek kaynaktan da vakitler alınamadı.'
    })
  })
})
