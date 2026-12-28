<script setup>
// 404 Not Found Page
</script>

<template>
  <section class="not-found-view mx-auto max-w-lg py-12 text-center">
    <div class="studio-card overflow-hidden p-8 md:p-10">
      <div class="mx-auto mb-5 inline-flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-50 to-secondary-50 text-primary-700 ring-1 ring-primary-200">
        <span class="font-heading text-3xl font-extrabold">404</span>
      </div>
      <h1 class="font-heading text-2xl font-extrabold text-neutral-900 md:text-3xl">
        Halaman Tidak Ditemukan
      </h1>
      <p class="mt-2 font-body text-sm leading-relaxed text-neutral-600 md:text-base">
        Maaf, tautan atau halaman yang Anda cari tidak tersedia di portofolio ini.
      </p>
      <div class="mt-6 flex flex-wrap items-center justify-center gap-3">
        <router-link
          to="/"
          class="inline-flex items-center justify-center rounded-button bg-primary-600 px-5 py-2.5 font-body text-sm font-semibold text-white shadow-sm shadow-primary-600/20 transition-colors hover:bg-primary-700 hover:text-white"
        >
          Kembali ke Beranda
        </router-link>
        <router-link
          to="/projects"
          class="inline-flex items-center justify-center rounded-button border border-neutral-200 bg-white px-5 py-2.5 font-body text-sm font-semibold text-neutral-700 transition-colors hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700"
        >
          Lihat Project
        </router-link>
      </div>
    </div>
  </section>
</template>
