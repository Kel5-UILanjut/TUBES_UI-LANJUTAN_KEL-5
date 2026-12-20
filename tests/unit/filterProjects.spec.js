import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { filterProjects } from '@/utils/filterProjects'
import { useProjectsStore } from '@/stores/projects'
import { useMembersStore } from '@/stores/members'
import { useFilterStore } from '@/stores/filter'
import { useAuthStore } from '@/stores/auth'
import projectsService from '@/services/projectsService'
import membersService from '@/services/membersService'
import { DEFAULT_TIMEOUT_MS, normalizeApiError } from '@/services/api'

const SAMPLE_PROJECTS = [
  {
    id: '1',
    memberId: '1',
    title: 'SPK Rekomendasi Magang',
    summary: 'Aplikasi web sistem pendukung keputusan berbasis Profile Matching.',
    category: 'Web',
    technologies: ['Next.js', 'TypeScript', 'Supabase'],
  },
  {
    id: '2',
    memberId: '2',
    title: 'Sistem Informasi Manajemen Kerja Praktik',
    summary: 'Platform monitoring progres dan penilaian KP mahasiswa.',
    category: 'Web',
    technologies: ['Node.js', 'Next.js', 'Express.js'],
  },
  {
    id: '3',
    memberId: '3',
    title: 'Penyusunan SOP IT Governance',
    summary: 'Dokumentasi SOP layanan helpdesk dan change management.',
    category: 'IT Governance',
    technologies: ['COBIT 2019', 'Flowchart'],
  },
  {
    id: '4',
    memberId: '4',
    title: 'Dokumen ISMS ISO 27001',
    summary: 'Asset register dan risk treatment plan keamanan informasi.',
    category: 'Security',
    technologies: ['ISO/IEC 27001:2022', 'ISMS'],
  },
]

describe('filterProjects (pure function)', () => {
  it('mengembalikan seluruh project jika query kosong dan category "all", tanpa memutasi input', () => {
    const snapshot = structuredClone(SAMPLE_PROJECTS)

    const result = filterProjects(SAMPLE_PROJECTS, { query: '', category: 'all' })

    expect(result).toHaveLength(4)
    expect(result).not.toBe(SAMPLE_PROJECTS)
    expect(SAMPLE_PROJECTS).toEqual(snapshot)
  })

  it('memfilter berdasarkan query secara case-insensitive pada judul, ringkasan, dan teknologi', () => {
    const byTitle = filterProjects(SAMPLE_PROJECTS, { query: 'kerja praktik', category: 'all' })
    const byTech = filterProjects(SAMPLE_PROJECTS, { query: 'cobit', category: 'all' })

    expect(byTitle.map((p) => p.id)).toEqual(['2'])
    expect(byTech.map((p) => p.id)).toEqual(['3'])
  })

  it('memfilter berdasarkan kategori secara case-insensitive dan menggabungkan dengan query', () => {
    const webOnly = filterProjects(SAMPLE_PROJECTS, { query: '', category: 'WEB' })
    const webAndQuery = filterProjects(SAMPLE_PROJECTS, { query: 'supabase', category: 'web' })

    expect(webOnly.map((p) => p.id)).toEqual(['1', '2'])
    expect(webAndQuery.map((p) => p.id)).toEqual(['1'])
  })

  it('mengembalikan array kosong bila tidak ada project cocok atau input bukan array', () => {
    expect(filterProjects(SAMPLE_PROJECTS, { query: 'tidak-ada-sama-sekali', category: 'all' })).toEqual([])
    expect(filterProjects(null, { query: 'web', category: 'all' })).toEqual([])
  })
})

describe('Pinia stores (status data, error handling, dan filter)', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.restoreAllMocks()
  })

  it('useProjectsStore mengubah status idle -> loading -> success dan menghitung isEmpty', async () => {
    const store = useProjectsStore()
    expect(store.status).toBe('idle')
    expect(store.isEmpty).toBe(false)

    vi.spyOn(projectsService, 'getAll').mockResolvedValueOnce(SAMPLE_PROJECTS)
    const fetchPromise = store.fetchAll()
    expect(store.status).toBe('loading')
    expect(store.isLoading).toBe(true)

    await fetchPromise
    expect(store.status).toBe('success')
    expect(store.items).toHaveLength(4)
    expect(store.isEmpty).toBe(false)

    vi.spyOn(projectsService, 'getAll').mockResolvedValueOnce([])
    await store.fetchAll({ force: true })
    expect(store.status).toBe('success')
    expect(store.isEmpty).toBe(true)
  })

  it('useProjectsStore menangani error jaringan/timeout dan mendukung retry fetchAll', async () => {
    const store = useProjectsStore()
    vi.spyOn(projectsService, 'getAll').mockRejectedValueOnce(
      new Error('Koneksi ke server melebihi batas waktu. Silakan coba lagi.')
    )

    await store.fetchAll()
    expect(store.status).toBe('error')
    expect(store.hasError).toBe(true)
    expect(store.error).toContain('batas waktu')

    // Simulasi klik tombol Coba Lagi
    vi.spyOn(projectsService, 'getAll').mockResolvedValueOnce(SAMPLE_PROJECTS)
    await store.fetchAll({ force: true })

    expect(store.status).toBe('success')
    expect(store.error).toBeNull()
    expect(store.items).toHaveLength(4)
  })

  it('useProjectsStore.fetchById menangani 404 sebagai empty state dan error jaringan sebagai error state', async () => {
    const store = useProjectsStore()
    const notFoundErr = Object.assign(new Error('Data tidak ditemukan.'), {
      status: 404,
      isNotFound: true,
    })

    vi.spyOn(projectsService, 'getById').mockRejectedValueOnce(notFoundErr)
    const missing = await store.fetchById('999')
    expect(missing).toBeNull()
    expect(store.detailStatus).toBe('empty')
    expect(store.isDetailEmpty).toBe(true)

    vi.spyOn(projectsService, 'getById').mockRejectedValueOnce(
      new Error('Tidak dapat terhubung ke server.')
    )
    await store.fetchById('1', { force: true })
    expect(store.detailStatus).toBe('error')
    expect(store.hasDetailError).toBe(true)
    expect(store.detailError).toContain('Tidak dapat terhubung')
  })

  it('useMembersStore memetakan status error lalu pulih ke success saat di-retry', async () => {
    const store = useMembersStore()
    vi.spyOn(membersService, 'getAll').mockRejectedValueOnce(new Error('Network error'))

    await store.fetchAll()
    expect(store.status).toBe('error')
    expect(store.error).toBe('Network error')

    vi.spyOn(membersService, 'getAll').mockResolvedValueOnce([{ id: '2', name: 'Reynaldy' }])
    await store.fetchAll({ force: true })
    expect(store.status).toBe('success')
    expect(store.items).toHaveLength(1)
  })

  it('useMembersStore.fetchById memuat profil anggota dan menangani 404 sebagai empty state', async () => {
    const store = useMembersStore()
    vi.spyOn(membersService, 'getById').mockResolvedValueOnce({
      id: '2',
      name: 'Reynaldy',
      role: 'Fullstack Developer',
    })

    const member = await store.fetchById('2')
    expect(member?.name).toBe('Reynaldy')
    expect(store.detailStatus).toBe('success')
    expect(store.currentItem?.id).toBe('2')

    // Pastikan kolom skills berbentuk string koma / JSON tetap ternormalisasi menjadi array
    vi.spyOn(membersService, 'getById').mockResolvedValueOnce({
      id: '3',
      name: 'Faiz Ardhanu',
      skills: 'COBIT 2019, IT Governance, SOP Development',
    })
    const memberWithStringSkills = await store.fetchById('3', { force: true })
    expect(memberWithStringSkills?.skills).toEqual([
      'COBIT 2019',
      'IT Governance',
      'SOP Development',
    ])

    const notFoundErr = Object.assign(new Error('Data tidak ditemukan.'), {
      status: 404,
      isNotFound: true,
    })
    vi.spyOn(membersService, 'getById').mockRejectedValueOnce(notFoundErr)
    const missing = await store.fetchById('999')
    expect(missing).toBeNull()
    expect(store.detailStatus).toBe('empty')
    expect(store.isDetailEmpty).toBe(true)
  })

  it('useFilterStore menyimpan query & category serta mereset keduanya', () => {
    const filterStore = useFilterStore()
    expect(filterStore.isFiltered).toBe(false)

    filterStore.setQuery('Next.js')
    filterStore.setCategory('Web')
    expect(filterStore.isFiltered).toBe(true)

    filterStore.reset()
    expect(filterStore.query).toBe('')
    expect(filterStore.category).toBe('all')
    expect(filterStore.isFiltered).toBe(false)
  })
})

describe('Developer Auth & Profile Update (W4+)', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.restoreAllMocks()
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.clear()
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.clear()
    }
  })

  it('useAuthStore.login memvalidasi email member & password serta mendukung rememberMe dan logout', async () => {
    const authStore = useAuthStore()
    vi.spyOn(membersService, 'getAll').mockResolvedValue([
      { id: '2', name: 'Reynaldy', email: 'reynaldy@example.com', skills: ['Node.js'] },
    ])

    const creds = { 'reynaldy@example.com': 'secret-rey' }

    // Password salah
    const failed = await authStore.login('reynaldy@example.com', 'salah', {
      credentialsMap: creds,
    })
    expect(failed).toBeNull()
    expect(authStore.isAuthenticated).toBe(false)
    expect(authStore.error).toContain('salah')

    // Email tidak terdaftar
    const unknown = await authStore.login('asing@example.com', 'secret-rey', {
      credentialsMap: creds,
    })
    expect(unknown).toBeNull()
    expect(authStore.error).toContain('tidak terdaftar')

    // Login berhasil dengan rememberMe
    const ok = await authStore.login('Reynaldy@example.com', 'secret-rey', {
      credentialsMap: creds,
      rememberMe: true,
    })
    expect(ok?.id).toBe('2')
    expect(authStore.isAuthenticated).toBe(true)
    expect(authStore.currentMemberId).toBe('2')
    if (typeof localStorage !== 'undefined') {
      expect(localStorage.getItem('dev_member_id')).toBe('2')
    }

    authStore.logout()
    expect(authStore.isAuthenticated).toBe(false)
    expect(authStore.currentMemberId).toBeNull()
    if (typeof localStorage !== 'undefined') {
      expect(localStorage.getItem('dev_member_id')).toBeNull()
    }
  })

  it('useMembersStore.updateProfile memperbarui skills, bio, github, dan linkedin tanpa menghapus field lain', async () => {
    const membersStore = useMembersStore()
    membersStore.items = [
      {
        id: '2',
        name: 'Reynaldy',
        role: 'Fullstack Developer',
        skema: 'Programming',
        email: 'reynaldy@example.com',
        avatar: '/images/members/rey.webp',
        bio: 'Bio lama',
        skills: ['Node.js'],
        github: 'https://github.com/old',
        linkedin: 'https://linkedin.com/in/old',
      },
    ]

    const updateSpy = vi.spyOn(membersService, 'update').mockImplementation(async (_id, payload) => ({
      ...payload,
    }))

    const updated = await membersStore.updateProfile('2', {
      bio: 'Bio baru lengkap',
      skills: ['Node.js', 'Vue 3', 'Express.js'],
      github: 'https://github.com/reynaldy234',
      linkedin: 'https://www.linkedin.com/in/reynaldyirsyad/',
    })

    expect(updateSpy).toHaveBeenCalledTimes(1)
    expect(updated?.name).toBe('Reynaldy')
    expect(updated?.bio).toBe('Bio baru lengkap')
    expect(updated?.skills).toEqual(['Node.js', 'Vue 3', 'Express.js'])
    expect(updated?.github).toBe('https://github.com/reynaldy234')
    expect(membersStore.getById('2')?.skills).toEqual(['Node.js', 'Vue 3', 'Express.js'])
  })
})

describe('normalizeApiError (W3-REY-03 & BUG-007)', () => {
  it('memiliki timeout minimal 20 detik untuk mengakomodasi cold start MockAPI', () => {
    expect(DEFAULT_TIMEOUT_MS).toBeGreaterThanOrEqual(20000)
  })

  it('menghasilkan pesan jelas untuk error timeout, jaringan putus, 404, dan 500', () => {
    const timeoutAxiosErr = {
      isAxiosError: true,
      code: 'ECONNABORTED',
      message: 'timeout of 20000ms exceeded',
    }
    const networkAxiosErr = {
      isAxiosError: true,
      code: 'ERR_NETWORK',
      message: 'Network Error',
    }
    const notFoundAxiosErr = {
      isAxiosError: true,
      response: { status: 404 },
      message: 'Request failed with status code 404',
    }
    const serverAxiosErr = {
      isAxiosError: true,
      response: { status: 500 },
      message: 'Request failed with status code 500',
    }

    const timeoutResult = normalizeApiError(timeoutAxiosErr)
    const networkResult = normalizeApiError(networkAxiosErr)
    const notFoundResult = normalizeApiError(notFoundAxiosErr)
    const serverResult = normalizeApiError(serverAxiosErr)

    expect(timeoutResult.isTimeout).toBe(true)
    expect(timeoutResult.message).toContain('batas waktu')

    expect(networkResult.isNetworkError).toBe(true)
    expect(networkResult.message).toContain('Tidak dapat terhubung')

    expect(notFoundResult.isNotFound).toBe(true)
    expect(notFoundResult.status).toBe(404)

    expect(serverResult.status).toBe(500)
    expect(serverResult.message).toContain('server')
  })
})
