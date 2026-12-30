<script setup>
import dayjs from 'dayjs'
import 'dayjs/locale/tr'
import { computed, onMounted, onUnmounted, reactive, ref } from 'vue'
import { useStore } from '@/stores'
import CountdownTimer from '@/components/CountdownTimer.vue'
import PrayerTimes from '@/components/PrayerTimes.vue'
import ImsakiyeDrawer from '@/components/ImsakiyeDrawer.vue'
import InstallDrawer from '@/components/InstallDrawer.vue'
import SettingsPage from '@/views/SettingsPage.vue'
import { getHijriMonthById } from '@/constants/hijriMonths'
import { applyClockTime, resolveTimerMode } from '@/utils/prayerCountdown'
import { timesTRTranslation } from '@/utils/prayerLabels'
import { isStandaloneDisplay } from '@/utils/pwaDisplay'
import {
  INSTALL_VARIANTS,
  createInstallPromptController,
  getIosInstallVariant,
  resolveInstallUiState,
  shouldForceIosInstallDemo
} from '@/utils/pwaInstall'

dayjs.locale('tr')

const props = defineProps({
  currentTheme: {
    type: String,
    required: true
  },
  themes: {
    type: Array,
    required: true
  }
})

const emit = defineEmits(['back', 'ready', 'updateSettings'])

const store = useStore()
const showSettings = ref(false)
const showDate = ref(localStorage.getItem('showDate') !== 'false')
const showHijriDate = ref(localStorage.getItem('showHijriDate') !== 'false')
const showSeconds = ref(localStorage.getItem('showSeconds') !== 'false')
const showPrayerTimes = ref(localStorage.getItem('showPrayerTimes') !== 'false')
const showPattern = ref(localStorage.getItem('showPattern') !== 'false')
const showDua = ref(false)
const showImsakiye = ref(false)
const showInstallDrawer = ref(false)
const canPromptAndroid = ref(false)
const awaitingBip = ref(false)
const isInstalled = ref(isStandaloneDisplay())
const iosVariant = ref(
  getIosInstallVariant(
    typeof navigator !== 'undefined' ? navigator.userAgent : '',
    typeof navigator !== 'undefined' ? navigator.platform : '',
    typeof navigator !== 'undefined' ? navigator.maxTouchPoints || 0 : 0
  )
)
const forceIosDemo = ref(shouldForceIosInstallDemo())

let installPromptController = null
let unsubscribeInstallPrompt = null

const state = reactive({
  times: [],
  isNextSahur: false,
  nextTimeLabel: ''
})

const installUi = computed(() => {
  return resolveInstallUiState({
    standalone: isInstalled.value,
    iosVariant: iosVariant.value,
    canPromptAndroid: canPromptAndroid.value,
    forceIosDemo: forceIosDemo.value,
    awaitingBip: awaitingBip.value
  })
})

const installDrawerVariant = computed(() => {
  let variant = iosVariant.value || INSTALL_VARIANTS.SAFARI_CURRENT

  if (forceIosDemo.value && !iosVariant.value) {
    variant = INSTALL_VARIANTS.SAFARI_CURRENT
  }

  return variant
})

const displayCity = computed(() => {
  return props.currentTheme === 'dune' ? 'Arrakis' : store.selectedCity
})

const iftarTime = computed(() => {
  return getAdhanTime('Maghrib')
})

const sahurTime = computed(() => {
  return getAdhanTime('Fajr')
})

const targetTime = computed(() => {
  const mode = checkTimerMode()
  let target = iftarTime.value

  if (mode === 'sahur' && sahurTime.value) {
    target = new Date(sahurTime.value.getTime())
    if (state.isNextSahur) {
      target.setDate(target.getDate() + 1)
    }
  }

  return target
})

const timerMode = computed(() => {
  return checkTimerMode()
})

const fetchData = async () => {
  try {
    await store.fetchAllTimes()
    if (store.hasCountdownData) {
      setAdhanTimeList()
      showDua.value = false
      emit('ready')
    } else {
      state.times = []
    }
  } catch (error) {
    state.times = []
    console.error('Error fetching prayer times:', error)
  }
}

const fetchFallbackData = async () => {
  try {
    await store.fetchFallbackTimes()
    if (store.hasCountdownData) {
      setAdhanTimeList()
      showDua.value = false
      emit('ready')
    } else {
      state.times = []
    }
  } catch (error) {
    state.times = []
    console.error('Error fetching fallback prayer times:', error)
  }
}

const setAdhanTimeList = () => {
  if (!store.prayerTimes) {
    state.times = []
    return
  }

  const { timings } = store.prayerTimes.data

  const adhanTimeList = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha', 'Sunrise']

  const timeIcons = {
    Fajr: 'bi-moon-stars-fill',
    Dhuhr: 'bi-sun-fill',
    Asr: 'bi-sunset-fill',
    Maghrib: 'bi-moon-fill',
    Isha: 'bi-stars',
    Sunrise: 'bi-sunrise-fill'
  }

  state.times = adhanTimeList
    .sort((a, b) => {
      return timings[a] > timings[b] ? 1 : -1
    })
    .map((name) => {
      return {
        name: timesTRTranslation[name],
        time: timings[name],
        icon: timeIcons[name]
      }
    })
}

const getAdhanTime = (name) => {
  let adhanTime = null

  if (store.hasCountdownData) {
    const { timings } = state.isNextSahur ? store.nextDayTimes.data : store.prayerTimes.data
    const time = timings[name]
    const now = new Date()
    adhanTime = applyClockTime(now, time)
  }

  return adhanTime
}

const checkTimerMode = () => {
  let mode = 'iftar'

  if (sahurTime.value && iftarTime.value) {
    const resolved = resolveTimerMode(new Date(), sahurTime.value, iftarTime.value)

    if (resolved.isNextSahur) {
      state.isNextSahur = true
    }

    mode = resolved.mode
  }

  return mode
}

const formattedDate = computed(() => {
  return dayjs().format('DD MMMM YYYY')
})

const formattedHijriDate = computed(() => {
  let hijriDate = null

  if (store.hijriDate) {
    const { day, year, month } = store.hijriDate
    const monthName = getHijriMonthById(month.number).nameTR

    hijriDate = `${day} ${monthName} ${year}`
  }

  return hijriDate
})

const handleSettingsClick = () => {
  showSettings.value = true
}

const handleSettingsClose = () => {
  showSettings.value = false
}

const handleSettingsUpdate = (settings) => {
  if (settings.showDate !== undefined) {
    localStorage.setItem('showDate', settings.showDate)
    showDate.value = settings.showDate
  }
  if (settings.showHijriDate !== undefined) {
    localStorage.setItem('showHijriDate', settings.showHijriDate)
    showHijriDate.value = settings.showHijriDate
  }
  if (settings.showSeconds !== undefined) {
    localStorage.setItem('showSeconds', settings.showSeconds)
    showSeconds.value = settings.showSeconds
  }
  if (settings.showPrayerTimes !== undefined) {
    localStorage.setItem('showPrayerTimes', settings.showPrayerTimes)
    showPrayerTimes.value = settings.showPrayerTimes
  }
  if (settings.showPattern !== undefined) {
    localStorage.setItem('showPattern', settings.showPattern)
    showPattern.value = settings.showPattern
  }
  emit('updateSettings', settings)
}

const handleDuaVisibility = (isVisible) => {
  showDua.value = isVisible
}

const handleInstallClick = async () => {
  if (installUi.value.mode === 'android') {
    await installPromptController?.prompt()
  } else if (installUi.value.mode === 'ios') {
    showInstallDrawer.value = true
  }
}

onMounted(() => {
  fetchData()

  installPromptController = createInstallPromptController()
  unsubscribeInstallPrompt = installPromptController.subscribe(
    ({ canPrompt, installed, awaitingBip: waiting }) => {
      canPromptAndroid.value = canPrompt
      awaitingBip.value = waiting === true
      if (installed) {
        isInstalled.value = true
      }
    }
  )
})

onUnmounted(() => {
  unsubscribeInstallPrompt?.()
  installPromptController?.dispose()
})
</script>

<template>
  <div class="flex flex-col h-full">
    <div
      v-if="store.isLoading"
      class="flex flex-col items-center justify-center w-full h-full animate-fade-in gap-6 py-8"
      data-testid="loading-state"
    >
      <div class="loading-cycle">
        <i class="bi bi-sun-fill cycle-icon sun"></i>
        <i class="bi bi-moon-fill cycle-icon moon"></i>
        <i class="bi bi-stars cycle-icon stars"></i>
      </div>
      <div class="text-lg opacity-80" data-testid="loading-status">
        {{ store.loadingStatusMessage }}
      </div>
    </div>

    <div
      v-else-if="store.fetchError || !store.hasCountdownData"
      role="alert"
      class="flex flex-col items-center justify-center w-full h-full animate-fade-in gap-4 px-6 py-8 text-center"
      data-testid="error-state"
    >
      <i class="bi bi-exclamation-triangle text-4xl text-primary opacity-80" aria-hidden="true"></i>
      <div class="text-2xl font-medium text-primary" data-testid="error-title">
        {{ store.fetchErrorCopy.title }}
      </div>
      <div class="text-base opacity-70 max-w-sm" data-testid="error-detail">
        {{ store.fetchErrorCopy.detail }}
      </div>
      <button
        type="button"
        class="btn btn-primary mt-2"
        data-testid="retry-button"
        @click="fetchData"
      >
        Tekrar dene
      </button>
      <button
        v-if="store.canOfferFallback"
        type="button"
        class="btn btn-ghost btn-sm"
        data-testid="fallback-button"
        @click="fetchFallbackData"
      >
        Yedek kaynaktan vakitleri göster
      </button>
    </div>

    <div v-else class="w-full h-full">
      <div class="flex flex-col h-full">
        <div class="flex justify-center pt-8">
          <div class="basis-auto">
            <div class="flex flex-wrap items-center justify-center w-full gap-x-4 gap-y-2 px-3">
              <h1
                class="text-2xl whitespace-nowrap"
                data-testid="city-heading"
                @click="handleSettingsClick"
              >
                {{ displayCity }}
              </h1>

              <div class="flex items-center gap-4 shrink-0" data-testid="header-actions">
                <button
                  type="button"
                  class="btn btn-circle btn-primary btn-ghost btn-sm"
                  aria-label="İmsakiye"
                  @click="showImsakiye = true"
                >
                  <i class="bi bi-calendar3" aria-hidden="true"></i>
                </button>

                <button
                  type="button"
                  class="btn btn-circle btn-primary btn-ghost btn-sm"
                  aria-label="Ayarlar"
                  @click="handleSettingsClick"
                >
                  <i class="bi bi-gear" aria-hidden="true"></i>
                </button>

                <button
                  v-if="installUi.showButton"
                  type="button"
                  class="btn btn-circle btn-primary btn-ghost btn-sm"
                  data-testid="install-button"
                  :aria-label="installUi.ariaLabel"
                  @click="handleInstallClick"
                >
                  <i class="bi bi-download" aria-hidden="true"></i>
                </button>
                <span
                  v-else-if="installUi.reserveSlot"
                  class="btn btn-circle btn-sm invisible pointer-events-none"
                  aria-hidden="true"
                  data-testid="install-slot"
                ></span>
              </div>
            </div>

            <div class="flex flex-wrap items-center justify-center text-center opacity-70">
              <div v-if="showDate" class="mr-1">
                {{ formattedDate }}
              </div>

              <div v-if="showHijriDate && formattedHijriDate" class="flex items-center">
                <template v-if="showDate">
                  <i class="bi bi-dot mx-1"></i>
                </template>
                {{ formattedHijriDate }}
              </div>
            </div>

            <div
              v-if="store.isFallbackSource"
              role="status"
              class="mt-3 mx-auto max-w-sm rounded-md border border-primary/30 bg-primary/15 px-3 py-2 text-sm text-center font-medium text-primary"
              data-testid="fallback-source-note"
            >
              Bu vakitler Diyanet'ten alınmadı, birkaç dakika fark olabilir.
            </div>
          </div>
        </div>

        <div class="flex-grow flex items-center justify-center">
          <CountdownTimer
            v-if="store.hasCountdownData && targetTime"
            :target-time="targetTime"
            :mode="timerMode"
            :show-seconds="showSeconds"
            @timer-complete="fetchData"
            @dua-visible="handleDuaVisibility"
          />
        </div>

        <div class="mb-4">
          <transition name="fade" mode="out-in">
            <div v-if="showDua" class="dua-container blur-2px">
              <div class="dua-text">
                <p>Allah'ım!</p>
                <p>
                  Senin rızan için oruç tuttum, sana inandım ve sana güvendim. Senin rızkınla
                  orucumu açtım ve Ramazan ayının yarınki orucuna da niyet ettim. Benim geçmiş ve
                  gelecek günahlarımı bağışla!
                </p>
                <p>Amin</p>
              </div>
            </div>
            <PrayerTimes v-else-if="showPrayerTimes && state.times.length" :times="state.times" />
          </transition>
        </div>

        <button
          type="button"
          class="flex justify-center pb-2 cursor-pointer opacity-40 hover:opacity-70 transition-opacity w-full"
          aria-label="İmsakiye"
          @click="showImsakiye = true"
        >
          <i class="bi bi-chevron-double-up text-xl animate-bounce-slow" aria-hidden="true"></i>
        </button>
      </div>
    </div>

    <ImsakiyeDrawer
      :show="showImsakiye"
      :monthly-times="store.monthlyTimes"
      @close="showImsakiye = false"
    />

    <InstallDrawer
      :show="showInstallDrawer"
      :variant="installDrawerVariant"
      @close="showInstallDrawer = false"
    />

    <SettingsPage
      v-if="showSettings"
      :current-city="store.selectedCity"
      :current-theme="props.currentTheme"
      :show-date="showDate"
      :show-hijri-date="showHijriDate"
      :show-seconds="showSeconds"
      :show-prayer-times="showPrayerTimes"
      :show-pattern="showPattern"
      :themes="props.themes"
      @close="handleSettingsClose"
      @update-settings="handleSettingsUpdate"
      @refresh="fetchData"
    />
  </div>
</template>

<style lang="scss">
.flex-enter-active,
.flex-leave-active {
  transition: all 0.3s ease;
}
.flex-enter-from,
.flex-leave-to {
  opacity: 0;
  transform: translateY(20px);
}

.fade-enter-active,
.fade-leave-active {
  transition:
    opacity 0.5s ease,
    transform 0.5s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(10px);
}

.bi {
  font-size: 1.2rem;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in {
  animation: fadeIn 0.5s ease-out forwards;
}

.loading-cycle {
  position: relative;
  width: 120px;
  height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cycle-icon {
  position: absolute;
  font-size: 3.5rem;
  color: var(--primary);
  opacity: 0;
  transform: scale(0.8);
  transition: all 0.3s ease;
}

@keyframes fadeInOut {
  0%,
  100% {
    opacity: 0;
    transform: scale(0.8);
  }
  5%,
  28% {
    opacity: 1;
    transform: scale(1);
  }
  33% {
    opacity: 0;
    transform: scale(0.8);
  }
}

.sun {
  animation: fadeInOut 6s infinite;
}

.moon {
  animation: fadeInOut 6s infinite 2s;
}

.stars {
  animation: fadeInOut 6s infinite 4s;
}

.dua-container {
  @apply flex w-full justify-center text-sm mt-10;
}

.dua-text {
  @apply text-center text-lg sm:text-xl md:text-2xl italic font-medium text-primary/90 mx-2 px-4 py-6 rounded-lg bg-primary/10 border border-primary/20 shadow-sm max-w-sm md:max-w-xl;
  line-height: 1.6;
}

@keyframes bounceSlow {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-6px);
  }
}

.animate-bounce-slow {
  animation: bounceSlow 2s ease-in-out infinite;
}
</style>
