import { defineStore } from 'pinia'
import { filterProjects } from '@/utils/filterProjects'

// Stub data sementara karena dependensi W2-REY-02 (src/stores/projects.js) belum tersedia di branch ini.
// TODO: Hubungkan getter ke useProjectsStore().items setelah W2-REY-02 ter-merge.
const STUB_PROJECTS = [
  {
    id: '1',
    title: 'Sistem Pendukung Keputusan (SPK) Rekomendasi Tempat Magang Berbasis Profile Matching',
    summary: 'Aplikasi web SPK untuk membantu mahasiswa menemukan posisi magang sesuai capaian akademik dan portofolio.',
    category: 'Web',
    technologies: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Supabase', 'Google Gemini AI'],
  },
  {
    id: '2',
    title: 'Penyusunan SOP untuk Implementasi IT Governance pada PT Electronic Home Solutions',
    summary: 'Penyusunan empat dokumen SOP berbasis COBIT 2019 untuk standarisasi proses operasional TI.',
    category: 'IT Governance',
    technologies: ['COBIT 2019', 'Business Process Analysis', 'SOP Documentation', 'Flowchart'],
  },
  {
    id: '3',
    title: 'Penyusunan Dokumen Pendukung ISMS Berdasarkan Standar ISO/IEC 27001:2022',
    summary: 'Penyusunan Asset Register, Risk Register, Risk Treatment Plan, dan SoA untuk pengelolaan risiko keamanan informasi.',
    category: 'Security',
    technologies: ['ISO/IEC 27001:2022', 'Information Security Management System (ISMS)', 'IT Risk Management'],
  },
]

export const useFilterStore = defineStore('filter', {
  state: () => ({
    query: '',
    category: 'all',
  }),

  getters: {
    /**
     * Mengembalikan daftar project terfilter memakai util filterProjects.
     * Saat ini memakai STUB_PROJECTS hingga src/stores/projects.js (W2-REY-02) tersedia.
     */
    filteredProjects: (state) =>
      filterProjects(STUB_PROJECTS, {
        query: state.query,
        category: state.category,
      }),

    /**
     * Helper getter untuk memfilter daftar project eksternal (mis. dari projectsStore.items).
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
