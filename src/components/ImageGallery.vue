<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import BaseButton from '@/components/BaseButton.vue'
import BaseModal from '@/components/BaseModal.vue'

const props = defineProps({
  images: {
    type: Array,
    default: () => [],
  },
  projectTitle: {
    type: String,
    default: 'Project',
  },
  theme: {
    type: String,
    default: 'default',
  },
})

const isModalOpen = ref(false)
const activeIndex = ref(0)
const failedImages = ref({})

const normalizedImages = computed(() => {
  if (!Array.isArray(props.images)) return []
  return props.images
    .map((item, index) => {
      if (typeof item === 'string') {
        const src = item.trim()
        if (!src) return null
        return {
          src,
          alt: `Screenshot ${index + 1} ${props.projectTitle}`,
        }
      }
      if (item && typeof item === 'object' && typeof item.src === 'string' && item.src.trim()) {
        return {
          src: item.src.trim(),
          alt: item.alt?.trim() || `Screenshot ${index + 1} ${props.projectTitle}`,
        }
      }
      return null
    })
    .filter(Boolean)
})

const hasImages = computed(() => normalizedImages.value.length > 0)
const hasMultipleImages = computed(() => normalizedImages.value.length > 1)
const activeImage = computed(() => normalizedImages.value[activeIndex.value] || null)

function markImageFailed(index) {
  failedImages.value = { ...failedImages.value, [index]: true }
}

function isImageFailed(index) {
  return Boolean(failedImages.value[index])
}

function openPreview(index) {
  if (index < 0 || index >= normalizedImages.value.length) return
  activeIndex.value = index
  isModalOpen.value = true
}

function showPrev() {
  if (!hasMultipleImages.value) return
  activeIndex.value =
    (activeIndex.value - 1 + normalizedImages.value.length) % normalizedImages.value.length
}

function showNext() {
  if (!hasMultipleImages.value) return
  activeIndex.value = (activeIndex.value + 1) % normalizedImages.value.length
}

function handleKeydown(event) {
  if (!isModalOpen.value || !hasMultipleImages.value) return
  if (event.key === 'ArrowLeft') {
    event.preventDefault()
    showPrev()
  } else if (event.key === 'ArrowRight') {
    event.preventDefault()
    showNext()
  }
}

watch(
  () => props.images,
  () => {
    failedImages.value = {}
    activeIndex.value = 0
    isModalOpen.value = false
  },
  { deep: true }
)

watch(isModalOpen, (isOpen) => {
  if (typeof window === 'undefined') return
  if (isOpen) {
    window.addEventListener('keydown', handleKeydown)
  } else {
    window.removeEventListener('keydown', handleKeydown)
  }
})

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', handleKeydown)
  }
})
</script>

<template>
  <div class="image-gallery">
    <!-- Empty State -->
    <div
      v-if="!hasImages"
      class="flex flex-col items-center justify-center border border-dashed px-6 py-10 text-center"
      :class="
        theme === 'persona'
          ? 'border-white/25 bg-black/50 text-neutral-400'
          : 'rounded-card border-neutral-300 bg-neutral-50 text-neutral-400'
      "
    >
      <svg
        class="mb-2 h-10 w-10 text-neutral-400"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        aria-hidden="true"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"
        />
      </svg>
      <p
        class="font-body text-sm font-medium"
        :class="theme === 'persona' ? 'text-neutral-400' : 'text-neutral-500'"
      >
        Belum ada screenshot untuk project ini.
      </p>
    </div>

    <!-- Thumbnail Grid -->
    <div v-else class="grid grid-cols-2 gap-3 md:grid-cols-3">
      <button
        v-for="(image, index) in normalizedImages"
        :key="`${image.src}-${index}`"
        type="button"
        :aria-label="`Perbesar ${image.alt}`"
        class="group relative aspect-video w-full overflow-hidden text-left transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
        :class="
          theme === 'persona'
            ? 'border-2 border-white/25 bg-black/80 shadow-[3px_3px_0_#000000] hover:border-[#E60012] hover:shadow-[4px_4px_0_#E60012] focus-visible:outline-[#E60012]'
            : 'rounded-card border border-neutral-200 bg-neutral-100 shadow-sm hover:border-primary-300 hover:shadow-md focus-visible:outline-primary-500'
        "
        @click="openPreview(index)"
      >
        <img
          v-if="!isImageFailed(index)"
          :src="image.src"
          :alt="image.alt"
          class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
          @error="markImageFailed(index)"
        />
        <div
          v-else
          class="flex h-full w-full flex-col items-center justify-center gap-1.5 p-3 text-center"
          :class="theme === 'persona' ? 'bg-neutral-900 text-neutral-500' : 'bg-neutral-100 text-neutral-400'"
        >
          <svg
            class="h-8 w-8"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            aria-hidden="true"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"
            />
          </svg>
          <span class="font-body text-xs font-medium text-neutral-500">Gambar tidak tersedia</span>
        </div>

        <span
          class="pointer-events-none absolute bottom-2 right-2 px-2 py-0.5 font-body text-xs font-bold uppercase tracking-wider text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100"
          :class="theme === 'persona' ? '-skew-x-12 bg-[#E60012] shadow-[2px_2px_0_#ffffff]' : 'rounded-badge bg-neutral-900/70 normal-case tracking-normal font-medium'"
        >
          Perbesar
        </span>
      </button>
    </div>

    <!-- Modal Preview -->
    <BaseModal
      v-model="isModalOpen"
      :title="`Preview Screenshot (${activeIndex + 1} / ${normalizedImages.length})`"
      :theme="theme"
      max-width-class="max-w-4xl"
    >
      <div v-if="activeImage" class="space-y-4">
        <div
          class="flex min-h-[220px] items-center justify-center overflow-hidden p-2"
          :class="theme === 'persona' ? 'border border-white/20 bg-black/80' : 'rounded-card border border-neutral-200 bg-neutral-50'"
        >
          <img
            v-if="!isImageFailed(activeIndex)"
            :src="activeImage.src"
            :alt="activeImage.alt"
            class="max-h-[70vh] w-auto max-w-full rounded-button object-contain"
            @error="markImageFailed(activeIndex)"
          />
          <div
            v-else
            class="flex flex-col items-center justify-center gap-2 py-12 text-neutral-400"
          >
            <svg
              class="h-12 w-12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
              aria-hidden="true"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"
              />
            </svg>
            <span class="font-body text-sm font-medium text-neutral-500">
              Gambar tidak dapat dimuat
            </span>
          </div>
        </div>

        <p class="text-center font-body text-sm" :class="theme === 'persona' ? 'text-neutral-300' : 'text-neutral-600'">
          {{ activeImage.alt }}
        </p>
      </div>

      <template #footer>
        <div class="flex w-full items-center justify-between gap-3">
          <BaseButton
            v-if="hasMultipleImages"
            variant="ghost"
            size="sm"
            aria-label="Screenshot sebelumnya"
            @click="showPrev"
          >
            &larr; Sebelumnya
          </BaseButton>
          <span v-else />

          <div class="flex items-center gap-2">
            <BaseButton
              v-if="hasMultipleImages"
              variant="ghost"
              size="sm"
              aria-label="Screenshot berikutnya"
              @click="showNext"
            >
              Berikutnya &rarr;
            </BaseButton>
            <BaseButton variant="primary" size="sm" @click="isModalOpen = false">
              Tutup
            </BaseButton>
          </div>
        </div>
      </template>
    </BaseModal>
  </div>
</template>
