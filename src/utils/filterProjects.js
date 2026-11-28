/**
 * Memfilter daftar project berdasarkan kata kunci (query) dan kategori secara case-insensitive.
 * Fungsi ini murni (pure function) dan tidak memutasi array input.
 *
 * Contoh input & output:
 * - Input:
 *   const projects = [
 *     { id: '1', title: 'SPK Magang', summary: 'Rekomendasi magang', category: 'Web', technologies: ['Next.js', 'Supabase'] },
 *     { id: '2', title: 'ISMS ISO 27001', summary: 'Dokumen keamanan', category: 'Security', technologies: ['ISO 27001'] },
 *   ]
 * - filterProjects(projects, { query: 'nextjs', category: 'all' })
 *   -> [] (tidak cocok karena 'Next.js' memakai titik)
 * - filterProjects(projects, { query: 'next.js', category: 'all' })
 *   -> [{ id: '1', title: 'SPK Magang', ... }]
 * - filterProjects(projects, { query: '', category: 'Security' })
 *   -> [{ id: '2', title: 'ISMS ISO 27001', ... }]
 * - filterProjects(projects, { query: 'SPK', category: 'WEB' })
 *   -> [{ id: '1', title: 'SPK Magang', ... }]
 *
 * @param {Array<Record<string, any>>} projects - Daftar objek project
 * @param {{ query?: string, category?: string }} [filters] - Opsi filter pencarian dan kategori
 * @returns {Array<Record<string, any>>} Array baru berisi project yang sesuai kriteria
 */
export function filterProjects(projects, filters = {}) {
  if (!Array.isArray(projects)) {
    return []
  }

  const safeFilters = filters && typeof filters === 'object' ? filters : {}
  const normalizedQuery = String(safeFilters.query ?? '').trim().toLowerCase()
  const normalizedCategory = String(safeFilters.category ?? 'all').trim().toLowerCase()

  return projects.filter((project) => {
    if (!project || typeof project !== 'object') {
      return false
    }

    const projectCategory = String(project.category ?? '').trim().toLowerCase()
    const matchesCategory =
      normalizedCategory === '' ||
      normalizedCategory === 'all' ||
      projectCategory === normalizedCategory

    if (!matchesCategory) {
      return false
    }

    if (normalizedQuery === '') {
      return true
    }

    const searchableTexts = [
      project.title,
      project.summary,
      project.category,
      ...(Array.isArray(project.technologies) ? project.technologies : []),
    ]

    return searchableTexts.some((value) =>
      String(value ?? '').toLowerCase().includes(normalizedQuery)
    )
  })
}

export default filterProjects
