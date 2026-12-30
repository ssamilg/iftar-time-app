import { describe, expect, it, vi } from 'vitest'
import {
  DIYANET_ATTEMPT_TIMEOUT_MS,
  DIYANET_MAX_ATTEMPTS,
  DIYANET_RETRY_BACKOFF_MS,
  formatRetryStatusMessage,
  isBrowserOffline,
  isCurrentFetchGeneration,
  nextFetchGeneration,
  raceWithTimeout,
  shouldOfferAladhanFallback,
  shouldShowRetryStatus,
  worstCaseDiyanetWaitMs
} from '../fetchResilience.js'

describe('fetchResilience', () => {
  it('increments fetch generations so abandoned responses can be ignored', () => {
    expect(nextFetchGeneration(0)).toBe(1)
    expect(nextFetchGeneration(4)).toBe(5)
    expect(isCurrentFetchGeneration(3, 3)).toBe(true)
    expect(isCurrentFetchGeneration(4, 3)).toBe(false)
  })

  it('detects offline and hides Aladhan fallback while offline', () => {
    expect(isBrowserOffline(false)).toBe(true)
    expect(isBrowserOffline(true)).toBe(false)
    expect(shouldOfferAladhanFallback(true)).toBe(false)
    expect(shouldOfferAladhanFallback(false)).toBe(true)
  })

  it('shows retry copy only after the first attempt', () => {
    expect(shouldShowRetryStatus(1)).toBe(false)
    expect(shouldShowRetryStatus(2)).toBe(true)
    expect(shouldShowRetryStatus(3)).toBe(true)
    expect(formatRetryStatusMessage(2)).toBe('Vakitler alınıyor, yeniden deneniyor (2/3)')
    expect(formatRetryStatusMessage(3)).toBe('Vakitler alınıyor, yeniden deneniyor (3/3)')
  })

  it('documents worst-case Diyanet wait as 3 attempt deadlines plus 2 backoffs', () => {
    expect(DIYANET_MAX_ATTEMPTS).toBe(3)
    expect(DIYANET_ATTEMPT_TIMEOUT_MS).toBe(5000)
    expect(DIYANET_RETRY_BACKOFF_MS).toBe(1000)
    expect(worstCaseDiyanetWaitMs()).toBe(17000)
  })

  it('enforces a per-attempt wall-clock deadline', async () => {
    vi.useFakeTimers()

    const slow = new Promise((resolve) => {
      setTimeout(() => resolve('late'), 10000)
    })
    const raced = raceWithTimeout(slow, 1000, 'deadline')

    const assertion = expect(raced).rejects.toThrow('deadline')
    await vi.advanceTimersByTimeAsync(1000)
    await assertion

    vi.useRealTimers()
  })
})
