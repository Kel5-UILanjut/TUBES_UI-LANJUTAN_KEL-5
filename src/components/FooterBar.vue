<script setup>
const currentYear = new Date().getFullYear()

const quickLinks = [
  { name: 'Home', path: '/' },
  { name: 'About Team', path: '/about' },
  { name: 'Project Showcase', path: '/projects' },
  { name: 'Contact', path: '/contact' },
]

const contactLinks = [
  {
    label: 'Email Tim',
    text: 'kelompok5.uilanjut@gmail.com',
    href: 'mailto:kelompok5.uilanjut@gmail.com',
    external: false,
  },
  {
    label: 'GitHub Repository',
    text: 'github.com/Kel5-UILanjut',
    href: 'https://github.com/Kel5-UILanjut/TUBES_UI-LANJUTAN_KEL-5',
    external: true,
  },
]
</script>

<template>
  <footer class="border-t border-neutral-200 bg-white">
    <div class="content-wrapper py-10">
      <div class="grid grid-cols-1 gap-8 md:grid-cols-3">
        <!-- Identitas Tim -->
        <div>
          <router-link
            to="/"
            class="inline-flex items-center gap-2 font-heading text-lg font-bold text-primary-600"
          >
            <span
              class="inline-flex h-7 w-7 items-center justify-center rounded-button bg-primary-600 font-heading text-xs font-extrabold text-white"
              aria-hidden="true"
            >
              K5
            </span>
            <span>&lt;TeamPortfolio /&gt;</span>
          </router-link>
          <p class="mt-3 max-w-xs font-body text-sm leading-relaxed text-neutral-600">
            Portofolio resmi Kelompok 5 mata kuliah UI Lanjut yang menampilkan profil anggota,
            karya unggulan, serta kolaborasi lintas keahlian.
          </p>
        </div>

        <!-- Navigasi Cepat -->
        <div>
          <h2 class="font-heading text-sm font-semibold uppercase tracking-wider text-neutral-900">
            Navigasi
          </h2>
          <ul class="mt-3 space-y-2">
            <li v-for="link in quickLinks" :key="link.path">
              <router-link
                :to="link.path"
                class="font-body text-sm text-neutral-600 transition-colors hover:text-primary-600"
              >
                {{ link.name }}
              </router-link>
            </li>
          </ul>
        </div>

        <!-- Tautan Kontak -->
        <div>
          <h2 class="font-heading text-sm font-semibold uppercase tracking-wider text-neutral-900">
            Kontak Tim
          </h2>
          <ul class="mt-3 space-y-2">
            <li v-for="item in contactLinks" :key="item.href">
              <a
                :href="item.href"
                :target="item.external ? '_blank' : undefined"
                :rel="item.external ? 'noopener noreferrer' : undefined"
                class="inline-flex flex-col font-body text-sm text-neutral-600 transition-colors hover:text-primary-600"
              >
                <span class="text-xs font-medium text-neutral-500">{{ item.label }}</span>
                <span class="font-medium text-neutral-800 hover:text-primary-600">
                  {{ item.text }}
                </span>
              </a>
            </li>
            <li class="pt-1">
              <router-link
                to="/contact"
                class="inline-flex items-center gap-1.5 font-body text-sm font-semibold text-primary-600 hover:text-primary-700"
              >
                <span>Kirim Pesan via Form Contact</span>
                <span aria-hidden="true">&rarr;</span>
              </router-link>
            </li>
          </ul>
        </div>
      </div>

      <hr class="divider my-6" />

      <div
        class="flex flex-col items-center justify-between gap-2 text-center font-body text-xs text-neutral-500 sm:flex-row sm:text-left"
      >
        <p>&copy; {{ currentYear }} Team Portfolio Kelompok 5 &mdash; Tugas Besar UI Lanjut.</p>
        <p>Dibangun dengan Vue 3, Tailwind CSS, Pinia, dan Selenium WebDriver.</p>
      </div>
    </div>
  </footer>
</template>
