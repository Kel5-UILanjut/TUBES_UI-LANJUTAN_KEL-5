<script setup>
import { computed, onMounted } from 'vue'
import { useProjectsStore } from '@/stores/projects'
import { useMembersStore } from '@/stores/members'
import { useFilterStore } from '@/stores/filter'
import SearchBar from '@/components/SearchBar.vue'
import CategoryFilter from '@/components/CategoryFilter.vue'
import ProjectCard from '@/components/ProjectCard.vue'
import StateMessage from '@/components/StateMessage.vue'

const projectsStore = useProjectsStore()
const membersStore = useMembersStore()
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

function handleResetFilters() {
  filterStore.reset()
}

function handleRetry() {
  projectsStore.fetchAll({ force: true })
  membersStore.fetchAll({ force: true })
}

onMounted(() => {
  projectsStore.fetchAll()
  membersStore.fetchAll()
})
</script>

<template>
  <div class="projects-view space-y-8">
    <!-- Header Showcase & Elevated Search/Filter Panel -->
    <section aria-labelledby="projects-heading" class="space-y-4">
      <div class="studio-hero-banner relative overflow-hidden rounded-3xl p-6 text-white shadow-xl shadow-primary-950/15 sm:p-8 md:p-10">
        <div
          class="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-primary-500/20 blur-3xl"
          aria-hidden="true"
        />
        <div class="relative z-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div class="max-w-2xl">
            <span class="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 font-body text-xs font-semibold text-secondary-200">
              <span class="h-1.5 w-1.5 rounded-full bg-secondary-400" aria-hidden="true" />
              <span>Portofolio Tim</span>
            </span>
            <h1
              id="projects-heading"
              class="mt-3 font-heading text-3xl font-extrabold tracking-tight text-white md:text-4xl"
            >
              Project Showcase
            </h1>
            <p class="mt-2 font-body text-sm leading-relaxed text-neutral-300 md:text-base">
              Jelajahi seluruh project unggulan yang dikerjakan oleh anggota tim kami. Gunakan pencarian
              atau filter kategori untuk menemukan project yang relevan.
            </p>
          </div>

          <div
            v-if="!projectsStore.isLoading && !projectsStore.hasError && !projectsStore.isEmpty"
            class="inline-flex items-center gap-2 self-start rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 backdrop-blur-sm md:self-auto"
          >
            <span class="font-heading text-xl font-extrabold text-white">{{ totalProjects }}</span>
            <span class="font-body text-xs font-medium text-neutral-300">Karya Terdokumentasi</span>
          </div>
        </div>
      </div>

      <!-- Bar Pencarian & Dropdown Filter Kategori -->
      <div
        v-if="!projectsStore.isLoading && !projectsStore.hasError && !projectsStore.isEmpty"
        class="studio-card p-4 sm:p-5"
      >
        <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div class="flex-1">
            <SearchBar v-model="searchQuery" />
          </div>

          <CategoryFilter
            v-model="selectedCategory"
            :categories="filterStore.availableCategories"
          />

          <button
            v-if="filterStore.isFiltered"
            type="button"
            class="inline-flex items-center justify-center gap-1.5 rounded-xl border border-neutral-300 bg-white px-4 py-2.5 font-body text-sm font-semibold text-neutral-700 shadow-xs transition-colors hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700"
            @click="handleResetFilters"
          >
            Reset Filter
          </button>
        </div>

        <div class="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-neutral-100 pt-3">
          <p class="font-body text-sm text-neutral-600">
            Menampilkan
            <span class="font-semibold text-primary-700">{{ filteredCount }}</span>
            dari
            <span class="font-semibold text-neutral-900">{{ totalProjects }}</span>
            project
          </p>

          <span
            v-if="selectedCategory !== 'all'"
            class="badge-category"
          >
            Kategori: {{ selectedCategory }}
          </span>
        </div>
      </div>
    </section>

    <!-- State: Loading -->
    <StateMessage
      v-if="projectsStore.isLoading"
      type="loading"
      title="Memuat Project Showcase"
      message="Sedang mengambil daftar project tim dari server..."
    />

    <!-- State: Error -->
    <StateMessage
      v-else-if="projectsStore.hasError"
      type="error"
      title="Gagal Memuat Project"
      :message="projectsStore.error || 'Terjadi kesalahan saat mengambil daftar project.'"
      @retry="handleRetry"
    />

    <!-- State: Empty dari API -->
    <StateMessage
      v-else-if="projectsStore.isEmpty"
      type="empty"
      title="Belum Ada Project"
      message="Belum ada data project yang tersedia untuk ditampilkan."
    />

    <!-- State: Empty hasil pencarian / filter -->
    <StateMessage
      v-else-if="filteredCount === 0"
      type="empty"
      title="Project Tidak Ditemukan"
      message="Tidak ada project yang cocok dengan kata kunci atau kategori yang dipilih."
    >
      <button
        type="button"
        class="inline-flex items-center justify-center rounded-button bg-primary-600 px-4 py-2 font-body text-sm font-medium text-white transition-colors hover:bg-primary-700"
        @click="handleResetFilters"
      >
        Reset Filter
      </button>
    </StateMessage>

    <!-- Grid ProjectCard -->
    <section v-else aria-label="Daftar project tim">
      <div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        <ProjectCard
          v-for="project in filteredProjects"
          :key="project.id"
          :project="project"
          :member="membersStore.getById(project.memberId)"
        />
      </div>
    </section>
  </div>
</template>
