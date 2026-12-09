import axios from 'axios'

export const DEFAULT_TIMEOUT_MS = 20000

const STATUS_MESSAGES = {
  400: 'Permintaan tidak valid.',
  404: 'Data tidak ditemukan.',
  408: 'Permintaan ke server melebihi batas waktu. Silakan coba lagi.',
  429: 'Terlalu banyak permintaan ke server. Silakan tunggu sebentar.',
}

/**
 * Menormalisasi error dari Axios menjadi Error dengan pesan yang mudah dibaca.
 * Menyertakan metadata `status`, `code`, `isTimeout`, `isNetworkError`, dan `isNotFound`.
 *
 * @param {unknown} error
 * @returns {Error & {
 *   status?: number,
 *   code?: string,
 *   isTimeout: boolean,
 *   isNetworkError: boolean,
 *   isNotFound: boolean,
 *   originalError?: unknown
 * }}
 */
export function normalizeApiError(error) {
  let message = 'Terjadi kesalahan saat memproses permintaan.'
  let status
  let code
  let isTimeout = false
  let isNetworkError = false
  let isNotFound = false

  if (axios.isAxiosError(error)) {
    code = error.code
    status = error.response?.status

    const timeoutError =
      error.code === 'ECONNABORTED' ||
      error.code === 'ETIMEDOUT' ||
      status === 408 ||
      /timeout/i.test(error.message || '')

    if (timeoutError) {
      isTimeout = true
      message = 'Koneksi ke server melebihi batas waktu. Silakan coba lagi.'
    } else if (!error.response) {
      isNetworkError = true
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        message = 'Tidak ada koneksi internet. Periksa jaringan Anda lalu coba lagi.'
      } else {
        message = 'Tidak dapat terhubung ke server. Periksa koneksi internet atau konfigurasi API.'
      }
    } else if (status === 404) {
      isNotFound = true
      message = STATUS_MESSAGES[404]
    } else if (status && STATUS_MESSAGES[status]) {
      message = STATUS_MESSAGES[status]
    } else if (status && status >= 500) {
      message = 'Terjadi kesalahan pada server. Silakan coba lagi nanti.'
    } else if (typeof error.response.data?.message === 'string' && error.response.data.message.trim()) {
      message = error.response.data.message.trim()
    } else if (error.message) {
      message = error.message
    }
  } else if (error instanceof Error && error.message) {
    message = error.message
    status = error.status
    code = error.code
    isTimeout = Boolean(error.isTimeout) || code === 'ECONNABORTED' || code === 'ETIMEDOUT'
    isNetworkError = Boolean(error.isNetworkError)
    isNotFound = Boolean(error.isNotFound) || status === 404
  }

  const normalized = new Error(message)
  if (status !== undefined) normalized.status = status
  if (code !== undefined) normalized.code = code
  normalized.isTimeout = isTimeout
  normalized.isNetworkError = isNetworkError
  normalized.isNotFound = isNotFound
  normalized.originalError = error
  return normalized
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  timeout: DEFAULT_TIMEOUT_MS,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error?.config
    const normalized = normalizeApiError(error)

    // Retry otomatis 1x untuk request GET yang terkena timeout (mis. cold start MockAPI)
    if (
      normalized.isTimeout &&
      config &&
      String(config.method || 'get').toLowerCase() === 'get' &&
      !config._retried
    ) {
      config._retried = true
      await new Promise((resolve) => setTimeout(resolve, 400))
      return api.request(config)
    }

    return Promise.reject(normalized)
  }
)

export { api }
export default api
