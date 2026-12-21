<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useFilterStore } from '@/stores/filter'
import { useMembersStore } from '@/stores/members'
import { useProjectsStore } from '@/stores/projects'

const props = defineProps({
  isDarkTheme: {
    type: Boolean,
    default: false,
  },
})

const route = useRoute()
const projectsStore = useProjectsStore()
const membersStore = useMembersStore()
const filterStore = useFilterStore()

const activeCategory = computed(() => {
  const cat = String(filterStore.category ?? 'all').trim()
  return cat !== '' && cat.toLowerCase() !== 'all' ? cat : ''
})

const currentProjectTitle = computed(() => {
  const id = String(route.params.id ?? '').trim()
  const current = projectsStore.currentItem
  if (current && String(current.id) === id && current.title) {
    return current.title
  }
  const cached = id ? projectsStore.getById(id) : null
  if (cached?.title) {
    return cached.title
  }
  return id ? `Detail Project #${id}` : 'Detail Project'
})

const currentMemberName = computed(() => {
  const id = String(route.params.id ?? '').trim()
  const current = membersStore.currentItem
  if (current && String(current.id) === id && current.name) {
    return current.name
  }
  const cached = id ? membersStore.getById(id) : null
  if (cached?.name) {
    return cached.name
  }
  return id ? `Profil Anggota #${id}` : 'Profil Anggota'
})

const items = computed(() => {
  const name = route.name

  if (name === 'Home' || route.path === '/') {
    return [{ label: 'Home', to: null }]
  }

  if (name === 'About') {
    return [
      { label: 'Home', to: '/' },
      { label: 'About Team', to: null },
    ]
  }

  if (name === 'MemberDetail') {
    return [
      { label: 'Home', to: '/' },
      { label: 'About Team', to: '/about' },
      { label: currentMemberName.value, to: null },
    ]
  }

  if (name === 'Projects') {
    if (activeCategory.value) {
      return [
        { label: 'Home', to: '/' },
        {
          label: 'Project Showcase',
          to: '/projects',
          action: () => filterStore.setCategory('all'),
        },
        { label: activeCategory.value, to: null },
      ]
    }
    return [
      { label: 'Home', to: '/' },
      { label: 'Project Showcase', to: null },
    ]
  }

  if (name === 'ProjectDetail') {
    return [
      { label: 'Home', to: '/' },
      { label: 'Project Showcase', to: '/projects' },
      { label: currentProjectTitle.value, to: null },
    ]
  }

  if (name === 'Contact') {
    return [
      { label: 'Home', to: '/' },
      { label: 'Contact', to: null },
    ]
  }

  if (name === 'MemberLogin') {
    return [
      { label: 'Home', to: '/' },
      { label: 'Login Developer', to: null },
    ]
  }

  if (name === 'DeveloperProfile') {
    return [
      { label: 'Home', to: '/' },
      { label: 'About Team', to: '/about' },
      { label: 'Edit Profil Developer', to: null },
    ]
  }

  return [
    { label: 'Home', to: '/' },
    { label: 'Halaman Tidak Ditemukan', to: null },
  ]
})
</script>

<template>
  <nav aria-label="Breadcrumb" class="mb-5">
    <ol class="flex flex-wrap items-center gap-y-1 font-body text-sm">
      <li
        v-for="(item, index) in items"
        :key="`${item.label}-${index}`"
        class="inline-flex min-w-0 items-center"
      >
        <span
          v-if="index > 0"
          class="mx-2 select-none"
          :class="props.isDarkTheme ? 'font-bold text-[#E60012]' : 'text-neutral-400'"
          aria-hidden="true"
        >
          /
        </span>

        <router-link
          v-if="item.to"
          :to="item.to"
          class="transition-colors"
          :class="
            props.isDarkTheme
              ? 'font-heading text-xs font-extrabold uppercase tracking-widest text-[#ff4b59] hover:text-white'
              : 'font-medium text-primary-600 hover:text-primary-700 hover:underline'
          "
          @click="item.action ? item.action() : undefined"
        >
          {{ item.label }}
        </router-link>

        <span
          v-else
          aria-current="page"
          class="max-w-[220px] truncate sm:max-w-xs md:max-w-md"
          :class="
            props.isDarkTheme
              ? 'font-heading text-xs font-bold uppercase tracking-wider text-neutral-400'
              : 'text-neutral-400'
          "
          :title="item.label"
        >
          {{ item.label }}
        </span>
      </li>
    </ol>
  </nav>
</template>
