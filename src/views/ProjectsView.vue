<script setup>
import { computed, onMounted } from 'vue'
import { useProjectsStore } from '@/stores/projects'
import { useFilterStore } from '@/stores/filter'
import SearchBar from '@/components/SearchBar.vue'
import CategoryFilter from '@/components/CategoryFilter.vue'
import ProjectCard from '@/components/ProjectCard.vue'
import StateMessage from '@/components/StateMessage.vue'

const projectsStore = useProjectsStore()
const filterStore = useFilterStore()

const searchQuery = computed({
  get: () => filterStore.query,
  set: (value) => filterStore.setQuery(value),
})

const selectedCategory = computed({
  get: () => filterStore.category,
  set: (value) => filterStore.setCategory(value),
})

const totalProjects = computed(() => projectsStore.items.length)
const filteredProjects = computed(() => filterStore.filteredProjects)
const filteredCount = computed(() => filteredProjects.value.length)

function buildRansomWord(word, step, accentIdx) {
  const chars = word.split('')
  const tilts = [-6, 4, -5, 3, -4, 6, -5, 4]
  const yOffsets = [1, -1.5, 1.5, -1, 1.5, -2.5, 1, -1]
  return chars.map((ch, idx) => ({
    ch,
    x: Number((idx * step).toFixed(1)),
    y: yOffsets[idx % yOffsets.length],
    rot: tilts[idx % tilts.length],
    size: idx === accentIdx ? 46 : idx === 0 ? 43 : 37,
  }))
}

const projectRansomLetters = buildRansomWord('PROJECT', 27, 4)
const showcaseRansomLetters = buildRansomWord('SHOWCASE', 28, 5)

function handleResetFilters() {
  filterStore.reset()
}

function handleRetry() {
  projectsStore.fetchAll({ force: true })
}

onMounted(() => {
  projectsStore.fetchAll()
})
</script>

<template>
  <div class="projects-view space-y-8">
    <!-- Header Showcase (Persona 5 Imperfect Polygon Frame) -->
    <section
      aria-labelledby="projects-heading"
      class="relative z-20 px-7 py-8 sm:px-10 sm:py-9 md:px-12 md:py-10"
    >
      <!-- Asymmetric Polygon Backing + Border Layer (Kept Separate So Category Popup Never Clips) -->
      <div class="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
        <svg
          class="h-full w-full overflow-visible"
          viewBox="0 0 1000 340"
          preserveAspectRatio="none"
        >
          <defs>
            <clipPath id="p5HeaderPolygonClip">
              <polygon points="10,18 992,3 976,332 2,314" />
            </clipPath>
            <pattern
              id="p5HeaderHalftone"
              width="14"
              height="14"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(18)"
            >
              <circle cx="3" cy="3" r="1.4" fill="#E60012" opacity="0.22" />
            </pattern>
          </defs>

          <!-- Offset Crimson Polygon Layer Behind -->
          <polygon
            points="16,9 1002,13 986,342 10,324"
            fill="#E60012"
          />

          <!-- Main Dark Ink Imperfect Polygon Surface + Inner Accents -->
          <g clip-path="url(#p5HeaderPolygonClip)">
            <polygon
              points="10,18 992,3 976,332 2,314"
              fill="#101010"
              fill-opacity="0.96"
            />
            <!-- Top-Right Crimson Geometric Corner Slash -->
            <polygon
              points="836,0 1000,0 1000,152 894,116"
              fill="#E60012"
              fill-opacity="0.18"
            />
            <!-- Subtle Halftone Texture on Right Side -->
            <polygon
              points="640,0 1000,0 1000,340 520,340"
              fill="url(#p5HeaderHalftone)"
            />
          </g>

          <!-- Crisp Uniform Asymmetric White Border -->
          <polygon
            points="10,18 992,3 976,332 2,314"
            fill="none"
            stroke="#ffffff"
            stroke-opacity="0.78"
            stroke-width="2"
            vector-effect="non-scaling-stroke"
          />
        </svg>
      </div>

      <div class="relative z-10">
        <h1
          id="projects-heading"
          class="select-none uppercase"
        >
          <span class="sr-only">Project Showcase</span>
          <svg
            viewBox="0 0 500 106"
            class="block h-auto w-full max-w-[780px] overflow-visible drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)]"
            aria-hidden="true"
          >
            <!-- PROJECT Sticker Backing (Jagged White + Inner Black Cutout) -->
            <g transform="translate(8 14) rotate(-2.5)">
              <polygon
                points="-14,6 196,0 206,58 -8,64"
                fill="#E60012"
              />
              <polygon
                points="-18,2 190,-5 201,53 -13,59"
                fill="#ffffff"
                stroke="#050505"
                stroke-width="3"
              />
              <polygon
                points="-11,8 183,2 193,47 -7,52"
                fill="#050505"
              />
              <!-- Pass 1: Fused White Sticker Contour -->
              <g transform="translate(10 42)">
                <text
                  v-for="(item, idx) in projectRansomLetters"
                  :key="`p-stroke-${idx}`"
                  :transform="`translate(${item.x} ${item.y}) rotate(${item.rot})`"
                  x="0"
                  y="0"
                  text-anchor="middle"
                  font-family="Anton, Impact, 'Arial Black', sans-serif"
                  :font-size="item.size"
                  fill="#ffffff"
                  stroke="#ffffff"
                  stroke-width="9"
                  stroke-linejoin="round"
                >
                  {{ item.ch }}
                </text>
              </g>
              <!-- Pass 2: Solid Black Ink Letters -->
              <g transform="translate(10 42)">
                <text
                  v-for="(item, idx) in projectRansomLetters"
                  :key="`p-fill-${idx}`"
                  :transform="`translate(${item.x} ${item.y}) rotate(${item.rot})`"
                  x="0"
                  y="0"
                  text-anchor="middle"
                  font-family="Anton, Impact, 'Arial Black', sans-serif"
                  :font-size="item.size"
                  fill="#050505"
                >
                  {{ item.ch }}
                </text>
              </g>
            </g>

            <!-- SHOWCASE Sticker Backing (Overlapping Counter-Tilted Red/Black/White Strip) -->
            <g transform="translate(222 28) rotate(1.8)">
              <polygon
                points="-12,8 232,2 240,62 -6,68"
                fill="#050505"
              />
              <polygon
                points="-16,2 226,-4 235,56 -11,62"
                fill="#ffffff"
                stroke="#050505"
                stroke-width="3"
              />
              <polygon
                points="-9,8 219,3 227,50 -5,55"
                fill="#E60012"
              />
              <!-- Pass 1: Fused White Sticker Contour -->
              <g transform="translate(12 43)">
                <text
                  v-for="(item, idx) in showcaseRansomLetters"
                  :key="`s-stroke-${idx}`"
                  :transform="`translate(${item.x} ${item.y}) rotate(${item.rot})`"
                  x="0"
                  y="0"
                  text-anchor="middle"
                  font-family="Anton, Impact, 'Arial Black', sans-serif"
                  :font-size="item.size"
                  fill="#ffffff"
                  stroke="#ffffff"
                  stroke-width="9"
                  stroke-linejoin="round"
                >
                  {{ item.ch }}
                </text>
              </g>
              <!-- Pass 2: Solid Black Ink Letters -->
              <g transform="translate(12 43)">
                <text
                  v-for="(item, idx) in showcaseRansomLetters"
                  :key="`s-fill-${idx}`"
                  :transform="`translate(${item.x} ${item.y}) rotate(${item.rot})`"
                  x="0"
                  y="0"
                  text-anchor="middle"
                  font-family="Anton, Impact, 'Arial Black', sans-serif"
                  :font-size="item.size"
                  fill="#050505"
                >
                  {{ item.ch }}
                </text>
              </g>
            </g>
          </svg>
        </h1>

        <p class="mt-3 max-w-2xl font-body text-sm leading-relaxed text-neutral-300 md:text-base">
          Jelajahi seluruh project unggulan yang dikerjakan oleh anggota tim kami. Gunakan pencarian
          atau filter kategori untuk menemukan project yang relevan.
        </p>

        <!-- Bar Pencarian & Dropdown Filter Kategori -->
        <div
          v-if="!projectsStore.isLoading && !projectsStore.hasError && !projectsStore.isEmpty"
          class="mt-6 space-y-4 border-t border-white/15 pt-5"
        >
          <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div class="flex-1">
              <SearchBar v-model="searchQuery" theme="persona" />
            </div>

            <CategoryFilter
              v-model="selectedCategory"
              :categories="filterStore.availableCategories"
              theme="persona"
            />

            <button
              v-if="filterStore.isFiltered"
              type="button"
              class="inline-flex items-center justify-center gap-1.5 border-2 border-white bg-[#0A0A0A] px-4 py-2.5 font-heading text-xs font-extrabold uppercase tracking-widest text-white shadow-[3px_3px_0_#E60012] transition-all hover:-translate-y-0.5 hover:border-[#E60012] hover:bg-[#E60012] hover:text-white"
              @click="handleResetFilters"
            >
              Reset Filter
            </button>
          </div>

          <p class="font-body text-sm text-neutral-400">
            Menampilkan
            <span class="font-heading font-extrabold text-[#ff4b59]">{{ filteredCount }}</span>
            dari
            <span class="font-heading font-extrabold text-white">{{ totalProjects }}</span>
            project
          </p>
        </div>
      </div>
    </section>

    <!-- State: Loading -->
    <StateMessage
      v-if="projectsStore.isLoading"
      theme="persona"
      type="loading"
      title="Memuat Project Showcase"
      message="Sedang mengambil daftar project tim dari server..."
    />

    <!-- State: Error -->
    <StateMessage
      v-else-if="projectsStore.hasError"
      theme="persona"
      type="error"
      title="Gagal Memuat Project"
      :message="projectsStore.error || 'Terjadi kesalahan saat mengambil daftar project.'"
      @retry="handleRetry"
    />

    <!-- State: Empty dari API -->
    <StateMessage
      v-else-if="projectsStore.isEmpty"
      theme="persona"
      type="empty"
      title="Belum Ada Project"
      message="Belum ada data project yang tersedia untuk ditampilkan."
    />

    <!-- State: Empty hasil pencarian / filter -->
    <StateMessage
      v-else-if="filteredCount === 0"
      theme="persona"
      type="empty"
      title="Project Tidak Ditemukan"
      message="Tidak ada project yang cocok dengan kata kunci atau kategori yang dipilih."
    >
      <button
        type="button"
        class="inline-flex items-center justify-center bg-[#E60012] px-5 py-2 font-heading text-xs font-extrabold uppercase tracking-widest text-white shadow-[3px_3px_0_#ffffff] transition-all hover:-translate-y-0.5 hover:bg-[#ff1629]"
        @click="handleResetFilters"
      >
        Reset Filter
      </button>
    </StateMessage>

    <!-- Grid ProjectCard -->
    <section v-else aria-label="Daftar project tim">
      <div class="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
        <ProjectCard
          v-for="(project, idx) in filteredProjects"
          :key="project.id"
          :project="project"
          :card-index="idx + 1"
          theme="persona"
        />
      </div>
    </section>
  </div>
</template>
