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
  theme: {
    type: String,
    default: 'default',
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
        class="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
        :class="theme === 'persona' ? 'bg-black/80' : 'bg-neutral-900/50'"
        role="dialog"
        aria-modal="true"
        :aria-label="title || 'Dialog modal'"
        @click.self="handleOverlayClick"
      >
        <div
          class="relative max-h-[90vh] w-full overflow-y-auto p-6 shadow-2xl"
          :class="[
            maxWidthClass,
            theme === 'persona'
              ? 'border-2 border-white/30 bg-[#101010] text-white shadow-[8px_8px_0_#E60012]'
              : 'rounded-modal bg-white'
          ]"
        >
          <!-- Header (opsional via prop title atau slot header) -->
          <div
            v-if="title || $slots.header"
            class="mb-4 flex items-start justify-between gap-4 border-b pb-3"
            :class="theme === 'persona' ? 'border-white/15' : 'border-neutral-200'"
          >
            <slot name="header">
              <h2
                class="font-heading text-xl font-bold uppercase tracking-wide"
                :class="theme === 'persona' ? 'text-white' : 'font-semibold text-neutral-900 normal-case tracking-normal'"
              >
                {{ title }}
              </h2>
            </slot>

            <button
              type="button"
              aria-label="Tutup modal"
              class="inline-flex h-8 w-8 shrink-0 items-center justify-center transition-colors"
              :class="
                theme === 'persona'
                  ? 'border border-white/25 bg-black/70 text-neutral-300 hover:border-[#E60012] hover:bg-[#E60012] hover:text-white'
                  : 'rounded-button text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900'
              "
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
            class="absolute right-4 top-4 z-10 inline-flex h-8 w-8 items-center justify-center shadow-sm transition-colors"
            :class="
              theme === 'persona'
                ? 'border border-white/25 bg-black/80 text-white hover:border-[#E60012] hover:bg-[#E60012]'
                : 'rounded-button bg-white/90 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900'
            "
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
          <div class="font-body" :class="theme === 'persona' ? 'text-neutral-200' : 'text-neutral-600'">
            <slot />
          </div>

          <!-- Footer (opsional) -->
          <div
            v-if="$slots.footer"
            class="mt-6 flex items-center justify-end gap-3 border-t pt-4"
            :class="theme === 'persona' ? 'border-white/15' : 'border-neutral-200'"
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
