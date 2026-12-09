<script setup>
import { reactive, ref } from 'vue'
import BaseButton from '@/components/BaseButton.vue'
import { MIN_MESSAGE_LENGTH, validateContact } from '@/utils/validateContact'

const emit = defineEmits(['submitted'])

const SIMULATED_DELAY_MS = 450

const form = reactive({
  name: '',
  email: '',
  message: '',
})

const errors = reactive({
  name: '',
  email: '',
  message: '',
})

const touched = reactive({
  name: false,
  email: false,
  message: false,
})

const isSubmitting = ref(false)
const submitSuccess = ref(false)
const lastSubmittedName = ref('')

function syncFieldError(field) {
  const result = validateContact(form)
  errors[field] = result.errors[field] || ''
}

function handleBlur(field) {
  touched[field] = true
  syncFieldError(field)
}

function handleInput(field) {
  if (submitSuccess.value) {
    submitSuccess.value = false
  }
  if (touched[field] || errors[field]) {
    syncFieldError(field)
  }
}

function applyAllErrors(validationErrors) {
  errors.name = validationErrors.name || ''
  errors.email = validationErrors.email || ''
  errors.message = validationErrors.message || ''
}

async function handleSubmit() {
  if (isSubmitting.value) return

  submitSuccess.value = false
  touched.name = true
  touched.email = true
  touched.message = true

  const validation = validateContact(form)
  applyAllErrors(validation.errors)

  if (!validation.isValid) {
    return
  }

  isSubmitting.value = true

  const payload = {
    name: form.name.trim(),
    email: form.email.trim(),
    message: form.message.trim(),
  }

  try {
    // Simulasi pengiriman pesan tanpa membuat resource MockAPI baru (sesuai PRD W3-ALDINDA-01)
    await new Promise((resolve) => setTimeout(resolve, SIMULATED_DELAY_MS))

    lastSubmittedName.value = payload.name
    submitSuccess.value = true
    emit('submitted', payload)

    form.name = ''
    form.email = ''
    form.message = ''
    touched.name = false
    touched.email = false
    touched.message = false
    applyAllErrors({})
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="rounded-card border border-neutral-200 bg-white p-6 shadow-sm md:p-8">
    <div class="mb-6">
      <h2 class="font-heading text-xl font-semibold text-neutral-900">
        Kirim Pesan
      </h2>
      <p class="mt-1 font-body text-sm text-neutral-600">
        Isi formulir di bawah ini untuk menghubungi tim atau berdiskusi mengenai kolaborasi.
      </p>
    </div>

    <!-- Feedback Sukses -->
    <div
      v-if="submitSuccess"
      role="status"
      aria-live="polite"
      class="mb-6 flex items-start gap-3 rounded-card border border-green-200 bg-green-50 p-4 text-status-success"
    >
      <svg
        class="mt-0.5 h-5 w-5 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        aria-hidden="true"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
        />
      </svg>
      <div class="font-body text-sm">
        <p class="font-semibold">Pesan berhasil dikirim!</p>
        <p class="mt-0.5 text-neutral-700">
          Terima kasih{{ lastSubmittedName ? `, ${lastSubmittedName}` : '' }}. Pesan Anda telah kami
          terima dan akan segera ditindaklanjuti oleh tim.
        </p>
      </div>
    </div>

    <form novalidate class="space-y-5" @submit.prevent="handleSubmit">
      <!-- Field Nama -->
      <div>
        <label
          for="contact-name"
          class="mb-1.5 block font-body text-sm font-medium text-neutral-900"
        >
          Nama Lengkap <span class="text-status-error" aria-hidden="true">*</span>
        </label>
        <input
          id="contact-name"
          v-model="form.name"
          type="text"
          name="name"
          autocomplete="name"
          placeholder="Masukkan nama lengkap Anda"
          :disabled="isSubmitting"
          :aria-invalid="Boolean(errors.name)"
          :aria-describedby="errors.name ? 'contact-name-error' : undefined"
          class="w-full rounded-input border bg-white px-3.5 py-2.5 font-body text-sm text-neutral-900 placeholder:text-neutral-400 transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-neutral-100"
          :class="
            errors.name
              ? 'border-status-error focus:border-status-error focus:ring-red-500/20'
              : 'border-neutral-300 focus:border-primary-500 focus:ring-primary-500/20'
          "
          @blur="handleBlur('name')"
          @input="handleInput('name')"
        />
        <p
          v-if="errors.name"
          id="contact-name-error"
          role="alert"
          class="mt-1.5 font-body text-xs font-medium text-status-error"
        >
          {{ errors.name }}
        </p>
      </div>

      <!-- Field Email -->
      <div>
        <label
          for="contact-email"
          class="mb-1.5 block font-body text-sm font-medium text-neutral-900"
        >
          Alamat Email <span class="text-status-error" aria-hidden="true">*</span>
        </label>
        <input
          id="contact-email"
          v-model="form.email"
          type="email"
          name="email"
          autocomplete="email"
          placeholder="nama@email.com"
          :disabled="isSubmitting"
          :aria-invalid="Boolean(errors.email)"
          :aria-describedby="errors.email ? 'contact-email-error' : undefined"
          class="w-full rounded-input border bg-white px-3.5 py-2.5 font-body text-sm text-neutral-900 placeholder:text-neutral-400 transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-neutral-100"
          :class="
            errors.email
              ? 'border-status-error focus:border-status-error focus:ring-red-500/20'
              : 'border-neutral-300 focus:border-primary-500 focus:ring-primary-500/20'
          "
          @blur="handleBlur('email')"
          @input="handleInput('email')"
        />
        <p
          v-if="errors.email"
          id="contact-email-error"
          role="alert"
          class="mt-1.5 font-body text-xs font-medium text-status-error"
        >
          {{ errors.email }}
        </p>
      </div>

      <!-- Field Pesan -->
      <div>
        <div class="mb-1.5 flex items-center justify-between gap-2">
          <label
            for="contact-message"
            class="block font-body text-sm font-medium text-neutral-900"
          >
            Pesan <span class="text-status-error" aria-hidden="true">*</span>
          </label>
          <span class="font-body text-xs text-neutral-500">
            {{ form.message.trim().length }} / min {{ MIN_MESSAGE_LENGTH }} karakter
          </span>
        </div>
        <textarea
          id="contact-message"
          v-model="form.message"
          name="message"
          rows="4"
          placeholder="Tuliskan pesan, pertanyaan, atau ajakan kolaborasi Anda..."
          :disabled="isSubmitting"
          :aria-invalid="Boolean(errors.message)"
          :aria-describedby="errors.message ? 'contact-message-error' : undefined"
          class="w-full resize-y rounded-input border bg-white px-3.5 py-2.5 font-body text-sm text-neutral-900 placeholder:text-neutral-400 transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-neutral-100"
          :class="
            errors.message
              ? 'border-status-error focus:border-status-error focus:ring-red-500/20'
              : 'border-neutral-300 focus:border-primary-500 focus:ring-primary-500/20'
          "
          @blur="handleBlur('message')"
          @input="handleInput('message')"
        />
        <p
          v-if="errors.message"
          id="contact-message-error"
          role="alert"
          class="mt-1.5 font-body text-xs font-medium text-status-error"
        >
          {{ errors.message }}
        </p>
      </div>

      <!-- Tombol Submit -->
      <div class="pt-1">
        <BaseButton
          type="submit"
          variant="primary"
          size="md"
          :loading="isSubmitting"
          :disabled="isSubmitting"
          class="w-full sm:w-auto"
        >
          {{ isSubmitting ? 'Mengirim Pesan...' : 'Kirim Pesan' }}
        </BaseButton>
      </div>
    </form>
  </div>
</template>
