<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useMembersStore } from '@/stores/members'
import { useProjectsStore } from '@/stores/projects'
import BaseModal from '@/components/BaseModal.vue'
import StateMessage from '@/components/StateMessage.vue'

const route = useRoute()
const projectsStore = useProjectsStore()
const membersStore = useMembersStore()

// State untuk stub galeri sementara (hingga W3-SHAFA-01 / ImageGallery.vue tersedia)
const isPreviewOpen = ref(false)
const activeImageIndex = ref(0)
const failedImages = ref({})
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

const activePreviewSrc = computed(() => screenshots.value[activeImageIndex.value] || '')

async function loadProjectDetail(force = false) {
  failedImages.value = {}
  memberAvatarFailed.value = false
  isPreviewOpen.value = false
  activeImageIndex.value = 0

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

function openPreview(index) {
  activeImageIndex.value = index
  isPreviewOpen.value = true
}

function showPrevImage() {
  if (screenshots.value.length <= 1) return
  activeImageIndex.value =
    (activeImageIndex.value - 1 + screenshots.value.length) % screenshots.value.length
}

function showNextImage() {
  if (screenshots.value.length <= 1) return
  activeImageIndex.value = (activeImageIndex.value + 1) % screenshots.value.length
}

function markImageError(src) {
  failedImages.value = { ...failedImages.value, [src]: true }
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
      <header class="rounded-card border border-neutral-200 bg-white p-6 shadow-sm md:p-8">
        <div class="flex flex-wrap items-center gap-3">
          <span v-if="project.category" class="badge-category">
            {{ project.category }}
          </span>
          <span class="font-body text-xs font-medium text-neutral-500">
            ID Project #{{ project.id }}
          </span>
        </div>

        <h1
          id="project-detail-heading"
          class="mt-4 font-heading text-2xl font-bold text-neutral-900 md:text-3xl"
        >
          {{ project.title }}
        </h1>

        <p v-if="project.summary" class="mt-3 max-w-3xl font-body text-base leading-relaxed text-neutral-600">
          {{ project.summary }}
        </p>

        <!-- Action Links: Repo & Demo -->
        <div class="mt-6 flex flex-wrap items-center gap-3">
          <a
            v-if="project.repoUrl"
            :href="project.repoUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-2 rounded-button bg-primary-600 px-4 py-2 font-body text-sm font-semibold text-white transition-colors hover:bg-primary-700 hover:text-white"
          >
            <span>Lihat Repository</span>
            <span aria-hidden="true">&#8599;</span>
          </a>

          <a
            v-if="project.demoUrl"
            :href="project.demoUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-2 rounded-button border border-primary-600 bg-transparent px-4 py-2 font-body text-sm font-semibold text-primary-600 transition-colors hover:bg-primary-50"
          >
            <span>Buka Live Demo</span>
            <span aria-hidden="true">&#8599;</span>
          </a>

          <span
            v-if="!project.repoUrl && !project.demoUrl"
            class="rounded-badge bg-neutral-100 px-3 py-1.5 font-body text-xs font-medium text-neutral-600"
          >
            Link repository / demo belum dipublikasikan
          </span>
        </div>
      </header>

      <!-- Grid Konten Utama + Sidebar -->
      <div class="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <!-- Kolom Utama (2/3) -->
        <div class="space-y-6 lg:col-span-2">
          <!-- Latar Belakang & Tujuan -->
          <div class="rounded-card border border-neutral-200 bg-white p-6 shadow-sm">
            <h2 class="font-heading text-xl font-semibold text-neutral-900">
              Latar Belakang
            </h2>
            <p class="mt-3 font-body text-sm leading-relaxed text-neutral-600 md:text-base">
              {{ project.background || 'Informasi latar belakang belum tersedia.' }}
            </p>

            <h2 class="mt-6 font-heading text-xl font-semibold text-neutral-900">
              Tujuan Project
            </h2>
            <p class="mt-3 font-body text-sm leading-relaxed text-neutral-600 md:text-base">
              {{ project.goal || 'Informasi tujuan project belum tersedia.' }}
            </p>
          </div>

          <!-- Fitur Utama -->
          <div class="rounded-card border border-neutral-200 bg-white p-6 shadow-sm">
            <h2 class="font-heading text-xl font-semibold text-neutral-900">
              Fitur Utama
            </h2>
            <ul v-if="features.length > 0" class="mt-4 space-y-2.5">
              <li
                v-for="(feature, idx) in features"
                :key="idx"
                class="flex items-start gap-3 font-body text-sm leading-relaxed text-neutral-700 md:text-base"
              >
                <span
                  class="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary-100 text-xs font-bold text-primary-700"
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

          <!-- Galeri Screenshot (Stub sementara hingga W3-SHAFA-01 / ImageGallery.vue selesai) -->
          <div class="rounded-card border border-neutral-200 bg-white p-6 shadow-sm">
            <div class="flex items-center justify-between gap-2">
              <h2 class="font-heading text-xl font-semibold text-neutral-900">
                Galeri Screenshot
              </h2>
              <span v-if="screenshots.length > 0" class="font-body text-xs text-neutral-500">
                Klik gambar untuk memperbesar
              </span>
            </div>

            <div
              v-if="screenshots.length > 0"
              class="mt-4 grid gap-4"
              :class="screenshots.length > 1 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'"
            >
              <button
                v-for="(src, index) in screenshots"
                :key="`${src}-${index}`"
                type="button"
                class="group relative aspect-video overflow-hidden rounded-card border border-neutral-200 bg-neutral-100 text-left transition-shadow hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
                :aria-label="`Perbesar screenshot ${index + 1} untuk ${project.title}`"
                @click="openPreview(index)"
              >
                <img
                  v-if="!failedImages[src]"
                  :src="src"
                  :alt="`Screenshot ${index + 1} - ${project.title}`"
                  class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  loading="lazy"
                  @error="markImageError(src)"
                />
                <div
                  v-else
                  class="flex h-full w-full flex-col items-center justify-center gap-1 p-4 text-center text-neutral-500"
                >
                  <span class="font-body text-xs font-medium">Gambar tidak dapat dimuat</span>
                  <span class="font-body text-[11px] text-neutral-400">{{ src }}</span>
                </div>
              </button>
            </div>

            <p v-else class="mt-3 font-body text-sm text-neutral-500">
              Belum ada screenshot untuk project ini.
            </p>
          </div>
        </div>

        <!-- Sidebar (1/3) -->
        <aside class="space-y-6">
          <!-- Teknologi -->
          <div class="rounded-card border border-neutral-200 bg-white p-6 shadow-sm">
            <h2 class="font-heading text-lg font-semibold text-neutral-900">
              Teknologi yang Digunakan
            </h2>
            <ul v-if="technologies.length > 0" class="mt-4 flex flex-wrap gap-2">
              <li
                v-for="tech in technologies"
                :key="tech"
                class="rounded-badge bg-neutral-100 px-3 py-1 font-body text-xs font-medium text-neutral-700"
              >
                {{ tech }}
              </li>
            </ul>
            <p v-else class="mt-3 font-body text-sm text-neutral-500">
              Daftar teknologi belum tersedia.
            </p>
          </div>

          <!-- Kontribusi Anggota -->
          <div class="rounded-card border border-neutral-200 bg-white p-6 shadow-sm">
            <h2 class="font-heading text-lg font-semibold text-neutral-900">
              Kontribusi Pembuat
            </h2>
            <p class="mt-3 font-body text-sm leading-relaxed text-neutral-600">
              {{ project.contribution || 'Detail kontribusi belum dicantumkan.' }}
            </p>
          </div>

          <!-- Profil Pembuat Project -->
          <div class="rounded-card border border-neutral-200 bg-white p-6 shadow-sm">
            <h2 class="font-heading text-lg font-semibold text-neutral-900">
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
                  to="/about"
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

    <!-- Modal Preview Screenshot (Stub sementara hingga W3-SHAFA-01 selesai) -->
    <BaseModal
      v-model="isPreviewOpen"
      :title="`Preview Screenshot (${activeImageIndex + 1}/${screenshots.length})`"
      max-width-class="max-w-4xl"
    >
      <div class="space-y-4">
        <div class="overflow-hidden rounded-card border border-neutral-200 bg-neutral-100">
          <img
            v-if="activePreviewSrc && !failedImages[activePreviewSrc]"
            :src="activePreviewSrc"
            :alt="`Preview screenshot ${activeImageIndex + 1} - ${project?.title || 'Project'}`"
            class="max-h-[65vh] w-full object-contain"
            @error="markImageError(activePreviewSrc)"
          />
          <div
            v-else
            class="flex h-64 items-center justify-center text-sm text-neutral-500"
          >
            Gambar tidak tersedia untuk ditampilkan.
          </div>
        </div>

        <div v-if="screenshots.length > 1" class="flex items-center justify-between">
          <button
            type="button"
            class="rounded-button border border-neutral-200 px-4 py-2 font-body text-sm font-medium text-neutral-700 hover:bg-neutral-100"
            @click="showPrevImage"
          >
            &larr; Sebelumnya
          </button>
          <span class="font-body text-xs text-neutral-500">
            {{ activeImageIndex + 1 }} dari {{ screenshots.length }}
          </span>
          <button
            type="button"
            class="rounded-button border border-neutral-200 px-4 py-2 font-body text-sm font-medium text-neutral-700 hover:bg-neutral-100"
            @click="showNextImage"
          >
            Berikutnya &rarr;
          </button>
        </div>
      </div>
    </BaseModal>
  </section>
</template>
