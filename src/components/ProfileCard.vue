<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  member: {
    type: Object,
    required: true,
  },
  projectId: {
    type: [String, Number],
    default: '',
  },
})

const MAX_VISIBLE_SKILLS = 5

const SKEMA_BADGE_CLASSES = {
  Programming: 'bg-primary-100 text-primary-900',
  'IT Governance': 'bg-secondary-100 text-neutral-900',
  'UI/UX': 'border border-primary-200 bg-primary-50 text-primary-800',
}

const imageError = ref(false)
const isSkillsExpanded = ref(false)

watch(
  () => props.member?.avatar,
  () => {
    imageError.value = false
  }
)

watch(
  () => props.member?.skills,
  () => {
    isSkillsExpanded.value = false
  }
)

const memberName = computed(() => props.member?.name?.trim() || 'Anggota Tim')
const memberRole = computed(() => props.member?.role?.trim() || 'Anggota')
const memberSkema = computed(() => props.member?.skema?.trim() || '')

const hasAvatar = computed(() => Boolean(props.member?.avatar) && !imageError.value)

const initials = computed(() => {
  const parts = memberName.value.split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'TM'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
})

const SKEMA_BANNER_CLASSES = {
  Programming: 'from-primary-600 via-primary-700 to-neutral-900',
  'IT Governance': 'from-secondary-500 via-secondary-600 to-neutral-900',
  'UI/UX': 'from-indigo-500 via-primary-600 to-slate-900',
}

const skemaBannerClass = computed(
  () => SKEMA_BANNER_CLASSES[memberSkema.value] || 'from-neutral-700 to-neutral-900'
)

const skemaBadgeClass = computed(
  () => SKEMA_BADGE_CLASSES[memberSkema.value] || 'bg-neutral-100 text-neutral-700'
)

const skillsList = computed(() =>
  Array.isArray(props.member?.skills) ? props.member.skills.filter(Boolean) : []
)

const extraSkillsCount = computed(() =>
  Math.max(0, skillsList.value.length - MAX_VISIBLE_SKILLS)
)
const visibleSkills = computed(() =>
  isSkillsExpanded.value ? skillsList.value : skillsList.value.slice(0, MAX_VISIBLE_SKILLS)
)

const hasMemberId = computed(
  () =>
    props.member?.id !== '' &&
    props.member?.id !== null &&
    props.member?.id !== undefined
)

const profileRoute = computed(() => (hasMemberId.value ? `/about/${props.member.id}` : ''))

const hasProjectId = computed(
  () => props.projectId !== '' && props.projectId !== null && props.projectId !== undefined
)

const projectRoute = computed(() => (hasProjectId.value ? `/projects/${props.projectId}` : ''))
</script>

<template>
  <article
    class="studio-card group flex h-full flex-col overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:border-primary-200 hover:shadow-xl hover:shadow-primary-950/[0.07]"
  >
    <!-- Top Accent Banner Strip -->
    <div
      class="relative z-0 h-16 bg-gradient-to-r"
      :class="skemaBannerClass"
      aria-hidden="true"
    />

    <div class="relative z-10 flex flex-1 flex-col px-6 pb-6 pt-0">
      <!-- Avatar Overlapping Header Strip -->
      <div class="relative z-20 -mt-10 mb-3 flex items-end justify-between gap-3">
        <div
          class="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-primary-50 shadow-md"
        >
          <img
            v-if="hasAvatar"
            :src="member.avatar"
            :alt="`Foto profil ${memberName}`"
            class="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
            @error="imageError = true"
          />
          <span
            v-else
            class="font-heading text-xl font-bold text-primary-700"
            :aria-label="`Inisial ${memberName}`"
          >
            {{ initials }}
          </span>
        </div>

        <span
          v-if="memberSkema"
          class="inline-flex items-center rounded-badge px-2.5 py-0.5 font-body text-xs font-semibold shadow-xs"
          :class="skemaBadgeClass"
        >
          {{ memberSkema }}
        </span>
      </div>

      <!-- Nama & Peran -->
      <div class="min-w-0">
        <h3 class="truncate font-heading text-xl font-bold text-neutral-900" :title="memberName">
          {{ memberName }}
        </h3>
        <p class="mt-0.5 font-body text-sm font-semibold text-primary-600">
          {{ memberRole }}
        </p>
      </div>

      <!-- Bio Singkat -->
      <p
        v-if="member?.bio"
        class="mt-3 line-clamp-3 font-body text-sm leading-relaxed text-neutral-600"
      >
        {{ member.bio }}
      </p>

      <!-- Daftar Skills -->
      <div v-if="skillsList.length > 0" class="mt-4">
        <p class="mb-2 font-body text-[11px] font-bold uppercase tracking-wider text-neutral-500">
          Keahlian
        </p>
        <ul class="flex flex-wrap gap-1.5" aria-label="Daftar keahlian anggota">
          <li
            v-for="skill in visibleSkills"
            :key="skill"
            class="rounded-badge border border-neutral-200/80 bg-neutral-50 px-2.5 py-1 font-body text-xs font-medium text-neutral-700"
          >
            {{ skill }}
          </li>
          <li v-if="extraSkillsCount > 0">
            <button
              type="button"
              :aria-expanded="isSkillsExpanded"
              class="cursor-pointer rounded-badge border border-primary-200 bg-primary-50 px-2.5 py-1 font-body text-xs font-semibold text-primary-700 transition-colors hover:bg-primary-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
              @click="isSkillsExpanded = !isSkillsExpanded"
            >
              {{ isSkillsExpanded ? 'Sembunyikan' : `+${extraSkillsCount} lainnya` }}
            </button>
          </li>
        </ul>
      </div>

      <!-- Footer: Link Sosial + Tombol Profil & Project -->
      <div
        class="mt-auto flex flex-col gap-3 border-t border-neutral-100 pt-5"
      >
        <div class="flex flex-wrap items-center gap-2">
          <a
            v-if="member?.github"
            :href="member.github"
            target="_blank"
            rel="noopener noreferrer"
            :aria-label="`GitHub ${memberName}`"
            class="inline-flex items-center gap-1.5 rounded-button border border-neutral-200 bg-neutral-50/70 px-2.5 py-1.5 font-body text-xs font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700"
          >
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path
                fill-rule="evenodd"
                d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
                clip-rule="evenodd"
              />
            </svg>
            <span>GitHub</span>
          </a>

          <a
            v-if="member?.linkedin"
            :href="member.linkedin"
            target="_blank"
            rel="noopener noreferrer"
            :aria-label="`LinkedIn ${memberName}`"
            class="inline-flex items-center gap-1.5 rounded-button border border-neutral-200 bg-neutral-50/70 px-2.5 py-1.5 font-body text-xs font-medium text-neutral-700 transition-colors hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700"
          >
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path
                d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z"
              />
            </svg>
            <span>LinkedIn</span>
          </a>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <router-link
            v-if="hasMemberId"
            :to="profileRoute"
            class="inline-flex flex-1 items-center justify-center gap-1.5 rounded-button border border-primary-200 bg-primary-50/60 px-3.5 py-2 font-body text-sm font-semibold text-primary-700 transition-colors hover:border-primary-600 hover:bg-primary-50"
          >
            <span>Lihat Profil</span>
          </router-link>

          <router-link
            v-if="hasProjectId"
            :to="projectRoute"
            class="inline-flex flex-1 items-center justify-center gap-1.5 rounded-button bg-primary-600 px-3.5 py-2 font-body text-sm font-semibold text-white shadow-sm shadow-primary-600/20 transition-colors hover:bg-primary-700 hover:text-white"
          >
            <span>Lihat Project</span>
            <span aria-hidden="true">&rarr;</span>
          </router-link>

          <button
            v-else
            type="button"
            disabled
            title="Project anggota belum tersedia"
            class="inline-flex flex-1 cursor-not-allowed items-center justify-center gap-1.5 rounded-button bg-neutral-100 px-3.5 py-2 font-body text-sm font-medium text-neutral-400"
          >
            Project Belum Tersedia
          </button>
        </div>
      </div>
    </div>
  </article>
</template>
