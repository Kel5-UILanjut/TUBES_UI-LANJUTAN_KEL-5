<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import BaseButton from '@/components/BaseButton.vue'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const email = ref('')
const password = ref('')
const rememberMe = ref(true)
const showPassword = ref(false)
const localError = ref('')

async function handleSubmit() {
  localError.value = ''

  if (!email.value.trim()) {
    localError.value = 'Email anggota wajib diisi.'
    return
  }
  if (!password.value) {
    localError.value = 'Password wajib diisi.'
    return
  }

  const member = await authStore.login(email.value, password.value, {
    rememberMe: rememberMe.value,
  })
  if (member) {
    const redirectTarget =
      typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/')
        ? route.query.redirect
        : '/developer'
    await router.push(redirectTarget)
  }
}
</script>

<template>
  <section class="member-login-view mx-auto max-w-md py-6" aria-labelledby="login-heading">
    <div class="studio-card overflow-hidden">
      <div class="studio-hero-banner px-6 py-6 text-white md:px-8">
        <span class="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-0.5 font-body text-xs font-semibold text-secondary-200">
          <span class="h-1.5 w-1.5 rounded-full bg-secondary-400" aria-hidden="true" />
          <span>Developer Portal</span>
        </span>
        <h1
          id="login-heading"
          class="mt-3 font-heading text-2xl font-extrabold text-white"
        >
          Login Anggota Tim
        </h1>
        <p class="mt-1.5 font-body text-sm text-neutral-300">
          Masuk menggunakan email dan password masing-masing untuk mengelola profil Anda sendiri
          (keahlian, tentang, serta tautan GitHub &amp; LinkedIn).
        </p>
      </div>

      <div class="p-6 md:p-8">
        <!-- Alert Error -->
        <div
          v-if="localError || authStore.error"
          role="alert"
          class="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 font-body text-sm text-status-error"
        >
          {{ localError || authStore.error }}
        </div>

        <form class="space-y-4" novalidate @submit.prevent="handleSubmit">
          <div>
            <label
              for="login-email"
              class="mb-1.5 block font-body text-sm font-medium text-neutral-800"
            >
              Email Anggota
            </label>
            <input
              id="login-email"
              v-model="email"
              type="email"
              autocomplete="email"
              placeholder="nama@email.com"
              required
              class="w-full rounded-input border border-neutral-300 bg-neutral-50/70 px-3.5 py-2.5 font-body text-sm text-neutral-900 placeholder:text-neutral-400 transition-colors focus:border-primary-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary-500/15"
            />
          </div>

          <div>
            <label
              for="login-password"
              class="mb-1.5 block font-body text-sm font-medium text-neutral-800"
            >
              Password
            </label>
            <div class="relative">
              <input
                id="login-password"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="current-password"
                placeholder="Masukkan password Anda"
                required
                class="w-full rounded-input border border-neutral-300 bg-neutral-50/70 px-3.5 py-2.5 pr-24 font-body text-sm text-neutral-900 placeholder:text-neutral-400 transition-colors focus:border-primary-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary-500/15"
              />
              <button
                type="button"
                class="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-badge px-2 py-1 font-body text-xs font-medium text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
                @click="showPassword = !showPassword"
              >
                {{ showPassword ? 'Sembunyikan' : 'Tampilkan' }}
              </button>
            </div>
          </div>

          <div class="flex items-center justify-between">
            <label class="inline-flex cursor-pointer items-center gap-2 font-body text-sm text-neutral-700">
              <input
                v-model="rememberMe"
                type="checkbox"
                class="h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
              />
              <span>Ingat sesi login saya</span>
            </label>
          </div>

          <BaseButton
            type="submit"
            variant="primary"
            size="md"
            :loading="authStore.isLoading"
            class="w-full"
          >
            Masuk ke Profil Developer
          </BaseButton>
        </form>

        <div class="mt-6 border-t border-neutral-100 pt-4 text-center">
          <router-link
            to="/about"
            class="font-body text-sm font-medium text-primary-600 hover:text-primary-700 hover:underline"
          >
            &larr; Kembali ke About Team
          </router-link>
        </div>
      </div>
    </div>
  </section>
</template>
