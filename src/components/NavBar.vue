<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const authStore = useAuthStore()
const isMenuOpen = ref(false)

const navLinks = [
  { name: 'Home', path: '/' },
  { name: 'About Team', path: '/about' },
  { name: 'Project Showcase', path: '/projects' },
  { name: 'Contact', path: '/contact' },
]

function isActiveRoute(linkPath) {
  if (linkPath === '/') {
    return route.path === '/'
  }
  return route.path === linkPath || route.path.startsWith(`${linkPath}/`)
}

function toggleMenu() {
  isMenuOpen.value = !isMenuOpen.value
}

function closeMenu() {
  isMenuOpen.value = false
}

function handleKeydown(event) {
  if (event.key === 'Escape' && isMenuOpen.value) {
    closeMenu()
  }
}

watch(
  () => route.fullPath,
  () => {
    closeMenu()
  }
)

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <header class="sticky top-0 z-50 border-b border-neutral-200 bg-white/95 backdrop-blur">
    <div class="content-wrapper flex h-16 items-center justify-between gap-4">
      <!-- Brand Logo -->
      <router-link
        to="/"
        class="inline-flex items-center gap-2 font-heading text-lg font-bold text-primary-600 transition-colors hover:text-primary-700"
        @click="closeMenu"
      >
        <span
          class="inline-flex h-8 w-8 items-center justify-center rounded-button bg-primary-600 font-heading text-xs font-extrabold text-white"
          aria-hidden="true"
        >
          K5
        </span>
        <span>Project_UI Lanjut_Web_Porto_Kel5</span>
      </router-link>

      <!-- Navigasi Desktop -->
      <nav aria-label="Navigasi utama" class="hidden items-center gap-1 md:flex">
        <router-link
          v-for="link in navLinks"
          :key="link.path"
          :to="link.path"
          :aria-current="isActiveRoute(link.path) ? 'page' : undefined"
          class="rounded-button px-3.5 py-2 font-body text-sm transition-colors"
          :class="
            isActiveRoute(link.path)
              ? 'bg-primary-50 font-semibold text-primary-700'
              : 'font-medium text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
          "
        >
          {{ link.name }}
        </router-link>
      </nav>

      <!-- CTA Desktop -->
      <div class="hidden items-center gap-2 md:flex">
        <router-link
          v-if="authStore.isAuthenticated"
          to="/developer"
          class="inline-flex items-center rounded-button border border-secondary-400 bg-secondary-100 px-3.5 py-2 font-body text-sm font-semibold text-neutral-900 transition-colors hover:bg-secondary-200"
        >
          Edit Profil Saya
        </router-link>
        <router-link
          to="/projects"
          class="inline-flex items-center rounded-button bg-primary-600 px-4 py-2 font-body text-sm font-medium text-white transition-colors hover:bg-primary-700 hover:text-white"
        >
          Jelajahi Project
        </router-link>
      </div>

      <!-- Tombol Hamburger Mobile -->
      <button
        type="button"
        class="inline-flex items-center justify-center rounded-button border border-neutral-200 p-2 text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-900 md:hidden"
        :aria-expanded="isMenuOpen"
        aria-controls="mobile-nav-menu"
        :aria-label="isMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'"
        @click="toggleMenu"
      >
        <svg
          v-if="!isMenuOpen"
          class="h-6 w-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          stroke-width="2"
          aria-hidden="true"
        >
          <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
        <svg
          v-else
          class="h-6 w-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          stroke-width="2"
          aria-hidden="true"
        >
          <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>

    <!-- Drawer Navigasi Mobile -->
    <div
      v-show="isMenuOpen"
      id="mobile-nav-menu"
      class="border-t border-neutral-200 bg-white px-4 pb-4 pt-3 shadow-sm md:hidden"
    >
      <nav aria-label="Navigasi mobile" class="flex flex-col gap-1">
        <router-link
          v-for="link in navLinks"
          :key="`mobile-${link.path}`"
          :to="link.path"
          :aria-current="isActiveRoute(link.path) ? 'page' : undefined"
          class="rounded-button px-3.5 py-2.5 font-body text-sm transition-colors"
          :class="
            isActiveRoute(link.path)
              ? 'bg-primary-50 font-semibold text-primary-700'
              : 'font-medium text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
          "
          @click="closeMenu"
        >
          {{ link.name }}
        </router-link>

        <router-link
          v-if="authStore.isAuthenticated"
          to="/developer"
          class="mt-1 inline-flex items-center justify-center rounded-button border border-secondary-400 bg-secondary-100 px-4 py-2.5 font-body text-sm font-semibold text-neutral-900 transition-colors hover:bg-secondary-200"
          @click="closeMenu"
        >
          Edit Profil Saya
        </router-link>

        <router-link
          to="/projects"
          class="mt-2 inline-flex items-center justify-center rounded-button bg-primary-600 px-4 py-2.5 font-body text-sm font-medium text-white transition-colors hover:bg-primary-700 hover:text-white"
          @click="closeMenu"
        >
          Jelajahi Project
        </router-link>
      </nav>
    </div>
  </header>
</template>
