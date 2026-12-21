<script setup>
import { computed } from 'vue'

const props = defineProps({
  type: {
    type: String,
    default: 'empty',
    validator: (value) => ['loading', 'error', 'empty'].includes(value),
  },
  title: {
    type: String,
    default: '',
  },
  message: {
    type: String,
    default: '',
  },
  retryLabel: {
    type: String,
    default: 'Coba Lagi',
  },
  theme: {
    type: String,
    default: 'default',
  },
})

const emit = defineEmits(['retry'])

const DEFAULT_TITLES = {
  loading: 'Memuat Data',
  error: 'Gagal Memuat Data',
  empty: 'Data Tidak Ditemukan',
}

const DEFAULT_MESSAGES = {
  loading: 'Sedang mengambil data dari server, mohon tunggu sebentar...',
  error: 'Terjadi kendala saat menghubungi server. Silakan coba lagi.',
  empty: 'Belum ada data yang tersedia untuk ditampilkan.',
}

const displayTitle = computed(() => props.title || DEFAULT_TITLES[props.type])
const displayMessage = computed(() => props.message || DEFAULT_MESSAGES[props.type])
const ariaRole = computed(() => (props.type === 'error' ? 'alert' : 'status'))
</script>

<template>
  <div
    :role="ariaRole"
    aria-live="polite"
    class="flex flex-col items-center justify-center px-6 py-12 text-center"
    :class="
      theme === 'persona'
        ? 'border-2 border-white/25 bg-[#111111]/95 text-white shadow-[6px_6px_0_#E60012]'
        : 'rounded-card border border-neutral-200 bg-white shadow-sm'
    "
  >
    <!-- Loading -->
    <template v-if="type === 'loading'">
      <div
        class="mb-4 h-10 w-10 animate-spin rounded-full border-4"
        :class="
          theme === 'persona'
            ? 'border-neutral-800 border-t-[#E60012]'
            : 'border-primary-100 border-t-primary-600'
        "
        aria-hidden="true"
      />
      <h3
        class="font-heading text-base font-bold uppercase tracking-wide"
        :class="theme === 'persona' ? 'text-white' : 'font-semibold text-neutral-900 normal-case tracking-normal'"
      >
        {{ displayTitle }}
      </h3>
      <p
        class="mt-1 max-w-md font-body text-sm"
        :class="theme === 'persona' ? 'text-neutral-300' : 'text-neutral-600'"
      >
        {{ displayMessage }}
      </p>
    </template>

    <!-- Error -->
    <template v-else-if="type === 'error'">
      <div
        class="mb-4 flex h-12 w-12 items-center justify-center"
        :class="
          theme === 'persona'
            ? '-skew-x-6 border border-[#E60012] bg-[#E60012]/15 text-[#ff4b59]'
            : 'rounded-full bg-red-50 text-status-error'
        "
        aria-hidden="true"
      >
        <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z"
          />
        </svg>
      </div>
      <h3
        class="font-heading text-base font-bold uppercase tracking-wide"
        :class="theme === 'persona' ? 'text-white' : 'font-semibold text-neutral-900 normal-case tracking-normal'"
      >
        {{ displayTitle }}
      </h3>
      <p
        class="mt-1 max-w-md font-body text-sm"
        :class="theme === 'persona' ? 'text-neutral-300' : 'text-neutral-600'"
      >
        {{ displayMessage }}
      </p>
      <button
        type="button"
        class="mt-5 inline-flex items-center gap-2 font-body text-sm font-medium text-white transition-all focus:outline-none"
        :class="
          theme === 'persona'
            ? 'bg-[#E60012] px-5 py-2 font-heading text-xs font-extrabold uppercase tracking-widest shadow-[3px_3px_0_#ffffff] hover:-translate-y-0.5 hover:bg-[#ff1629]'
            : 'rounded-button bg-primary-600 px-4 py-2 hover:bg-primary-700 focus:ring-2 focus:ring-primary-500 focus:ring-offset-2'
        "
        @click="emit('retry')"
      >
        {{ retryLabel }}
      </button>
    </template>

    <!-- Empty -->
    <template v-else>
      <div
        class="mb-4 flex h-12 w-12 items-center justify-center"
        :class="
          theme === 'persona'
            ? '-skew-x-6 border border-white/25 bg-black/80 text-[#ff4b59]'
            : 'rounded-full bg-neutral-100 text-neutral-500'
        "
        aria-hidden="true"
      >
        <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M20.25 7.5l-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5m6 4.125 2.25 2.25m0 0 2.25-2.25M12 13.875V3.75"
          />
        </svg>
      </div>
      <h3
        class="font-heading text-base font-bold uppercase tracking-wide"
        :class="theme === 'persona' ? 'text-white' : 'font-semibold text-neutral-900 normal-case tracking-normal'"
      >
        {{ displayTitle }}
      </h3>
      <p
        class="mt-1 max-w-md font-body text-sm"
        :class="theme === 'persona' ? 'text-neutral-300' : 'text-neutral-600'"
      >
        {{ displayMessage }}
      </p>
      <div v-if="$slots.default" class="mt-5">
        <slot />
      </div>
    </template>
  </div>
</template>
