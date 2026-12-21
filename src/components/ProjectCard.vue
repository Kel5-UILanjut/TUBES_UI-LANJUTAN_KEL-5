<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  project: {
    type: Object,
    required: true,
  },
  cardIndex: {
    type: Number,
    default: 0,
  },
  theme: {
    type: String,
    default: 'persona',
  },
})

const MAX_VISIBLE_TECHS = 4

const imageError = ref(false)

const thumbnailSrc = computed(() => {
  if (Array.isArray(props.project?.screenshots) && props.project.screenshots.length > 0) {
    return props.project.screenshots[0]
  }
  return ''
})

watch(thumbnailSrc, () => {
  imageError.value = false
})

const hasThumbnail = computed(() => Boolean(thumbnailSrc.value) && !imageError.value)

const projectTitle = computed(() => props.project?.title?.trim() || 'Judul Project')
const projectSummary = computed(() => props.project?.summary?.trim() || '')
const projectCategory = computed(() => props.project?.category?.trim() || '')

const techList = computed(() =>
  Array.isArray(props.project?.technologies) ? props.project.technologies.filter(Boolean) : []
)
const visibleTechs = computed(() => techList.value.slice(0, MAX_VISIBLE_TECHS))
const extraTechsCount = computed(() => Math.max(0, techList.value.length - MAX_VISIBLE_TECHS))

const hasId = computed(
  () => props.project?.id !== undefined && props.project?.id !== null && props.project?.id !== ''
)
const detailRoute = computed(() => (hasId.value ? `/projects/${props.project.id}` : '/projects'))

const ROMAN_NUMERALS = [
  'I',
  'II',
  'III',
  'IV',
  'V',
  'VI',
  'VII',
  'VIII',
  'IX',
  'X',
  'XI',
  'XII',
]
const arcanaRoman = computed(() => {
  if (!props.cardIndex || props.cardIndex < 1) return '★'
  return ROMAN_NUMERALS[props.cardIndex - 1] || String(props.cardIndex)
})
</script>

<template>
  <!-- Persona 5 Calling Card / Cutout Mission Dossier -->
  <router-link
    v-if="theme === 'persona'"
    :to="detailRoute"
    :class="cardIndex % 2 === 0 ? 'rotate-[0.65deg]' : '-rotate-[0.75deg]'"
    class="group relative z-10 block h-full pb-3 pr-2.5 transition-transform duration-200 hover:z-30 hover:rotate-0 focus-visible:z-30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E60012]"
  >
    <!-- Layer 2 (Hover Expansion): Persona 5 Red Splash Art Behind Backplate -->
    <div
      class="p5-card-splash pointer-events-none absolute -inset-9 z-0"
      aria-hidden="true"
    >
      <svg
        class="p5-card-splash-burst h-full w-full overflow-visible"
        viewBox="0 0 460 540"
        preserveAspectRatio="none"
      >
        <defs>
          <pattern
            :id="`p5SplashDots-${cardIndex || project?.id || 'x'}`"
            width="10"
            height="10"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(28)"
          >
            <circle cx="3" cy="3" r="2" fill="#2b0004" opacity="0.55" />
          </pattern>
        </defs>

        <!-- Deep Crimson Asymmetric Sunburst Rays & Jagged Paper Wedges -->
        <polygon
          points="230,270 18,32 92,8 230,270"
          fill="#9e000e"
        />
        <polygon
          points="230,270 176,4 252,16 230,270"
          fill="#b80010"
        />
        <polygon
          points="230,270 334,6 426,44 230,270"
          fill="#E60012"
        />
        <polygon
          points="230,270 452,118 442,202 230,270"
          fill="#9e000e"
        />
        <polygon
          points="230,270 458,274 434,368 230,270"
          fill="#E60012"
        />
        <polygon
          points="230,270 448,434 388,512 230,270"
          fill="#b80010"
        />
        <polygon
          points="230,270 296,534 218,520 230,270"
          fill="#E60012"
        />
        <polygon
          points="230,270 132,532 42,494 230,270"
          fill="#9e000e"
        />
        <polygon
          points="230,270 4,404 18,316 230,270"
          fill="#E60012"
        />
        <polygon
          points="230,270 2,216 26,128 230,270"
          fill="#b80010"
        />

        <!-- Primary Jagged Persona 5 Crimson Splash Core -->
        <polygon
          points="48,54 118,18 188,50 264,14 334,52 406,24 436,104 402,172 448,252 408,334 438,414 388,484 314,514 232,482 152,518 64,484 22,438 48,354 12,268 44,186 18,108"
          fill="#E60012"
        />

        <!-- Halftone Comic Dot Texture Across Red Splash -->
        <polygon
          points="48,54 118,18 188,50 264,14 334,52 406,24 436,104 402,172 448,252 408,334 438,414 388,484 314,514 232,482 152,518 64,484 22,438 48,354 12,268 44,186 18,108"
          :fill="`url(#p5SplashDots-${cardIndex || project?.id || 'x'})`"
        />

        <!-- Torn Comic Knife-Slash Stripes (Persona 5 Signature Accents) -->
        <polygon points="-8,82 72,56 80,68 -2,96" fill="#0A0A0A" stroke="#ffffff" stroke-width="2" />
        <polygon points="382,118 468,94 462,112 378,134" fill="#E60012" stroke="#0A0A0A" stroke-width="2.5" />
        <polygon points="374,404 464,432 456,448 368,420" fill="#0A0A0A" stroke="#ffffff" stroke-width="2" />
        <polygon points="-6,436 82,404 88,418 -1,452" fill="#E60012" stroke="#ffffff" stroke-width="2" />

        <!-- Flying Ink Splatters & Paint Drops -->
        <path
          d="M14,34 Q30,12 48,30 Q34,46 14,34 Z"
          fill="#ff1f33"
        />
        <path
          d="M412,18 Q438,4 446,34 Q420,42 412,18 Z"
          fill="#E60012"
        />
        <path
          d="M424,474 Q456,492 432,514 Q404,498 424,474 Z"
          fill="#ff1f33"
        />
        <path
          d="M18,504 Q42,528 10,532 Q2,514 18,504 Z"
          fill="#E60012"
        />
        <circle cx="8" cy="148" r="6" fill="#E60012" />
        <circle cx="24" cy="134" r="3.5" fill="#ff2e40" />
        <circle cx="448" cy="212" r="5.5" fill="#ff2e40" />
        <circle cx="454" cy="316" r="4" fill="#E60012" />
        <circle cx="294" cy="4" r="5" fill="#ff2e40" />
        <circle cx="176" cy="532" r="5.5" fill="#E60012" />

        <!-- Iconic Persona 5 5-Point Phantom Thief Stars Popping Behind Corners -->
        <g transform="translate(22 30) rotate(-18) scale(1.15)">
          <polygon
            points="0,-16 4.4,-5.4 15.8,-4.9 6.9,2.3 9.9,13.4 0,7 -9.9,13.4 -6.9,2.3 -15.8,-4.9 -4.4,-5.4"
            fill="#ffffff"
            stroke="#0A0A0A"
            stroke-width="2.5"
          />
          <polygon
            points="0,-10 2.7,-3.3 9.8,-3 4.3,1.4 6.1,8.3 0,4.3 -6.1,8.3 -4.3,1.4 -9.8,-3 -2.7,-3.3"
            fill="#E60012"
          />
        </g>

        <g transform="translate(432 58) rotate(22) scale(1.3)">
          <polygon
            points="0,-16 4.4,-5.4 15.8,-4.9 6.9,2.3 9.9,13.4 0,7 -9.9,13.4 -6.9,2.3 -15.8,-4.9 -4.4,-5.4"
            fill="#E60012"
            stroke="#ffffff"
            stroke-width="2.2"
          />
        </g>

        <g transform="translate(436 472) rotate(-14) scale(1.25)">
          <polygon
            points="0,-16 4.4,-5.4 15.8,-4.9 6.9,2.3 9.9,13.4 0,7 -9.9,13.4 -6.9,2.3 -15.8,-4.9 -4.4,-5.4"
            fill="#0A0A0A"
            stroke="#ffffff"
            stroke-width="2.2"
          />
          <polygon
            points="0,-9.5 2.6,-3.2 9.4,-2.9 4.1,1.3 5.8,7.9 0,4.1 -5.8,7.9 -4.1,1.3 -9.4,-2.9 -2.6,-3.2"
            fill="#E60012"
          />
        </g>

        <g transform="translate(26 488) rotate(16) scale(1.05)">
          <polygon
            points="0,-16 4.4,-5.4 15.8,-4.9 6.9,2.3 9.9,13.4 0,7 -9.9,13.4 -6.9,2.3 -15.8,-4.9 -4.4,-5.4"
            fill="#E60012"
            stroke="#0A0A0A"
            stroke-width="2.5"
          />
        </g>
      </svg>
    </div>

    <!-- Layer 2 (Base): Hard Offset Crimson Backplate (Stays Red & Merges with Splash on Hover) -->
    <div
      class="p5-card-backplate pointer-events-none absolute inset-0 bottom-3 right-2.5 z-10 bg-[#E60012]"
      aria-hidden="true"
    />

    <!-- Layer 1 (Front): Ornate Grainy Persona 5 Tarot Card -->
    <div class="p5-card-shell relative z-10 flex h-full flex-col bg-[#F3E7CC] p-[3px]">
      <!-- Inner Tarot Ink Cardstock -->
      <div class="p5-card-inner p5-tarot-surface relative flex h-full flex-col overflow-hidden">
        <!-- Tactile Risograph / Tarot Parchment Grain Layer (Behind Content & Light Top Veil) -->
        <div
          class="p5-tarot-grain pointer-events-none absolute inset-0 z-[1] opacity-[0.24]"
          aria-hidden="true"
        />

        <!-- Ornate Double Inner Tarot Frame + Corner Filigree -->
        <div
          class="pointer-events-none absolute inset-[7px] z-10 border border-[#F3E7CC]/55"
          aria-hidden="true"
        />
        <div
          class="pointer-events-none absolute inset-[11px] z-10 border border-[#E60012]/45"
          aria-hidden="true"
        />
        <svg
          class="pointer-events-none absolute inset-0 z-10 h-full w-full"
          viewBox="0 0 320 460"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <!-- 4 Symmetrical Corner Tarot Diamonds -->
          <polygon points="14,7 19,12 14,17 9,12" fill="#E60012" stroke="#F3E7CC" stroke-width="1" />
          <polygon points="306,7 311,12 306,17 301,12" fill="#E60012" stroke="#F3E7CC" stroke-width="1" />
          <polygon points="14,443 19,448 14,453 9,448" fill="#E60012" stroke="#F3E7CC" stroke-width="1" />
          <polygon points="306,443 311,448 306,453 301,448" fill="#E60012" stroke="#F3E7CC" stroke-width="1" />
        </svg>

        <!-- Faint Tarot Celestial Sunburst / Arcana Wheel Watermark Behind Body -->
        <svg
          class="pointer-events-none absolute left-1/2 top-[62%] z-[2] h-56 w-56 -translate-x-1/2 -translate-y-1/2 text-[#E60012]/[0.11] transition-transform duration-500 group-hover:rotate-12 group-hover:text-[#E60012]/[0.19]"
          viewBox="0 0 120 120"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="60" cy="60" r="46" stroke="#F3E7CC" stroke-opacity="0.16" stroke-width="1" stroke-dasharray="3 3" />
          <circle cx="60" cy="60" r="34" stroke="currentColor" stroke-width="1.2" />
          <polygon
            points="60,4 66,46 108,24 72,56 116,60 72,64 108,96 66,74 60,116 54,74 12,96 48,64 4,60 48,56 12,24 54,46"
            fill="currentColor"
          />
          <polygon
            points="60,34 65,55 86,60 65,65 60,86 55,65 34,60 55,55"
            fill="#F3E7CC"
            fill-opacity="0.18"
          />
        </svg>

        <!-- Card Inner Padding Safe Area -->
        <div class="relative z-20 flex h-full flex-col p-5">
          <!-- Top Tarot Arcana Header: Category + Roman Numeral Crest + Star -->
          <div class="mb-3 flex items-center justify-between gap-2 border-b border-[#F3E7CC]/25 pb-2.5">
            <span
              v-if="projectCategory"
              class="inline-flex items-center border border-[#F3E7CC]/75 bg-[#E60012] px-2.5 py-0.5 font-heading text-[10px] font-black uppercase tracking-[0.16em] text-white shadow-[2px_2px_0_#000000]"
            >
              {{ projectCategory }}
            </span>

            <div class="ml-auto flex items-center gap-2">
              <span class="hidden h-px w-4 bg-[#F3E7CC]/45 sm:inline-block" aria-hidden="true" />
              <div class="flex items-center gap-1.5 border border-[#F3E7CC]/75 bg-[#090708] px-2.5 py-0.5 text-[#F3E7CC] shadow-[2px_2px_0_#E60012]">
                <svg class="h-3 w-3 text-[#E60012]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <polygon points="12,1.5 14.9,8.8 22.8,9.2 16.6,14.1 18.7,21.8 12,17.4 5.3,21.8 7.4,14.1 1.2,9.2 9.1,8.8" />
                </svg>
                <span class="font-persona text-sm leading-none tracking-[0.2em]">
                  {{ arcanaRoman }}
                </span>
              </div>
            </div>
          </div>

          <!-- Tarot Arch / Chamfered Artwork Window -->
          <div class="p5-tarot-window relative aspect-[16/9] w-full overflow-hidden border-2 border-[#E60012] bg-black ring-1 ring-[#F3E7CC]/55">
            <img
              v-if="hasThumbnail"
              :src="thumbnailSrc"
              :alt="`Thumbnail ${projectTitle}`"
              class="h-full w-full object-cover contrast-110 saturate-[0.85] transition-all duration-300 group-hover:scale-105 group-hover:saturate-100"
              loading="lazy"
              @error="imageError = true"
            />
            <div
              v-else
              class="flex h-full w-full flex-col items-center justify-center gap-2 bg-neutral-950 text-neutral-500"
              aria-label="Gambar project tidak tersedia"
            >
              <svg
                class="h-10 w-10"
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
              <span class="font-body text-xs font-medium">Preview tidak tersedia</span>
            </div>

            <!-- Subtle Vintage Print Vignette (Keeps Thumbnail Crisp) -->
            <div
              class="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20"
              aria-hidden="true"
            />
          </div>

          <!-- Tarot Arcana Title Plaque -->
          <div class="relative mt-3.5 border-y-2 border-[#F3E7CC]/75 bg-[#090708]/90 px-3 py-2 shadow-[0_3px_0_rgba(230,0,18,0.65)] transition-colors duration-200 group-hover:border-[#E60012] group-hover:bg-[#F3E7CC]">
            <!-- Tiny Tarot Side Diamonds -->
            <span
              class="pointer-events-none absolute -left-1 top-1/2 h-2 w-2 -translate-y-1/2 rotate-45 bg-[#E60012]"
              aria-hidden="true"
            />
            <span
              class="pointer-events-none absolute -right-1 top-1/2 h-2 w-2 -translate-y-1/2 rotate-45 bg-[#E60012]"
              aria-hidden="true"
            />

            <h3 class="line-clamp-2 text-center font-heading text-[15px] font-black uppercase leading-snug tracking-wider text-[#FAF4E8] transition-colors group-hover:text-black">
              {{ projectTitle }}
            </h3>
          </div>

          <!-- Project Summary (High-Contrast Clear Readability) -->
          <p
            v-if="projectSummary"
            class="mt-3 line-clamp-3 font-body text-[13.5px] leading-relaxed text-[#E7E0D3]"
          >
            {{ projectSummary }}
          </p>

          <!-- Tarot Spec / Tech Chips -->
          <ul
            v-if="techList.length > 0"
            class="mt-3.5 flex flex-wrap gap-1.5"
            aria-label="Teknologi yang digunakan"
          >
            <li
              v-for="tech in visibleTechs"
              :key="tech"
              class="border border-[#F3E7CC]/45 bg-[#161112]/95 px-2.5 py-0.5 font-body text-[11px] font-bold uppercase tracking-wider text-[#F7F0E2] shadow-[1.5px_1.5px_0_#000000]"
            >
              {{ tech }}
            </li>
            <li
              v-if="extraTechsCount > 0"
              class="border border-[#E60012] bg-[#E60012]/25 px-2.5 py-0.5 font-body text-[11px] font-black text-[#ff5a67]"
            >
              +{{ extraTechsCount }}
            </li>
          </ul>

          <!-- Bottom Tarot Nameplate Action Banner -->
          <div class="mt-auto pt-4">
            <div class="flex items-center justify-center gap-2.5 border-2 border-[#F3E7CC] bg-[#E60012] px-4 py-1.5 font-heading text-xs font-black uppercase tracking-[0.2em] text-white shadow-[3px_3px_0_#000000] transition-all duration-200 group-hover:border-[#090708] group-hover:bg-[#F3E7CC] group-hover:text-black group-hover:shadow-[3px_3px_0_#E60012]">
              <svg class="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <polygon points="12,1.5 14.9,8.8 22.8,9.2 16.6,14.1 18.7,21.8 12,17.4 5.3,21.8 7.4,14.1 1.2,9.2 9.1,8.8" />
              </svg>
              <span>Lihat Detail</span>
              <span class="inline-block transition-transform duration-150 group-hover:translate-x-1" aria-hidden="true">
                &#9654;
              </span>
            </div>
          </div>
        </div>

        <!-- Subtle Fine Grain Pass Above Cardstock for Risograph Feel (Very Low Opacity so Text Stays Razor Sharp) -->
        <div
          class="p5-tarot-grain pointer-events-none absolute inset-0 z-30 opacity-[0.07]"
          aria-hidden="true"
        />
      </div>
    </div>
  </router-link>

  <!-- Default Card Fallback -->
  <router-link
    v-else
    :to="detailRoute"
    class="group flex h-full flex-col overflow-hidden rounded-card border border-neutral-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
  >
    <div class="relative aspect-video w-full overflow-hidden bg-neutral-100">
      <img
        v-if="hasThumbnail"
        :src="thumbnailSrc"
        :alt="`Thumbnail ${projectTitle}`"
        class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        loading="lazy"
        @error="imageError = true"
      />
      <div
        v-else
        class="flex h-full w-full flex-col items-center justify-center gap-2 bg-neutral-100 text-neutral-400"
        aria-label="Gambar project tidak tersedia"
      >
        <svg class="h-10 w-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
        </svg>
        <span class="font-body text-xs font-medium">Preview tidak tersedia</span>
      </div>
      <span v-if="projectCategory" class="badge-category absolute left-3 top-3 shadow-sm">
        {{ projectCategory }}
      </span>
    </div>

    <div class="flex flex-1 flex-col p-5">
      <h3 class="line-clamp-2 font-heading text-lg font-semibold text-neutral-900 transition-colors group-hover:text-primary-600">
        {{ projectTitle }}
      </h3>
      <p v-if="projectSummary" class="mt-2 line-clamp-3 font-body text-sm leading-relaxed text-neutral-600">
        {{ projectSummary }}
      </p>
      <ul v-if="techList.length > 0" class="mt-4 flex flex-wrap gap-1.5" aria-label="Teknologi yang digunakan">
        <li v-for="tech in visibleTechs" :key="tech" class="rounded-badge bg-neutral-100 px-2.5 py-0.5 font-body text-xs font-medium text-neutral-700">
          {{ tech }}
        </li>
        <li v-if="extraTechsCount > 0" class="rounded-badge bg-neutral-100 px-2.5 py-0.5 font-body text-xs font-medium text-neutral-500">
          +{{ extraTechsCount }}
        </li>
      </ul>
      <div class="mt-auto flex items-center justify-between border-t border-neutral-100 pt-4">
        <span class="font-body text-sm font-semibold text-primary-600 group-hover:text-primary-700">Lihat Detail</span>
        <span class="font-body text-sm font-semibold text-primary-600 transition-transform duration-150 group-hover:translate-x-1" aria-hidden="true">&rarr;</span>
      </div>
    </div>
  </router-link>
</template>
