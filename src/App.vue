<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import PageBreadcrumb from '@/components/PageBreadcrumb.vue'
import VinylMediaPlayer from '@/components/VinylMediaPlayer.vue'
import PersonaHudWidget from '@/components/PersonaHudWidget.vue'
import PersonaGlitchCursor from '@/components/PersonaGlitchCursor.vue'
import PersonaLoadingScreen from '@/components/PersonaLoadingScreen.vue'
import PersonaPageTransition from '@/components/PersonaPageTransition.vue'

const route = useRoute()
const authStore = useAuthStore()

const isHomeRoute = computed(() => route.path === '/')
const isProjectsRoute = computed(
  () => route.path === '/projects' || route.path.startsWith('/projects/')
)
const isPersonaTheme = computed(() => isHomeRoute.value || isProjectsRoute.value)
const isHomeScrolled = ref(false)
const HOME_NAV_THRESHOLD_PX = 300

function updateScrollState() {
  if (typeof window === 'undefined') return
  isHomeScrolled.value = window.scrollY > HOME_NAV_THRESHOLD_PX
}

const showHeader = computed(() => !isHomeRoute.value || isHomeScrolled.value)

onMounted(() => {
  updateScrollState()
  if (typeof window !== 'undefined') {
    window.addEventListener('scroll', updateScrollState, { passive: true })
  }
})

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('scroll', updateScrollState)
  }
})

const navLinks = [
  { name: 'Home', path: '/' },
  { name: 'About', path: '/about' },
  { name: 'Projects', path: '/projects' },
  { name: 'Contact', path: '/contact' },
]

function isActiveRoute(linkPath) {
  if (linkPath === '/') {
    return route.path === '/'
  }
  return route.path === linkPath || route.path.startsWith(`${linkPath}/`)
}

watch(
  () => route.fullPath,
  () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' })
      updateScrollState()
    }
  }
)
</script>

<template>
  <div
    id="app-container"
    class="min-h-screen flex flex-col font-body transition-colors duration-300"
    :class="isPersonaTheme ? 'bg-[#0A0A0A] text-white' : 'bg-gray-50 text-gray-900'"
  >
    <!-- Header / Navbar (Di Home hanya muncul saat scroll ke bawah agar tidak redundan dengan menu Hero) -->
    <header
      :aria-hidden="!showHeader"
      class="z-50 transition-all duration-300"
      :class="
        isHomeRoute
          ? showHeader
            ? 'fixed inset-x-0 top-0 translate-y-0 opacity-100 bg-[#0A0A0A]/90 border-b border-white/10 backdrop-blur-md shadow-lg'
            : 'fixed inset-x-0 top-0 -translate-y-full opacity-0 pointer-events-none bg-[#0A0A0A]/90 border-b border-white/10 backdrop-blur-md'
          : isPersonaTheme
            ? 'sticky top-0 bg-[#0A0A0A]/95 border-b-2 border-[#E60012] backdrop-blur-md shadow-lg'
            : 'sticky top-0 bg-white border-b border-gray-200'
      "
    >
      <div
        class="mx-auto flex items-center justify-between gap-4"
        :class="
          isPersonaTheme
            ? 'max-w-7xl min-[1600px]:max-w-[1640px] px-4 sm:px-8 lg:px-10 min-[1600px]:px-14 h-16 min-[1600px]:h-20'
            : 'max-w-6xl px-4 h-16'
        "
      >
        <router-link
          to="/"
          class="flex items-center gap-2.5 font-heading font-extrabold tracking-tight transition-transform duration-200 hover:scale-[1.02]"
          :class="isPersonaTheme ? 'text-white hover:text-white' : 'text-blue-600'"
        >
          <span
            v-if="isPersonaTheme"
            class="inline-flex h-8 w-8 min-[1600px]:h-9 min-[1600px]:w-9 -rotate-6 items-center justify-center bg-[#E60012] font-persona text-sm min-[1600px]:text-base tracking-wider text-white shadow-[3px_3px_0_#ffffff] transition-transform duration-200 hover:rotate-0"
            aria-hidden="true"
          >
            K5
          </span>
          <span class="text-sm sm:text-base" :class="{ 'min-[1600px]:text-lg': isPersonaTheme }">Project_UI Lanjut_Web_Porto_Kel5</span>
        </router-link>

        <nav
          aria-label="Navigasi utama"
          class="flex items-center gap-1 sm:gap-5 text-xs sm:text-sm font-semibold"
          :class="{ 'min-[1600px]:gap-7 min-[1600px]:text-base': isPersonaTheme }"
        >
          <router-link
            v-for="link in navLinks"
            :key="link.path"
            :to="link.path"
            class="px-2.5 py-1.5 transition-all duration-200"
            :class="
              isPersonaTheme
                ? isActiveRoute(link.path)
                  ? 'bg-[#E60012] text-white uppercase tracking-widest -skew-x-6 shadow-[3px_3px_0_#ffffff]'
                  : 'text-neutral-300 uppercase tracking-widest hover:text-white hover:-skew-x-6 hover:bg-white/10'
                : isActiveRoute(link.path)
                  ? 'rounded-md bg-blue-50 text-blue-600 font-semibold'
                  : 'rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            "
          >
            {{ link.name }}
          </router-link>
          <router-link
            v-if="authStore.isAuthenticated"
            to="/developer"
            class="px-3 py-1.5 transition"
            :class="
              isPersonaTheme
                ? isActiveRoute('/developer')
                  ? 'bg-[#E60012] text-white font-semibold uppercase tracking-wider -skew-x-6 shadow-[3px_3px_0_#ffffff]'
                  : 'border border-white/30 bg-black/70 text-neutral-200 uppercase tracking-wider -skew-x-6 hover:border-[#E60012] hover:text-white'
                : isActiveRoute('/developer')
                  ? 'rounded-md bg-amber-100 text-amber-900 font-semibold'
                  : 'rounded-md bg-amber-50 text-amber-900 hover:bg-amber-100'
            "
          >
            Edit Profil Saya
          </router-link>
        </nav>
      </div>
    </header>

    <main
      :class="
        isHomeRoute
          ? 'flex-grow w-full'
          : isPersonaTheme
            ? 'persona-party-stage relative flex-grow w-full overflow-x-hidden'
            : 'flex-grow max-w-6xl w-full mx-auto px-4 py-8'
      "
    >
      <template v-if="isProjectsRoute">
        <div class="persona-party-shards pointer-events-none fixed inset-0 z-0 opacity-85" aria-hidden="true" />
        <div class="persona-sunburst pointer-events-none fixed -inset-1/2 z-0 opacity-35" aria-hidden="true" />
        <div class="persona-dots pointer-events-none fixed inset-0 z-0 opacity-75" aria-hidden="true" />

        <div class="relative z-10 mx-auto w-full max-w-6xl px-4 pb-16 pt-28 sm:px-8 sm:pt-10 lg:pl-44 xl:pl-24 min-[1560px]:pl-8">
          <PageBreadcrumb is-dark-theme />
          <router-view v-slot="{ Component, route: currentRoute }">
            <component :is="Component" :key="currentRoute.path" />
          </router-view>
        </div>
      </template>

      <template v-else>
        <PageBreadcrumb v-if="!isHomeRoute" />
        <router-view v-slot="{ Component, route: currentRoute }">
          <component :is="Component" :key="currentRoute.path" />
        </router-view>
      </template>
    </main>

    <PersonaPageTransition />
    <PersonaLoadingScreen />
    <PersonaHudWidget :is-header-visible="showHeader" />
    <VinylMediaPlayer :is-dark-theme="isPersonaTheme" />
    <PersonaGlitchCursor />
  </div>
</template>
