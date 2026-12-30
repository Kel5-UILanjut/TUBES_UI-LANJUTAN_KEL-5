<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  project: {
    type: Object,
    required: true,
  },
  member: {
    type: Object,
    default: null,
  },
})

const MAX_VISIBLE_TECHS = 4

const imageError = ref(false)
const avatarError = ref(false)

const thumbnailSrc = computed(() => {
  if (Array.isArray(props.project?.screenshots) && props.project.screenshots.length > 0) {
    return props.project.screenshots[0]
  }
  return ''
})

watch(thumbnailSrc, () => {
  imageError.value = false
})

const memberName = computed(() => props.member?.name?.trim() || '')
const memberAvatar = computed(() => props.member?.avatar?.trim() || '')

watch(memberAvatar, () => {
  avatarError.value = false
})

const hasThumbnail = computed(() => Boolean(thumbnailSrc.value) && !imageError.value)
const hasMemberAvatar = computed(() => Boolean(memberAvatar.value) && !avatarError.value)
const memberInitials = computed(() => {
  if (!memberName.value) return ''
  return memberName.value
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('')
})

const projectTitle = computed(() => props.project?.title?.trim() || 'Judul Project')
const projectSummary = computed(() => props.project?.summary?.trim() || '')
const projectCategory = computed(() => props.project?.category?.trim() || '')

const techList = computed(() =>
  Array.isArray(props.project?.technologies) ? props.project.technologies.filter(Boolean) : []
)
const visibleTechs = computed(() => techList.value.slice(0, MAX_VISIBLE_TECHS))
const extraTechsCount = computed(() => Math.max(0, techList.value.length - MAX_VISIBLE_TECHS))

const hasId = computed(
  () => props.project?.id !== undefined && props.project?.id !== null && props.project?.id !== ''
)
const detailRoute = computed(() => (hasId.value ? `/projects/${props.project.id}` : '/projects'))
</script>

<template>
  <router-link
    :to="detailRoute"
    class="studio-card group flex h-full flex-col overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:border-primary-300/80 hover:shadow-xl hover:shadow-primary-950/[0.08] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
  >
    <!-- Thumbnail (screenshots[0] dengan fallback placeholder) -->
    <div class="relative aspect-video w-full overflow-hidden bg-neutral-100">
      <img
        v-if="hasThumbnail"
        :src="thumbnailSrc"
        :alt="`Thumbnail ${projectTitle}`"
        class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        loading="lazy"
        @error="imageError = true"
      />
      <div
        v-else
        class="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-neutral-100 to-neutral-200/70 text-neutral-400"
        aria-label="Gambar project tidak tersedia"
      >
        <svg
          class="h-10 w-10"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          aria-hidden="true"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"
          />
        </svg>
        <span class="font-body text-xs font-medium">Preview tidak tersedia</span>
      </div>

      <!-- Subtle Dark Scrim + Hover Accent -->
      <div
        class="pointer-events-none absolute inset-0 bg-gradient-to-t from-neutral-900/45 via-transparent to-transparent opacity-60 transition-opacity duration-200 group-hover:opacity-80"
        aria-hidden="true"
      />

      <!-- Floating Category Pill -->
      <span
        v-if="projectCategory"
        class="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 font-body text-xs font-semibold text-neutral-900 shadow-sm ring-1 ring-black/5 backdrop-blur-md"
      >
        <span class="h-1.5 w-1.5 rounded-full bg-secondary-500" aria-hidden="true" />
        <span>{{ projectCategory }}</span>
      </span>

      <span
        class="pointer-events-none absolute right-3 top-3 inline-flex h-7 w-7 items-center justify-center rounded-full bg-neutral-900/70 text-xs font-bold text-white opacity-0 backdrop-blur transition-all duration-200 group-hover:opacity-100"
        aria-hidden="true"
      >
        &#8599;
      </span>

      <!-- Lingkaran Profil Pembuat Project -->
      <div
        v-if="props.member"
        :title="`Dikerjakan oleh ${memberName || 'Anggota Tim'}`"
        class="absolute bottom-3 right-3 z-10 h-10 w-10 overflow-hidden rounded-full bg-white shadow-md ring-2 ring-white transition-transform duration-200 group-hover:scale-105"
      >
        <img
          v-if="hasMemberAvatar"
          :src="memberAvatar"
          :alt="`Foto ${memberName || 'pembuat project'}`"
          class="h-full w-full object-cover object-top"
          loading="lazy"
          @error="avatarError = true"
        />
        <span
          v-else
          class="flex h-full w-full items-center justify-center bg-primary-600 font-heading text-xs font-bold text-white"
          :aria-label="`Dikerjakan oleh ${memberName || 'Anggota Tim'}`"
        >
          {{ memberInitials || '?' }}
        </span>
      </div>
    </div>

    <!-- Konten Card -->
    <div class="flex flex-1 flex-col p-5">
      <h3
        class="line-clamp-2 font-heading text-lg font-bold leading-snug text-neutral-900 transition-colors group-hover:text-primary-600"
      >
        {{ projectTitle }}
      </h3>

      <p
        v-if="projectSummary"
        class="mt-2 line-clamp-3 font-body text-sm leading-relaxed text-neutral-600"
      >
        {{ projectSummary }}
      </p>

      <!-- Tag Teknologi -->
      <ul
        v-if="techList.length > 0"
        class="mt-4 flex flex-wrap gap-1.5"
        aria-label="Teknologi yang digunakan"
      >
        <li
          v-for="tech in visibleTechs"
          :key="tech"
          class="rounded-badge border border-neutral-200/80 bg-neutral-50 px-2.5 py-0.5 font-body text-xs font-medium text-neutral-700"
        >
          {{ tech }}
        </li>
        <li
          v-if="extraTechsCount > 0"
          class="rounded-badge border border-primary-200 bg-primary-50 px-2.5 py-0.5 font-body text-xs font-semibold text-primary-700"
        >
          +{{ extraTechsCount }}
        </li>
      </ul>

      <!-- CTA Footer -->
      <div class="mt-auto flex items-center justify-between border-t border-neutral-100 pt-4">
        <span class="font-body text-sm font-semibold text-primary-600 transition-colors group-hover:text-primary-700">
          Lihat Detail
        </span>
        <span
          class="inline-flex h-7 w-7 items-center justify-center rounded-full bg-primary-50 font-body text-sm font-semibold text-primary-600 transition-all duration-200 group-hover:translate-x-0.5 group-hover:bg-primary-600 group-hover:text-white"
          aria-hidden="true"
        >
          &rarr;
        </span>
      </div>
    </div>
  </router-link>
</template>
