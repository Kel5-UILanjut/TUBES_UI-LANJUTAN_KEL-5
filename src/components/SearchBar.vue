<script setup>
const props = defineProps({
  modelValue: {
    type: String,
    default: '',
  },
  placeholder: {
    type: String,
    default: 'Cari project berdasarkan judul, ringkasan, atau teknologi...',
  },
  label: {
    type: String,
    default: 'Cari project',
  },
  theme: {
    type: String,
    default: 'default',
  },
})

const emit = defineEmits(['update:modelValue'])

function handleInput(event) {
  emit('update:modelValue', event.target.value)
}

function clearSearch() {
  emit('update:modelValue', '')
}
</script>

<template>
  <div class="relative w-full">
    <label for="project-search-input" class="sr-only">
      {{ label }}
    </label>

    <div
      class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5"
      :class="props.theme === 'persona' ? 'text-[#ff4b59]' : 'text-neutral-400'"
    >
      <svg
        class="h-4 w-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        aria-hidden="true"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          d="m21 21-4.35-4.35m0 0A7.5 7.5 0 1 0 6.04 6.04a7.5 7.5 0 0 0 10.61 10.61Z"
        />
      </svg>
    </div>

    <input
      id="project-search-input"
      type="search"
      :value="props.modelValue"
      :placeholder="props.placeholder"
      class="w-full py-2.5 pl-10 pr-10 font-body text-sm transition-colors focus:outline-none"
      :class="
        props.theme === 'persona'
          ? 'border-2 border-white/25 bg-[#080808] text-white placeholder:text-neutral-500 focus:border-[#E60012] focus:shadow-[3px_3px_0_#E60012]'
          : 'rounded-button border border-neutral-300 bg-white text-neutral-900 placeholder:text-neutral-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20'
      "
      @input="handleInput"
    />

    <button
      v-if="props.modelValue"
      type="button"
      aria-label="Hapus kata kunci pencarian"
      class="absolute inset-y-0 right-0 flex items-center pr-3 transition-colors"
      :class="
        props.theme === 'persona'
          ? 'text-neutral-400 hover:text-[#ff4b59]'
          : 'text-neutral-400 hover:text-neutral-700'
      "
      @click="clearSearch"
    >
      <svg
        class="h-4 w-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        aria-hidden="true"
      >
        <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />
      </svg>
    </button>
  </div>
</template>
