<script setup>
import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import PageBreadcrumb from '@/components/PageBreadcrumb.vue'

const route = useRoute()

const isHomeRoute = computed(() => route.path === '/')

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
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }
)
</script>

<template>
  <div
    id="app-container"
    class="min-h-screen flex flex-col font-body transition-colors duration-300"
    :class="isHomeRoute ? 'bg-[#0A0A0A] text-white' : 'bg-gray-50 text-gray-900'"
  >
    <!-- Header / Navbar -->
    <header
      class="sticky top-0 z-50 transition-colors duration-300"
      :class="
        isHomeRoute
          ? 'bg-[#0A0A0A]/90 border-b border-white/10 backdrop-blur-md'
          : 'bg-white border-b border-gray-200'
      "
    >
      <div class="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <router-link
          to="/"
          class="flex items-center gap-2.5 font-heading font-extrabold tracking-tight transition-transform duration-200 hover:scale-[1.02]"
          :class="isHomeRoute ? 'text-white hover:text-white' : 'text-blue-600'"
        >
          <span
            v-if="isHomeRoute"
            class="inline-flex h-8 w-8 -rotate-6 items-center justify-center bg-[#E60012] font-persona text-sm tracking-wider text-white shadow-[3px_3px_0_#ffffff] transition-transform duration-200 hover:rotate-0"
            aria-hidden="true"
          >
            K5
          </span>
          <span class="text-sm sm:text-base">Project_UI Lanjut_Web_Porto_Kel5</span>
        </router-link>

        <nav aria-label="Navigasi utama" class="flex items-center gap-1 sm:gap-5 text-xs sm:text-sm font-semibold">
          <router-link
            v-for="link in navLinks"
            :key="link.path"
            :to="link.path"
            class="px-2.5 py-1.5 transition-all duration-200"
            :class="
              isHomeRoute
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
        </nav>
      </div>
    </header>

    <main
      :class="
        isHomeRoute
          ? 'flex-grow w-full'
          : 'flex-grow max-w-6xl w-full mx-auto px-4 py-8'
      "
    >
      <PageBreadcrumb v-if="!isHomeRoute" />
      <router-view v-slot="{ Component, route: currentRoute }">
        <Transition name="persona-page" mode="out-in">
          <component :is="Component" :key="currentRoute.path" />
        </Transition>
      </router-view>
    </main>

    <!-- Footer -->
    <footer
      class="py-6 text-center text-sm transition-colors duration-300"
      :class="
        isHomeRoute
          ? 'bg-[#070707] border-t border-white/10 text-neutral-400'
          : 'bg-white border-t border-gray-200 text-gray-500'
      "
    >
      <div class="max-w-6xl mx-auto px-4">
        <p>&copy; 2026 Kelompok 5 - Tugas Besar UI Lanjut.</p>
      </div>
    </footer>
  </div>
</template>
