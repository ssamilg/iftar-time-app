export function stripTimingOffset(value) {
  let result = value

  if (typeof value === 'string') {
    result = value.trim().split(/\s+/)[0]
  }

  return result
}

export function hasUsablePrayerPayload(payload) {
  const timings = payload?.data?.timings
  let usable = false

  if (timings && timings.Fajr && timings.Maghrib) {
    usable = true
  }

  return usable
}

export function canShowCountdown(prayerTimes, nextDayTimes) {
  return hasUsablePrayerPayload(prayerTimes) && hasUsablePrayerPayload(nextDayTimes)
}
