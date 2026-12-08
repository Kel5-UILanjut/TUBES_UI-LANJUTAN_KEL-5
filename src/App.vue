<script setup>
import { watch } from 'vue'
import { useRoute } from 'vue-router'
import PageBreadcrumb from '@/components/PageBreadcrumb.vue'

const route = useRoute()

// Placeholder navigasi sementara hingga NavBar.vue & FooterBar.vue (W2-FAIZ-01) tersedia.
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
  <div id="app-container" class="min-h-screen flex flex-col bg-gray-50 text-gray-900 font-sans">
    <!-- TODO: Ganti header placeholder dengan <NavBar /> setelah W2-FAIZ-01 ter-merge -->
    <header class="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div class="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <router-link to="/" class="flex items-center gap-2 font-bold text-lg text-blue-600">
          <span>&lt;TeamPortfolio /&gt;</span>
        </router-link>
        <nav aria-label="Navigasi utama" class="flex items-center gap-1 sm:gap-4 text-sm font-medium">
          <router-link
            v-for="link in navLinks"
            :key="link.path"
            :to="link.path"
            class="px-3 py-1.5 rounded-md transition"
            :class="
              isActiveRoute(link.path)
                ? 'bg-blue-50 text-blue-600 font-semibold'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            "
          >
            {{ link.name }}
          </router-link>
        </nav>
      </div>
    </header>

    <main class="flex-grow max-w-6xl w-full mx-auto px-4 py-8">
      <PageBreadcrumb />
      <router-view />
    </main>

    <!-- TODO: Ganti footer placeholder dengan <FooterBar /> setelah W2-FAIZ-01 ter-merge -->
    <footer class="bg-white border-t border-gray-200 py-6 text-center text-sm text-gray-500">
      <div class="max-w-6xl mx-auto px-4">
        <p>&copy; 2026 Team Portfolio - Tugas Besar UI Lanjut. Dikelola oleh Rico &amp; Tim.</p>
      </div>
    </footer>
  </div>
</template>
