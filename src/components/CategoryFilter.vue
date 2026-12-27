<script setup>
import { computed } from 'vue'

const props = defineProps({
  modelValue: {
    type: String,
    default: 'all',
  },
  categories: {
    type: Array,
    default: () => [],
  },
})

const emit = defineEmits(['update:modelValue'])

const options = computed(() => {
  const unique = Array.from(
    new Set(
      (Array.isArray(props.categories) ? props.categories : [])
        .map((cat) => String(cat ?? '').trim())
        .filter(Boolean)
    )
  )

  return [
    { label: 'Semua Kategori', value: 'all' },
    ...unique.map((cat) => ({ label: cat, value: cat })),
  ]
})

function handleChange(event) {
  emit('update:modelValue', event.target.value)
}
</script>

<template>
  <div class="relative w-full sm:w-56">
    <label for="project-category-select" class="sr-only">
      Filter kategori project
    </label>

    <select
      id="project-category-select"
      :value="props.modelValue"
      aria-label="Filter kategori project"
      class="w-full appearance-none rounded-button border border-neutral-300 bg-white py-2.5 pl-3.5 pr-10 font-body text-sm text-neutral-900 transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
      @change="handleChange"
    >
      <option
        v-for="option in options"
        :key="option.value"
        :value="option.value"
      >
        {{ option.label }}
      </option>
    </select>

    <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-neutral-500">
      <svg
        class="h-4 w-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        aria-hidden="true"
      >
        <path stroke-linecap="round" stroke-linejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
      </svg>
    </div>
  </div>
</template>
