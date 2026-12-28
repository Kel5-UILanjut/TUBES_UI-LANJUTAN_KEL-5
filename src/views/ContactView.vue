<script setup>
import { onMounted, ref } from 'vue'
import { useMembersStore } from '@/stores/members'
import ContactForm from '@/components/ContactForm.vue'
import StateMessage from '@/components/StateMessage.vue'

const membersStore = useMembersStore()
const failedAvatars = ref({})

const TEAM_CONTACTS = [
  {
    label: 'Email Tim',
    value: 'kelompok5.uilanjut@gmail.com',
    href: 'mailto:kelompok5.uilanjut@gmail.com',
    external: false,
  },
  {
    label: 'GitHub Repository Tim',
    value: 'github.com/Kel5-UILanjut/TUBES_UI-LANJUTAN_KEL-5',
    href: 'https://github.com/Kel5-UILanjut/TUBES_UI-LANJUTAN_KEL-5',
    external: true,
  },
]

function loadMembers(force = false) {
  failedAvatars.value = {}
  return membersStore.fetchAll({ force })
}

function markAvatarFailed(memberId) {
  failedAvatars.value = { ...failedAvatars.value, [memberId]: true }
}

function hasValidAvatar(member) {
  return Boolean(member?.avatar) && !failedAvatars.value[member.id]
}

function getInitials(name) {
  const parts = String(name ?? '').trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'TM'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

onMounted(() => {
  loadMembers(false)
})
</script>

<template>
  <section class="contact-view space-y-8" aria-labelledby="contact-heading">
    <!-- Header Section -->
    <header class="studio-hero-banner relative overflow-hidden rounded-3xl px-6 py-8 text-white shadow-xl shadow-primary-950/15 md:px-10 md:py-10">
      <div
        class="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-primary-500/20 blur-3xl"
        aria-hidden="true"
      />

      <div class="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div class="max-w-2xl">
          <span class="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 font-body text-xs font-semibold text-secondary-200">
            <span class="h-1.5 w-1.5 rounded-full bg-secondary-400" aria-hidden="true" />
            <span>Kontak &amp; Kolaborasi</span>
          </span>
          <h1
            id="contact-heading"
            class="mt-3 font-heading text-3xl font-extrabold tracking-tight text-white md:text-4xl"
          >
            Hubungi Tim Kami
          </h1>
          <p class="mt-2 font-body text-sm leading-relaxed text-neutral-300 md:text-base">
            Tertarik untuk berdiskusi, memberi masukan, atau berkolaborasi? Hubungi kami langsung
            melalui tautan anggota tim atau kirimkan pesan melalui formulir di samping.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <router-link
            to="/about"
            class="inline-flex items-center justify-center rounded-button border border-white/25 bg-white/10 px-4 py-2.5 font-body text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:border-white/50 hover:bg-white/20 hover:text-white"
          >
            Lihat Profil Tim
          </router-link>
          <router-link
            to="/projects"
            class="inline-flex items-center justify-center rounded-button bg-primary-500 px-4 py-2.5 font-body text-sm font-semibold text-white shadow-lg shadow-primary-500/30 transition-colors hover:bg-primary-400 hover:text-white"
          >
            Jelajahi Project
          </router-link>
        </div>
      </div>
    </header>

    <!-- Konten Utama: Info Kontak Tim & ContactForm -->
    <div class="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <!-- Kolom Kiri: Info Kontak Tim + Daftar Email/GitHub/LinkedIn Anggota -->
      <aside class="space-y-6 lg:col-span-5" aria-label="Informasi kontak tim">
        <!-- Ringkasan Kontak Umum Tim -->
        <div class="studio-card p-6">
          <h2 class="font-heading text-lg font-bold text-neutral-900">
            Saluran Resmi Tim
          </h2>
          <p class="mt-1 font-body text-sm text-neutral-600">
            Akses cepat ke email kelompok dan repository proyek kami.
          </p>

          <ul class="mt-4 space-y-3">
            <li v-for="item in TEAM_CONTACTS" :key="item.href">
              <a
                :href="item.href"
                :target="item.external ? '_blank' : undefined"
                :rel="item.external ? 'noopener noreferrer' : undefined"
                class="flex flex-col rounded-xl border border-neutral-200 bg-neutral-50/70 px-4 py-3 transition-all hover:border-primary-300 hover:bg-primary-50/60"
              >
                <span class="font-body text-xs font-medium text-neutral-500">
                  {{ item.label }}
                </span>
                <span class="mt-0.5 break-all font-body text-sm font-semibold text-primary-700">
                  {{ item.value }}
                </span>
              </a>
            </li>
          </ul>
        </div>

        <!-- Daftar Kontak Anggota dari Store Members -->
        <div class="studio-card p-6">
          <h2 class="font-heading text-lg font-bold text-neutral-900">
            Kontak Anggota Tim
          </h2>
          <p class="mt-1 mb-4 font-body text-sm text-neutral-600">
            Email, GitHub, dan LinkedIn masing-masing anggota tim.
          </p>

          <StateMessage
            v-if="membersStore.isLoading"
            type="loading"
            title="Memuat Kontak Anggota"
            message="Mengambil daftar kontak anggota tim..."
          />

          <StateMessage
            v-else-if="membersStore.hasError"
            type="error"
            title="Gagal Memuat Kontak Anggota"
            :message="membersStore.error || 'Terjadi kendala saat mengambil kontak anggota.'"
            @retry="loadMembers(true)"
          />

          <StateMessage
            v-else-if="membersStore.isEmpty || membersStore.items.length === 0"
            type="empty"
            title="Kontak Anggota Belum Tersedia"
            message="Data kontak anggota tim belum tersedia saat ini."
          />

          <ul v-else class="space-y-3" aria-label="Daftar kontak anggota tim">
            <li
              v-for="member in membersStore.items"
              :key="member.id"
              class="rounded-button border border-neutral-200 p-3.5 transition-colors hover:border-primary-200 hover:bg-neutral-50"
            >
              <div class="flex items-center gap-3">
                <div
                  class="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-primary-100 bg-primary-50"
                >
                  <img
                    v-if="hasValidAvatar(member)"
                    :src="member.avatar"
                    :alt="`Avatar ${member.name}`"
                    class="h-full w-full object-cover"
                    loading="lazy"
                    @error="markAvatarFailed(member.id)"
                  />
                  <span
                    v-else
                    class="font-heading text-xs font-bold text-primary-700"
                    :aria-label="`Inisial ${member.name}`"
                  >
                    {{ getInitials(member.name) }}
                  </span>
                </div>

                <div class="min-w-0 flex-1">
                  <p class="truncate font-heading text-sm font-semibold text-neutral-900">
                    {{ member.name }}
                  </p>
                  <p class="truncate font-body text-xs text-neutral-500">
                    {{ member.role }}
                  </p>
                </div>
              </div>

              <div class="mt-3 flex flex-wrap items-center gap-2">
                <a
                  v-if="member.email"
                  :href="`mailto:${member.email}`"
                  :aria-label="`Email ${member.name}`"
                  class="inline-flex items-center gap-1 rounded-badge border border-neutral-200 bg-white px-2.5 py-1 font-body text-xs font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700"
                >
                  Email
                </a>
                <a
                  v-if="member.github"
                  :href="member.github"
                  target="_blank"
                  rel="noopener noreferrer"
                  :aria-label="`GitHub ${member.name}`"
                  class="inline-flex items-center gap-1 rounded-badge border border-neutral-200 bg-white px-2.5 py-1 font-body text-xs font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700"
                >
                  GitHub
                </a>
                <a
                  v-if="member.linkedin"
                  :href="member.linkedin"
                  target="_blank"
                  rel="noopener noreferrer"
                  :aria-label="`LinkedIn ${member.name}`"
                  class="inline-flex items-center gap-1 rounded-badge border border-neutral-200 bg-white px-2.5 py-1 font-body text-xs font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700"
                >
                  LinkedIn
                </a>
              </div>
            </li>
          </ul>
        </div>
      </aside>

      <!-- Kolom Kanan: Formulir Kontak -->
      <div class="lg:col-span-7">
        <ContactForm />
      </div>
    </div>
  </section>
</template>
