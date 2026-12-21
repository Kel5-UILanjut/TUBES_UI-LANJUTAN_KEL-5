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
        class="inline-flex items-center gap-2 border-2 border-white/30 bg-[#101010]/90 px-4 py-2 font-heading text-xs font-extrabold uppercase tracking-wider text-white shadow-[3px_3px_0_#E60012] transition-all hover:-translate-y-0.5 hover:border-[#E60012] hover:bg-[#E60012] hover:text-white"
      >
        <span aria-hidden="true">&larr;</span>
        <span>Kembali ke Project Showcase</span>
      </router-link>

      <router-link
        to="/about"
        class="inline-flex items-center gap-2 font-heading text-xs font-extrabold uppercase tracking-widest text-[#ff4b59] transition-colors hover:text-white hover:underline"
      >
        <span>Lihat Semua Anggota Tim</span>
        <span aria-hidden="true">&rarr;</span>
      </router-link>
    </div>

    <!-- State: Loading -->
    <StateMessage
      v-if="projectsStore.isDetailLoading"
      theme="persona"
      type="loading"
      title="Memuat Detail Project"
      message="Sedang mengambil informasi lengkap project dari server..."
    />

    <!-- State: Error -->
    <StateMessage
      v-else-if="projectsStore.hasDetailError"
      theme="persona"
      type="error"
      title="Gagal Memuat Detail Project"
      :message="projectsStore.detailError || 'Terjadi kendala saat mengambil detail project.'"
      @retry="loadProjectDetail(true)"
    />

    <!-- State: Empty (ID tidak ditemukan) -->
    <StateMessage
      v-else-if="projectsStore.isDetailEmpty || !project"
      theme="persona"
      type="empty"
      title="Project Tidak Ditemukan"
      :message="`Project dengan ID '${projectId}' tidak ditemukan atau sudah dihapus.`"
    >
      <router-link
        to="/projects"
        class="inline-flex items-center gap-2 bg-[#E60012] px-5 py-2 font-heading text-xs font-extrabold uppercase tracking-widest text-white shadow-[3px_3px_0_#ffffff] transition-all hover:-translate-y-0.5 hover:bg-[#ff1629] hover:text-white"
      >
        <span>Kembali ke Daftar Project</span>
      </router-link>
    </StateMessage>

    <!-- Konten Detail Project -->
    <template v-else>
      <!-- Header Project -->
      <header class="relative overflow-hidden border-2 border-white/25 bg-[#101010]/95 p-6 shadow-[6px_6px_0_#E60012] md:p-8">
        <div
          class="pointer-events-none absolute -right-10 -top-10 h-32 w-48 -rotate-12 bg-[#E60012]/15"
          aria-hidden="true"
        />

        <div class="relative z-10">
          <div class="flex flex-wrap items-center gap-3">
            <span
              v-if="project.category"
              class="inline-block -skew-x-12 bg-[#E60012] px-3 py-0.5 font-heading text-xs font-extrabold uppercase tracking-widest text-black shadow-[3px_3px_0_#ffffff]"
            >
              <span class="inline-block skew-x-12">{{ project.category }}</span>
            </span>
            <span class="font-heading text-xs font-bold uppercase tracking-[0.2em] text-[#ff4b59]">
              // ID PROJECT #{{ String(project.id).padStart(2, '0') }}
            </span>
          </div>

          <h1
            id="project-detail-heading"
            class="persona-display mt-4 text-3xl uppercase leading-[0.98] text-white sm:text-4xl md:text-5xl"
          >
            {{ project.title }}
          </h1>

          <p v-if="project.summary" class="mt-4 max-w-3xl font-body text-base leading-relaxed text-neutral-300">
            {{ project.summary }}
          </p>

          <!-- Action Links: Repo & Demo -->
          <div class="mt-6 flex flex-wrap items-center gap-3">
            <a
              v-if="project.repoUrl"
              :href="project.repoUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-2 bg-[#E60012] px-5 py-2.5 font-heading text-xs font-extrabold uppercase tracking-widest text-white shadow-[4px_4px_0_#ffffff] transition-all hover:-translate-y-0.5 hover:bg-[#ff1629] hover:text-white"
            >
              <span>Lihat Repository</span>
              <span aria-hidden="true">&#8599;</span>
            </a>

            <a
              v-if="project.demoUrl"
              :href="project.demoUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-2 border-2 border-white bg-black/70 px-5 py-2.5 font-heading text-xs font-extrabold uppercase tracking-widest text-white transition-colors hover:border-[#E60012] hover:bg-[#E60012] hover:text-white"
            >
              <span>Buka Live Demo</span>
              <span aria-hidden="true">&#8599;</span>
            </a>

            <span
              v-if="!project.repoUrl && !project.demoUrl"
              class="-skew-x-6 border border-white/20 bg-black/70 px-3 py-1.5 font-body text-xs font-medium text-neutral-400"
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
          <div class="border-2 border-white/20 bg-[#101010]/95 p-6 shadow-[5px_5px_0_#000000]">
            <h2 class="inline-block -skew-x-6 bg-[#E60012] px-3 py-1 font-heading text-base font-extrabold uppercase tracking-wider text-black">
              <span class="inline-block skew-x-6">Latar Belakang</span>
            </h2>
            <p class="mt-3 font-body text-sm leading-relaxed text-neutral-300 md:text-base">
              {{ project.background || 'Informasi latar belakang belum tersedia.' }}
            </p>

            <h2 class="mt-6 inline-block -skew-x-6 bg-white px-3 py-1 font-heading text-base font-extrabold uppercase tracking-wider text-black shadow-[3px_3px_0_#E60012]">
              <span class="inline-block skew-x-6">Tujuan Project</span>
            </h2>
            <p class="mt-3 font-body text-sm leading-relaxed text-neutral-300 md:text-base">
              {{ project.goal || 'Informasi tujuan project belum tersedia.' }}
            </p>
          </div>

          <!-- Fitur Utama -->
          <div class="border-2 border-white/20 bg-[#101010]/95 p-6 shadow-[5px_5px_0_#000000]">
            <h2 class="font-heading text-xl font-extrabold uppercase tracking-wide text-white">
              Fitur Utama
            </h2>
            <ul v-if="features.length > 0" class="mt-4 space-y-2.5">
              <li
                v-for="(feature, idx) in features"
                :key="idx"
                class="flex items-start gap-3 font-body text-sm leading-relaxed text-neutral-200 md:text-base"
              >
                <span
                  class="mt-1 flex h-5 w-5 shrink-0 -skew-x-6 items-center justify-center bg-[#E60012] text-xs font-black text-white shadow-[2px_2px_0_#ffffff]"
                  aria-hidden="true"
                >
                  &#10003;
                </span>
                <span>{{ feature }}</span>
              </li>
            </ul>
            <p v-else class="mt-3 font-body text-sm text-neutral-400">
              Daftar fitur belum tersedia.
            </p>
          </div>

          <!-- Galeri Screenshot (ImageGallery - W3-SHAFA-01) -->
          <div class="border-2 border-white/20 bg-[#101010]/95 p-6 shadow-[5px_5px_0_#000000]">
            <div class="mb-4 flex items-center justify-between gap-2">
              <h2 class="font-heading text-xl font-extrabold uppercase tracking-wide text-white">
                Galeri Screenshot
              </h2>
              <span v-if="screenshots.length > 0" class="font-body text-xs text-[#ff4b59]">
                Klik gambar untuk memperbesar
              </span>
            </div>

            <ImageGallery :images="screenshots" :project-title="project.title" theme="persona" />
          </div>
        </div>

        <!-- Sidebar (1/3) -->
        <aside class="space-y-6">
          <!-- Teknologi -->
          <div class="border-2 border-white/20 bg-[#101010]/95 p-6 shadow-[5px_5px_0_#000000]">
            <h2 class="font-heading text-lg font-extrabold uppercase tracking-wide text-white">
              Teknologi yang Digunakan
            </h2>
            <ul v-if="technologies.length > 0" class="mt-4 flex flex-wrap gap-2">
              <li
                v-for="tech in technologies"
                :key="tech"
                class="-skew-x-6 border border-white/25 bg-black/75 px-3 py-1 font-body text-xs font-medium text-neutral-200"
              >
                {{ tech }}
              </li>
            </ul>
            <p v-else class="mt-3 font-body text-sm text-neutral-400">
              Daftar teknologi belum tersedia.
            </p>
          </div>

          <!-- Kontribusi Anggota -->
          <div class="border-2 border-white/20 bg-[#101010]/95 p-6 shadow-[5px_5px_0_#000000]">
            <h2 class="font-heading text-lg font-extrabold uppercase tracking-wide text-white">
              Kontribusi Pembuat
            </h2>
            <p class="mt-3 font-body text-sm leading-relaxed text-neutral-300">
              {{ project.contribution || 'Detail kontribusi belum dicantumkan.' }}
            </p>
          </div>

          <!-- Profil Pembuat Project -->
          <div class="border-2 border-white/25 bg-[#101010]/95 p-6 shadow-[5px_5px_0_#E60012]">
            <h2 class="font-heading text-lg font-extrabold uppercase tracking-wide text-white">
              Dibuat Oleh
            </h2>

            <div v-if="creator" class="mt-4 space-y-4">
              <div class="flex items-center gap-3">
                <div
                  class="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#E60012] bg-neutral-900 shadow-[2px_2px_0_#ffffff]"
                >
                  <img
                    v-if="creator.avatar && !memberAvatarFailed"
                    :src="creator.avatar"
                    :alt="`Foto profil ${creator.name}`"
                    class="h-full w-full object-cover"
                    @error="memberAvatarFailed = true"
                  />
                  <span v-else class="font-heading text-sm font-bold text-[#ff4b59]">
                    {{ creatorInitials }}
                  </span>
                </div>
                <div class="min-w-0">
                  <p class="truncate font-heading text-base font-extrabold uppercase tracking-wide text-white">
                    {{ creator.name }}
                  </p>
                  <p class="truncate font-body text-xs font-semibold text-[#ff4b59]">
                    {{ creator.role }}
                  </p>
                  <p v-if="creator.skema" class="font-body text-xs text-neutral-400">
                    Skema: {{ creator.skema }}
                  </p>
                </div>
              </div>

              <div class="flex flex-wrap gap-2 border-t border-white/15 pt-4">
                <router-link
                  :to="creator.id ? `/about/${creator.id}` : '/about'"
                  class="inline-flex flex-1 items-center justify-center bg-[#E60012] px-3 py-2 font-heading text-xs font-extrabold uppercase tracking-wider text-white shadow-[3px_3px_0_#ffffff] transition-all hover:-translate-y-0.5 hover:bg-[#ff1629] hover:text-white"
                >
                  Lihat Profil Anggota
                </router-link>
                <router-link
                  to="/contact"
                  class="inline-flex items-center justify-center border border-white/30 bg-black/70 px-3 py-2 font-heading text-xs font-bold uppercase tracking-wider text-neutral-200 transition-colors hover:border-[#E60012] hover:bg-[#E60012] hover:text-white"
                >
                  Kontak
                </router-link>
              </div>
            </div>

            <div v-else class="mt-3 space-y-3">
              <p class="font-body text-sm text-neutral-400">
                Profil pembuat project dapat dilihat pada halaman About Team.
              </p>
              <router-link
                to="/about"
                class="inline-flex items-center justify-center border-2 border-white bg-black/70 px-3 py-2 font-heading text-xs font-bold uppercase tracking-wider text-white transition-colors hover:border-[#E60012] hover:bg-[#E60012] hover:text-white"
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
