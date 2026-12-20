import api from './api'

/**
 * Mengambil seluruh daftar anggota tim dari MockAPI.
 * @returns {Promise<Array>}
 */
export async function getAll() {
  const response = await api.get('/members')
  return response.data
}

/**
 * Mengambil detail satu anggota tim berdasarkan ID.
 * @param {string|number} id
 * @returns {Promise<Object>}
 */
export async function getById(id) {
  if (id === undefined || id === null || String(id).trim() === '') {
    throw new Error('ID anggota tidak valid.')
  }
  const response = await api.get(`/members/${id}`)
  return response.data
}

/**
 * Memperbarui data profil anggota tim berdasarkan ID.
 * @param {string|number} id
 * @param {Record<string, any>} payload
 * @returns {Promise<Object>}
 */
export async function update(id, payload) {
  if (id === undefined || id === null || String(id).trim() === '') {
    throw new Error('ID anggota tidak valid.')
  }
  if (!payload || typeof payload !== 'object') {
    throw new Error('Data pembaruan profil tidak valid.')
  }
  const response = await api.put(`/members/${id}`, payload)
  return response.data
}

export default {
  getAll,
  getById,
  update,
}
