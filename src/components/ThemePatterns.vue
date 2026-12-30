<script setup>
import { computed, ref, watch } from 'vue'
import { queueOfflineAssetWarm } from '@/utils/registerServiceWorker.js'

const props = defineProps({
  theme: {
    type: String,
    required: true
  },
  showPattern: {
    type: Boolean,
    required: true
  }
})

const THEME_ASSETS = {
  islamic: {
    grid: () => import('@/assets/images/Rub_El_Hizb.svg'),
    feature: () => import('@/assets/images/istif_hat.svg')
  },
  sufi: {
    feature: () => import('@/assets/images/vav-elif.png')
  },
  ottoman: {
    grid: () => import('@/assets/images/ottoman_tezhip_karo.svg'),
    feature: () => import('@/assets/images/selim_tughra.svg')
  },
  seljuk: {
    grid: () => import('@/assets/images/seljuk-star.svg'),
    feature: () => import('@/assets/images/seljuk_eagle.svg')
  },
  andalus: {
    feature: () => import('@/assets/images/andalus_coa_alt.svg')
  },
  dune: {},
  ssg: {},
  dark: {},
  light: {}
}

const gridUrl = ref('')
const featureUrl = ref('')
let loadToken = 0

const isVisible = computed(() => {
  return Object.prototype.hasOwnProperty.call(THEME_ASSETS, props.theme)
})

const toCssUrl = (value) => {
  const escaped = String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"')
  const result = `url("${escaped}")`
  return result
}

const gridStyle = computed(() => {
  const result = gridUrl.value ? { backgroundImage: toCssUrl(gridUrl.value) } : undefined
  return result
})

const loadThemeAssets = async (theme) => {
  const token = ++loadToken
  const loaders = THEME_ASSETS[theme]

  gridUrl.value = ''
  featureUrl.value = ''

  if (loaders) {
    const [gridModule, featureModule] = await Promise.all([
      loaders.grid ? loaders.grid() : Promise.resolve(null),
      loaders.feature ? loaders.feature() : Promise.resolve(null)
    ])

    if (token === loadToken) {
      gridUrl.value = gridModule?.default || ''
      featureUrl.value = featureModule?.default || ''
      const extraUrls = [gridUrl.value, featureUrl.value].filter(Boolean)
      if (extraUrls.length > 0) {
        queueOfflineAssetWarm({ delayMs: 300, extraUrls })
      }
    }
  }
}

watch(
  () => props.theme,
  (theme) => {
    loadThemeAssets(theme)
  },
  { immediate: true }
)
</script>

<template>
  <div
    v-if="isVisible"
    class="fixed inset-0 pointer-events-none overflow-hidden transition-colors duration-500"
  >
    <transition name="theme-transition" mode="out-in">
      <div v-if="theme === 'islamic'" class="islamic-patterns" key="islamic">
        <div class="main-content">
          <div class="pattern-container">
            <div class="rub-el-hizb-grid" :style="gridStyle"></div>
            <img
              v-if="showPattern && featureUrl"
              :src="featureUrl"
              class="hat-calligraphy"
              alt=""
            />
          </div>
        </div>
      </div>

      <div v-else-if="theme === 'sufi'" class="sufi-patterns" key="sufi">
        <div class="main-content">
          <div class="center-calligraphy">
            <img
              v-if="showPattern && featureUrl"
              :src="featureUrl"
              class="hat-calligraphy"
              alt=""
            />
          </div>

          <div class="decorative-border"></div>
        </div>
      </div>

      <div v-else-if="theme === 'ottoman'" class="ottoman-patterns" key="ottoman">
        <div class="main-content">
          <div class="pattern-container">
            <div class="tezhip-grid" :style="gridStyle"></div>
            <img v-if="showPattern && featureUrl" :src="featureUrl" class="ottoman-tughra" alt="" />
          </div>
        </div>
      </div>

      <div v-else-if="theme === 'seljuk'" class="seljuk-patterns" key="seljuk">
        <div class="main-content">
          <div class="pattern-container">
            <div class="star-grid" :style="gridStyle"></div>
            <img v-if="showPattern && featureUrl" :src="featureUrl" class="seljuk-eagle" alt="" />
          </div>
        </div>
      </div>

      <div v-else-if="theme === 'dune'" class="dune-patterns" key="dune">
        <div class="main-content">
          <div class="pattern-container">
            <div class="sand-ripples"></div>
            <div class="spice-dust"></div>
          </div>
        </div>
      </div>

      <div v-else-if="theme === 'ssg'" class="ssg-patterns" key="ssg">
        <div class="main-content">
          <div class="pattern-container">
            <div class="blueprint-grid"></div>
          </div>
        </div>
      </div>

      <div v-else-if="theme === 'andalus'" class="andalus-patterns" key="andalus">
        <div class="main-content">
          <div class="pattern-container">
            <div class="sebka-lattice"></div>
            <div class="arch-pattern"></div>
            <img v-if="showPattern && featureUrl" :src="featureUrl" class="andalus-coa" alt="" />
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<style lang="scss" scoped>
.theme-transition-enter-active,
.theme-transition-leave-active {
  transition: opacity 0.5s ease;
}

.theme-transition-enter-from,
.theme-transition-leave-to {
  opacity: 0;
}

.islamic-patterns {
  @apply transition-opacity duration-500;
  .main-content {
    @apply fixed inset-0 flex items-center justify-center;
  }

  .pattern-container {
    @apply relative;
    width: 100%;
    max-width: 1200px;
    height: 100%;
    margin: 0 auto;
  }

  .rub-el-hizb-grid {
    @apply absolute inset-0;
    background-size: 60px 60px;
    background-repeat: repeat;
    opacity: 0.15;
    mask-image: linear-gradient(to right, transparent, black 50%, black 60%, transparent);
  }

  .hat-calligraphy {
    @apply absolute bottom-10 left-1/2 -translate-x-1/2 h-auto w-max max-w-72 opacity-10;
  }
}

.sufi-patterns {
  @apply transition-opacity duration-500;
  .center-calligraphy {
    @apply absolute left-1/2 top-2/3 -translate-x-1/2 -translate-y-1/2;

    .hat-calligraphy {
      @apply opacity-10;
      width: 200px;
      height: auto;
    }
  }

  .decorative-border {
    @apply absolute bottom-0 left-0 right-0 h-[100px];
    background-image: repeating-linear-gradient(
      45deg,
      theme('colors.primary'),
      theme('colors.primary') 2px,
      transparent 2px,
      transparent 10px
    );
    opacity: 0.1;
    mask-image: linear-gradient(to top, black, transparent);
  }
}

.ottoman-patterns {
  @apply transition-opacity duration-500;
  .main-content {
    @apply fixed inset-0 flex items-center justify-center;
  }
  .pattern-container {
    @apply relative;
    width: 100%;
    max-width: 1200px;
    height: 100%;
    margin: 0 auto;
  }
  .tezhip-grid {
    @apply absolute inset-0;
    background-size: 120px 120px;
    background-repeat: repeat;
    opacity: 0.1;
    filter: invert(1) brightness(100);
    mask-image: linear-gradient(to right, transparent, black 30%, black 70%, transparent);
  }
  .ottoman-tughra {
    @apply absolute bottom-32 md:bottom-20 right-1/2 translate-x-1/2 w-80 md:w-[512px] h-auto opacity-30;
    filter: invert(1) brightness(100);
  }
}

.seljuk-patterns {
  @apply transition-opacity duration-500;
  .main-content {
    @apply fixed inset-0 flex items-center justify-center;
  }

  .pattern-container {
    @apply relative;
    width: 100%;
    max-width: 1200px;
    height: 100%;
    margin: 0 auto;
  }

  .star-grid {
    @apply absolute inset-0;
    background-size: 80px 80px;
    background-repeat: repeat;
    opacity: 0.1;
    filter: invert(1) brightness(100);
    mask-image: linear-gradient(to right, transparent, black 30%, black 70%, transparent);
  }

  .seljuk-eagle {
    @apply absolute bottom-10 right-1/2 translate-x-1/2  max-w-80 lg:max-w-96 opacity-20;
  }
}

.dune-patterns {
  @apply transition-opacity duration-500;
  .main-content {
    @apply fixed inset-0 flex items-center justify-center;
  }

  .pattern-container {
    @apply relative;
    width: 100%;
    max-width: 1200px;
    height: 100%;
    margin: 0 auto;
  }

  .sand-ripples {
    @apply absolute inset-0;
    background-image: repeating-linear-gradient(
      45deg,
      theme('colors.primary'),
      theme('colors.primary') 1px,
      transparent 1px,
      transparent 20px
    );
    opacity: 0.1;
    mask-image: linear-gradient(to right, transparent, black 30%, black 70%, transparent);
  }

  .spice-dust {
    @apply absolute inset-0;
    background-image: radial-gradient(circle, #c4661f 1px, transparent 1px);
    background-size: 30px 30px;
    opacity: 0.15;
    animation: float 60s infinite linear;
  }

  @keyframes float {
    0% {
      background-position: 0 0;
    }
    100% {
      background-position: 100px 100px;
    }
  }
}

.andalus-patterns {
  @apply transition-opacity duration-500;
  .main-content {
    @apply fixed inset-0;
  }
  .pattern-container {
    @apply relative;
    width: 100%;
    height: 100%;
  }
  .sebka-lattice {
    @apply absolute inset-0;
    background-image:
      repeating-linear-gradient(
        45deg,
        transparent,
        transparent 29px,
        rgba(224, 192, 151, 0.06) 29px,
        rgba(224, 192, 151, 0.06) 30px
      ),
      repeating-linear-gradient(
        -45deg,
        transparent,
        transparent 29px,
        rgba(224, 192, 151, 0.06) 29px,
        rgba(224, 192, 151, 0.06) 30px
      );
    mask-image: radial-gradient(ellipse at center, black 20%, transparent 70%);
  }
  .arch-pattern {
    @apply absolute inset-0;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='80' viewBox='0 0 60 80'%3E%3Cline x1='0' y1='79.5' x2='60' y2='79.5' stroke='%23E0C097' stroke-width='0.5'/%3E%3Cpath d='M 4 80 V 36 C 4 10 56 10 56 36 V 80' fill='none' stroke='%23E0C097' stroke-width='1.5'/%3E%3C/svg%3E");
    background-size: 60px 80px;
    background-repeat: repeat;
    opacity: 0.15;
    mask-image: radial-gradient(ellipse at center, black 20%, transparent 75%);
  }
  .andalus-coa {
    @apply absolute bottom-[50px] right-1/2 translate-x-1/2  max-w-80 h-64 lg:max-w-96 opacity-20;
  }
}

.ssg-patterns {
  @apply transition-opacity duration-500;
  .main-content {
    @apply fixed inset-0 flex items-center justify-center;
  }
  .pattern-container {
    @apply relative;
    width: 100%;
    max-width: 1200px;
    height: 100%;
    margin: 0 auto;
  }
  .blueprint-grid {
    @apply absolute inset-0;
    background-image:
      linear-gradient(rgba(59, 130, 246, 0.08) 1px, transparent 1px),
      linear-gradient(90deg, rgba(59, 130, 246, 0.08) 1px, transparent 1px),
      linear-gradient(rgba(59, 130, 246, 0.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(59, 130, 246, 0.04) 1px, transparent 1px);
    background-size:
      100px 100px,
      100px 100px,
      20px 20px,
      20px 20px;
    mask-image:
      linear-gradient(to right, transparent, black 20%, black 80%, transparent),
      linear-gradient(to bottom, black 65%, transparent 78%);
    -webkit-mask-composite: destination-in;
    mask-composite: intersect;
  }
}
</style>
