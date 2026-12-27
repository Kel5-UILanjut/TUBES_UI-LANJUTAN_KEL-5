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
  <footer class="border-t-4 border-primary-600 bg-neutral-900 text-neutral-300">
    <div class="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
      <div class="grid grid-cols-1 gap-8 md:grid-cols-12">
        <!-- Identitas Tim -->
        <div class="md:col-span-5">
          <router-link
            to="/"
            class="inline-flex items-center gap-2.5 font-heading text-lg font-bold text-white transition-colors hover:text-primary-300"
          >
            <span
              class="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 font-heading text-xs font-extrabold text-white shadow-sm"
              aria-hidden="true"
            >
              K5
            </span>
            <span>Kelompok 5</span>
          </router-link>
          <p class="mt-3 max-w-sm font-body text-sm leading-relaxed text-neutral-400">
            Portofolio resmi Kelompok 5 mata kuliah UI Lanjut yang menampilkan profil anggota,
            karya unggulan, serta kolaborasi lintas keahlian Programming, IT Governance, dan UI/UX.
          </p>
          <div class="mt-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 font-body text-xs text-neutral-300">
            <span class="h-2 w-2 rounded-full bg-secondary-400" aria-hidden="true" />
            <span>5 Anggota &bull; 3 Skema Keahlian</span>
          </div>
        </div>

        <!-- Navigasi Cepat -->
        <div class="md:col-span-3">
          <h2 class="font-heading text-xs font-bold uppercase tracking-widest text-neutral-400">
            Navigasi
          </h2>
          <ul class="mt-4 space-y-2.5">
            <li v-for="link in quickLinks" :key="link.path">
              <router-link
                :to="link.path"
                class="font-body text-sm text-neutral-300 transition-colors hover:text-white"
              >
                {{ link.name }}
              </router-link>
            </li>
          </ul>
        </div>

        <!-- Tautan Kontak -->
        <div class="md:col-span-4">
          <h2 class="font-heading text-xs font-bold uppercase tracking-widest text-neutral-400">
            Kontak Tim
          </h2>
          <ul class="mt-4 space-y-3">
            <li v-for="item in contactLinks" :key="item.href">
              <a
                :href="item.href"
                :target="item.external ? '_blank' : undefined"
                :rel="item.external ? 'noopener noreferrer' : undefined"
                class="group flex flex-col rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 font-body text-sm transition-colors hover:border-primary-400/50 hover:bg-white/10"
              >
                <span class="text-[11px] font-medium uppercase tracking-wide text-neutral-400">
                  {{ item.label }}
                </span>
                <span class="mt-0.5 font-medium text-white group-hover:text-primary-200">
                  {{ item.text }}
                </span>
              </a>
            </li>
            <li class="pt-1">
              <router-link
                to="/contact"
                class="inline-flex items-center gap-1.5 font-body text-sm font-semibold text-primary-300 transition-colors hover:text-white"
              >
                <span>Kirim Pesan via Form Contact</span>
                <span aria-hidden="true">&rarr;</span>
              </router-link>
            </li>
          </ul>
        </div>
      </div>

      <hr class="my-8 border-t border-white/10" />

      <div
        class="flex flex-col items-center justify-between gap-2 text-center font-body text-xs text-neutral-400 sm:flex-row sm:text-left"
      >
        <p>&copy; {{ currentYear }} Kelompok 5 - Tugas Besar UI Lanjut.</p>
        <p>Dibangun dengan Vue 3, Tailwind CSS, Pinia, dan Selenium WebDriver.</p>
      </div>
    </div>
  </footer>
</template>
