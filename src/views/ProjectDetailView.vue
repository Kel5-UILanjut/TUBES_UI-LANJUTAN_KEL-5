<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useMembersStore } from '@/stores/members'
import { useProjectsStore } from '@/stores/projects'
import ImageGallery from '@/components/ImageGallery.vue'
import StateMessage from '@/components/StateMessage.vue'

const route = useRoute()
const projectsStore = useProjectsStore()
const membersStore = useMembersStore()

const memberAvatarFailed = ref(false)

const projectId = computed(() => String(route.params.id ?? '').trim())
const project = computed(() => projectsStore.currentItem)

const creator = computed(() => {
  if (!project.value?.memberId) return null
  return (
    membersStore.getById(project.value.memberId) ||
    (String(membersStore.currentItem?.id ?? '') === String(project.value.memberId)
      ? membersStore.currentItem
      : null)
  )
})

const screenshots = computed(() =>
  Array.isArray(project.value?.screenshots)
    ? project.value.screenshots.filter((item) => typeof item === 'string' && item.trim() !== '')
    : []
)

const features = computed(() =>
  Array.isArray(project.value?.features)
    ? project.value.features.filter((item) => typeof item === 'string' && item.trim() !== '')
    : []
)

const technologies = computed(() =>
  Array.isArray(project.value?.technologies)
    ? project.value.technologies.filter((item) => typeof item === 'string' && item.trim() !== '')
    : []
)

const creatorInitials = computed(() => {
  const name = creator.value?.name?.trim() || ''
  if (!name) return 'TM'
  const parts = name.split(/\s+/).filter(Boolean)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
})

async function loadProjectDetail(force = false) {
  memberAvatarFailed.value = false

  const loadedProject = await projectsStore.fetchById(projectId.value, { force })

  if (loadedProject?.memberId) {
    if (membersStore.items.length === 0 || force) {
      await membersStore.fetchAll({ force })
    }
    if (!membersStore.getById(loadedProject.memberId)) {
      await membersStore.fetchById(loadedProject.memberId, { force })
    }
  }
}

onMounted(() => {
  loadProjectDetail(false)
})

watch(projectId, (newId, oldId) => {
  if (newId !== oldId) {
    loadProjectDetail(false)
  }
})
</script>

<template>
  <section class="project-detail-view space-y-8" aria-labelledby="project-detail-heading">
    <!-- Navigasi Atas -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <router-link
        to="/projects"
        class="inline-flex items-center gap-2 rounded-button border border-neutral-200 bg-white px-4 py-2 font-body text-sm font-medium text-neutral-700 shadow-sm transition-colors hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700"
      >
        <span aria-hidden="true">&larr;</span>
        <span>Kembali ke Project Showcase</span>
      </router-link>

      <router-link
        to="/about"
        class="inline-flex items-center gap-2 font-body text-sm font-medium text-primary-600 hover:text-primary-700 hover:underline"
      >
        <span>Lihat Semua Anggota Tim</span>
        <span aria-hidden="true">&rarr;</span>
      </router-link>
    </div>

    <!-- State: Loading -->
    <StateMessage
      v-if="projectsStore.isDetailLoading"
      type="loading"
      title="Memuat Detail Project"
      message="Sedang mengambil informasi lengkap project dari server..."
    />

    <!-- State: Error -->
    <StateMessage
      v-else-if="projectsStore.hasDetailError"
      type="error"
      title="Gagal Memuat Detail Project"
      :message="projectsStore.detailError || 'Terjadi kendala saat mengambil detail project.'"
      @retry="loadProjectDetail(true)"
    />

    <!-- State: Empty (ID tidak ditemukan) -->
    <StateMessage
      v-else-if="projectsStore.isDetailEmpty || !project"
      type="empty"
      title="Project Tidak Ditemukan"
      :message="`Project dengan ID '${projectId}' tidak ditemukan atau sudah dihapus.`"
    >
      <router-link
        to="/projects"
        class="inline-flex items-center gap-2 rounded-button bg-primary-600 px-4 py-2 font-body text-sm font-medium text-white transition-colors hover:bg-primary-700 hover:text-white"
      >
        <span>Kembali ke Daftar Project</span>
      </router-link>
    </StateMessage>

    <!-- Konten Detail Project -->
    <template v-else>
      <!-- Header Project -->
      <header class="studio-hero-banner relative overflow-hidden rounded-3xl p-6 text-white shadow-xl shadow-primary-950/15 md:p-10">
        <div
          class="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-primary-500/20 blur-3xl"
          aria-hidden="true"
        />

        <div class="relative z-10">
          <div class="flex flex-wrap items-center gap-3">
            <span
              v-if="project.category"
              class="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 font-body text-xs font-semibold text-secondary-200"
            >
              <span class="h-1.5 w-1.5 rounded-full bg-secondary-400" aria-hidden="true" />
              <span>{{ project.category }}</span>
            </span>
            <span class="rounded-full bg-white/10 px-3 py-1 font-body text-xs font-medium text-neutral-300">
              ID Project #{{ project.id }}
            </span>
          </div>

          <h1
            id="project-detail-heading"
            class="mt-4 font-heading text-2xl font-extrabold tracking-tight text-white md:text-4xl"
          >
            {{ project.title }}
          </h1>

          <p v-if="project.summary" class="mt-3 max-w-3xl font-body text-sm leading-relaxed text-neutral-300 md:text-base">
            {{ project.summary }}
          </p>

          <!-- Action Links: Repo & Demo -->
          <div class="mt-6 flex flex-wrap items-center gap-3">
            <a
              v-if="project.repoUrl"
              :href="project.repoUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-2 rounded-button bg-primary-500 px-5 py-2.5 font-body text-sm font-semibold text-white shadow-lg shadow-primary-500/30 transition-colors hover:bg-primary-400 hover:text-white"
            >
              <span>Lihat Repository</span>
              <span aria-hidden="true">&#8599;</span>
            </a>

            <a
              v-if="project.demoUrl"
              :href="project.demoUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-2 rounded-button border border-white/25 bg-white/10 px-5 py-2.5 font-body text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20 hover:text-white"
            >
              <span>Buka Live Demo</span>
              <span aria-hidden="true">&#8599;</span>
            </a>

            <span
              v-if="!project.repoUrl && !project.demoUrl"
              class="rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 font-body text-xs font-medium text-neutral-300"
            >
              Link repository / demo belum dipublikasikan
            </span>
          </div>
        </div>
      </header>

      <!-- Grid Konten Utama + Sidebar -->
      <div class="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <!-- Kolom Utama (2/3) -->
        <div class="space-y-6 lg:col-span-2">
          <!-- Latar Belakang & Tujuan -->
          <div class="studio-card space-y-6 p-6 md:p-7">
            <div class="border-l-4 border-primary-500 pl-4">
              <h2 class="font-heading text-xl font-bold text-neutral-900">
                Latar Belakang
              </h2>
              <p class="mt-2 font-body text-sm leading-relaxed text-neutral-600 md:text-base">
                {{ project.background || 'Informasi latar belakang belum tersedia.' }}
              </p>
            </div>

            <div class="border-l-4 border-secondary-400 pl-4">
              <h2 class="font-heading text-xl font-bold text-neutral-900">
                Tujuan Project
              </h2>
              <p class="mt-2 font-body text-sm leading-relaxed text-neutral-600 md:text-base">
                {{ project.goal || 'Informasi tujuan project belum tersedia.' }}
              </p>
            </div>
          </div>

          <!-- Fitur Utama -->
          <div class="studio-card p-6 md:p-7">
            <h2 class="font-heading text-xl font-bold text-neutral-900">
              Fitur Utama
            </h2>
            <ul v-if="features.length > 0" class="mt-4 space-y-3">
              <li
                v-for="(feature, idx) in features"
                :key="idx"
                class="flex items-start gap-3 rounded-xl border border-neutral-100 bg-neutral-50/70 p-3 font-body text-sm leading-relaxed text-neutral-700 md:text-base"
              >
                <span
                  class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary-600 text-xs font-bold text-white"
                  aria-hidden="true"
                >
                  &#10003;
                </span>
                <span>{{ feature }}</span>
              </li>
            </ul>
            <p v-else class="mt-3 font-body text-sm text-neutral-500">
              Daftar fitur belum tersedia.
            </p>
          </div>

          <!-- Galeri Screenshot (ImageGallery - W3-SHAFA-01) -->
          <div class="studio-card p-6 md:p-7">
            <div class="mb-4 flex items-center justify-between gap-2">
              <h2 class="font-heading text-xl font-bold text-neutral-900">
                Galeri Screenshot
              </h2>
              <span v-if="screenshots.length > 0" class="rounded-full bg-primary-50 px-3 py-1 font-body text-xs font-medium text-primary-700">
                Klik gambar untuk memperbesar
              </span>
            </div>

            <ImageGallery :images="screenshots" :project-title="project.title" />
          </div>
        </div>

        <!-- Sidebar (1/3) -->
        <aside class="space-y-6">
          <!-- Teknologi -->
          <div class="studio-card p-6">
            <h2 class="font-heading text-lg font-bold text-neutral-900">
              Teknologi yang Digunakan
            </h2>
            <ul v-if="technologies.length > 0" class="mt-4 flex flex-wrap gap-2">
              <li
                v-for="tech in technologies"
                :key="tech"
                class="rounded-badge border border-neutral-200 bg-neutral-50 px-3 py-1 font-body text-xs font-semibold text-neutral-700"
              >
                {{ tech }}
              </li>
            </ul>
            <p v-else class="mt-3 font-body text-sm text-neutral-500">
              Daftar teknologi belum tersedia.
            </p>
          </div>

          <!-- Kontribusi Anggota -->
          <div class="studio-card p-6">
            <h2 class="font-heading text-lg font-bold text-neutral-900">
              Kontribusi Pembuat
            </h2>
            <p class="mt-3 font-body text-sm leading-relaxed text-neutral-600">
              {{ project.contribution || 'Detail kontribusi belum dicantumkan.' }}
            </p>
          </div>

          <!-- Profil Pembuat Project -->
          <div class="studio-card p-6">
            <h2 class="font-heading text-lg font-bold text-neutral-900">
              Dibuat Oleh
            </h2>

            <div v-if="creator" class="mt-4 space-y-4">
              <div class="flex items-center gap-3">
                <div
                  class="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-primary-100 bg-primary-50"
                >
                  <img
                    v-if="creator.avatar && !memberAvatarFailed"
                    :src="creator.avatar"
                    :alt="`Foto profil ${creator.name}`"
                    class="h-full w-full object-cover"
                    @error="memberAvatarFailed = true"
                  />
                  <span v-else class="font-heading text-sm font-bold text-primary-700">
                    {{ creatorInitials }}
                  </span>
                </div>
                <div class="min-w-0">
                  <p class="truncate font-heading text-base font-semibold text-neutral-900">
                    {{ creator.name }}
                  </p>
                  <p class="truncate font-body text-xs font-medium text-primary-600">
                    {{ creator.role }}
                  </p>
                  <p v-if="creator.skema" class="font-body text-xs text-neutral-500">
                    Skema: {{ creator.skema }}
                  </p>
                </div>
              </div>

              <div class="flex flex-wrap gap-2 border-t border-neutral-100 pt-4">
                <router-link
                  :to="creator.id ? `/about/${creator.id}` : '/about'"
                  class="inline-flex flex-1 items-center justify-center rounded-button bg-primary-600 px-3 py-2 font-body text-xs font-semibold text-white transition-colors hover:bg-primary-700 hover:text-white"
                >
                  Lihat Profil Anggota
                </router-link>
                <router-link
                  to="/contact"
                  class="inline-flex items-center justify-center rounded-button border border-neutral-200 px-3 py-2 font-body text-xs font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700"
                >
                  Kontak
                </router-link>
              </div>
            </div>

            <div v-else class="mt-3 space-y-3">
              <p class="font-body text-sm text-neutral-500">
                Profil pembuat project dapat dilihat pada halaman About Team.
              </p>
              <router-link
                to="/about"
                class="inline-flex items-center justify-center rounded-button border border-primary-600 px-3 py-2 font-body text-xs font-semibold text-primary-600 transition-colors hover:bg-primary-50"
              >
                Ke Halaman About Team
              </router-link>
            </div>
          </div>
        </aside>
      </div>
    </template>
  </section>
</template>
