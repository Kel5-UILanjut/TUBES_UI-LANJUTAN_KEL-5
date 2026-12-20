<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useMembersStore } from '@/stores/members'
import { useProjectsStore } from '@/stores/projects'
import StateMessage from '@/components/StateMessage.vue'

const membersStore = useMembersStore()
const projectsStore = useProjectsStore()

const selectedMemberId = ref('')
const failedAvatars = ref({})

const personaMenuItems = [
  {
    id: 'about',
    lead: 'A',
    rest: 'BOUT',
    subtitle: 'SIAPA KAMI',
    to: '/about',
    poseClass: '-rotate-[12deg] translate-x-0',
    delay: '60ms',
  },
  {
    id: 'projects',
    lead: 'P',
    rest: 'ROJECTS',
    subtitle: 'KARYA NYATA TIM',
    to: '/projects',
    poseClass: '-rotate-[4deg] translate-x-6',
    delay: '120ms',
  },
  {
    id: 'party',
    lead: 'P',
    rest: 'ARTY',
    subtitle: '5 ANGGOTA TIM',
    href: '#highlight-projects',
    poseClass: 'rotate-[4deg] translate-x-8',
    delay: '180ms',
  },
  {
    id: 'contact',
    lead: 'C',
    rest: 'ONTACT',
    subtitle: 'MULAI KOLABORASI',
    to: '/contact',
    poseClass: 'rotate-[12deg] translate-x-2',
    delay: '240ms',
  },
]

const teamHighlights = [
  { label: 'Anggota Tim', value: '05' },
  { label: 'Skema Keahlian', value: '03' },
  { label: 'Project Unggulan', value: '05' },
]

const members = computed(() => membersStore.items)

watch(
  members,
  (list) => {
    if (list.length > 0 && !list.some((m) => String(m.id) === String(selectedMemberId.value))) {
      selectedMemberId.value = String(list[0].id)
    }
  },
  { immediate: true }
)

const activeMember = computed(() => {
  if (members.value.length === 0) return null
  return (
    members.value.find((m) => String(m.id) === String(selectedMemberId.value)) || members.value[0]
  )
})

const otherMembers = computed(() => {
  if (!activeMember.value) return []
  return members.value.filter((m) => String(m.id) !== String(activeMember.value.id)).slice(0, 4)
})

const activeMemberProject = computed(() => {
  if (!activeMember.value) return null
  return projectsStore.getByMemberId(activeMember.value.id)
})

const activeMemberNumber = computed(() => {
  if (!activeMember.value) return '01'
  const idx = members.value.findIndex((m) => String(m.id) === String(activeMember.value.id))
  return String(idx >= 0 ? idx + 1 : 1).padStart(2, '0')
})

function selectMember(id) {
  selectedMemberId.value = String(id)
}

function cycleMember(step) {
  if (members.value.length <= 1 || !activeMember.value) return
  const currentIndex = members.value.findIndex(
    (m) => String(m.id) === String(activeMember.value.id)
  )
  const nextIndex = (currentIndex + step + members.value.length) % members.value.length
  selectedMemberId.value = String(members.value[nextIndex].id)
}

function markAvatarError(id) {
  failedAvatars.value = { ...failedAvatars.value, [String(id)]: true }
}

function hasValidAvatar(member) {
  return Boolean(member?.avatar) && !failedAvatars.value[String(member.id)]
}

const floatingTilts = ['-rotate-3', 'rotate-2', '-rotate-2', 'rotate-3']

function getInitials(name) {
  return String(name || 'K5')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('')
}

async function loadPartyData(force = false) {
  await Promise.all([
    membersStore.fetchAll({ force }),
    projectsStore.fetchAll({ force }),
  ])
}

onMounted(() => {
  loadPartyData(false)
})
</script>

<template>
  <div class="home-view bg-[#0A0A0A] text-white">
    <!-- Hero Section: Persona / Metaphor Style -->
    <section
      aria-labelledby="home-hero-heading"
      class="persona-hero-bg relative overflow-hidden border-b-4 border-[#E60012]"
    >
      <!-- Diagonal Red Corner Slash -->
      <div class="persona-corner-slash pointer-events-none" aria-hidden="true" />
      <!-- Rotating Radial Sunburst & Halftone Dots -->
      <div class="persona-sunburst persona-sunburst-spin pointer-events-none absolute -inset-1/2" aria-hidden="true" />
      <div class="persona-dots pointer-events-none absolute inset-0" aria-hidden="true" />

      <div class="relative z-10 mx-auto max-w-6xl px-4 py-14 md:py-20 lg:py-24">
        <div class="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <!-- Kiri: Headline Bertumpuk & CTA -->
          <div class="persona-enter-left lg:col-span-6">
            <div
              class="inline-block -skew-x-12 bg-[#E60012] px-4 py-1 text-xs font-extrabold uppercase tracking-[0.2em] text-black shadow-[4px_4px_0_#ffffff]"
            >
              <span class="inline-block skew-x-12">Kelompok 5 &bull; UI Lanjut</span>
            </div>

            <h1 id="home-hero-heading" class="mt-6 select-none uppercase">
              <span class="persona-display block text-5xl text-white sm:text-6xl md:text-7xl">
                KARYA NYATA
              </span>
              <span
                class="persona-display my-1 inline-block -rotate-2 bg-[#E60012] px-4 py-0.5 text-5xl text-[#0A0A0A] shadow-[6px_6px_0_#000000] transition-transform duration-300 hover:rotate-0 hover:scale-[1.03] sm:text-6xl md:text-7xl"
              >
                KELOMPOK 5
              </span>
              <span class="persona-display persona-stroke block text-5xl sm:text-6xl md:text-7xl">
                UI LANJUT
              </span>
            </h1>

            <p class="mt-6 max-w-xl font-body text-sm leading-relaxed text-neutral-300 sm:text-base">
              Lima mahasiswa lintas keahlian Programming, IT Governance, dan UI/UX.
              <span class="border-b-2 border-[#E60012] font-semibold text-white">
                Ini bukan sekadar slide &mdash; ini project nyata yang kami bangun.
              </span>
            </p>

            <div class="mt-8 flex flex-wrap items-center gap-4">
              <router-link
                to="/projects"
                class="inline-flex items-center justify-center gap-2 bg-[#E60012] px-6 py-3 font-heading text-xs font-extrabold uppercase tracking-widest text-white shadow-[4px_4px_0_#ffffff] transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-1 hover:bg-[#ff1629] hover:text-white hover:shadow-[7px_7px_0_#ffffff]"
              >
                <span>Lihat Project</span>
                <span aria-hidden="true">&rarr;</span>
              </router-link>

              <router-link
                to="/about"
                class="inline-flex items-center justify-center border-2 border-white bg-[#0A0A0A] px-6 py-3 font-heading text-xs font-extrabold uppercase tracking-widest text-white transition-all duration-200 hover:-translate-y-1 hover:border-[#E60012] hover:bg-[#E60012] hover:text-white hover:shadow-[5px_5px_0_#ffffff]"
              >
                Tentang Tim
              </router-link>
            </div>

            <!-- Stat Strip -->
            <div class="mt-10 flex flex-wrap gap-6 border-t border-white/15 pt-6">
              <div v-for="stat in teamHighlights" :key="stat.label" class="flex items-baseline gap-2">
                <span class="persona-display text-3xl text-[#E60012]">{{ stat.value }}</span>
                <span class="font-body text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  {{ stat.label }}
                </span>
              </div>
            </div>
          </div>

          <!-- Kanan: Mirrored Giant Angled Fan-Out Persona Typographic Menu -->
          <div class="lg:col-span-6">
            <nav
              aria-label="Menu cepat Persona"
              class="persona-menu-group flex flex-col items-start -space-y-5 py-6 sm:-space-y-7 lg:translate-x-8 lg:pl-24 xl:pl-32"
            >
              <div
                v-for="item in personaMenuItems"
                :key="item.id"
                :class="[item.poseClass]"
                class="persona-typo-slot transition-transform duration-300"
              >
                <router-link
                  v-if="item.to"
                  :to="item.to"
                  :style="{ animationDelay: item.delay }"
                  class="persona-typo-item persona-enter-right group relative inline-block select-none px-3 py-0.5"
                >
                  <span class="persona-slash-overextend" aria-hidden="true" />
                  <span class="persona-typo-word relative z-10 inline-flex items-baseline leading-[0.76] tracking-tighter">
                    <span class="persona-display text-[6.9rem] sm:text-[9.2rem]">{{ item.lead }}</span>
                    <span class="persona-display text-[4.3rem] sm:text-[5.2rem]">{{ item.rest }}</span>
                  </span>
                  <span class="persona-typo-sub relative z-10">
                    {{ item.subtitle }}
                  </span>
                </router-link>

                <a
                  v-else
                  :href="item.href"
                  :style="{ animationDelay: item.delay }"
                  class="persona-typo-item persona-enter-right group relative inline-block select-none px-3 py-0.5"
                >
                  <span class="persona-slash-overextend" aria-hidden="true" />
                  <span class="persona-typo-word relative z-10 inline-flex items-baseline leading-[0.76] tracking-tighter">
                    <span class="persona-display text-[6.9rem] sm:text-[9.2rem]">{{ item.lead }}</span>
                    <span class="persona-display text-[4.3rem] sm:text-[5.2rem]">{{ item.rest }}</span>
                  </span>
                  <span class="persona-typo-sub relative z-10">
                    {{ item.subtitle }}
                  </span>
                </a>
              </div>
            </nav>
          </div>
        </div>
      </div>
    </section>

    <!-- Seamless Persona Party Roster Spotlight (Tanpa Outer Card) -->
    <section
      id="highlight-projects"
      aria-labelledby="highlight-projects-heading"
      class="persona-party-stage relative overflow-hidden bg-[#080808] py-16 md:py-20"
    >
      <!-- Graphic Background Layers -->
      <div class="persona-party-shards pointer-events-none absolute inset-0" aria-hidden="true" />
      <div class="persona-sunburst pointer-events-none absolute -inset-1/2 opacity-50" aria-hidden="true" />
      <div class="persona-dots pointer-events-none absolute inset-0 opacity-75" aria-hidden="true" />

      <!-- Giant Faint Watermark Number/Text Behind -->
      <div
        v-if="activeMember"
        class="pointer-events-none absolute -right-8 top-6 select-none opacity-[0.045]"
        aria-hidden="true"
      >
        <span class="persona-display text-[14rem] leading-none text-white sm:text-[20rem]">
          {{ activeMemberNumber }}
        </span>
      </div>

      <div class="relative z-10 mx-auto max-w-6xl px-4">
        <!-- State: Loading -->
        <StateMessage
          v-if="membersStore.isLoading"
          type="loading"
          title="Memuat Anggota Tim"
          message="Sedang mengambil profil 5 anggota kelompok dari server..."
        />

        <!-- State: Error -->
        <StateMessage
          v-else-if="membersStore.hasError"
          type="error"
          title="Gagal Memuat Anggota Tim"
          :message="membersStore.error || 'Terjadi kendala saat mengambil data anggota tim.'"
          @retry="loadPartyData(true)"
        />

        <!-- State: Empty -->
        <StateMessage
          v-else-if="membersStore.isEmpty || !activeMember"
          type="empty"
          title="Belum Ada Data Anggota"
          message="Data profil anggota tim belum tersedia untuk ditampilkan."
        >
          <button
            type="button"
            class="inline-flex items-center rounded-button border border-primary-600 px-4 py-2 font-body text-sm font-medium text-primary-600 transition-colors hover:bg-primary-50"
            @click="loadPartyData(true)"
          >
            Muat Ulang
          </button>
        </StateMessage>

        <!-- Seamless Spotlight + Bottom-Left 4 Member Selector -->
        <div v-else class="space-y-12">
          <Transition name="persona-collage-shuffle" mode="out-in">
            <div
              :key="activeMember.id"
              class="grid grid-cols-1 items-center gap-8 lg:grid-cols-12"
            >
              <!-- Kiri: Tipografi Spotlight Tanpa Card -->
              <div class="space-y-5 lg:col-span-7">
                <div class="flex flex-wrap items-center gap-3">
                  <span class="font-heading text-xs font-extrabold uppercase tracking-[0.22em] text-[#ff4b59]">
                    // PARTY MEMBER {{ activeMemberNumber }}
                  </span>
                  <span
                    class="inline-block -skew-x-12 bg-[#E60012] px-3 py-0.5 font-heading text-xs font-extrabold uppercase tracking-widest text-black"
                  >
                    <span class="inline-block skew-x-12">{{ activeMember.skema || 'Member' }}</span>
                  </span>
                </div>

                <h2
                  id="highlight-projects-heading"
                  class="persona-display text-5xl uppercase leading-[0.88] text-white sm:text-6xl md:text-7xl"
                >
                  {{ activeMember.name }}
                </h2>

                <div class="inline-block -rotate-1 bg-white px-3.5 py-1 font-heading text-xs font-extrabold uppercase tracking-widest text-black shadow-[4px_4px_0_#E60012]">
                  {{ activeMember.role }}
                </div>

                <p class="max-w-xl font-body text-sm leading-relaxed text-neutral-300 sm:text-base">
                  {{ activeMember.bio }}
                </p>

                <!-- Skills -->
                <ul
                  v-if="Array.isArray(activeMember.skills) && activeMember.skills.length > 0"
                  class="flex flex-wrap gap-2"
                  aria-label="Keahlian anggota"
                >
                  <li
                    v-for="skill in activeMember.skills.slice(0, 6)"
                    :key="skill"
                    class="-skew-x-6 border border-white/25 bg-black/70 px-2.5 py-1 font-body text-xs font-medium text-neutral-200"
                  >
                    {{ skill }}
                  </li>
                </ul>

                <div class="flex flex-wrap items-center gap-3 pt-2">
                  <router-link
                    v-if="activeMemberProject?.id"
                    :to="`/projects/${activeMemberProject.id}`"
                    class="inline-flex items-center gap-2 bg-[#E60012] px-6 py-3 font-heading text-xs font-extrabold uppercase tracking-widest text-white shadow-[4px_4px_0_#ffffff] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#ff1629] hover:text-white hover:shadow-[6px_6px_0_#ffffff]"
                  >
                    <span>Lihat Projectnya</span>
                    <span aria-hidden="true">&rarr;</span>
                  </router-link>

                  <router-link
                    to="/about"
                    class="inline-flex items-center border-2 border-white bg-black/60 px-5 py-2.5 font-heading text-xs font-bold uppercase tracking-wider text-white transition-colors hover:border-[#E60012] hover:bg-[#E60012] hover:text-white"
                  >
                    Semua Profil
                  </router-link>

                  <a
                    v-if="activeMember.github"
                    :href="activeMember.github"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex items-center border border-white/30 bg-black/60 px-4 py-2.5 font-heading text-xs font-bold uppercase tracking-wider text-neutral-300 transition-colors hover:border-white hover:text-white"
                  >
                    GitHub
                  </a>

                  <a
                    v-if="activeMember.linkedin"
                    :href="activeMember.linkedin"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex items-center border border-white/30 bg-black/60 px-4 py-2.5 font-heading text-xs font-bold uppercase tracking-wider text-neutral-300 transition-colors hover:border-white hover:text-white"
                  >
                    LinkedIn
                  </a>
                </div>
              </div>

              <!-- Kanan: Portrait Besar & Seamless Menyatu ke Background -->
              <div class="relative flex justify-center lg:col-span-5 lg:justify-end">
                <div class="relative w-full max-w-[440px] sm:max-w-[500px] lg:-mr-10 lg:-my-8">
                  <!-- Red Persona Aura Glow Behind Portrait (No Rectangular Box) -->
                  <div
                    class="pointer-events-none absolute inset-6 rounded-full bg-[#E60012]/35 blur-3xl"
                    aria-hidden="true"
                  />

                  <!-- Seamless Portrait + Blend-Modes Collage Shuffle Layers -->
                  <div class="persona-portrait-fade relative aspect-[4/4.6] w-full overflow-hidden">
                    <img
                      v-if="hasValidAvatar(activeMember)"
                      :src="activeMember.avatar"
                      alt=""
                      aria-hidden="true"
                      class="persona-shuffle-slice-a pointer-events-none absolute inset-0 h-full w-full object-cover object-top mix-blend-screen saturate-200"
                    />
                    <img
                      v-if="hasValidAvatar(activeMember)"
                      :src="activeMember.avatar"
                      alt=""
                      aria-hidden="true"
                      class="persona-shuffle-slice-b pointer-events-none absolute inset-0 h-full w-full object-cover object-top mix-blend-difference"
                    />
                    <img
                      v-if="hasValidAvatar(activeMember)"
                      :src="activeMember.avatar"
                      :alt="`Foto ${activeMember.name}`"
                      class="relative z-10 h-full w-full scale-105 object-cover object-top mix-blend-lighten contrast-110"
                      @error="markAvatarError(activeMember.id)"
                    />
                    <div
                      v-else
                      class="flex h-full w-full flex-col items-center justify-center text-white"
                    >
                      <span class="persona-display text-9xl text-[#E60012]">
                        {{ getInitials(activeMember.name) }}
                      </span>
                      <span class="mt-2 font-heading text-xs uppercase tracking-widest text-neutral-400">
                        {{ activeMember.skema }}
                      </span>
                    </div>
                  </div>

                  <!-- Vertical Floating Nameplate (Mirip Tag Vertikal Persona) -->
                  <div
                    class="pointer-events-none absolute right-2 top-10 border border-white/40 bg-black/90 px-2 py-3 font-heading text-[10px] font-extrabold uppercase tracking-[0.25em] text-white shadow-[3px_3px_0_#E60012]"
                    style="writing-mode: vertical-rl;"
                    aria-hidden="true"
                  >
                    KELOMPOK 5 &bull; {{ activeMemberNumber }}
                  </div>
                </div>
              </div>
            </div>
          </Transition>

          <!-- Bawah Kiri: Animated Floating Cards (4 Anggota Lainnya) -->
          <div v-if="otherMembers.length > 0" class="pt-4">
            <div class="mb-4 flex max-w-3xl items-end justify-between gap-4">
              <div>
                <span class="inline-block -skew-x-12 bg-[#E60012] px-2.5 py-0.5 font-heading text-[10px] font-extrabold uppercase tracking-widest text-black">
                  <span class="inline-block skew-x-12">Floating Party</span>
                </span>
                <p class="persona-display mt-1.5 text-xl uppercase tracking-wider text-white">
                  Anggota Lainnya
                </p>
              </div>

              <div class="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Anggota sebelumnya"
                  class="flex h-8 w-8 items-center justify-center border border-white/30 bg-black text-sm font-bold text-white transition-colors hover:border-[#E60012] hover:bg-[#E60012]"
                  @click="cycleMember(-1)"
                >
                  &lsaquo;
                </button>
                <button
                  type="button"
                  aria-label="Anggota berikutnya"
                  class="flex h-8 w-8 items-center justify-center border border-white/30 bg-black text-sm font-bold text-white transition-colors hover:border-[#E60012] hover:bg-[#E60012]"
                  @click="cycleMember(1)"
                >
                  &rsaquo;
                </button>
              </div>
            </div>

            <div class="persona-floating-deck grid max-w-3xl grid-cols-2 gap-4 py-2 sm:grid-cols-4">
              <div
                v-for="(member, index) in otherMembers"
                :key="member.id"
                :class="floatingTilts[index % floatingTilts.length]"
                class="transition-transform duration-300"
              >
                <button
                  type="button"
                  :style="{ animationDelay: `${index * 0.75}s` }"
                  class="persona-floating-card group relative flex aspect-[3/4] w-full flex-col overflow-hidden rounded-xl border border-white/25 bg-[#111111] text-left shadow-[0_14px_30px_rgba(0,0,0,0.65)]"
                  @click="selectMember(member.id)"
                >
                  <!-- Top Glass Header inside Card -->
                  <div class="relative z-10 flex items-center justify-between border-b border-white/15 bg-black/50 px-2.5 py-1.5 backdrop-blur-sm">
                    <span class="truncate font-heading text-[9px] font-bold uppercase tracking-widest text-neutral-300">
                      {{ member.skema || 'Member' }}
                    </span>
                    <span class="font-persona text-[10px] text-[#E60012]">
                      0{{ members.findIndex((m) => String(m.id) === String(member.id)) + 1 }}
                    </span>
                  </div>

                  <!-- Portrait -->
                  <div class="relative flex-1 overflow-hidden bg-neutral-950">
                    <img
                      v-if="hasValidAvatar(member)"
                      :src="member.avatar"
                      :alt="member.name"
                      class="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                      @error="markAvatarError(member.id)"
                    />
                    <div
                      v-else
                      class="flex h-full w-full items-center justify-center bg-gradient-to-br from-neutral-900 to-black"
                    >
                      <span class="persona-display text-4xl text-[#E60012]">
                        {{ getInitials(member.name) }}
                      </span>
                    </div>

                    <!-- Hairline Divider + Bottom Info -->
                    <div
                      class="absolute inset-x-0 bottom-0 border-t border-white/20 bg-gradient-to-t from-black via-black/90 to-black/40 p-2.5"
                    >
                      <p class="truncate font-heading text-xs font-extrabold uppercase tracking-wide text-white group-hover:text-[#ff4b59]">
                        {{ member.name }}
                      </p>
                      <p class="mt-0.5 truncate font-body text-[10px] text-neutral-300">
                        {{ member.role }}
                      </p>
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
