<script setup>
import { onBeforeUnmount, watch } from 'vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: '',
  },
  closeOnOverlay: {
    type: Boolean,
    default: true,
  },
  maxWidthClass: {
    type: String,
    default: 'max-w-2xl',
  },
})

const emit = defineEmits(['update:modelValue', 'close'])

function closeModal() {
  emit('update:modelValue', false)
  emit('close')
}

function handleOverlayClick() {
  if (props.closeOnOverlay) {
    closeModal()
  }
}

function handleKeydown(event) {
  if (event.key === 'Escape' && props.modelValue) {
    closeModal()
  }
}

function setBodyScrollLocked(locked) {
  if (typeof document === 'undefined') return
  document.body.style.overflow = locked ? 'hidden' : ''
}

watch(
  () => props.modelValue,
  (isOpen) => {
    if (typeof window === 'undefined') return
    if (isOpen) {
      window.addEventListener('keydown', handleKeydown)
      setBodyScrollLocked(true)
    } else {
      window.removeEventListener('keydown', handleKeydown)
      setBodyScrollLocked(false)
    }
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', handleKeydown)
  }
  setBodyScrollLocked(false)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <div
        v-if="modelValue"
        class="fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/50 p-4 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        :aria-label="title || 'Dialog modal'"
        @click.self="handleOverlayClick"
      >
        <div
          class="relative max-h-[90vh] w-full overflow-y-auto rounded-modal bg-white p-6 shadow-2xl"
          :class="maxWidthClass"
        >
          <!-- Header (opsional via prop title atau slot header) -->
          <div
            v-if="title || $slots.header"
            class="mb-4 flex items-start justify-between gap-4 border-b border-neutral-200 pb-3"
          >
            <slot name="header">
              <h2 class="font-heading text-xl font-semibold text-neutral-900">
                {{ title }}
              </h2>
            </slot>

            <button
              type="button"
              aria-label="Tutup modal"
              class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-button text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
              @click="closeModal"
            >
              <svg
                class="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                aria-hidden="true"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <!-- Tombol tutup pojok kanan atas jika tanpa header -->
          <button
            v-else
            type="button"
            aria-label="Tutup modal"
            class="absolute right-4 top-4 z-10 inline-flex h-8 w-8 items-center justify-center rounded-button bg-white/90 text-neutral-500 shadow-sm transition-colors hover:bg-neutral-100 hover:text-neutral-900"
            @click="closeModal"
          >
            <svg
              class="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              aria-hidden="true"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          <!-- Konten Utama -->
          <div class="font-body text-neutral-600">
            <slot />
          </div>

          <!-- Footer (opsional) -->
          <div
            v-if="$slots.footer"
            class="mt-6 flex items-center justify-end gap-3 border-t border-neutral-200 pt-4"
          >
            <slot name="footer" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.2s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}
</style>
