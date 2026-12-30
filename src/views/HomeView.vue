<script setup>
import { computed, onMounted } from 'vue'
import { useProjectsStore } from '@/stores/projects'
import { useMembersStore } from '@/stores/members'
import ProjectCard from '@/components/ProjectCard.vue'
import StateMessage from '@/components/StateMessage.vue'

const projectsStore = useProjectsStore()
const membersStore = useMembersStore()

const highlightedProjects = computed(() => projectsStore.items.slice(0, 3))

async function loadHighlights(force = false) {
  await Promise.all([
    projectsStore.fetchAll({ force }),
    membersStore.fetchAll({ force }),
  ])
}

onMounted(() => {
  loadHighlights(false)
})
</script>

<template>
  <div class="home-view space-y-12">
    <!-- Hero Section: Dark Midnight Indigo Studio Showcase -->
    <section
      aria-labelledby="home-hero-heading"
      class="studio-hero-banner relative overflow-hidden rounded-3xl p-7 text-white shadow-2xl shadow-primary-950/15 sm:p-10 lg:p-12"
    >
      <div
        class="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary-500/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        class="pointer-events-none absolute -bottom-24 left-12 h-64 w-64 rounded-full bg-secondary-400/15 blur-3xl"
        aria-hidden="true"
      />

      <div class="relative z-10 max-w-3xl">
        <div class="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 font-body text-xs font-semibold tracking-wide text-secondary-200 backdrop-blur-sm">
          <span class="h-2 w-2 rounded-full bg-secondary-400" aria-hidden="true" />
          <span>Kelompok 5 &bull; UI Lanjut</span>
        </div>

        <h1
          id="home-hero-heading"
          class="mt-5 font-heading text-3xl font-extrabold leading-[1.15] tracking-tight text-white md:text-4xl lg:text-5xl"
        >
          Halo, Kami Adalah
          <span class="bg-gradient-to-r from-primary-200 via-white to-secondary-200 bg-clip-text text-transparent">
            Tim Kelompok 5
          </span>
        </h1>

        <p class="mt-4 max-w-2xl font-body text-base leading-relaxed text-neutral-300 md:text-lg">
          Tim kolaboratif lintas keahlian Programming, IT Governance, dan UI/UX yang membangun
          portofolio proyek digital terstruktur, responsif, dan teruji kualitasnya.
        </p>

        <div class="mt-8 flex flex-wrap items-center gap-3.5">
          <router-link
            to="/projects"
            class="inline-flex items-center justify-center gap-2 rounded-button bg-primary-500 px-6 py-3 font-body text-sm font-semibold text-white shadow-lg shadow-primary-500/30 transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-400 hover:text-white"
          >
            <span>Lihat Project Kami</span>
            <span aria-hidden="true">&rarr;</span>
          </router-link>
          <router-link
            to="/about"
            class="inline-flex items-center justify-center rounded-button border border-white/25 bg-white/10 px-6 py-3 font-body text-sm font-semibold text-white backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-white/50 hover:bg-white/20 hover:text-white"
          >
            Tentang Tim
          </router-link>
        </div>
      </div>
    </section>

    <!-- Highlight Project dari Store -->
    <section aria-labelledby="highlight-projects-heading" class="space-y-6">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p class="font-body text-xs font-bold uppercase tracking-widest text-primary-600">
            Karya Pilihan
          </p>
          <h2
            id="highlight-projects-heading"
            class="mt-1 font-heading text-2xl font-extrabold text-neutral-900 md:text-3xl"
          >
            Highlight Project Tim
          </h2>
          <p class="mt-2 font-body text-base text-neutral-600">
            Cuplikan karya pilihan anggota tim yang terhubung langsung dengan katalog proyek.
          </p>
        </div>

        <router-link
          to="/projects"
          class="inline-flex items-center gap-2 self-start rounded-button border border-primary-200 bg-white px-4 py-2 font-body text-sm font-semibold text-primary-700 shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary-600 hover:bg-primary-50 sm:self-auto"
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
          :member="membersStore.getById(project.memberId)"
        />
      </div>
    </section>
  </div>
</template>
