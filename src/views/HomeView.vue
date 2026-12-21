<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useMembersStore } from '@/stores/members'
import { useProjectsStore } from '@/stores/projects'
import StateMessage from '@/components/StateMessage.vue'
import RainCityOverlay from '@/components/RainCityOverlay.vue'
import PersonaRansomTitle from '@/components/PersonaRansomTitle.vue'

const router = useRouter()
const membersStore = useMembersStore()
const projectsStore = useProjectsStore()

const selectedMemberId = ref('')
const failedAvatars = ref({})
const isZeroGravityPaused = ref(false)
const isOrbitHovered = ref(false)
const wrappingCardIds = ref({})
const isSectionSwiping = ref(false)
let autoOrbitTimer = null
let swipeJumpTimer = null
let swipeEndTimer = null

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

const activeMemberProject = computed(() => {
  if (!activeMember.value) return null
  return projectsStore.getByMemberId(activeMember.value.id)
})

const activeMemberNumber = computed(() => {
  if (!activeMember.value) return '01'
  const idx = members.value.findIndex((m) => String(m.id) === String(activeMember.value.id))
  return String(idx >= 0 ? idx + 1 : 1).padStart(2, '0')
})

const activeMemberIndex = computed(() => {
  if (!activeMember.value) return 0
  const idx = members.value.findIndex((m) => String(m.id) === String(activeMember.value.id))
  return idx >= 0 ? idx : 0
})

function computeDelta(index, centerIdx, total) {
  if (total === 0) return 0
  let delta = (index - centerIdx + total) % total
  if (delta > Math.floor(total / 2)) {
    delta -= total
  }
  return delta
}

watch(activeMemberIndex, (newCenter, oldCenter) => {
  const total = members.value.length
  if (total <= 2 || oldCenter === undefined || newCenter === oldCenter) return

  const wrapStaging = {}
  members.value.forEach((m, idx) => {
    const oldDelta = computeDelta(idx, oldCenter, total)
    const newDelta = computeDelta(idx, newCenter, total)
    if (Math.abs(newDelta - oldDelta) > 2) {
      wrapStaging[String(m.id)] = newDelta > 0 ? 2.75 : -2.75
    }
  })

  if (Object.keys(wrapStaging).length > 0) {
    wrappingCardIds.value = wrapStaging
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        wrappingCardIds.value = {}
      })
    })
  }
})

function getOrbitArcStyle(index) {
  const total = members.value.length
  if (total === 0) return {}

  const member = members.value[index]
  const stagedDelta = member ? wrappingCardIds.value[String(member.id)] : undefined
  const delta = stagedDelta !== undefined ? stagedDelta : computeDelta(index, activeMemberIndex.value, total)

  const absDelta = Math.abs(delta)
  const angle =
    delta === 0
      ? 0
      : absDelta <= 1
        ? delta * 19
        : absDelta <= 2
          ? Math.sign(delta) * 33
          : Math.sign(delta) * 48

  const scale = delta === 0 ? 1 : absDelta <= 1 ? 0.5 : absDelta <= 2 ? 0.38 : 0.3
  const opacity = delta === 0 ? 1 : absDelta <= 1 ? 0.94 : absDelta <= 2 ? 0.7 : 0
  const brightness = delta === 0 ? 1 : absDelta <= 1 ? 0.8 : 0.56
  const blur = delta === 0 ? 0 : absDelta <= 1 ? 2.4 : 4.4

  return {
    '--orbit-angle': `${angle}deg`,
    '--orbit-scale': scale,
    zIndex: Math.round(30 - absDelta * 10),
    opacity,
    pointerEvents: absDelta <= 2 ? 'auto' : 'none',
    filter: `brightness(${brightness}) blur(${blur}px)`,
  }
}

function handleOrbitCardClick(member) {
  if (activeMember.value && String(member.id) === String(activeMember.value.id)) {
    router.push(`/about/${member.id}`)
    return
  }
  selectMember(member.id)
}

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

const HOME_AVATAR_BY_KEYWORD = [
  { match: 'enrico', src: '/images/members-home/rico.webp' },
  { match: 'rico', src: '/images/members-home/rico.webp' },
  { match: 'reynaldy', src: '/images/members-home/rey.webp' },
  { match: 'rey', src: '/images/members-home/rey.webp' },
  { match: 'faiz', src: '/images/members-home/faiz.webp' },
  { match: 'aldinda', src: '/images/members-home/aldinda.webp' },
  { match: 'shafa', src: '/images/members-home/shafa.webp' },
]

function getHomeAvatar(member) {
  const nameLower = String(member?.name || '').toLowerCase()
  const avatarLower = String(member?.avatar || '').toLowerCase()
  const matched = HOME_AVATAR_BY_KEYWORD.find(
    (entry) => nameLower.includes(entry.match) || avatarLower.includes(entry.match)
  )
  return matched ? matched.src : member?.avatar || ''
}

function hasValidAvatar(member) {
  return Boolean(getHomeAvatar(member)) && !failedAvatars.value[String(member.id)]
}

function isMemberActive(member) {
  return activeMember.value && String(member.id) === String(activeMember.value.id)
}

function getInitials(name) {
  return String(name || 'K5')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('')
}

function scrollToSectionTwo() {
  if (typeof document === 'undefined' || typeof window === 'undefined') return
  const target = document.getElementById('highlight-projects')
  if (!target) return
  const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (prefersReducedMotion) {
    window.scrollTo({
      top: target.offsetTop,
      behavior: 'auto',
    })
    return
  }

  if (isSectionSwiping.value) return
  isSectionSwiping.value = true

  if (swipeJumpTimer) window.clearTimeout(swipeJumpTimer)
  if (swipeEndTimer) window.clearTimeout(swipeEndTimer)

  // Jump cleanly while both asymmetric red & black layers fully cover the screen
  swipeJumpTimer = window.setTimeout(() => {
    const el = document.getElementById('highlight-projects')
    if (el) {
      window.scrollTo({
        top: el.offsetTop,
        behavior: 'instant',
      })
    }
  }, 360)

  swipeEndTimer = window.setTimeout(() => {
    isSectionSwiping.value = false
  }, 850)
}

async function loadPartyData(force = false) {
  await Promise.all([
    membersStore.fetchAll({ force }),
    projectsStore.fetchAll({ force }),
  ])
}

onMounted(() => {
  loadPartyData(false)
  autoOrbitTimer = setInterval(() => {
    if (!isZeroGravityPaused.value && !isOrbitHovered.value && members.value.length > 1) {
      cycleMember(1)
    }
  }, 2900)
})

onBeforeUnmount(() => {
  if (autoOrbitTimer) {
    clearInterval(autoOrbitTimer)
  }
  if (swipeJumpTimer) {
    clearTimeout(swipeJumpTimer)
  }
  if (swipeEndTimer) {
    clearTimeout(swipeEndTimer)
  }
})
</script>

<template>
  <div class="home-view bg-[#0A0A0A] text-white">
    <!-- 2-Layer Persona Asymmetric Red & Black Vertical Swipe Overlay -->
    <Teleport to="body">
      <div
        v-if="isSectionSwiping"
        aria-hidden="true"
        class="pointer-events-none fixed inset-0 z-[70] overflow-hidden"
      >
        <!-- Layer 1: Asymmetric Slanted Red Wedge (Left side taller than right, white ink edges) -->
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          class="p5-swipe-layer-red fixed inset-x-0 w-full overflow-visible"
        >
          <defs>
            <pattern id="p5SwipeHalftone" width="2" height="2" patternUnits="userSpaceOnUse">
              <circle cx="0.7" cy="0.7" r="0.35" fill="#080808" opacity="0.22" />
            </pattern>
          </defs>
          <polygon
            points="-2,12 102,0 102,86 -2,100"
            fill="#E60012"
            stroke="#ffffff"
            stroke-width="3"
            vector-effect="non-scaling-stroke"
          />
          <polygon points="-2,12 102,0 102,86 -2,100" fill="url(#p5SwipeHalftone)" />
        </svg>

        <!-- Layer 2: Asymmetric Counter-Slanted Black Wedge (Right side taller, crisp red edge) -->
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          class="p5-swipe-layer-black fixed inset-x-0 w-full overflow-visible"
        >
          <polygon
            points="-2,0 102,14 102,100 -2,86"
            fill="#080808"
            stroke="#E60012"
            stroke-width="6"
            vector-effect="non-scaling-stroke"
          />
        </svg>
      </div>
    </Teleport>

    <!-- Hero Section: Animated Black & White Raining City + Persona Red Slash (100% Viewport Fit) -->
    <section
      aria-labelledby="home-hero-heading"
      class="relative overflow-hidden border-b-4 border-[#E60012] bg-[#080808] lg:h-[100dvh] lg:min-h-[650px] lg:flex lg:items-center"
    >
      <!-- Animated Black & White Rainy City Backdrop -->
      <img
        src="/images/hero-rainy-city-bw.jpg"
        alt=""
        aria-hidden="true"
        class="hero-rainy-city-motion pointer-events-none absolute inset-0 h-full w-full object-cover object-center grayscale contrast-125 brightness-[0.65]"
      />
      <!-- Atmospheric Dark Vignette for Text Legibility -->
      <div
        class="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-black/65"
        aria-hidden="true"
      />
      <div
        class="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080808]/90 via-transparent to-black/60"
        aria-hidden="true"
      />
      <!-- Live Animated Rainfall & Ripples Canvas -->
      <RainCityOverlay class="z-[1]" />
      <!-- Diagonal Red Corner Slash (Dipertahankan) -->
      <div class="persona-corner-slash pointer-events-none z-[2]" aria-hidden="true" />

      <div class="relative z-10 mx-auto w-full max-w-7xl px-4 pt-28 pb-10 sm:px-8 sm:pt-32 md:pb-12 lg:px-8 lg:pt-12 lg:pb-12">
        <div class="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          <!-- Kiri: Headline Bertumpuk & CTA -->
          <div class="persona-enter-left lg:col-span-6 lg:pl-4 xl:pl-2">
            <div
              class="inline-block -skew-x-12 bg-[#E60012] px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.2em] text-black shadow-[4px_4px_0_#ffffff] sm:text-xs"
            >
              <span class="inline-block skew-x-12">Kelompok 5 &bull; UI Lanjut</span>
            </div>

            <h1 id="home-hero-heading" class="mt-5 select-none">
              <span class="persona-display block uppercase text-5xl leading-[0.94] text-white sm:text-6xl lg:text-[clamp(3.2rem,min(4.2vw,8.2vh),4.5rem)]">
                KARYA NYATA
              </span>
              <span class="my-2 block w-full max-w-[560px] sm:max-w-[640px] lg:max-w-[clamp(30rem,40vw,42rem)] transition-transform duration-300 hover:scale-[1.02]">
                <span class="sr-only">Kelompok 5</span>
                <PersonaRansomTitle
                  text="Kelompok 5"
                  svg-class="block h-auto w-full max-h-[120px] sm:max-h-[140px] lg:max-h-[clamp(6.8rem,15vh,9.2rem)]"
                />
              </span>
              <span class="persona-display persona-stroke block uppercase text-5xl leading-[0.94] sm:text-6xl lg:text-[clamp(3.2rem,min(4.2vw,8.2vh),4.5rem)]">
                UI LANJUT
              </span>
            </h1>

            <p class="mt-5 max-w-lg font-body text-sm leading-relaxed text-neutral-300 sm:text-base">
              Lima mahasiswa lintas keahlian Programming, IT Governance, dan UI/UX.
              <span class="border-b-2 border-[#E60012] font-semibold text-white">
                Ini bukan sekadar slide &mdash; ini project nyata yang kami bangun.
              </span>
            </p>

            <div class="mt-7 flex flex-wrap items-center gap-4">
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
            <div class="mt-8 flex flex-wrap gap-6 border-t border-white/15 pt-5">
              <div v-for="stat in teamHighlights" :key="stat.label" class="flex items-baseline gap-2">
                <span class="persona-display inline-block -skew-x-6 bg-[#0A0A0A]/90 px-1.5 py-0.5 text-2xl text-[#E60012] sm:text-3xl">{{ stat.value }}</span>
                <span class="font-body text-xs font-semibold uppercase tracking-wider text-neutral-300">
                  {{ stat.label }}
                </span>
              </div>
            </div>
          </div>

          <!-- Kanan: Mirrored Giant Angled Fan-Out Persona Typographic Menu -->
          <div class="lg:col-span-6">
            <nav
              aria-label="Menu cepat Persona"
              class="persona-menu-group flex flex-col items-start -space-y-4 py-3 sm:-space-y-6 lg:-space-y-8 xl:-space-y-9 lg:translate-x-12 lg:pl-24 xl:translate-x-16 xl:pl-28 min-[1600px]:translate-x-20 min-[1600px]:pl-32"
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
                    <span class="persona-display text-[6rem] sm:text-[8rem] lg:text-[clamp(7rem,min(10vw,19.8vh),11.8rem)]">{{ item.lead }}</span>
                    <span class="persona-display text-[3.8rem] sm:text-[4.8rem] lg:text-[clamp(4.4rem,min(5.8vw,11.4vh),6.8rem)]">{{ item.rest }}</span>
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
                  @click.prevent="scrollToSectionTwo"
                >
                  <span class="persona-slash-overextend" aria-hidden="true" />
                  <span class="persona-typo-word relative z-10 inline-flex items-baseline leading-[0.76] tracking-tighter">
                    <span class="persona-display text-[6rem] sm:text-[8rem] lg:text-[clamp(7rem,min(10vw,19.8vh),11.8rem)]">{{ item.lead }}</span>
                    <span class="persona-display text-[3.8rem] sm:text-[4.8rem] lg:text-[clamp(4.4rem,min(5.8vw,11.4vh),6.8rem)]">{{ item.rest }}</span>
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

      <!-- Bottom Center Cartoonish Spider-Verse x Persona 5 Jagged Red Glitch Arrow -> Seksi 2 -->
      <button
        type="button"
        @click="scrollToSectionTwo"
        aria-label="Gulir ke bagian profil anggota tim"
        class="group absolute bottom-3 left-1/2 z-30 -translate-x-1/2 p-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E60012] sm:bottom-4"
      >
        <span class="p5-glitch-arrow relative block h-16 w-14 transition-transform duration-150 group-hover:scale-110 sm:h-[74px] sm:w-[64px]">
          <!-- Ghost Layer A: Bright Crimson Halftone Echo -->
          <svg
            viewBox="0 0 80 96"
            class="p5-glitch-arrow-layer-a pointer-events-none absolute inset-0 h-full w-full overflow-visible"
            aria-hidden="true"
          >
            <path
              d="M 24,6 L 54,6 L 43,26 L 56,28 L 46,42 L 58,44 L 49,56 L 72,53 L 39,91 L 9,59 L 28,58 L 24,44 L 32,42 L 22,30 L 30,26 Z"
              fill="#ff2a48"
              stroke="#ffffff"
              stroke-width="2"
              stroke-linejoin="miter"
            />
          </svg>

          <!-- Ghost Layer B: White & Deep Crimson Comic Split Echo -->
          <svg
            viewBox="0 0 80 96"
            class="p5-glitch-arrow-layer-b pointer-events-none absolute inset-0 h-full w-full overflow-visible"
            aria-hidden="true"
          >
            <path
              d="M 24,6 L 54,6 L 43,26 L 56,28 L 46,42 L 58,44 L 49,56 L 72,53 L 39,91 L 9,59 L 28,58 L 24,44 L 32,42 L 22,30 L 30,26 Z"
              fill="#9e0010"
              stroke="#ff6b7d"
              stroke-width="2.5"
              stroke-linejoin="miter"
            />
          </svg>

          <!-- Cartoonish Spider-Verse Comic Spark Lines Around Arrow -->
          <svg
            viewBox="0 0 80 96"
            class="p5-glitch-arrow-sparks pointer-events-none absolute inset-0 h-full w-full overflow-visible"
            aria-hidden="true"
          >
            <polygon points="4,18 17,22 8,27" fill="#ff2e4c" />
            <polygon points="76,16 61,23 73,27" fill="#ffffff" />
            <polygon points="6,74 19,68 12,80" fill="#ffffff" />
            <polygon points="75,70 60,72 70,82" fill="#E60012" />
            <rect x="10" y="37" width="12" height="3" fill="#ff2e4c" />
            <rect x="57" y="40" width="14" height="3" fill="#ffffff" />
          </svg>

          <!-- Primary Jagged Lightning-Shaft Red Arrow w/ Comic Halftone & Ink Outline -->
          <svg
            viewBox="0 0 80 96"
            class="p5-glitch-arrow-main relative h-full w-full overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <pattern id="p5ArrowDots" width="6" height="6" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1.25" fill="#8c000c" opacity="0.6" />
              </pattern>
            </defs>
            <!-- Hard Comic Drop Offset -->
            <path
              d="M 27,9 L 57,9 L 46,29 L 59,31 L 49,45 L 61,47 L 52,59 L 75,56 L 42,94 L 12,62 L 31,61 L 27,47 L 35,45 L 25,33 L 33,29 Z"
              fill="#0a0a0a"
            />
            <!-- Crisp White Outer Sticker Contour -->
            <path
              d="M 24,6 L 54,6 L 43,26 L 56,28 L 46,42 L 58,44 L 49,56 L 72,53 L 39,91 L 9,59 L 28,58 L 24,44 L 32,42 L 22,30 L 30,26 Z"
              fill="#E60012"
              stroke="#ffffff"
              stroke-width="6.5"
              stroke-linejoin="miter"
              paint-order="stroke fill"
            />
            <!-- Bold Black Comic Ink Outline + Red Fill -->
            <path
              d="M 24,6 L 54,6 L 43,26 L 56,28 L 46,42 L 58,44 L 49,56 L 72,53 L 39,91 L 9,59 L 28,58 L 24,44 L 32,42 L 22,30 L 30,26 Z"
              fill="#E60012"
              stroke="#0a0a0a"
              stroke-width="3"
              stroke-linejoin="miter"
            />
            <!-- Comic Halftone Shading Inside Arrow -->
            <path
              d="M 24,6 L 54,6 L 43,26 L 56,28 L 46,42 L 58,44 L 49,56 L 72,53 L 39,91 L 9,59 L 28,58 L 24,44 L 32,42 L 22,30 L 30,26 Z"
              fill="url(#p5ArrowDots)"
            />
            <!-- Bright Highlight Ink Slash -->
            <polygon
              points="31,12 43,12 37,25 32,24"
              fill="#ff6b7d"
              opacity="0.7"
            />
            <polygon
              points="34,62 58,59 40,81"
              fill="#ff334b"
              opacity="0.55"
            />
          </svg>
        </span>
      </button>
    </section>

    <!-- Seamless Persona Party Roster Spotlight (100% Viewport Fit) -->
    <section
      id="highlight-projects"
      aria-labelledby="highlight-projects-heading"
      class="persona-hero-bg relative overflow-hidden pt-56 pb-24 sm:pt-60 md:pt-60 md:pb-24 lg:min-h-[100dvh] lg:flex lg:items-center lg:pt-24 lg:pb-12 min-[1600px]:pt-28 min-[1600px]:pb-14"
    >
      <!-- Swapped Animated Sunburst & Halftone Dots (dari Seksi 1) -->
      <div class="persona-sunburst persona-sunburst-spin pointer-events-none absolute -inset-1/2" aria-hidden="true" />
      <div class="persona-dots pointer-events-none absolute inset-0" aria-hidden="true" />

      <!-- Giant Faint Watermark Number/Text Behind -->
      <div
        v-if="activeMember"
        class="pointer-events-none absolute -right-8 top-6 select-none opacity-[0.045] min-[1600px]:-right-4 min-[1600px]:top-10"
        aria-hidden="true"
      >
        <span class="persona-display text-[14rem] leading-none text-white sm:text-[20rem] min-[1600px]:text-[28rem]">
          {{ activeMemberNumber }}
        </span>
      </div>

      <div class="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-8 lg:pl-52 lg:pr-8 xl:pl-52 min-[1560px]:pl-24 min-[1600px]:max-w-[1640px] min-[1600px]:pl-56 min-[1880px]:pl-28 min-[1600px]:pr-14">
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

        <!-- Seamless Spotlight -->
        <div v-else class="space-y-8">
          <div class="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <!-- Kiri: Tipografi Spotlight Tanpa Card -->
            <div class="lg:col-span-5">
              <Transition name="persona-collage-shuffle" mode="out-in">
                <div :key="activeMember.id" class="space-y-3.5 sm:space-y-4 min-[1600px]:space-y-5">
                  <div class="flex flex-wrap items-center gap-3">
                    <span class="font-heading text-xs font-extrabold uppercase tracking-[0.22em] text-[#ff4b59] min-[1600px]:text-sm">
                      // PARTY MEMBER {{ activeMemberNumber }}
                    </span>
                    <span
                      class="inline-block -skew-x-12 bg-[#E60012] px-3 py-0.5 font-heading text-xs font-extrabold uppercase tracking-widest text-black min-[1600px]:px-4 min-[1600px]:py-1 min-[1600px]:text-sm"
                    >
                      <span class="inline-block skew-x-12">{{ activeMember.skema || 'Member' }}</span>
                    </span>
                  </div>

                  <h2
                    id="highlight-projects-heading"
                    class="w-full max-w-xl select-none min-[1600px]:max-w-2xl"
                  >
                    <span class="sr-only">{{ activeMember.name }}</span>
                    <PersonaRansomTitle :text="activeMember.name" />
                  </h2>

                  <div class="inline-block -rotate-1 bg-white px-3.5 py-1 font-heading text-xs font-extrabold uppercase tracking-widest text-black shadow-[4px_4px_0_#E60012] min-[1600px]:px-4 min-[1600px]:py-1.5 min-[1600px]:text-sm min-[1600px]:shadow-[6px_6px_0_#E60012]">
                    {{ activeMember.role }}
                  </div>

                  <p class="max-w-xl text-justify font-body text-sm leading-relaxed text-neutral-300 lg:text-[clamp(0.84rem,1.75vh,1.125rem)] min-[1600px]:max-w-2xl">
                    {{ activeMember.bio }}
                  </p>

                  <!-- Skills -->
                  <ul
                    v-if="Array.isArray(activeMember.skills) && activeMember.skills.length > 0"
                    class="flex flex-wrap gap-1.5 sm:gap-2"
                    aria-label="Keahlian anggota"
                  >
                    <li
                      v-for="skill in activeMember.skills.slice(0, 6)"
                      :key="skill"
                      class="-skew-x-6 border border-white/25 bg-black/70 px-2.5 py-1 font-body text-xs font-medium text-neutral-200 min-[1600px]:px-3 min-[1600px]:py-1.5 min-[1600px]:text-sm"
                    >
                      {{ skill }}
                    </li>
                  </ul>

                  <div class="flex flex-wrap items-center gap-2.5 pt-1 min-[1600px]:gap-3.5 min-[1600px]:pt-3">
                    <router-link
                      v-if="activeMemberProject?.id"
                      :to="`/projects/${activeMemberProject.id}`"
                      class="inline-flex items-center gap-2 bg-[#E60012] px-5 py-2.5 font-heading text-xs font-extrabold uppercase tracking-widest text-white shadow-[4px_4px_0_#ffffff] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#ff1629] hover:text-white hover:shadow-[6px_6px_0_#ffffff] min-[1600px]:px-7 min-[1600px]:py-3 min-[1600px]:text-sm min-[1600px]:shadow-[6px_6px_0_#ffffff]"
                    >
                      <span>Lihat Projectnya</span>
                      <span aria-hidden="true">&rarr;</span>
                    </router-link>

                    <router-link
                      :to="`/about/${activeMember.id}`"
                      class="inline-flex items-center border-2 border-white bg-black/60 px-4 py-2 font-heading text-xs font-bold uppercase tracking-wider text-white transition-colors hover:border-[#E60012] hover:bg-[#E60012] hover:text-white min-[1600px]:px-5 min-[1600px]:py-2.5 min-[1600px]:text-sm"
                    >
                      Profil Lengkap
                    </router-link>

                    <router-link
                      to="/about"
                      class="inline-flex items-center border border-white/30 bg-black/60 px-3.5 py-2 font-heading text-xs font-bold uppercase tracking-wider text-neutral-300 transition-colors hover:border-white hover:text-white min-[1600px]:px-5 min-[1600px]:py-2.5 min-[1600px]:text-sm"
                    >
                      Semua Profil
                    </router-link>

                    <a
                      v-if="activeMember.github"
                      :href="activeMember.github"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="inline-flex items-center border border-white/30 bg-black/60 px-3.5 py-2 font-heading text-xs font-bold uppercase tracking-wider text-neutral-300 transition-colors hover:border-white hover:text-white min-[1600px]:px-5 min-[1600px]:py-2.5 min-[1600px]:text-sm"
                    >
                      GitHub
                    </a>

                    <a
                      v-if="activeMember.linkedin"
                      :href="activeMember.linkedin"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="inline-flex items-center border border-white/30 bg-black/60 px-3.5 py-2 font-heading text-xs font-bold uppercase tracking-wider text-neutral-300 transition-colors hover:border-white hover:text-white min-[1600px]:px-5 min-[1600px]:py-2.5 min-[1600px]:text-sm"
                    >
                      LinkedIn
                    </a>
                  </div>
                </div>
              </Transition>
            </div>

            <!-- Kanan: Highlighted Member Photo (Orbit Arc Circular Fan) -->
            <div class="relative flex flex-col items-center lg:col-span-7 lg:items-end">
              <div
                class="orbit-arc-stage relative h-[340px] w-full max-w-[780px] overflow-visible sm:h-[440px] lg:-mr-20 lg:h-[470px] lg:translate-x-8 min-[1600px]:-mr-16 min-[1600px]:h-[600px] min-[1600px]:max-w-[960px] min-[1600px]:translate-x-6"
                @mouseenter="isOrbitHovered = true"
                @mouseleave="isOrbitHovered = false"
              >
                <!-- Subtle Spotlight Glow Behind Center Card -->
                <div
                  class="pointer-events-none absolute left-1/2 top-8 h-72 w-72 -translate-x-1/2 rounded-full bg-[#E60012]/25 blur-3xl min-[1600px]:h-96 min-[1600px]:w-96"
                  aria-hidden="true"
                />

                <!-- Arc Wheel Pivot -->
                <div class="orbit-arc-pivot">
                  <button
                    v-for="(member, idx) in members"
                    :key="`arc-${member.id}`"
                    type="button"
                    :style="getOrbitArcStyle(idx)"
                    :class="{
                      'is-center': isMemberActive(member),
                      'is-wrapping': Boolean(wrappingCardIds[String(member.id)]),
                    }"
                    class="orbit-arc-card group flex aspect-[3/3.65] w-[205px] cursor-pointer flex-col overflow-hidden rounded-3xl border border-white/25 bg-[#121212] text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E60012] sm:w-[300px] lg:w-[345px] min-[1600px]:w-[445px]"
                    :aria-label="
                      isMemberActive(member)
                        ? `Buka profil lengkap ${member.name}`
                        : `Putar orbit ke ${member.name}`
                    "
                    @click="handleOrbitCardClick(member)"
                  >
                    <div class="relative h-full w-full overflow-hidden bg-neutral-950">
                      <img
                        v-if="hasValidAvatar(member)"
                        :src="getHomeAvatar(member)"
                        :alt="`Foto ${member.name}`"
                        class="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                        @error="markAvatarError(member.id)"
                      />
                      <div
                        v-else
                        class="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-neutral-900 to-black text-white"
                      >
                        <span class="persona-display text-6xl text-[#E60012]">
                          {{ getInitials(member.name) }}
                        </span>
                      </div>

                      <!-- Bottom Gradient Label -->
                      <div
                        class="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black via-black/85 to-transparent p-3 pt-10 sm:p-4 min-[1600px]:p-5 min-[1600px]:pt-14"
                      >
                        <div class="flex items-center justify-between gap-1">
                          <span class="font-heading text-[9px] font-bold uppercase tracking-widest text-[#ff4b59] min-[1600px]:text-xs">
                            {{ member.skema || 'Member' }}
                          </span>
                          <span class="font-persona text-xs text-white/80 min-[1600px]:text-sm">
                            {{ String(idx + 1).padStart(2, '0') }}
                          </span>
                        </div>
                        <p class="mt-0.5 truncate font-heading text-sm font-extrabold uppercase tracking-wide text-white sm:text-base min-[1600px]:text-xl">
                          {{ member.name }}
                        </p>
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              <!-- Kontrol Orbit Ringkas di Bawah Carousel -->
              <div
                v-if="members.length > 1"
                class="relative z-40 mt-2 flex w-full max-w-[780px] items-center justify-center gap-2 lg:-mr-20 lg:translate-x-8 min-[1600px]:-mr-16 min-[1600px]:mt-4 min-[1600px]:max-w-[960px] min-[1600px]:translate-x-6 min-[1600px]:gap-3"
              >
                <button
                  type="button"
                  aria-label="Anggota sebelumnya"
                  class="flex h-8 w-8 items-center justify-center border border-white/30 bg-black/80 text-sm font-bold text-white transition-colors hover:border-[#E60012] hover:bg-[#E60012] min-[1600px]:h-10 min-[1600px]:w-10 min-[1600px]:text-base"
                  @click="cycleMember(-1)"
                >
                  &lsaquo;
                </button>
                <button
                  type="button"
                  class="inline-flex h-8 items-center gap-1.5 border border-white/30 bg-black/80 px-3 font-heading text-[10px] font-bold uppercase tracking-wider text-neutral-200 transition-colors hover:border-[#E60012] hover:text-white min-[1600px]:h-10 min-[1600px]:px-4 min-[1600px]:text-xs"
                  @click="isZeroGravityPaused = !isZeroGravityPaused"
                >
                  <span>{{ isZeroGravityPaused ? 'Resume Orbit' : 'Pause Orbit' }}</span>
                </button>
                <button
                  type="button"
                  aria-label="Anggota berikutnya"
                  class="flex h-8 w-8 items-center justify-center border border-white/30 bg-black/80 text-sm font-bold text-white transition-colors hover:border-[#E60012] hover:bg-[#E60012] min-[1600px]:h-10 min-[1600px]:w-10 min-[1600px]:text-base"
                  @click="cycleMember(1)"
                >
                  &rsaquo;
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
