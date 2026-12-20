import { defineStore } from 'pinia'
import { useMembersStore } from '@/stores/members'

const STORAGE_KEY = 'dev_member_id'

function readSessionMemberId() {
  if (typeof sessionStorage !== 'undefined') {
    const sessionId = sessionStorage.getItem(STORAGE_KEY)
    if (sessionId) return sessionId
  }
  if (typeof localStorage !== 'undefined') {
    return localStorage.getItem(STORAGE_KEY) || null
  }
  return null
}

function writeSessionMemberId(id, { rememberMe = false } = {}) {
  if (!id) {
    if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem(STORAGE_KEY)
    if (typeof localStorage !== 'undefined') localStorage.removeItem(STORAGE_KEY)
    return
  }

  const value = String(id)
  if (rememberMe) {
    if (typeof localStorage !== 'undefined') localStorage.setItem(STORAGE_KEY, value)
    if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem(STORAGE_KEY)
  } else {
    if (typeof sessionStorage !== 'undefined') sessionStorage.setItem(STORAGE_KEY, value)
    if (typeof localStorage !== 'undefined') localStorage.removeItem(STORAGE_KEY)
  }
}

export function parseCredentialsEnv(raw = import.meta.env.VITE_MEMBER_CREDENTIALS) {
  if (!raw || typeof raw !== 'string') return {}
  try {
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
    const normalized = {}
    for (const [email, secret] of Object.entries(parsed)) {
      const key = String(email).trim().toLowerCase()
      if (key && typeof secret === 'string' && secret.length > 0) {
        normalized[key] = secret
      }
    }
    return normalized
  } catch {
    return {}
  }
}

async function sha256Hex(text) {
  if (typeof crypto === 'undefined' || !crypto.subtle) {
    throw new Error('Browser tidak mendukung verifikasi hash kredensial.')
  }
  const encoded = new TextEncoder().encode(text)
  const digest = await crypto.subtle.digest('SHA-256', encoded)
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

async function verifyPassword(inputPassword, expectedSecret) {
  if (!expectedSecret) return false
  if (expectedSecret.startsWith('sha256:')) {
    const targetHash = expectedSecret.slice('sha256:'.length).toLowerCase()
    const inputHash = await sha256Hex(inputPassword)
    return inputHash === targetHash
  }
  return inputPassword === expectedSecret
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    currentMemberId: readSessionMemberId(),
    status: readSessionMemberId() ? 'authenticated' : 'idle', // 'idle' | 'loading' | 'authenticated' | 'error'
    error: null,
  }),

  getters: {
    isAuthenticated: (state) => Boolean(state.currentMemberId),
    isLoading: (state) => state.status === 'loading',
    currentMember: (state) => {
      if (!state.currentMemberId) return null
      const membersStore = useMembersStore()
      return (
        membersStore.getById(state.currentMemberId) ||
        (String(membersStore.currentItem?.id ?? '') === String(state.currentMemberId)
          ? membersStore.currentItem
          : null)
      )
    },
  },

  actions: {
    /**
     * Login khusus developer/member menggunakan email & password masing-masing.
     * @param {string} email
     * @param {string} password
     * @param {{ credentialsMap?: Record<string, string>, rememberMe?: boolean }} [options]
     */
    async login(email, password, options = {}) {
      const normalizedEmail = String(email ?? '').trim().toLowerCase()
      const rawPassword = String(password ?? '')

      this.status = 'loading'
      this.error = null

      if (!normalizedEmail || !rawPassword) {
        this.status = 'error'
        this.error = 'Email dan password wajib diisi.'
        return null
      }

      try {
        const membersStore = useMembersStore()
        await membersStore.fetchAll({ force: true })

        if (membersStore.hasError) {
          throw new Error(membersStore.error || 'Gagal mengambil data anggota dari server.')
        }

        const member = membersStore.getByEmail(normalizedEmail)
        if (!member) {
          throw new Error('Email tidak terdaftar sebagai anggota tim.')
        }

        const envCreds = options.credentialsMap ?? parseCredentialsEnv()
        const expectedSecret = envCreds[normalizedEmail] ?? member.password

        if (!expectedSecret) {
          throw new Error(
            'Kredensial developer untuk akun ini belum dikonfigurasi di environment (.env).'
          )
        }

        const matched = await verifyPassword(rawPassword, expectedSecret)
        if (!matched) {
          throw new Error('Email atau password salah.')
        }

        this.currentMemberId = String(member.id)
        this.status = 'authenticated'
        this.error = null
        writeSessionMemberId(this.currentMemberId, {
          rememberMe: Boolean(options.rememberMe),
        })
        return member
      } catch (err) {
        this.currentMemberId = null
        writeSessionMemberId(null)
        this.status = 'error'
        this.error = err?.message || 'Gagal melakukan login.'
        return null
      }
    },

    logout() {
      this.currentMemberId = null
      this.status = 'idle'
      this.error = null
      writeSessionMemberId(null)
    },
  },
})
