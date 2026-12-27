<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useMembersStore } from '@/stores/members'
import StateMessage from '@/components/StateMessage.vue'

const route = useRoute()
const authStore = useAuthStore()
const membersStore = useMembersStore()

const avatarError = ref(false)

const SKEMA_BADGE_CLASSES = {
  Programming: 'bg-primary-100 text-primary-900',
  'IT Governance': 'bg-secondary-100 text-neutral-900',
  'UI/UX': 'border border-primary-200 bg-primary-50 text-primary-800',
}

const memberId = computed(() => String(route.params.id ?? '').trim())
const member = computed(() => membersStore.currentItem)
const isOwnProfile = computed(
  () =>
    authStore.isAuthenticated &&
    Boolean(memberId.value) &&
    String(authStore.currentMemberId) === memberId.value
)

const memberName = computed(() => member.value?.name?.trim() || 'Anggota Tim')
const memberRole = computed(() => member.value?.role?.trim() || 'Anggota')
const memberSkema = computed(() => member.value?.skema?.trim() || '')

const skemaBadgeClass = computed(
  () => SKEMA_BADGE_CLASSES[memberSkema.value] || 'bg-neutral-100 text-neutral-700'
)

const hasAvatar = computed(() => Boolean(member.value?.avatar) && !avatarError.value)

const initials = computed(() => {
  const parts = memberName.value.split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'TM'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
})

const skillsList = computed(() =>
  Array.isArray(member.value?.skills) ? member.value.skills.filter(Boolean) : []
)

async function loadMemberDetail(force = false) {
  avatarError.value = false

  const loadedMember = await membersStore.fetchById(memberId.value, { force })

  if (loadedMember && membersStore.items.length === 0) {
    await membersStore.fetchAll({ force: false })
  }
}

onMounted(() => {
  loadMemberDetail(false)
})

watch(memberId, (newId, oldId) => {
  if (newId !== oldId) {
    loadMemberDetail(false)
  }
})
</script>

<template>
  <section class="member-detail-view space-y-8" aria-labelledby="member-detail-heading">
    <!-- Navigasi Atas -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <router-link
        to="/about"
        class="inline-flex items-center gap-2 rounded-button border border-neutral-200 bg-white px-4 py-2 font-body text-sm font-medium text-neutral-700 shadow-sm transition-colors hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700"
      >
        <span aria-hidden="true">&larr;</span>
        <span>Kembali ke About Team</span>
      </router-link>

      <div class="flex flex-wrap items-center gap-3">
        <router-link
          v-if="isOwnProfile"
          to="/developer"
          class="inline-flex items-center gap-1.5 rounded-button bg-primary-600 px-3.5 py-2 font-body text-xs font-semibold text-white transition-colors hover:bg-primary-700 hover:text-white"
        >
          <span>&larr; Kembali ke Editor Profil</span>
        </router-link>

        <router-link
          to="/projects"
          class="inline-flex items-center gap-2 font-body text-sm font-medium text-primary-600 hover:text-primary-700 hover:underline"
        >
          <span>Lihat Semua Project</span>
          <span aria-hidden="true">&rarr;</span>
        </router-link>
      </div>
    </div>

    <!-- State: Loading -->
    <StateMessage
      v-if="membersStore.isDetailLoading"
      type="loading"
      title="Memuat Profil Anggota"
      message="Sedang mengambil profil lengkap anggota tim dari server..."
    />

    <!-- State: Error -->
    <StateMessage
      v-else-if="membersStore.hasDetailError"
      type="error"
      title="Gagal Memuat Profil Anggota"
      :message="membersStore.detailError || 'Terjadi kendala saat mengambil profil anggota.'"
      @retry="loadMemberDetail(true)"
    />

    <!-- State: Empty (ID tidak ditemukan) -->
    <StateMessage
      v-else-if="membersStore.isDetailEmpty || !member"
      type="empty"
      title="Profil Anggota Tidak Ditemukan"
      :message="`Anggota dengan ID '${memberId}' tidak ditemukan atau sudah dihapus.`"
    >
      <router-link
        to="/about"
        class="inline-flex items-center gap-2 rounded-button bg-primary-600 px-4 py-2 font-body text-sm font-medium text-white transition-colors hover:bg-primary-700 hover:text-white"
      >
        <span>Kembali ke Daftar Anggota</span>
      </router-link>
    </StateMessage>

    <!-- Konten Profil Penuh Anggota -->
    <template v-else>
      <!-- Header Profil -->
      <header class="studio-hero-banner relative overflow-hidden rounded-3xl p-6 text-white shadow-xl shadow-primary-950/15 md:p-10">
        <div
          class="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-primary-500/20 blur-3xl"
          aria-hidden="true"
        />

        <div class="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div class="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <!-- Avatar -->
            <div
              class="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-white/25 bg-white/10 shadow-xl md:h-28 md:w-28"
            >
              <img
                v-if="hasAvatar"
                :src="member.avatar"
                :alt="`Foto profil ${memberName}`"
                class="h-full w-full object-cover"
                @error="avatarError = true"
              />
              <span
                v-else
                class="font-heading text-2xl font-bold text-white md:text-3xl"
                :aria-label="`Inisial ${memberName}`"
              >
                {{ initials }}
              </span>
            </div>

            <!-- Identitas Utama -->
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2.5">
                <span
                  v-if="memberSkema"
                  class="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-3 py-0.5 font-body text-xs font-semibold text-secondary-200"
                >
                  {{ memberSkema }}
                </span>
                <span class="font-body text-xs font-medium text-neutral-300">
                  ID Anggota #{{ member.id }}
                </span>
              </div>

              <h1
                id="member-detail-heading"
                class="mt-2 font-heading text-2xl font-extrabold text-white md:text-4xl"
              >
                {{ memberName }}
              </h1>

              <p class="mt-1 font-body text-base font-medium text-primary-200">
                {{ memberRole }}
              </p>

              <!-- Tautan Sosial & Kontak -->
              <div class="mt-4 flex flex-wrap items-center gap-2.5">
                <a
                  v-if="member.github"
                  :href="member.github"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-1.5 rounded-button border border-white/20 bg-white/10 px-3 py-1.5 font-body text-xs font-medium text-white transition-colors hover:bg-white/20 hover:text-white"
                >
                  <svg class="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path
                      fill-rule="evenodd"
                      d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
                      clip-rule="evenodd"
                    />
                  </svg>
                  <span>GitHub</span>
                </a>

                <a
                  v-if="member.linkedin"
                  :href="member.linkedin"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-1.5 rounded-button border border-white/20 bg-white/10 px-3 py-1.5 font-body text-xs font-medium text-white transition-colors hover:bg-white/20 hover:text-white"
                >
                  <svg class="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path
                      d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z"
                    />
                  </svg>
                  <span>LinkedIn</span>
                </a>

                <a
                  v-if="member.email"
                  :href="`mailto:${member.email}`"
                  class="inline-flex items-center gap-1.5 rounded-button border border-white/20 bg-white/10 px-3 py-1.5 font-body text-xs font-medium text-white transition-colors hover:bg-white/20 hover:text-white"
                >
                  <span>{{ member.email }}</span>
                </a>
              </div>
            </div>
          </div>

          <!-- CTA Utama -->
          <div class="flex flex-wrap items-center gap-3">
            <router-link
              to="/contact"
              class="inline-flex items-center justify-center rounded-button bg-primary-500 px-5 py-2.5 font-body text-sm font-semibold text-white shadow-lg shadow-primary-500/30 transition-colors hover:bg-primary-400 hover:text-white"
            >
              Hubungi Tim
            </router-link>
          </div>
        </div>
      </header>

      <!-- Grid Konten Profil Lengkap -->
      <div class="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <!-- Kolom Utama (2/3) -->
        <div class="space-y-6 lg:col-span-2">
          <!-- Tentang / Bio Lengkap -->
          <div class="studio-card p-6 md:p-7">
            <h2 class="font-heading text-xl font-bold text-neutral-900">
              Tentang {{ memberName }}
            </h2>
            <p class="mt-3 font-body text-sm leading-relaxed text-neutral-600 md:text-base">
              {{ member.bio || 'Biodata lengkap belum tersedia.' }}
            </p>
          </div>

          <!-- Semua Keahlian -->
          <div class="studio-card p-6 md:p-7">
            <h2 class="font-heading text-xl font-bold text-neutral-900">
              Daftar Keahlian
            </h2>
            <ul v-if="skillsList.length > 0" class="mt-4 flex flex-wrap gap-2">
              <li
                v-for="skill in skillsList"
                :key="skill"
                class="rounded-badge border border-neutral-200 bg-neutral-50 px-3 py-1.5 font-body text-xs font-semibold text-neutral-700"
              >
                {{ skill }}
              </li>
            </ul>
            <p v-else class="mt-3 font-body text-sm text-neutral-500">
              Daftar keahlian belum dicantumkan.
            </p>
          </div>
        </div>

        <!-- Sidebar (1/3) -->
        <aside class="space-y-6">
          <!-- Ringkasan Informasi & Kontak -->
          <div class="studio-card p-6">
            <h2 class="font-heading text-lg font-bold text-neutral-900">
              Informasi Anggota
            </h2>
            <dl class="mt-4 space-y-3 font-body text-sm">
              <div>
                <dt class="text-xs font-semibold uppercase tracking-wide text-neutral-500">Peran</dt>
                <dd class="mt-0.5 font-semibold text-neutral-900">{{ memberRole }}</dd>
              </div>
              <div v-if="memberSkema">
                <dt class="text-xs font-semibold uppercase tracking-wide text-neutral-500">Skema</dt>
                <dd class="mt-0.5 font-semibold text-neutral-900">{{ memberSkema }}</dd>
              </div>
              <div v-if="member.email">
                <dt class="text-xs font-semibold uppercase tracking-wide text-neutral-500">Email</dt>
                <dd class="mt-0.5 break-all">
                  <a
                    :href="`mailto:${member.email}`"
                    class="font-medium text-primary-600 hover:underline"
                  >
                    {{ member.email }}
                  </a>
                </dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </template>
  </section>
</template>
