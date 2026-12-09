import { defineStore } from 'pinia'
import { filterProjects } from '@/utils/filterProjects'
import { useProjectsStore } from '@/stores/projects'

export const useFilterStore = defineStore('filter', {
  state: () => ({
    query: '',
    category: 'all',
  }),

  getters: {
    /**
     * Daftar kategori unik yang dibuat dinamis dari data project pada useProjectsStore.
     */
    availableCategories: () => {
      const projectsStore = useProjectsStore()
      const items = Array.isArray(projectsStore.items) ? projectsStore.items : []
      return Array.from(
        new Set(
          items
            .map((project) => String(project?.category ?? '').trim())
            .filter(Boolean)
        )
      )
    },

    /**
     * Mengembalikan daftar project terfilter dari useProjectsStore memakai util filterProjects.
     */
    filteredProjects: (state) => {
      const projectsStore = useProjectsStore()
      return filterProjects(projectsStore.items, {
        query: state.query,
        category: state.category,
      })
    },

    /**
     * Helper getter untuk memfilter daftar project eksternal.
     */
    filterList: (state) => (projects) =>
      filterProjects(projects, {
        query: state.query,
        category: state.category,
      }),

    isFiltered: (state) =>
      state.query.trim() !== '' ||
      (state.category !== '' && state.category.toLowerCase() !== 'all'),
  },

  actions: {
    setQuery(value) {
      this.query = String(value ?? '')
    },

    setCategory(value) {
      const normalized = String(value ?? 'all').trim()
      this.category = normalized === '' ? 'all' : normalized
    },

    reset() {
      this.query = ''
      this.category = 'all'
    },
  },
})
