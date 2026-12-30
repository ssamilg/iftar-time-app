import axios from 'axios'
import { formatDiyanetDay, getDateStr, normalizeTurkish } from '@/utils/diyanetFormat'
import { DIYANET_ATTEMPT_TIMEOUT_MS } from '@/utils/fetchResilience'

const API_BASE = 'https://ezanvakti.emushaf.net'
const CITIES_CACHE_KEY = 'diyanet_cache_cities'
const REQUEST_TIMEOUT_MS = DIYANET_ATTEMPT_TIMEOUT_MS

const client = axios.create({
  timeout: REQUEST_TIMEOUT_MS
})

function getCachedCities() {
  const raw = localStorage.getItem(CITIES_CACHE_KEY)
  let result = null

  if (raw) {
    result = JSON.parse(raw)
  }

  return result
}

function setCachedCities(data) {
  localStorage.setItem(CITIES_CACHE_KEY, JSON.stringify(data))
}

function getCachedTimes(cityName) {
  const raw = localStorage.getItem(`diyanet_cache_${cityName}`)
  let result = null

  if (raw) {
    const parsed = JSON.parse(raw)
    const todayStr = getDateStr(new Date())
    const hasToday = parsed.some((item) => item.MiladiTarihKisa === todayStr)

    if (hasToday) {
      result = parsed
    }
  }

  return result
}

function setCachedTimes(cityName, data) {
  localStorage.setItem(`diyanet_cache_${cityName}`, JSON.stringify(data))
}

async function fetchDistrictID(cityName) {
  const normalizedCity = normalizeTurkish(cityName)

  let cities = getCachedCities()
  if (!cities) {
    const { data } = await client.get(`${API_BASE}/sehirler/2`)
    cities = data
    setCachedCities(cities)
  }

  const city = cities.find((c) => normalizeTurkish(c.SehirAdi) === normalizedCity)

  if (!city) {
    throw new Error(`City not found: ${cityName}`)
  }

  const { data: districts } = await client.get(`${API_BASE}/ilceler/${city.SehirID}`)
  const district = districts.find((d) => normalizeTurkish(d.IlceAdi) === normalizedCity)

  if (!district) {
    throw new Error(`District not found: ${cityName}`)
  }

  return district.IlceID
}

export async function getDiyanetPrayerTimes(cityName) {
  let timesArray = getCachedTimes(cityName)

  if (!timesArray) {
    const districtID = await fetchDistrictID(cityName)
    const { data } = await client.get(`${API_BASE}/vakitler/${districtID}`)
    timesArray = data
    setCachedTimes(cityName, timesArray)
  }

  const today = new Date()
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)

  const todayData = timesArray.find((item) => item.MiladiTarihKisa === getDateStr(today))
  const tomorrowData = timesArray.find((item) => item.MiladiTarihKisa === getDateStr(tomorrow))

  return {
    today: todayData ? formatDiyanetDay(todayData) : null,
    tomorrow: tomorrowData ? formatDiyanetDay(tomorrowData) : null,
    monthly: timesArray
  }
}
