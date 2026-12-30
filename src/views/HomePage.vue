<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import CountdownPage from './CountdownPage.vue'
import ThemePatterns from '../components/ThemePatterns.vue'
import CitySelector from '../components/CitySelector.vue'
import { DEFAULT_THEME, applyThemeFont } from '../utils/themeFonts'
import { useStore } from '@/stores'
import { findCityBySlug, parseCitySlugFromPath } from '@/utils/citySlug'
import {
  applyCityDocumentMeta,
  applyHomeDocumentMeta,
  isOnCityPath,
  syncCityPath,
  syncHomePath
} from '@/utils/citySeo'
import { markStandaloneCityReady, shouldPromptStandaloneCity } from '@/utils/pwaDisplay'

const store = useStore()
const city = ref(localStorage.getItem('selectedCity') || 'Ankara')
const showCountdown = ref(false)
const currentTheme = ref(localStorage.getItem('selectedTheme') || DEFAULT_THEME)
const showPattern = ref(localStorage.getItem('showPattern') !== 'false')
const themes = [
  { value: 'light', label: 'Modern', font: 'Inter' },
  { value: 'dark', label: 'Dark', font: 'Roboto' },
  { value: 'islamic', label: 'Islamic', font: 'Aref Ruqaa' },
  { value: 'sufi', label: 'Sufi', font: 'El Messiri' },
  { value: 'ottoman', label: 'Ottoman', font: 'Prata' },
  { value: 'seljuk', label: 'Seljuk', font: 'Faculty Glyphic' },
  { value: 'andalus', label: 'Andalus', font: 'Amiri' },
  { value: 'digital', label: 'Digital', font: 'VT323' },
  { value: 'ssg', label: 'SSG', font: 'Poppins' },
  { value: 'dune', label: 'Dune', font: 'Chakra Petch' }
]

const handleBack = () => {
  showCountdown.value = false

  if (isOnCityPath()) {
    syncHomePath()
  } else {
    applyHomeDocumentMeta()
  }
}

const currentFont = computed(() => {
  const selectedTheme = themes.find((theme) => theme.value === currentTheme.value)
  return selectedTheme?.font || 'system-ui'
})

const handleThemeChange = (event) => {
  const newTheme = event.target.value
  const html = document.querySelector('html')

  document.body.classList.add('theme-transitioning')

  setTimeout(() => {
    currentTheme.value = newTheme
    html.setAttribute('data-theme', newTheme)
    localStorage.setItem('selectedTheme', newTheme)
    applyThemeFont(newTheme)
    document.body.classList.remove('theme-transitioning')
  }, 500)
}

const openCountdownForCity = (selectedCity, { syncPath = false } = {}) => {
  city.value = selectedCity
  store.setSelectedCity(selectedCity)
  showCountdown.value = true

  if (syncPath || isOnCityPath()) {
    syncCityPath(selectedCity, { replace: true })
  } else {
    applyHomeDocumentMeta()
  }
}

const handleStart = (selectedCity) => {
  markStandaloneCityReady()
  openCountdownForCity(selectedCity, { syncPath: false })
}

const handleSettingsUpdate = (settings) => {
  if (settings.city) {
    city.value = settings.city
    store.setSelectedCity(settings.city)

    if (isOnCityPath()) {
      syncCityPath(settings.city)
    }
  }

  if (settings.theme) {
    handleThemeChange({ target: { value: settings.theme } })
  }

  if (settings.showPattern !== undefined) {
    localStorage.setItem('showPattern', settings.showPattern)
    showPattern.value = settings.showPattern
  }
}

const bootFromLocation = () => {
  const slug = parseCitySlugFromPath(window.location.pathname)
  const matched = slug ? findCityBySlug(slug) : null
  let bootedFromCityPath = false

  if (shouldPromptStandaloneCity()) {
    showCountdown.value = false
    if (isOnCityPath()) {
      syncHomePath()
    } else {
      applyHomeDocumentMeta()
    }
  } else if (matched) {
    openCountdownForCity(matched.name, { syncPath: true })
    applyCityDocumentMeta(matched.name)
    bootedFromCityPath = true
  } else if (localStorage.getItem('selectedCity')) {
    city.value = localStorage.getItem('selectedCity')
    store.setSelectedCity(city.value)
    showCountdown.value = true
    applyHomeDocumentMeta()
  } else {
    applyHomeDocumentMeta()
  }

  return bootedFromCityPath
}

const handlePopState = () => {
  bootFromLocation()
}

onMounted(() => {
  const html = document.querySelector('html')
  const savedTheme = localStorage.getItem('selectedTheme') || DEFAULT_THEME
  currentTheme.value = savedTheme
  html.setAttribute('data-theme', savedTheme)
  applyThemeFont(savedTheme)

  bootFromLocation()
  window.addEventListener('popstate', handlePopState)
})

onUnmounted(() => {
  window.removeEventListener('popstate', handlePopState)
})
</script>

<template>
  <div
    class="relative flex h-dvh w-full justify-center home-page overflow-auto"
    :style="{ fontFamily: currentFont }"
  >
    <ThemePatterns :theme="currentTheme" :show-pattern="showPattern" />
    <div class="basis-full text-primary flex flex-col">
      <div class="flex-grow">
        <CitySelector
          v-if="!showCountdown"
          :current-font="currentFont"
          class="blur-2px"
          @start="handleStart"
        />

        <CountdownPage
          v-else
          :key="city"
          :current-theme="currentTheme"
          :themes="themes"
          @back="handleBack"
          @update-settings="handleSettingsUpdate"
        />
      </div>
    </div>
  </div>
</template>

<style lang="scss">
body {
  transition: opacity 1s ease;
}

body.theme-transitioning {
  opacity: 0;
}

.home-page {
  @apply bg-gradient-to-b from-base-100 to-base-200;
}

.dropdown-content {
  &::-webkit-scrollbar {
    width: 8px;
  }

  &::-webkit-scrollbar-track {
    @apply bg-base-200 rounded-lg;
  }

  &::-webkit-scrollbar-thumb {
    @apply bg-primary rounded-lg transition-opacity duration-200;

    &:hover {
      @apply bg-primary/80;
    }
  }
}
</style>
