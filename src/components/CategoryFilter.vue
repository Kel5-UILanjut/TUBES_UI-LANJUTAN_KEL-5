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
  <div class="relative w-full sm:w-60">
    <label for="project-category-select" class="sr-only">
      Filter kategori project
    </label>

    <div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-primary-500">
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
          d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z"
        />
      </svg>
    </div>

    <select
      id="project-category-select"
      :value="props.modelValue"
      aria-label="Filter kategori project"
      class="w-full cursor-pointer appearance-none rounded-xl border border-neutral-200 bg-neutral-50/70 py-2.5 pl-10 pr-10 font-body text-sm font-medium text-neutral-900 shadow-xs transition-all hover:border-neutral-300 focus:border-primary-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary-500/15"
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
