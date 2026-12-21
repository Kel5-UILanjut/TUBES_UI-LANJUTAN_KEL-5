<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({
  modelValue: {
    type: String,
    default: 'all',
  },
  categories: {
    type: Array,
    default: () => [],
  },
  theme: {
    type: String,
    default: 'default',
  },
})

const emit = defineEmits(['update:modelValue'])

const isOpen = ref(false)
const rootRef = ref(null)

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

const selectedOption = computed(
  () => options.value.find((opt) => opt.value === props.modelValue) || options.value[0]
)

function handleChange(event) {
  emit('update:modelValue', event.target.value)
}

function selectPersonaOption(value) {
  emit('update:modelValue', value)
  isOpen.value = false
}

function togglePopup() {
  isOpen.value = !isOpen.value
}

function handleDocumentClick(event) {
  if (!isOpen.value || !rootRef.value) return
  if (event.target instanceof Node && !rootRef.value.contains(event.target)) {
    isOpen.value = false
  }
}

function handleKeydown(event) {
  if (event.key === 'Escape' && isOpen.value) {
    isOpen.value = false
  }
}

onMounted(() => {
  if (typeof document === 'undefined' || typeof window === 'undefined') return
  document.addEventListener('click', handleDocumentClick)
  window.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  if (typeof document === 'undefined' || typeof window === 'undefined') return
  document.removeEventListener('click', handleDocumentClick)
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <!-- Persona 5 Jagged Speech / Choice Box Popup -->
  <div
    v-if="props.theme === 'persona'"
    ref="rootRef"
    aria-label="Filter kategori project"
    class="relative w-full sm:w-64"
  >
    <button
      id="project-category-select"
      type="button"
      aria-haspopup="listbox"
      :aria-expanded="isOpen"
      class="group flex w-full items-center justify-between gap-2 border-2 border-white bg-[#080808] px-3.5 py-2.5 text-left font-heading text-xs font-extrabold uppercase tracking-wider text-white shadow-[4px_4px_0_#E60012] transition-all hover:border-[#E60012] hover:shadow-[4px_4px_0_#ffffff] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E60012]"
      @click="togglePopup"
    >
      <span class="flex min-w-0 items-center gap-2">
        <span
          class="inline-block -skew-x-12 bg-[#E60012] px-1.5 py-0.5 text-[10px] font-black text-black"
          aria-hidden="true"
        >
          <span class="inline-block skew-x-12">TAG</span>
        </span>
        <span class="truncate">{{ selectedOption?.label || 'Semua Kategori' }}</span>
      </span>

      <svg
        class="h-4 w-4 shrink-0 text-[#ff4b59] transition-transform duration-200"
        :class="{ 'rotate-180 text-white': isOpen }"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.5"
        aria-hidden="true"
      >
        <path stroke-linecap="round" stroke-linejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
      </svg>
    </button>

    <!-- Persona 5 Jagged Text Choice Bubble -->
    <Transition name="p5-choice-popup">
      <div
        v-if="isOpen"
        role="listbox"
        aria-label="Pilihan kategori project"
        class="absolute right-0 top-full z-50 mt-3 w-full min-w-[260px] sm:w-72"
      >
        <!-- Jagged Comic Speech Bubble Backdrop (White Outer Jagged Frame + Black Inner + Red Offset) -->
        <svg
          viewBox="0 0 300 220"
          preserveAspectRatio="none"
          class="pointer-events-none absolute -inset-3.5 h-[calc(100%+28px)] w-[calc(100%+28px)] overflow-visible drop-shadow-[0_14px_24px_rgba(0,0,0,0.85)]"
          aria-hidden="true"
        >
          <!-- Hard Red Offset Shadow -->
          <polygon
            points="16,24 214,16 244,0 246,18 294,20 286,204 20,214 6,120"
            fill="#E60012"
            transform="translate(6 6)"
          />
          <!-- Sharp Jagged White Sticker Border (with Speech Tail Pointing Up) -->
          <polygon
            points="10,20 210,14 238,-4 240,15 292,16 298,96 286,202 18,212 2,118"
            fill="#ffffff"
            stroke="#050505"
            stroke-width="3"
          />
          <!-- Inner Jagged Black Speech Box -->
          <polygon
            points="16,26 212,21 234,7 236,21 285,23 280,194 24,204 10,118"
            fill="#080808"
          />
        </svg>

        <!-- Micro Persona Tag Above Choices -->
        <div class="relative z-10 px-2.5 pb-2 pt-2.5">
          <div class="mb-2 flex items-center justify-between px-1">
            <span
              class="inline-block -rotate-2 -skew-x-12 border border-black bg-white px-2 py-0.5 font-heading text-[10px] font-black uppercase tracking-widest text-black shadow-[2px_2px_0_#E60012]"
            >
              <span class="inline-block skew-x-12">Pilih Kategori</span>
            </span>
            <span class="font-persona text-xs tracking-wider text-[#ff4b59]">
              // {{ options.length }}
            </span>
          </div>

          <!-- Stacked Slanted Choice Bars -->
          <div class="flex flex-col gap-1.5">
            <button
              v-for="(option, idx) in options"
              :key="option.value"
              type="button"
              role="option"
              :data-category="option.value"
              :aria-selected="option.value === props.modelValue"
              :class="[
                idx % 2 === 0 ? '-rotate-[0.8deg]' : 'rotate-[0.6deg]',
                option.value === props.modelValue
                  ? 'bg-white text-[#050505] shadow-[4px_4px_0_#E60012] translate-x-1'
                  : 'bg-[#121212] text-white border border-white/25 hover:bg-[#E60012] hover:text-white hover:border-white hover:shadow-[4px_4px_0_#ffffff] hover:translate-x-1.5'
              ]"
              class="group/opt flex w-full items-center justify-between gap-2 -skew-x-12 px-3 py-2 text-left transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E60012]"
              @click="selectPersonaOption(option.value)"
            >
              <span class="flex min-w-0 items-center gap-2 skew-x-12">
                <span
                  class="inline-block text-[11px] font-black transition-transform duration-150"
                  :class="
                    option.value === props.modelValue
                      ? 'text-[#E60012] scale-110'
                      : 'text-transparent group-hover/opt:text-white group-hover/opt:translate-x-0.5'
                  "
                  aria-hidden="true"
                >
                  &#9654;
                </span>
                <span class="truncate font-heading text-xs font-black uppercase tracking-wider">
                  {{ option.label }}
                </span>
              </span>

              <span
                v-if="option.value === props.modelValue"
                class="skew-x-12 bg-[#050505] px-1.5 py-0.5 font-heading text-[9px] font-black uppercase tracking-widest text-white"
              >
                Aktif
              </span>
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </div>

  <!-- Default Select Mode (Non-Persona Pages) -->
  <div v-else class="relative w-full sm:w-56">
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
