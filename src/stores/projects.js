import { defineStore } from 'pinia'
import projectsService from '@/services/projectsService'

export const useProjectsStore = defineStore('projects', {
  state: () => ({
    items: [],
    currentItem: null,
    status: 'idle', // 'idle' | 'loading' | 'success' | 'error'
    error: null,
  }),

  getters: {
    isLoading: (state) => state.status === 'loading',
    hasError: (state) => state.status === 'error',
    isEmpty: (state) => state.status === 'success' && state.items.length === 0,
    getById: (state) => (id) =>
      state.items.find((project) => String(project.id) === String(id)) || null,
    getByMemberId: (state) => (memberId) =>
      state.items.find((project) => String(project.memberId) === String(memberId)) || null,
  },

  actions: {
    /**
     * Mengambil seluruh data project dari API.
     * @param {{ force?: boolean }} [options]
     */
    async fetchAll({ force = false } = {}) {
      if (this.status === 'loading') return
      if (!force && this.status === 'success' && this.items.length > 0) return

      this.status = 'loading'
      this.error = null

      try {
        const data = await projectsService.getAll()
        this.items = Array.isArray(data) ? data : []
        this.status = 'success'
      } catch (err) {
        this.status = 'error'
        this.error = err?.message || 'Gagal memuat data project.'
      }
    },

    /**
     * Mengambil detail satu project berdasarkan ID.
     * @param {string|number} id
     */
    async fetchById(id) {
      this.status = 'loading'
      this.error = null

      try {
        const data = await projectsService.getById(id)
        this.currentItem = data
        this.status = 'success'
        return data
      } catch (err) {
        this.currentItem = null
        this.status = 'error'
        this.error = err?.message || 'Gagal memuat detail project.'
        return null
      }
    },
  },
})
