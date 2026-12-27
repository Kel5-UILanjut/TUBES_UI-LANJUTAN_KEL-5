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
  <header class="sticky top-0 z-50 border-b border-neutral-200/80 bg-white/85 backdrop-blur-xl shadow-[0_1px_16px_rgba(15,23,42,0.05)]">
    <div class="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
      <!-- Brand Logo -->
      <router-link
        to="/"
        class="group inline-flex shrink-0 items-center gap-2.5 font-heading text-base font-extrabold tracking-tight text-neutral-900 transition-colors hover:text-primary-600 sm:text-lg"
        @click="closeMenu"
      >
        <span
          class="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary-600 to-primary-800 font-heading text-xs font-extrabold tracking-wider text-white shadow-sm shadow-primary-600/30 transition-transform duration-200 group-hover:scale-105"
          aria-hidden="true"
        >
          K5
        </span>
        <span class="truncate">Kelompok 5</span>
      </router-link>

      <!-- Navigasi & CTA Desktop (Rapi Rata Kanan Sejajar Konten) -->
      <div class="hidden items-center gap-4 md:flex">
        <nav aria-label="Navigasi utama" class="flex items-center gap-1">
          <router-link
            v-for="link in navLinks"
            :key="link.path"
            :to="link.path"
            :aria-current="isActiveRoute(link.path) ? 'page' : undefined"
            class="rounded-button px-3.5 py-2 font-body text-sm transition-all duration-150"
            :class="
              isActiveRoute(link.path)
                ? 'bg-primary-50 font-semibold text-primary-700 ring-1 ring-primary-200/80'
                : 'font-medium text-neutral-600 hover:bg-neutral-100/80 hover:text-neutral-900'
            "
          >
            {{ link.name }}
          </router-link>
        </nav>

        <template v-if="authStore.isAuthenticated">
          <span class="h-5 w-px bg-neutral-200" aria-hidden="true" />
          <router-link
            to="/developer"
            class="inline-flex items-center gap-1.5 rounded-button border border-secondary-300 bg-secondary-50 px-3.5 py-2 font-body text-xs font-semibold text-neutral-900 transition-colors hover:bg-secondary-100"
          >
            <span class="h-1.5 w-1.5 rounded-full bg-secondary-500" aria-hidden="true" />
            <span>Edit Profil Saya</span>
          </router-link>
        </template>
      </div>

      <!-- Tombol Hamburger Mobile -->
      <button
        type="button"
        class="inline-flex items-center justify-center rounded-button border border-neutral-200 bg-white p-2 text-neutral-700 shadow-xs transition-colors hover:bg-neutral-100 hover:text-neutral-900 md:hidden"
        :aria-expanded="isMenuOpen"
        aria-controls="mobile-nav-menu"
        :aria-label="isMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'"
        @click="toggleMenu"
      >
        <svg
          v-if="!isMenuOpen"
          class="h-5 w-5"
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
          class="h-5 w-5"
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
      class="border-t border-neutral-200 bg-white/95 px-4 pb-4 pt-3 shadow-md backdrop-blur-lg md:hidden"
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
              ? 'bg-primary-50 font-semibold text-primary-700 ring-1 ring-primary-200/80'
              : 'font-medium text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
          "
          @click="closeMenu"
        >
          {{ link.name }}
        </router-link>
        <router-link
          v-if="authStore.isAuthenticated"
          to="/developer"
          class="mt-1 rounded-button border border-secondary-300 bg-secondary-50 px-3.5 py-2.5 font-body text-sm font-semibold text-neutral-900"
          @click="closeMenu"
        >
          Edit Profil Saya
        </router-link>
      </nav>
    </div>
  </header>
</template>
