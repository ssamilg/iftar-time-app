import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'

const getDiyanetPrayerTimes = vi.fn()
const getAladhanPrayerTimes = vi.fn()
const getPreviewDemoMode = vi.fn(() => null)

vi.mock('@/services/diyanetService', () => ({
  getDiyanetPrayerTimes: (...args) => getDiyanetPrayerTimes(...args)
}))

vi.mock('@/services/aladhanService', () => ({
  getAladhanPrayerTimes: (...args) => getAladhanPrayerTimes(...args)
}))

vi.mock('@/utils/previewDemo', () => ({
  getPreviewDemoMode: (...args) => getPreviewDemoMode(...args)
}))

vi.mock('@/utils/fetchResilience', async () => {
  const actual = await vi.importActual('@/utils/fetchResilience')
  return {
    ...actual,
    sleep: async () => undefined,
    DIYANET_RETRY_BACKOFF_MS: 0,
    raceWithTimeout: (promise) => promise
  }
})

function usablePair() {
  const day = {
    data: {
      timings: { Fajr: '05:30', Maghrib: '18:10' },
      date: { hijri: { day: 1, month: { number: 9 }, year: 1447 } }
    }
  }

  return {
    today: day,
    tomorrow: day,
    monthly: []
  }
}

describe('store fetchAllTimes product rules', () => {
  let useStore

  beforeEach(async () => {
    vi.resetModules()
    getDiyanetPrayerTimes.mockReset()
    getAladhanPrayerTimes.mockReset()
    getPreviewDemoMode.mockReset()
    getPreviewDemoMode.mockReturnValue(null)

    const storage = new Map()
    vi.stubGlobal('localStorage', {
      getItem: (key) => (storage.has(key) ? storage.get(key) : null),
      setItem: (key, value) => {
        storage.set(key, String(value))
      },
      removeItem: (key) => {
        storage.delete(key)
      },
      clear: () => {
        storage.clear()
      }
    })
    vi.stubGlobal('navigator', { onLine: true })

    setActivePinia(createPinia())
    ;({ useStore } = await import('../index.js'))
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('never calls Aladhan when Diyanet fails all three attempts', async () => {
    getDiyanetPrayerTimes.mockRejectedValue(new Error('Diyanet down'))
    const store = useStore()

    await expect(store.fetchAllTimes()).rejects.toThrow()

    expect(getDiyanetPrayerTimes).toHaveBeenCalledTimes(3)
    expect(getAladhanPrayerTimes).not.toHaveBeenCalled()
    expect(store.fetchError).toBe(true)
    expect(store.dataSource).toBe(null)
  })

  it('returns to the error screen when the chosen fallback fails', async () => {
    getAladhanPrayerTimes.mockRejectedValue(new Error('Aladhan down'))
    const store = useStore()

    await expect(store.fetchFallbackTimes()).rejects.toThrow()

    expect(store.fetchError).toBe(true)
    expect(store.fallbackFailed).toBe(true)
    expect(store.hasCountdownData).toBe(false)
    expect(store.dataSource).toBe(null)
    expect(store.fetchErrorCopy.detail).toBe('Yedek kaynaktan da vakitler alınamadı.')
  })

  it('uses the Diyanet-unavailable copy after primary retries fail', async () => {
    getDiyanetPrayerTimes.mockRejectedValue(new Error('Diyanet down'))
    const store = useStore()

    await expect(store.fetchAllTimes()).rejects.toThrow()

    expect(store.fallbackFailed).toBe(false)
    expect(store.fetchErrorCopy).toEqual({
      title: 'Vakitler alınamadı',
      detail: 'Diyanet vakit servisine şu an ulaşılamıyor.'
    })
  })

  it('ignores a stale Diyanet success after a newer fetch started', async () => {
    let resolveFirst
    getDiyanetPrayerTimes
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveFirst = resolve
          })
      )
      .mockResolvedValueOnce(usablePair())

    const store = useStore()
    const first = store.fetchAllTimes()
    const second = store.fetchAllTimes()

    await second
    resolveFirst(usablePair())
    const firstResult = await first

    expect(firstResult).toBe(null)
    expect(store.dataSource).toBe('diyanet')
    expect(getDiyanetPrayerTimes).toHaveBeenCalledTimes(2)
    expect(getAladhanPrayerTimes).not.toHaveBeenCalled()
  })

  it('uses usable Diyanet localStorage cache when the browser is offline', async () => {
    vi.stubGlobal('navigator', { onLine: false })
    getDiyanetPrayerTimes.mockResolvedValue(usablePair())
    const store = useStore()

    await store.fetchAllTimes()

    expect(store.dataSource).toBe('diyanet')
    expect(store.fetchError).toBe(false)
    expect(store.hasCountdownData).toBe(true)
    expect(store.prayerTimes?.data?.timings?.Maghrib).toBe('18:10')
    expect(store.nextDayTimes?.data?.timings?.Fajr).toBe('05:30')
    expect(getDiyanetPrayerTimes).toHaveBeenCalledTimes(1)
    expect(getAladhanPrayerTimes).not.toHaveBeenCalled()
  })

  it('keeps the offline screen when offline and Diyanet cache is unusable', async () => {
    vi.stubGlobal('navigator', { onLine: false })
    getDiyanetPrayerTimes.mockRejectedValue(new Error('No cache'))
    const store = useStore()

    await expect(store.fetchAllTimes()).rejects.toThrow('Offline')

    expect(store.fetchError).toBe(true)
    expect(store.fetchErrorCopy.title).toBe('Bağlantı yok')
    expect(store.dataSource).toBe(null)
    expect(getAladhanPrayerTimes).not.toHaveBeenCalled()
  })

  it('keeps ?demo=offline on the offline screen without reading Diyanet cache', async () => {
    getPreviewDemoMode.mockReturnValue('offline')
    getDiyanetPrayerTimes.mockResolvedValue(usablePair())
    const store = useStore()

    await expect(store.fetchAllTimes()).rejects.toThrow('Offline')

    expect(store.fetchErrorCopy.title).toBe('Bağlantı yok')
    expect(getDiyanetPrayerTimes).not.toHaveBeenCalled()
    expect(getAladhanPrayerTimes).not.toHaveBeenCalled()
  })
})
