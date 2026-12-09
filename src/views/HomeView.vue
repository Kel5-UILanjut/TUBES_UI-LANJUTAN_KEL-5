<script setup>
import { computed, onMounted } from 'vue'
import { useProjectsStore } from '@/stores/projects'
import ProjectCard from '@/components/ProjectCard.vue'
import StateMessage from '@/components/StateMessage.vue'

const projectsStore = useProjectsStore()

const teamFocuses = [
  {
    id: 'uiux',
    badge: 'UI/UX Design',
    title: 'Design System & Aksesibilitas',
    description:
      'Merancang wireframe responsif serta antarmuka yang konsisten berbasis design token dan prinsip heuristik usability.',
  },
  {
    id: 'engineering',
    badge: 'Programming',
    title: 'Arsitektur Modular & API',
    description:
      'Mengembangkan aplikasi Vue 3 dengan Pinia, Vue Router, dan layanan REST API yang tangguh di berbagai kondisi jaringan.',
  },
  {
    id: 'governance',
    badge: 'IT Governance & QA',
    title: 'Tata Kelola & Pengujian Otomatis',
    description:
      'Memastikan kualitas produk melalui dokumentasi terstruktur, kepatuhan requirement, serta automated testing dengan Selenium dan Vitest.',
  },
]

const teamHighlights = [
  { label: 'Anggota Tim', value: '5' },
  { label: 'Skema Keahlian', value: '3' },
  { label: 'Project Unggulan', value: '5' },
]

const highlightedProjects = computed(() => projectsStore.items.slice(0, 3))

async function loadHighlights(force = false) {
  await projectsStore.fetchAll({ force })
}

onMounted(() => {
  loadHighlights(false)
})
</script>

<template>
  <div class="home-view space-y-12">
    <!-- Hero Section: Identitas Tim & Ringkasan -->
    <section
      aria-labelledby="home-hero-heading"
      class="rounded-card border border-neutral-200 bg-white p-6 shadow-sm md:p-10"
    >
      <div class="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        <div class="lg:col-span-8">
          <span class="badge-category mb-4">Kelompok 5 &bull; UI Lanjut</span>
          <h1
            id="home-hero-heading"
            class="font-heading text-3xl font-bold tracking-tight text-neutral-900 md:text-4xl lg:text-5xl"
          >
            Halo, Kami Adalah Tim Kelompok 5
          </h1>
          <p class="mt-4 max-w-2xl font-body text-base leading-relaxed text-neutral-600 md:text-lg">
            Tim kolaboratif lintas keahlian Programming, IT Governance, dan UI/UX yang membangun
            portofolio proyek digital terstruktur, responsif, dan teruji kualitasnya.
          </p>

          <div class="mt-7 flex flex-wrap items-center gap-3">
            <router-link
              to="/projects"
              class="inline-flex items-center justify-center gap-2 rounded-button bg-primary-600 px-5 py-2.5 font-body text-sm font-semibold text-white transition-colors hover:bg-primary-700 hover:text-white"
            >
              <span>Lihat Project Kami</span>
              <span aria-hidden="true">&rarr;</span>
            </router-link>
            <router-link
              to="/about"
              class="inline-flex items-center justify-center rounded-button border border-primary-600 bg-transparent px-5 py-2.5 font-body text-sm font-semibold text-primary-600 transition-colors hover:bg-primary-50"
            >
              Tentang Tim
            </router-link>
          </div>
        </div>

        <div class="grid grid-cols-3 gap-3 lg:col-span-4 lg:grid-cols-1">
          <div
            v-for="stat in teamHighlights"
            :key="stat.label"
            class="rounded-card border border-neutral-200 bg-neutral-50 px-4 py-3 text-center lg:flex lg:items-center lg:justify-between lg:text-left"
          >
            <span class="block font-body text-xs font-medium text-neutral-500 lg:text-sm">
              {{ stat.label }}
            </span>
            <span class="mt-1 block font-heading text-xl font-bold text-primary-600 lg:mt-0 lg:text-2xl">
              {{ stat.value }}
            </span>
          </div>
        </div>
      </div>
    </section>

    <!-- Fokus & Nilai Tim (3 Nilai/Fokus) -->
    <section aria-labelledby="team-focus-heading" class="space-y-6">
      <div class="max-w-2xl">
        <h2
          id="team-focus-heading"
          class="font-heading text-2xl font-bold text-neutral-900 md:text-3xl"
        >
          Fokus Kolaborasi Tim
        </h2>
        <p class="mt-2 font-body text-base text-neutral-600">
          Tiga pilar utama yang menjadi landasan kerja kami dalam merancang, membangun, dan menguji
          setiap aplikasi.
        </p>
      </div>

      <div class="grid grid-cols-1 gap-6 md:grid-cols-3">
        <article
          v-for="focus in teamFocuses"
          :key="focus.id"
          class="flex h-full flex-col rounded-card border border-neutral-200 bg-white p-6 shadow-sm transition-shadow duration-200 hover:shadow-lg"
        >
          <span class="badge-category self-start">{{ focus.badge }}</span>
          <h3 class="mt-4 font-heading text-xl font-semibold text-neutral-900">
            {{ focus.title }}
          </h3>
          <p class="mt-2 font-body text-sm leading-relaxed text-neutral-600">
            {{ focus.description }}
          </p>
        </article>
      </div>
    </section>

    <!-- Highlight Project dari Store -->
    <section aria-labelledby="highlight-projects-heading" class="space-y-6">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="highlight-projects-heading"
            class="font-heading text-2xl font-bold text-neutral-900 md:text-3xl"
          >
            Highlight Project Tim
          </h2>
          <p class="mt-2 font-body text-base text-neutral-600">
            Cuplikan karya pilihan anggota tim yang terhubung langsung dengan katalog proyek.
          </p>
        </div>

        <router-link
          to="/projects"
          class="inline-flex items-center gap-1.5 font-body text-sm font-semibold text-primary-600 transition-colors hover:text-primary-700"
        >
          <span>Lihat Semua Project</span>
          <span aria-hidden="true">&rarr;</span>
        </router-link>
      </div>

      <!-- State: Loading -->
      <StateMessage
        v-if="projectsStore.isLoading"
        type="loading"
        title="Memuat Highlight Project"
        message="Sedang mengambil daftar project unggulan tim dari server..."
      />

      <!-- State: Error -->
      <StateMessage
        v-else-if="projectsStore.hasError"
        type="error"
        title="Gagal Memuat Highlight Project"
        :message="projectsStore.error || 'Terjadi kendala saat mengambil data highlight project.'"
        @retry="loadHighlights(true)"
      />

      <!-- State: Empty -->
      <StateMessage
        v-else-if="projectsStore.isEmpty || highlightedProjects.length === 0"
        type="empty"
        title="Belum Ada Highlight Project"
        message="Data project unggulan belum tersedia untuk ditampilkan saat ini."
      >
        <button
          type="button"
          class="inline-flex items-center rounded-button border border-primary-600 px-4 py-2 font-body text-sm font-medium text-primary-600 transition-colors hover:bg-primary-50"
          @click="loadHighlights(true)"
        >
          Muat Ulang
        </button>
      </StateMessage>

      <!-- Grid 3 Highlight ProjectCard -->
      <div
        v-else
        class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
        aria-label="Daftar highlight project tim"
      >
        <ProjectCard
          v-for="project in highlightedProjects"
          :key="project.id"
          :project="project"
        />
      </div>
    </section>
  </div>
</template>
