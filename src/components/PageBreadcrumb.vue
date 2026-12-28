<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useFilterStore } from '@/stores/filter'
import { useMembersStore } from '@/stores/members'
import { useProjectsStore } from '@/stores/projects'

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
  <nav aria-label="Breadcrumb" class="mb-6">
    <ol class="inline-flex flex-wrap items-center gap-y-1 rounded-full border border-neutral-200/90 bg-white/90 px-4 py-1.5 font-body text-xs shadow-xs backdrop-blur sm:text-sm">
      <li
        v-for="(item, index) in items"
        :key="`${item.label}-${index}`"
        class="inline-flex min-w-0 items-center"
      >
        <span
          v-if="index > 0"
          class="mx-2 select-none text-neutral-300"
          aria-hidden="true"
        >
          /
        </span>

        <router-link
          v-if="item.to"
          :to="item.to"
          class="inline-flex items-center gap-1.5 font-semibold text-primary-600 transition-colors hover:text-primary-700 hover:underline"
          @click="item.action ? item.action() : undefined"
        >
          <svg
            v-if="index === 0"
            class="h-3.5 w-3.5 text-primary-500"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            aria-hidden="true"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75"
            />
          </svg>
          <span>{{ item.label }}</span>
        </router-link>

        <span
          v-else
          aria-current="page"
          class="max-w-[200px] truncate font-medium text-neutral-500 sm:max-w-xs md:max-w-md"
          :title="item.label"
        >
          {{ item.label }}
        </span>
      </li>
    </ol>
  </nav>
</template>
