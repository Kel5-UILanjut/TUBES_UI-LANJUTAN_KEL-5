<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useMembersStore } from '@/stores/members'
import BaseButton from '@/components/BaseButton.vue'
import StateMessage from '@/components/StateMessage.vue'

const router = useRouter()
const authStore = useAuthStore()
const membersStore = useMembersStore()

const memberId = computed(() => authStore.currentMemberId)
const member = computed(() => authStore.currentMember)

const form = reactive({
  bio: '',
  skills: [],
  github: '',
  linkedin: '',
})

const newSkill = ref('')
const skillError = ref('')
const editingSkillIndex = ref(-1)
const editingSkillValue = ref('')

const validationError = ref('')
const saveSuccessMessage = ref('')
const avatarError = ref(false)

const initials = computed(() => {
  const name = member.value?.name?.trim() || 'TM'
  const parts = name.split(/\s+/).filter(Boolean)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
})

function syncFormFromMember(data) {
  if (!data) return
  form.bio = data.bio || ''
  form.skills = Array.isArray(data.skills) ? [...data.skills] : []
  form.github = data.github || ''
  form.linkedin = data.linkedin || ''
  editingSkillIndex.value = -1
  editingSkillValue.value = ''
  skillError.value = ''
  validationError.value = ''
}

async function loadProfile(force = false) {
  if (!memberId.value) return
  avatarError.value = false
  saveSuccessMessage.value = ''
  const loaded = await membersStore.fetchById(memberId.value, { force })
  if (loaded) {
    syncFormFromMember(loaded)
  }
}

function addSkill() {
  skillError.value = ''
  saveSuccessMessage.value = ''
  const candidate = newSkill.value.trim()
  if (!candidate) {
    skillError.value = 'Nama keahlian tidak boleh kosong.'
    return
  }
  const duplicate = form.skills.some((s) => s.toLowerCase() === candidate.toLowerCase())
  if (duplicate) {
    skillError.value = `Keahlian "${candidate}" sudah ada di daftar.`
    return
  }
  form.skills.push(candidate)
  newSkill.value = ''
}

function startEditSkill(index) {
  skillError.value = ''
  editingSkillIndex.value = index
  editingSkillValue.value = form.skills[index] || ''
}

function cancelEditSkill() {
  editingSkillIndex.value = -1
  editingSkillValue.value = ''
  skillError.value = ''
}

function saveEditedSkill(index) {
  skillError.value = ''
  saveSuccessMessage.value = ''
  const updated = editingSkillValue.value.trim()
  if (!updated) {
    skillError.value = 'Nama keahlian tidak boleh kosong.'
    return
  }
  const duplicate = form.skills.some(
    (s, i) => i !== index && s.toLowerCase() === updated.toLowerCase()
  )
  if (duplicate) {
    skillError.value = `Keahlian "${updated}" sudah ada di daftar.`
    return
  }
  form.skills.splice(index, 1, updated)
  cancelEditSkill()
}

function removeSkill(index) {
  skillError.value = ''
  saveSuccessMessage.value = ''
  if (editingSkillIndex.value === index) {
    cancelEditSkill()
  }
  form.skills.splice(index, 1)
}

function isValidHttpUrl(value) {
  if (!value) return true
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

async function handleSave() {
  validationError.value = ''
  saveSuccessMessage.value = ''
  skillError.value = ''

  if (editingSkillIndex.value !== -1) {
    saveEditedSkill(editingSkillIndex.value)
    if (skillError.value) return
  }

  if (!form.bio.trim()) {
    validationError.value = 'Bagian Tentang (bio) wajib diisi.'
    return
  }

  if (form.skills.length === 0) {
    validationError.value = 'Minimal harus ada 1 keahlian (skill).'
    return
  }

  const githubTrimmed = form.github.trim()
  const linkedinTrimmed = form.linkedin.trim()

  if (!isValidHttpUrl(githubTrimmed)) {
    validationError.value = 'URL GitHub tidak valid (harus diawali http:// atau https://).'
    return
  }

  if (!isValidHttpUrl(linkedinTrimmed)) {
    validationError.value = 'URL LinkedIn tidak valid (harus diawali http:// atau https://).'
    return
  }

  const updated = await membersStore.updateProfile(memberId.value, {
    bio: form.bio.trim(),
    skills: [...form.skills],
    github: githubTrimmed,
    linkedin: linkedinTrimmed,
  })

  if (updated) {
    syncFormFromMember(updated)
    saveSuccessMessage.value =
      'Perubahan profil berhasil disimpan dan langsung diperbarui di halaman publik.'
  }
}

function handleReset() {
  saveSuccessMessage.value = ''
  if (member.value) {
    syncFormFromMember(member.value)
  }
}

async function handleLogout() {
  authStore.logout()
  await router.push('/loginmembers')
}

onMounted(() => {
  loadProfile(false)
})

watch(member, (val) => {
  if (val && form.bio === '' && form.skills.length === 0) {
    syncFormFromMember(val)
  }
})
</script>

<template>
  <section class="developer-profile-view space-y-6" aria-labelledby="dev-heading">
    <!-- Header Bar -->
    <header class="studio-hero-banner relative overflow-hidden rounded-3xl p-6 text-white shadow-xl shadow-primary-950/15 md:p-8">
      <div class="relative z-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div class="flex items-center gap-4">
          <div
            class="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-white/25 bg-white/10"
          >
            <img
              v-if="member?.avatar && !avatarError"
              :src="member.avatar"
              :alt="`Avatar ${member.name}`"
              class="h-full w-full object-cover"
              @error="avatarError = true"
            />
            <span v-else class="font-heading text-lg font-bold text-white">
              {{ initials }}
            </span>
          </div>

          <div class="min-w-0">
            <span class="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 font-body text-xs font-semibold text-secondary-200">
              Developer Workspace
            </span>
            <h1 id="dev-heading" class="mt-1.5 font-heading text-xl font-extrabold text-white md:text-2xl">
              Edit Profil: {{ member?.name || 'Memuat...' }}
            </h1>
            <p class="font-body text-sm text-neutral-300">
              {{ member?.email || '' }}
              <span v-if="member?.role"> &bull; {{ member.role }}</span>
            </p>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <router-link
            v-if="memberId"
            :to="`/about/${memberId}`"
            class="inline-flex items-center justify-center rounded-button border border-white/25 bg-white/10 px-4 py-2 font-body text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20 hover:text-white"
          >
            Lihat Profil Publik
          </router-link>
          <button
            type="button"
            class="inline-flex items-center justify-center rounded-button border border-red-400/40 bg-red-500/20 px-4 py-2 font-body text-sm font-semibold text-red-100 transition-colors hover:bg-red-500/35"
            @click="handleLogout"
          >
            Logout
          </button>
        </div>
      </div>
    </header>

    <!-- Loading / Error State -->
    <StateMessage
      v-if="membersStore.isDetailLoading && !member"
      type="loading"
      title="Memuat Profil Developer"
      message="Sedang mengambil data profil Anda dari server..."
    />

    <StateMessage
      v-else-if="membersStore.hasDetailError && !member"
      type="error"
      title="Gagal Memuat Profil"
      :message="membersStore.detailError || 'Terjadi kendala saat mengambil profil Anda.'"
      @retry="loadProfile(true)"
    />

    <!-- Form Editor Profil -->
    <form
      v-else
      class="space-y-6"
      novalidate
      @submit.prevent="handleSave"
    >
      <!-- Feedback Sukses / Error -->
      <div
        v-if="saveSuccessMessage"
        role="status"
        class="rounded-button border border-emerald-200 bg-emerald-50 px-4 py-3 font-body text-sm font-medium text-status-success"
      >
        {{ saveSuccessMessage }}
      </div>

      <div
        v-if="validationError || membersStore.updateError"
        role="alert"
        class="rounded-button border border-red-200 bg-red-50 px-4 py-3 font-body text-sm text-status-error"
      >
        {{ validationError || membersStore.updateError }}
      </div>

      <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <!-- Kolom Utama: Tentang & Skills CRUD -->
        <div class="space-y-6 lg:col-span-2">
          <!-- Tentang (Bio) -->
          <div class="rounded-card border border-neutral-200 bg-white p-6 shadow-sm">
            <div class="flex items-center justify-between gap-2">
              <label
                for="dev-bio"
                class="font-heading text-lg font-semibold text-neutral-900"
              >
                Tentang (Bio Lengkap)
              </label>
              <span class="font-body text-xs text-neutral-500">
                {{ form.bio.length }} karakter
              </span>
            </div>
            <textarea
              id="dev-bio"
              v-model="form.bio"
              rows="5"
              placeholder="Tuliskan deskripsi singkat tentang latar belakang dan fokus peran Anda..."
              class="mt-3 w-full rounded-input border border-neutral-300 bg-white px-3.5 py-2.5 font-body text-sm leading-relaxed text-neutral-900 placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            />
          </div>

          <!-- CRUD Daftar Keahlian (Skills) -->
          <div class="rounded-card border border-neutral-200 bg-white p-6 shadow-sm">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h2 class="font-heading text-lg font-semibold text-neutral-900">
                Kelola Daftar Keahlian (Skills)
              </h2>
              <span class="font-body text-xs text-neutral-500">
                Total: {{ form.skills.length }} skill
              </span>
            </div>

            <!-- Tambah Skill (Create) -->
            <div class="mt-4 flex flex-col gap-2 sm:flex-row">
              <input
                v-model="newSkill"
                type="text"
                placeholder="Contoh: TypeScript, Docker, Figma..."
                aria-label="Tambah keahlian baru"
                class="flex-1 rounded-input border border-neutral-300 bg-white px-3.5 py-2 font-body text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                @keydown.enter.prevent="addSkill"
              />
              <BaseButton type="button" variant="secondary" size="sm" @click="addSkill">
                + Tambah Skill
              </BaseButton>
            </div>

            <p v-if="skillError" class="mt-2 font-body text-xs text-status-error">
              {{ skillError }}
            </p>

            <!-- Daftar Skill (Read / Update / Delete) -->
            <ul
              v-if="form.skills.length > 0"
              class="mt-4 divide-y divide-neutral-100 rounded-button border border-neutral-200"
            >
              <li
                v-for="(skill, index) in form.skills"
                :key="`${skill}-${index}`"
                class="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5"
              >
                <template v-if="editingSkillIndex === index">
                  <input
                    v-model="editingSkillValue"
                    type="text"
                    aria-label="Edit nama skill"
                    class="min-w-0 flex-1 rounded-input border border-primary-400 px-2.5 py-1 font-body text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                    @keydown.enter.prevent="saveEditedSkill(index)"
                    @keydown.esc.prevent="cancelEditSkill"
                  />
                  <div class="flex items-center gap-1.5">
                    <button
                      type="button"
                      class="rounded-badge bg-primary-600 px-2.5 py-1 font-body text-xs font-medium text-white hover:bg-primary-700"
                      @click="saveEditedSkill(index)"
                    >
                      Simpan
                    </button>
                    <button
                      type="button"
                      class="rounded-badge border border-neutral-200 px-2.5 py-1 font-body text-xs font-medium text-neutral-600 hover:bg-neutral-100"
                      @click="cancelEditSkill"
                    >
                      Batal
                    </button>
                  </div>
                </template>

                <template v-else>
                  <span class="font-body text-sm font-medium text-neutral-800">
                    {{ skill }}
                  </span>
                  <div class="flex items-center gap-1.5">
                    <button
                      type="button"
                      class="rounded-badge border border-neutral-200 px-2.5 py-1 font-body text-xs font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700"
                      @click="startEditSkill(index)"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      class="rounded-badge border border-red-200 px-2.5 py-1 font-body text-xs font-medium text-status-error transition-colors hover:bg-red-50"
                      @click="removeSkill(index)"
                    >
                      Hapus
                    </button>
                  </div>
                </template>
              </li>
            </ul>

            <p v-else class="mt-4 font-body text-sm text-neutral-500">
              Belum ada keahlian. Tambahkan minimal 1 keahlian di atas.
            </p>
          </div>
        </div>

        <!-- Kolom Kanan: Tautan Sosial & Simpan -->
        <aside class="space-y-6">
          <div class="rounded-card border border-neutral-200 bg-white p-6 shadow-sm space-y-4">
            <h2 class="font-heading text-lg font-semibold text-neutral-900">
              Tautan Profil Eksternal
            </h2>

            <div>
              <label
                for="dev-github"
                class="mb-1.5 block font-body text-sm font-medium text-neutral-800"
              >
                URL GitHub
              </label>
              <input
                id="dev-github"
                v-model="form.github"
                type="url"
                placeholder="https://github.com/username"
                class="w-full rounded-input border border-neutral-300 bg-white px-3.5 py-2 font-body text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              />
            </div>

            <div>
              <label
                for="dev-linkedin"
                class="mb-1.5 block font-body text-sm font-medium text-neutral-800"
              >
                URL LinkedIn
              </label>
              <input
                id="dev-linkedin"
                v-model="form.linkedin"
                type="url"
                placeholder="https://www.linkedin.com/in/username/"
                class="w-full rounded-input border border-neutral-300 bg-white px-3.5 py-2 font-body text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              />
            </div>

            <div class="flex flex-col gap-2.5 border-t border-neutral-100 pt-4">
              <BaseButton
                type="submit"
                variant="primary"
                size="md"
                :loading="membersStore.isUpdating"
                class="w-full"
              >
                Simpan Perubahan
              </BaseButton>
              <BaseButton
                type="button"
                variant="ghost"
                size="sm"
                :disabled="membersStore.isUpdating"
                class="w-full"
                @click="handleReset"
              >
                Reset Perubahan
              </BaseButton>
            </div>
          </div>
        </aside>
      </div>
    </form>
  </section>
</template>
