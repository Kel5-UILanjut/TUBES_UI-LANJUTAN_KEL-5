<script setup>
import { onMounted } from 'vue'
import { useMembersStore } from '@/stores/members'
import { useProjectsStore } from '@/stores/projects'
import ProfileCard from '@/components/ProfileCard.vue'
import StateMessage from '@/components/StateMessage.vue'

const membersStore = useMembersStore()
const projectsStore = useProjectsStore()

async function loadTeamData(force = false) {
  await Promise.all([
    membersStore.fetchAll({ force }),
    projectsStore.fetchAll({ force }),
  ])
}

function getMemberProjectId(memberId) {
  return projectsStore.getByMemberId(memberId)?.id ?? ''
}

onMounted(() => {
  loadTeamData(false)
})
</script>

<template>
  <section class="about-view space-y-8" aria-labelledby="about-heading">
    <!-- Header Section -->
    <header
      class="studio-hero-banner relative overflow-hidden rounded-3xl px-6 py-8 text-white shadow-xl shadow-primary-950/15 md:px-10 md:py-10"
    >
      <div
        class="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary-500/20 blur-3xl"
        aria-hidden="true"
      />

      <div class="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div class="max-w-2xl">
          <span class="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 font-body text-xs font-semibold text-secondary-200">
            <span class="h-1.5 w-1.5 rounded-full bg-secondary-400" aria-hidden="true" />
            <span>Tim Kelompok 5</span>
          </span>
          <h1
            id="about-heading"
            class="mt-3 font-heading text-3xl font-extrabold tracking-tight text-white md:text-4xl"
          >
            Kenali Tim Kami
          </h1>
          <p class="mt-2 font-body text-sm leading-relaxed text-neutral-300 md:text-base">
            Lima anggota dengan keahlian lintas skema Programming, IT Governance, dan UI/UX yang
            berkolaborasi membangun portofolio dan solusi digital terstruktur.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <router-link
            to="/projects"
            class="inline-flex items-center justify-center rounded-button border border-white/25 bg-white/10 px-4 py-2.5 font-body text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:border-white/50 hover:bg-white/20 hover:text-white"
          >
            Lihat Semua Project
          </router-link>
          <router-link
            to="/contact"
            class="inline-flex items-center justify-center rounded-button bg-primary-500 px-4 py-2.5 font-body text-sm font-semibold text-white shadow-lg shadow-primary-500/30 transition-colors hover:bg-primary-400 hover:text-white"
          >
            Hubungi Tim
          </router-link>
        </div>
      </div>
    </header>

    <!-- State: Loading -->
    <StateMessage
      v-if="membersStore.isLoading"
      type="loading"
      title="Memuat Profil Tim"
      message="Sedang mengambil data anggota tim dari server, mohon tunggu sebentar..."
    />

    <!-- State: Error -->
    <StateMessage
      v-else-if="membersStore.hasError"
      type="error"
      title="Gagal Memuat Profil Tim"
      :message="membersStore.error || 'Terjadi kendala saat mengambil data anggota tim.'"
      @retry="loadTeamData(true)"
    />

    <!-- State: Empty -->
    <StateMessage
      v-else-if="membersStore.isEmpty || membersStore.items.length === 0"
      type="empty"
      title="Belum Ada Data Anggota"
      message="Profil anggota tim belum tersedia untuk ditampilkan saat ini."
    >
      <button
        type="button"
        class="inline-flex items-center rounded-button border border-primary-600 px-4 py-2 font-body text-sm font-medium text-primary-600 transition-colors hover:bg-primary-50"
        @click="loadTeamData(true)"
      >
        Muat Ulang
      </button>
    </StateMessage>

    <!-- Grid Kartu Profil Anggota -->
    <div
      v-else
      class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
      aria-label="Daftar anggota tim"
    >
      <ProfileCard
        v-for="member in membersStore.items"
        :key="member.id"
        :member="member"
        :project-id="getMemberProjectId(member.id)"
      />
    </div>
  </section>
</template>
