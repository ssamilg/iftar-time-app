export function getCountdownParts(diffMs) {
  let hours = 0
  let minutes = 0
  let seconds = 0
  let completed = false

  if (diffMs <= 0) {
    completed = true
  } else {
    hours = Math.floor((diffMs / (1000 * 60 * 60)) % 24)
    minutes = Math.floor((diffMs / 1000 / 60) % 60)
    seconds = Math.floor((diffMs / 1000) % 60)
  }

  return { hours, minutes, seconds, completed }
}

export function resolveTimerMode(now, sahur, iftar) {
  let mode = 'iftar'
  let isNextSahur = false

  if (sahur > now) {
    mode = 'sahur'
  } else if (now > sahur && now < iftar) {
    mode = 'iftar'
  } else if (now > iftar && now > sahur) {
    isNextSahur = true
    mode = 'sahur'
  }

  return { mode, isNextSahur }
}

export function applyClockTime(baseDate, timeStr) {
  const [hour, minute] = timeStr.split(':')
  return new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate(),
    Number(hour),
    Number(minute)
  )
}

export function getPrayerTimeIndex(times, now) {
  const currentTimestamp = new Date(now).setHours(now.getHours(), now.getMinutes(), 0, 0)
  let currentIndex = -1

  times.forEach((time, index) => {
    const [hours, minutes] = time.time.split(':')
    const timestamp = new Date(now).setHours(Number(hours), Number(minutes), 0, 0)

    if (currentTimestamp >= timestamp) {
      currentIndex = index
    }
  })

  return currentIndex
}
