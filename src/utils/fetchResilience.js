export const DIYANET_MAX_ATTEMPTS = 3
export const DIYANET_ATTEMPT_TIMEOUT_MS = 5000
export const DIYANET_RETRY_BACKOFF_MS = 1000

export function nextFetchGeneration(current) {
  return (current || 0) + 1
}

export function isCurrentFetchGeneration(active, candidate) {
  return active === candidate
}

export function isBrowserOffline(onlineStatus) {
  let status = onlineStatus

  if (status === undefined) {
    status = typeof navigator !== 'undefined' ? navigator.onLine : true
  }

  return status === false
}

export function shouldOfferAladhanFallback(isOffline) {
  return !isOffline
}

export function shouldShowRetryStatus(attempt, maxAttempts = DIYANET_MAX_ATTEMPTS) {
  return attempt > 1 && attempt <= maxAttempts
}

export function formatRetryStatusMessage(attempt, maxAttempts = DIYANET_MAX_ATTEMPTS) {
  return `Vakitler alınıyor, yeniden deneniyor (${attempt}/${maxAttempts})`
}

export function worstCaseDiyanetWaitMs(
  maxAttempts = DIYANET_MAX_ATTEMPTS,
  timeoutMs = DIYANET_ATTEMPT_TIMEOUT_MS,
  backoffMs = DIYANET_RETRY_BACKOFF_MS
) {
  const timeouts = maxAttempts * timeoutMs
  const backoffs = Math.max(0, maxAttempts - 1) * backoffMs
  return timeouts + backoffs
}

export function sleep(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

export function raceWithTimeout(promise, timeoutMs, message = 'Attempt timeout') {
  let timeoutId = null
  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new Error(message))
    }, timeoutMs)
  })

  return Promise.race([promise, timeoutPromise]).finally(() => {
    if (timeoutId !== null) {
      clearTimeout(timeoutId)
    }
  })
}
