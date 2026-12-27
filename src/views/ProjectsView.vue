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
    <!-- Header Showcase -->
    <section
      aria-labelledby="projects-heading"
      class="rounded-card border border-neutral-200 bg-white p-6 shadow-sm md:p-8"
    >
      <span class="badge-category mb-3">Portofolio Tim</span>
      <h1
        id="projects-heading"
        class="font-heading text-2xl font-bold tracking-tight text-neutral-900 md:text-3xl"
      >
        Project Showcase
      </h1>
      <p class="mt-2 max-w-2xl font-body text-sm leading-relaxed text-neutral-600 md:text-base">
        Jelajahi seluruh project unggulan yang dikerjakan oleh anggota tim kami. Gunakan pencarian
        atau filter kategori untuk menemukan project yang relevan.
      </p>

      <!-- Bar Pencarian & Dropdown Filter Kategori -->
      <div
        v-if="!projectsStore.isLoading && !projectsStore.hasError && !projectsStore.isEmpty"
        class="mt-6 space-y-4 border-t border-neutral-100 pt-5"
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
            class="inline-flex items-center justify-center gap-1.5 rounded-button border border-neutral-300 bg-white px-4 py-2.5 font-body text-sm font-semibold text-neutral-700 transition-colors hover:border-primary-300 hover:bg-neutral-50 hover:text-primary-700"
            @click="handleResetFilters"
          >
            Reset Filter
          </button>
        </div>

        <p class="font-body text-sm text-neutral-600">
          Menampilkan
          <span class="font-semibold text-neutral-900">{{ filteredCount }}</span>
          dari
          <span class="font-semibold text-neutral-900">{{ totalProjects }}</span>
          project
        </p>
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
        />
      </div>
    </section>
  </div>
</template>
