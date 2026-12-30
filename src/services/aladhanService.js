import axios from 'axios'
import dayjs from 'dayjs'
import { stripTimingOffset } from '@/utils/prayerPayload'

const API_BASE = 'https://api.aladhan.com/v1'
const REQUEST_TIMEOUT_MS = 12000
const METHOD_DIYANET = 13
const TIMEZONE = 'Europe/Istanbul'
const COUNTRY = 'Turkey'

const client = axios.create({
  baseURL: API_BASE,
  timeout: REQUEST_TIMEOUT_MS
})

function aladhanCityName(cityName) {
  return cityName
    .replace(/İ/g, 'I')
    .replace(/ı/g, 'i')
    .replace(/Ş/g, 'S')
    .replace(/ş/g, 's')
    .replace(/Ğ/g, 'G')
    .replace(/ğ/g, 'g')
    .replace(/Ü/g, 'U')
    .replace(/ü/g, 'u')
    .replace(/Ö/g, 'O')
    .replace(/ö/g, 'o')
    .replace(/Ç/g, 'C')
    .replace(/ç/g, 'c')
}

function cityParams(cityName) {
  return {
    city: aladhanCityName(cityName),
    country: COUNTRY,
    method: METHOD_DIYANET,
    timezonestring: TIMEZONE
  }
}

function formatTimingsPayload(day) {
  const timings = day.timings
  const hijri = day.date.hijri

  return {
    data: {
      timings: {
        Fajr: stripTimingOffset(timings.Fajr),
        Sunrise: stripTimingOffset(timings.Sunrise),
        Dhuhr: stripTimingOffset(timings.Dhuhr),
        Asr: stripTimingOffset(timings.Asr),
        Maghrib: stripTimingOffset(timings.Maghrib),
        Isha: stripTimingOffset(timings.Isha)
      },
      date: {
        hijri: {
          day: parseInt(hijri.day, 10),
          month: { number: hijri.month.number },
          year: parseInt(hijri.year, 10)
        }
      }
    }
  }
}

function toDiyanetDate(dashDate) {
  const [dd, mm, yyyy] = dashDate.split('-')
  return `${dd}.${mm}.${yyyy}`
}

function formatMonthDay(day) {
  const timings = day.timings
  const gregorian = day.date.gregorian
  const hijri = day.date.hijri

  return {
    MiladiTarihKisa: toDiyanetDate(gregorian.date),
    HicriTarihKisa: toDiyanetDate(hijri.date),
    Imsak: stripTimingOffset(timings.Fajr),
    Gunes: stripTimingOffset(timings.Sunrise),
    Ogle: stripTimingOffset(timings.Dhuhr),
    Ikindi: stripTimingOffset(timings.Asr),
    Aksam: stripTimingOffset(timings.Maghrib),
    Yatsi: stripTimingOffset(timings.Isha)
  }
}

async function fetchTimingsForDate(cityName, date) {
  const dateStr = dayjs(date).format('DD-MM-YYYY')
  const { data: response } = await client.get(`timingsByCity/${dateStr}`, {
    params: cityParams(cityName)
  })

  return formatTimingsPayload(response.data)
}

async function fetchMonthly(cityName, date) {
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const { data: response } = await client.get(`calendarByCity/${year}/${month}`, {
    params: cityParams(cityName)
  })

  return (response.data || []).map(formatMonthDay)
}

export async function getAladhanPrayerTimes(cityName) {
  const today = new Date()
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)

  const [todayPayload, tomorrowPayload, monthly] = await Promise.all([
    fetchTimingsForDate(cityName, today),
    fetchTimingsForDate(cityName, tomorrow),
    fetchMonthly(cityName, today)
  ])

  return {
    today: todayPayload,
    tomorrow: tomorrowPayload,
    monthly
  }
}
