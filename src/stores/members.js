import { defineStore } from 'pinia'
import membersService from '@/services/membersService'

export const useMembersStore = defineStore('members', {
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
      state.items.find((member) => String(member.id) === String(id)) || null,
  },

  actions: {
    /**
     * Mengambil seluruh data anggota tim dari API.
     * @param {{ force?: boolean }} [options]
     */
    async fetchAll({ force = false } = {}) {
      if (this.status === 'loading') return
      if (!force && this.status === 'success' && this.items.length > 0) return

      this.status = 'loading'
      this.error = null

      try {
        const data = await membersService.getAll()
        this.items = Array.isArray(data) ? data : []
        this.status = 'success'
      } catch (err) {
        this.status = 'error'
        this.error = err?.message || 'Gagal memuat data anggota tim.'
      }
    },

    /**
     * Mengambil detail satu anggota tim berdasarkan ID.
     * @param {string|number} id
     */
    async fetchById(id) {
      this.status = 'loading'
      this.error = null

      try {
        const data = await membersService.getById(id)
        this.currentItem = data
        this.status = 'success'
        return data
      } catch (err) {
        this.currentItem = null
        this.status = 'error'
        this.error = err?.message || 'Gagal memuat detail anggota tim.'
        return null
      }
    },
  },
})
