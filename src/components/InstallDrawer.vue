<script setup>
import { computed, ref, onBeforeUnmount } from 'vue'
import { getInstallDrawerContent } from '@/utils/installDrawerCopy'
import { INSTALL_VARIANTS } from '@/utils/pwaInstall'

const props = defineProps({
  show: {
    type: Boolean,
    required: true
  },
  variant: {
    type: String,
    default: INSTALL_VARIANTS.SAFARI_CURRENT
  }
})

const emit = defineEmits(['close'])

const dragOffset = ref(0)
const isDragging = ref(false)
const isSnapping = ref(false)
const dragStartY = ref(0)
const scrollableRef = ref(null)

const CLOSE_THRESHOLD = 120

const content = computed(() => {
  return getInstallDrawerContent(props.variant)
})

const getClientY = (e) => {
  return e.touches ? e.touches[0].clientY : e.clientY
}

const onDragStart = (e) => {
  dragStartY.value = getClientY(e)
  isDragging.value = true
  dragOffset.value = 0
}

const onHandleDragStart = (e) => {
  e.preventDefault()
  onDragStart(e)
  document.addEventListener('mousemove', onDragMove)
  document.addEventListener('mouseup', onDragEnd)
}

const isScrolledToTop = () => {
  if (!scrollableRef.value) return true
  return scrollableRef.value.scrollTop <= 0
}

const onContentTouchStart = (e) => {
  if (isScrolledToTop()) {
    dragStartY.value = getClientY(e)
    isDragging.value = false
    dragOffset.value = 0
  }
}

const onDragMove = (e) => {
  if (!dragStartY.value && !isDragging.value) return

  const currentY = getClientY(e)
  const delta = currentY - dragStartY.value

  if (!isDragging.value && delta > 5 && isScrolledToTop()) {
    isDragging.value = true
  }

  if (isDragging.value) {
    dragOffset.value = Math.max(0, delta)
    if (e.cancelable) e.preventDefault()
  }
}

const onDragEnd = () => {
  document.removeEventListener('mousemove', onDragMove)
  document.removeEventListener('mouseup', onDragEnd)

  if (!isDragging.value) return

  isSnapping.value = true
  isDragging.value = false

  if (dragOffset.value > CLOSE_THRESHOLD) {
    dragOffset.value = window.innerHeight
    setTimeout(() => {
      emit('close')
      dragOffset.value = 0
      isSnapping.value = false
    }, 300)
    return
  }

  dragOffset.value = 0
  setTimeout(() => {
    isSnapping.value = false
  }, 300)
}

onBeforeUnmount(() => {
  document.removeEventListener('mousemove', onDragMove)
  document.removeEventListener('mouseup', onDragEnd)
})
</script>

<template>
  <transition name="drawer">
    <div
      v-if="show"
      class="fixed inset-0 z-50 flex items-end justify-center"
      data-testid="install-drawer"
      @click.self="emit('close')"
    >
      <div class="drawer-backdrop" @click="emit('close')"></div>

      <div
        class="drawer-content"
        :class="{ 'drawer-content--snapping': isSnapping }"
        :style="isDragging || isSnapping ? { transform: `translateY(${dragOffset}px)` } : null"
      >
        <div
          class="drawer-handle"
          @click="emit('close')"
          @mousedown="onHandleDragStart"
          @touchstart.passive="onDragStart"
          @touchmove="onDragMove"
          @touchend="onDragEnd"
        >
          <div class="w-10 h-1 rounded-full bg-primary/30 mx-auto"></div>
        </div>

        <h3 class="text-lg font-semibold text-center mb-3">{{ content.title }}</h3>

        <div
          ref="scrollableRef"
          class="flex flex-col gap-4 px-4 pb-6 overflow-y-auto flex-1"
          @touchstart.passive="onContentTouchStart"
          @touchmove="onDragMove"
          @touchend="onDragEnd"
        >
          <p class="text-sm text-center opacity-80">{{ content.intro }}</p>

          <ol class="flex flex-col gap-3">
            <li v-for="(step, index) in content.steps" :key="index" class="install-step">
              <span class="install-step__index" aria-hidden="true">{{ index + 1 }}</span>
              <i :class="[step.icon, 'install-step__icon']" aria-hidden="true"></i>
              <span class="install-step__text">{{ step.text }}</span>
            </li>
          </ol>
        </div>
      </div>
    </div>
  </transition>
</template>

<style scoped>
.drawer-backdrop {
  @apply fixed inset-0 bg-black/50 backdrop-blur-sm;
}

.drawer-content {
  @apply relative z-10 w-full max-w-lg lg:max-w-xl bg-base-100 rounded-t-2xl
    flex flex-col max-h-[85vh];
  will-change: transform;
}

.drawer-content--snapping {
  transition: transform 0.3s ease;
}

.drawer-handle {
  @apply py-3 cursor-grab active:cursor-grabbing;
  touch-action: none;
}

.install-step {
  @apply flex items-center gap-3 rounded-lg p-3 bg-base-200/50 border border-primary/10;
}

.install-step__index {
  @apply flex h-7 w-7 shrink-0 items-center justify-center rounded-full
    bg-primary/15 text-sm font-semibold text-primary;
}

.install-step__icon {
  @apply text-xl text-primary shrink-0;
}

.install-step__text {
  @apply text-sm leading-snug;
}

.drawer-enter-active {
  transition: opacity 0.3s ease;
}
.drawer-enter-active .drawer-content {
  transition: transform 0.3s ease;
}
.drawer-leave-active {
  transition: opacity 0.3s ease;
}
.drawer-leave-active .drawer-content {
  transition: transform 0.3s ease;
}
.drawer-enter-from {
  opacity: 0;
}
.drawer-enter-from .drawer-content {
  transform: translateY(100%);
}
.drawer-leave-to {
  opacity: 0;
}
.drawer-leave-to .drawer-content {
  transform: translateY(100%);
}
</style>
