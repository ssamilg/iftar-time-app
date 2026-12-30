<script setup>
import { ref } from 'vue'
import CitySelectModal from './CitySelectModal.vue'
import { useStore } from '@/stores'

defineProps({
  currentFont: {
    type: String,
    required: true
  }
})

const emit = defineEmits(['start'])
const store = useStore()

const city = ref(localStorage.getItem('selectedCity') || 'Ankara')
const showModal = ref(false)

const startCountdown = () => {
  store.setSelectedCity(city.value)
  emit('start', city.value)
}

const handleCitySelect = (selectedCity) => {
  city.value = selectedCity
  store.setSelectedCity(selectedCity)
}
</script>

<template>
  <div class="flex items-center h-full">
    <div class="basis-auto w-full">
      <div class="flex items-center gap-2 absolute top-5 left-1/2 -translate-x-1/2">
        <img
          src="@/assets/images/iftar_app_logo.webp"
          alt="iftar.app"
          width="128"
          height="128"
          class="w-32 h-32 border-2 border-primary/50 rounded-xl"
        />
      </div>

      <div class="flex justify-center">
        <button
          class="btn btn-lg border-primary/50 text-primary w-full max-w-xs normal-case text-lg gap-2"
          @click="showModal = true"
        >
          {{ city }}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke-width="1.5"
            stroke="currentColor"
            class="w-6 h-6"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
          </svg>
        </button>
      </div>

      <div class="flex mt-4 text-3xl w-full justify-center">için iftara</div>

      <div class="flex mt-4 w-full justify-center">
        <button
          @click="startCountdown"
          class="btn btn-primary btn-lg w-full max-w-xs"
          :disabled="!city"
        >
          Ne kadar kaldı ?
        </button>
      </div>
    </div>

    <CitySelectModal
      :show="showModal"
      :selected-city="city"
      @close="showModal = false"
      @select="handleCitySelect"
    />
  </div>
</template>
