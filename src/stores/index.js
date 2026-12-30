import { defineStore } from 'pinia'
import axios from '@/plugins/axios'
import { getDiyanetPrayerTimes } from '@/services/diyanetService'
import { getAladhanPrayerTimes } from '@/services/aladhanService'
import { canShowCountdown, hasUsablePrayerPayload } from '@/utils/prayerPayload'
import { getFetchErrorCopy } from '@/utils/fetchErrorCopy'
import { getPreviewDemoMode } from '@/utils/previewDemo'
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
  sleep
} from '@/utils/fetchResilience'

function applyResult(store, result, source) {
  store.prayerTimes = result.today
  store.nextDayTimes = result.tomorrow
  store.monthlyTimes = result.monthly || []
  store.hijriDate = result.today?.data?.date?.hijri || null
  store.dataSource = source
  store.fetchError = false
  store.isOffline = false
  store.fallbackFailed = false
  store.retryAttempt = 0
}

function clearTimes(store) {
  store.prayerTimes = null
  store.nextDayTimes = null
  store.monthlyTimes = []
  store.hijriDate = null
  store.dataSource = null
}

function isUsablePair(result) {
  return !!result && hasUsablePrayerPayload(result.today) && hasUsablePrayerPayload(result.tomorrow)
}

function markFetchFailed(store, { offline = false, fallbackFailed = false } = {}) {
  clearTimes(store)
  store.fetchError = true
  store.isOffline = offline
  store.fallbackFailed = !offline && fallbackFailed
  store.retryAttempt = 0
  store.dataSource = null
}

async function loadDiyanetWithRetries(store, generation) {
  let loaded = false

  for (let attempt = 1; attempt <= DIYANET_MAX_ATTEMPTS; attempt += 1) {
    if (!isCurrentFetchGeneration(store.fetchGeneration, generation)) {
      break
    }

    store.retryAttempt = attempt

    try {
      const diyanetResult = await raceWithTimeout(
        getDiyanetPrayerTimes(store.selectedCity),
        DIYANET_ATTEMPT_TIMEOUT_MS,
        `Diyanet attempt ${attempt} timed out`
      )

      if (!isCurrentFetchGeneration(store.fetchGeneration, generation)) {
        break
      }

      if (isUsablePair(diyanetResult)) {
        applyResult(store, diyanetResult, 'diyanet')
        loaded = true
        break
      }
    } catch (error) {
      console.error(`Diyanet fetch attempt ${attempt} failed:`, error)
    }

    if (attempt < DIYANET_MAX_ATTEMPTS) {
      await sleep(DIYANET_RETRY_BACKOFF_MS)

      if (!isCurrentFetchGeneration(store.fetchGeneration, generation)) {
        break
      }
    }
  }

  return loaded
}

async function loadAladhan(store, generation) {
  let loaded = false

  try {
    const aladhanResult = await getAladhanPrayerTimes(store.selectedCity)

    if (
      isCurrentFetchGeneration(store.fetchGeneration, generation) &&
      isUsablePair(aladhanResult)
    ) {
      applyResult(store, aladhanResult, 'aladhan')
      loaded = true
    }
  } catch (error) {
    console.error('Aladhan fallback failed:', error)
  }

  return loaded
}

export const useStore = defineStore('index', {
  state: () => ({
    selectedCity: localStorage.getItem('selectedCity') || 'Ankara',
    prayerTimes: null,
    nextDayTimes: null,
    monthlyTimes: [],
    isLoading: false,
    fetchError: false,
    isOffline: false,
    fallbackFailed: false,
    retryAttempt: 0,
    dataSource: null,
    hijriDate: null,
    fetchGeneration: 0
  }),

  getters: {
    hasCountdownData(state) {
      return canShowCountdown(state.prayerTimes, state.nextDayTimes)
    },
    isFallbackSource(state) {
      return state.dataSource === 'aladhan'
    },
    canOfferFallback(state) {
      return shouldOfferAladhanFallback(state.isOffline)
    },
    loadingStatusMessage(state) {
      let message = 'Vakitler yükleniyor...'

      if (shouldShowRetryStatus(state.retryAttempt)) {
        message = formatRetryStatusMessage(state.retryAttempt)
      }

      return message
    },
    fetchErrorCopy(state) {
      return getFetchErrorCopy({
        isOffline: state.isOffline,
        fallbackFailed: state.fallbackFailed
      })
    }
  },

  actions: {
    setSelectedCity(city) {
      this.selectedCity = city
      localStorage.setItem('selectedCity', city)
    },

    async fetchTimesByCity(params) {
      this.isLoading = true
      try {
        const { data: response } = await axios.get('timingsByCity', {
          params: {
            ...params,
            city: this.selectedCity
          }
        })

        this.prayerTimes = response
        this.hijriDate = response?.data?.date?.hijri
        return { data: response }
      } catch (error) {
        console.error('Error fetching prayer times:', error)
        throw error
      }
    },

    async fetchTimesByCityAndDate(date, params) {
      try {
        const { data: response } = await axios.get(`timingsByCity/${date}`, {
          params: {
            ...params,
            city: this.selectedCity
          }
        })
        this.nextDayTimes = response
        return { data: response }
      } catch (error) {
        console.error('Error fetching next day times:', error)
        throw error
      } finally {
        this.isLoading = false
      }
    },

    async fetchAllTimes() {
      const generation = nextFetchGeneration(this.fetchGeneration)
      this.fetchGeneration = generation
      this.isLoading = true
      this.fetchError = false
      this.isOffline = false
      this.fallbackFailed = false
      this.retryAttempt = 0

      const demoMode = getPreviewDemoMode()
      let lastError = null
      let result = null

      try {
        if (demoMode === 'offline') {
          if (isCurrentFetchGeneration(this.fetchGeneration, generation)) {
            markFetchFailed(this, { offline: true })
          }
          lastError = new Error('Offline')
        } else if (isBrowserOffline()) {
          try {
            const diyanetResult = await getDiyanetPrayerTimes(this.selectedCity)

            if (!isCurrentFetchGeneration(this.fetchGeneration, generation)) {
              lastError = null
            } else if (isUsablePair(diyanetResult)) {
              applyResult(this, diyanetResult, 'diyanet')
            } else {
              markFetchFailed(this, { offline: true })
              lastError = new Error('Offline')
            }
          } catch (error) {
            console.error('Offline Diyanet cache read failed:', error)
            if (isCurrentFetchGeneration(this.fetchGeneration, generation)) {
              markFetchFailed(this, { offline: true })
            }
            lastError = new Error('Offline')
          }
        } else if (demoMode === 'retrying') {
          this.retryAttempt = 2
        } else if (demoMode === 'fallback') {
          const loaded = await loadAladhan(this, generation)
          if (!loaded && isCurrentFetchGeneration(this.fetchGeneration, generation)) {
            markFetchFailed(this, { fallbackFailed: true })
            lastError = new Error('Aladhan fallback unavailable')
          }
        } else if (demoMode === 'error') {
          if (isCurrentFetchGeneration(this.fetchGeneration, generation)) {
            markFetchFailed(this)
          }
          lastError = new Error('Demo error')
        } else {
          const loaded = await loadDiyanetWithRetries(this, generation)
          if (!loaded && isCurrentFetchGeneration(this.fetchGeneration, generation)) {
            markFetchFailed(this)
            lastError = new Error('Diyanet unavailable')
          }
        }

        if (!isCurrentFetchGeneration(this.fetchGeneration, generation)) {
          result = null
        } else if (demoMode === 'retrying') {
          result = null
        } else if (!this.hasCountdownData) {
          throw lastError || new Error('Prayer times unavailable')
        } else {
          result = {
            prayerTimes: this.prayerTimes,
            nextDayTimes: this.nextDayTimes,
            dataSource: this.dataSource
          }
        }
      } catch (error) {
        if (isCurrentFetchGeneration(this.fetchGeneration, generation) && !this.fetchError) {
          markFetchFailed(this)
        }
        console.error('Error fetching all times:', error)
        throw error
      } finally {
        if (isCurrentFetchGeneration(this.fetchGeneration, generation) && demoMode !== 'retrying') {
          this.isLoading = false
        }
      }

      return result
    },

    async fetchFallbackTimes() {
      const generation = nextFetchGeneration(this.fetchGeneration)
      this.fetchGeneration = generation
      this.isLoading = true
      this.fetchError = false
      this.isOffline = false
      this.fallbackFailed = false
      this.retryAttempt = 0

      let result = null

      try {
        if (isBrowserOffline()) {
          if (isCurrentFetchGeneration(this.fetchGeneration, generation)) {
            markFetchFailed(this, { offline: true })
          }
          throw new Error('Offline')
        }

        const loaded = await loadAladhan(this, generation)

        if (!isCurrentFetchGeneration(this.fetchGeneration, generation)) {
          result = null
        } else if (!loaded || !this.hasCountdownData) {
          markFetchFailed(this, { fallbackFailed: true })
          throw new Error('Aladhan fallback unavailable')
        } else {
          result = {
            prayerTimes: this.prayerTimes,
            nextDayTimes: this.nextDayTimes,
            dataSource: this.dataSource
          }
        }
      } catch (error) {
        if (isCurrentFetchGeneration(this.fetchGeneration, generation) && !this.fetchError) {
          markFetchFailed(this, { fallbackFailed: true })
        }
        console.error('Error fetching fallback times:', error)
        throw error
      } finally {
        if (isCurrentFetchGeneration(this.fetchGeneration, generation)) {
          this.isLoading = false
        }
      }

      return result
    }
  }
})
