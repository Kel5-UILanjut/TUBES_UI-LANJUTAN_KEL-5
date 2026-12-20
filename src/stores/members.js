import { defineStore } from 'pinia'
import membersService from '@/services/membersService'

/**
 * Memastikan field `skills` dari API `members` selalu berupa array string,
 * baik jika MockAPI mengembalikan array, string JSON, maupun string dipisah koma.
 * @param {unknown} rawSkills
 * @returns {string[]}
 */
export function normalizeMemberSkills(rawSkills) {
  if (Array.isArray(rawSkills)) {
    return rawSkills.map((item) => String(item ?? '').trim()).filter(Boolean)
  }

  if (typeof rawSkills === 'string') {
    const trimmed = rawSkills.trim()
    if (!trimmed) return []

    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed)
        if (Array.isArray(parsed)) {
          return parsed.map((item) => String(item ?? '').trim()).filter(Boolean)
        }
      } catch {
        // lanjut fallback split koma
      }
    }

    return trimmed
      .split(/[,;\n]+/)
      .map((item) => item.trim())
      .filter(Boolean)
  }

  return []
}

function normalizeMember(member) {
  if (!member || typeof member !== 'object') return member
  return {
    ...member,
    skills: normalizeMemberSkills(member.skills),
  }
}

export const useMembersStore = defineStore('members', {
  state: () => ({
    items: [],
    currentItem: null,
    status: 'idle', // 'idle' | 'loading' | 'success' | 'error'
    error: null,
    detailStatus: 'idle', // 'idle' | 'loading' | 'success' | 'empty' | 'error'
    detailError: null,
    updateStatus: 'idle', // 'idle' | 'loading' | 'success' | 'error'
    updateError: null,
  }),

  getters: {
    isLoading: (state) => state.status === 'loading',
    hasError: (state) => state.status === 'error',
    isEmpty: (state) => state.status === 'success' && state.items.length === 0,
    isDetailLoading: (state) => state.detailStatus === 'loading',
    hasDetailError: (state) => state.detailStatus === 'error',
    isDetailEmpty: (state) => state.detailStatus === 'empty',
    isUpdating: (state) => state.updateStatus === 'loading',
    getById: (state) => (id) =>
      state.items.find((member) => String(member.id) === String(id)) || null,
    getByEmail: (state) => (email) => {
      const normalized = String(email ?? '').trim().toLowerCase()
      if (!normalized) return null
      return (
        state.items.find(
          (member) => String(member.email ?? '').trim().toLowerCase() === normalized
        ) || null
      )
    },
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
        this.items = Array.isArray(data) ? data.map(normalizeMember) : []
        this.status = 'success'
      } catch (err) {
        this.status = 'error'
        this.error = err?.message || 'Gagal memuat data anggota tim.'
      }
    },

    /**
     * Mengambil detail satu anggota tim berdasarkan ID.
     * Menggunakan `detailStatus` agar tidak menimpa status daftar utama.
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
        const data = await membersService.getById(id)
        if (!data || typeof data !== 'object') {
          this.currentItem = null
          this.detailStatus = 'empty'
          return null
        }

        this.currentItem = normalizeMember(data)
        this.detailStatus = 'success'
        return this.currentItem
      } catch (err) {
        this.currentItem = null
        if (err?.isNotFound || err?.status === 404) {
          this.detailStatus = 'empty'
          this.detailError = null
          return null
        }

        this.detailStatus = 'error'
        this.detailError = err?.message || 'Gagal memuat detail anggota tim.'
        return null
      }
    },

    /**
     * Memperbarui field profil developer (`skills`, `bio`, `github`, `linkedin`) ke MockAPI
     * dan menyinkronkan store lokal agar tampilan langsung terbaru.
     * @param {string|number} id
     * @param {{ bio?: string, skills?: string[] | string, github?: string, linkedin?: string }} updates
     */
    async updateProfile(id, updates) {
      this.updateStatus = 'loading'
      this.updateError = null

      try {
        const existing = this.getById(id) || (await this.fetchById(id))
        if (!existing) {
          throw new Error('Data anggota tidak ditemukan.')
        }

        const payload = {
          ...existing,
          bio: updates.bio !== undefined ? String(updates.bio).trim() : existing.bio,
          skills:
            updates.skills !== undefined
              ? normalizeMemberSkills(updates.skills)
              : normalizeMemberSkills(existing.skills),
          github: updates.github !== undefined ? String(updates.github).trim() : existing.github,
          linkedin:
            updates.linkedin !== undefined ? String(updates.linkedin).trim() : existing.linkedin,
        }

        const updatedRaw = await membersService.update(id, payload)
        const updated = normalizeMember(updatedRaw && typeof updatedRaw === 'object' ? updatedRaw : payload)

        const idx = this.items.findIndex((m) => String(m.id) === String(id))
        if (idx !== -1) {
          this.items.splice(idx, 1, updated)
        } else {
          this.items.push(updated)
        }

        if (this.currentItem && String(this.currentItem.id) === String(id)) {
          this.currentItem = updated
        }

        this.updateStatus = 'success'
        return updated
      } catch (err) {
        this.updateStatus = 'error'
        this.updateError = err?.message || 'Gagal menyimpan perubahan profil.'
        return null
      }
    },
  },
})
