import { describe, expect, it } from 'vitest'
import {
  applyClockTime,
  getCountdownParts,
  getPrayerTimeIndex,
  resolveTimerMode
} from '../prayerCountdown.js'

describe('getCountdownParts', () => {
  it('splits a positive duration into hours, minutes, and seconds', () => {
    const parts = getCountdownParts((2 * 60 * 60 + 15 * 60 + 9) * 1000)

    expect(parts).toEqual({
      hours: 2,
      minutes: 15,
      seconds: 9,
      completed: false
    })
  })

  it('marks the countdown completed when the target is now or past', () => {
    expect(getCountdownParts(0)).toEqual({
      hours: 0,
      minutes: 0,
      seconds: 0,
      completed: true
    })
    expect(getCountdownParts(-1000).completed).toBe(true)
  })
})

describe('resolveTimerMode', () => {
  it('counts down to sahur before fajr', () => {
    const now = new Date(2026, 2, 1, 4, 0, 0)
    const sahur = new Date(2026, 2, 1, 5, 30, 0)
    const iftar = new Date(2026, 2, 1, 18, 10, 0)

    expect(resolveTimerMode(now, sahur, iftar)).toEqual({
      mode: 'sahur',
      isNextSahur: false
    })
  })

  it('counts down to iftar between fajr and maghrib', () => {
    const now = new Date(2026, 2, 1, 12, 0, 0)
    const sahur = new Date(2026, 2, 1, 5, 30, 0)
    const iftar = new Date(2026, 2, 1, 18, 10, 0)

    expect(resolveTimerMode(now, sahur, iftar)).toEqual({
      mode: 'iftar',
      isNextSahur: false
    })
  })

  it('switches to next-day sahur after iftar', () => {
    const now = new Date(2026, 2, 1, 21, 0, 0)
    const sahur = new Date(2026, 2, 1, 5, 30, 0)
    const iftar = new Date(2026, 2, 1, 18, 10, 0)

    expect(resolveTimerMode(now, sahur, iftar)).toEqual({
      mode: 'sahur',
      isNextSahur: true
    })
  })
})

describe('applyClockTime', () => {
  it('applies HH:mm onto the given calendar day', () => {
    const base = new Date(2026, 2, 15, 9, 0, 0)
    const result = applyClockTime(base, '18:42')

    expect(result.getFullYear()).toBe(2026)
    expect(result.getMonth()).toBe(2)
    expect(result.getDate()).toBe(15)
    expect(result.getHours()).toBe(18)
    expect(result.getMinutes()).toBe(42)
  })
})

describe('getPrayerTimeIndex', () => {
  const times = [
    { name: 'İmsak', time: '05:30' },
    { name: 'Güneş', time: '07:00' },
    { name: 'Öğle', time: '13:00' },
    { name: 'İkindi', time: '16:00' },
    { name: 'Akşam', time: '18:10' },
    { name: 'Yatsı', time: '19:40' }
  ]

  it('returns -1 before the first prayer of the day', () => {
    expect(getPrayerTimeIndex(times, new Date(2026, 2, 1, 4, 0, 0))).toBe(-1)
  })

  it('returns the latest prayer that has already started', () => {
    expect(getPrayerTimeIndex(times, new Date(2026, 2, 1, 13, 5, 0))).toBe(2)
    expect(getPrayerTimeIndex(times, new Date(2026, 2, 1, 19, 40, 0))).toBe(5)
  })
})
