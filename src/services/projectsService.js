import api from './api'

/**
 * Mengambil seluruh daftar project dari MockAPI.
 * @returns {Promise<Array>}
 */
export async function getAll() {
  const response = await api.get('/projects')
  return response.data
}

/**
 * Mengambil detail satu project berdasarkan ID.
 * @param {string|number} id
 * @returns {Promise<Object>}
 */
export async function getById(id) {
  if (id === undefined || id === null || String(id).trim() === '') {
    throw new Error('ID project tidak valid.')
  }
  const response = await api.get(`/projects/${id}`)
  return response.data
}

export default {
  getAll,
  getById,
}
