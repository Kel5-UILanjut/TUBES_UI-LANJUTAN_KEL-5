import { defineStore } from 'pinia'
import projectsService from '@/services/projectsService'

export const useProjectsStore = defineStore('projects', {
  state: () => ({
    items: [],
    currentItem: null,
    status: 'idle', // 'idle' | 'loading' | 'success' | 'error'
    error: null,
    detailStatus: 'idle', // 'idle' | 'loading' | 'success' | 'empty' | 'error'
    detailError: null,
  }),

  getters: {
    isLoading: (state) => state.status === 'loading',
    hasError: (state) => state.status === 'error',
    isEmpty: (state) => state.status === 'success' && state.items.length === 0,
    isDetailLoading: (state) => state.detailStatus === 'loading',
    hasDetailError: (state) => state.detailStatus === 'error',
    isDetailEmpty: (state) => state.detailStatus === 'empty',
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
     * Jika ID tidak ditemukan (404), `detailStatus` diset menjadi `'empty'` sesuai aturan Project Detail.
     * @param {string|number} id
     * @param {{ force?: boolean }} [options]
     */
    async fetchById(id, { force = false } = {}) {
      if (id === undefined || id === null || String(id).trim() === '') {
        this.currentItem = null
        this.detailStatus = 'empty'
        this.detailError = null
        return null
      }

      if (!force) {
        const cached = this.getById(id)
        if (cached) {
          this.currentItem = cached
          this.detailStatus = 'success'
          this.detailError = null
          return cached
        }
      }

      this.detailStatus = 'loading'
      this.detailError = null

      try {
        const data = await projectsService.getById(id)
        if (!data || typeof data !== 'object') {
          this.currentItem = null
          this.detailStatus = 'empty'
          return null
        }

        this.currentItem = data
        this.detailStatus = 'success'
        return data
      } catch (err) {
        this.currentItem = null
        if (err?.isNotFound || err?.status === 404) {
          this.detailStatus = 'empty'
          this.detailError = null
          return null
        }

        this.detailStatus = 'error'
        this.detailError = err?.message || 'Gagal memuat detail project.'
        return null
      }
    },
  },
})
