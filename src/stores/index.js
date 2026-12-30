import { defineStore } from 'pinia'
import axios from '@/plugins/axios'
import { getDiyanetPrayerTimes } from '@/services/diyanetService'
import { getAladhanPrayerTimes } from '@/services/aladhanService'
import { canShowCountdown, chooseTimesSource, hasUsablePrayerPayload } from '@/utils/prayerPayload'
import { getPreviewDemoMode } from '@/utils/previewDemo'

function applyResult(store, result, source) {
  store.prayerTimes = result.today
  store.nextDayTimes = result.tomorrow
  store.monthlyTimes = result.monthly || []
  store.hijriDate = result.today?.data?.date?.hijri || null
  store.dataSource = source
  store.fetchError = false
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

export const useStore = defineStore('index', {
  state: () => ({
    selectedCity: localStorage.getItem('selectedCity') || 'Ankara',
    prayerTimes: null,
    nextDayTimes: null,
    monthlyTimes: [],
    isLoading: false,
    fetchError: false,
    dataSource: null,
    hijriDate: null
  }),

  getters: {
    hasCountdownData(state) {
      return canShowCountdown(state.prayerTimes, state.nextDayTimes)
    },
    isFallbackSource(state) {
      return state.dataSource === 'aladhan'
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
      this.isLoading = true
      this.fetchError = false

      const demoMode = getPreviewDemoMode()
      let diyanetResult = null
      let aladhanResult = null
      let lastError = null

      try {
        if (demoMode !== 'error' && demoMode !== 'fallback') {
          try {
            diyanetResult = await getDiyanetPrayerTimes(this.selectedCity)
          } catch (error) {
            lastError = error
            console.error('Diyanet fetch failed, trying Aladhan fallback:', error)
          }
        }

        const diyanetOk = isUsablePair(diyanetResult)

        if (!diyanetOk && demoMode !== 'error') {
          try {
            aladhanResult = await getAladhanPrayerTimes(this.selectedCity)
          } catch (error) {
            lastError = error
            console.error('Aladhan fallback failed:', error)
          }
        }

        const aladhanOk = isUsablePair(aladhanResult)
        const source = chooseTimesSource(diyanetOk, aladhanOk)

        if (source === 'diyanet') {
          applyResult(this, diyanetResult, source)
        } else if (source === 'aladhan') {
          applyResult(this, aladhanResult, source)
        } else {
          clearTimes(this)
          this.fetchError = true
          throw lastError || new Error('Prayer times unavailable')
        }

        return {
          prayerTimes: this.prayerTimes,
          nextDayTimes: this.nextDayTimes,
          dataSource: this.dataSource
        }
      } catch (error) {
        if (!this.fetchError) {
          clearTimes(this)
          this.fetchError = true
        }
        console.error('Error fetching all times:', error)
        throw error
      } finally {
        this.isLoading = false
      }
    }
  }
})
