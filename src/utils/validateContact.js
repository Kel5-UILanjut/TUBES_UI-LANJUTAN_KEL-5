const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export const MIN_MESSAGE_LENGTH = 10

/**
 * Memvalidasi input formulir kontak secara murni (pure function) tanpa memutasi objek input.
 *
 * Aturan validasi (FR-08):
 * - name: wajib diisi (setelah trim)
 * - email: wajib diisi dan berformat email valid
 * - message: wajib diisi dan minimal 10 karakter (setelah trim)
 *
 * @param {{ name?: string, email?: string, message?: string }} [values]
 * @returns {{ isValid: boolean, errors: { name?: string, email?: string, message?: string } }}
 */
export function validateContact(values = {}) {
  const safeValues = values && typeof values === 'object' ? values : {}
  const name = String(safeValues.name ?? '').trim()
  const email = String(safeValues.email ?? '').trim()
  const message = String(safeValues.message ?? '').trim()

  const errors = {}

  if (!name) {
    errors.name = 'Nama wajib diisi.'
  }

  if (!email) {
    errors.email = 'Email wajib diisi.'
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Format email tidak valid (contoh: nama@domain.com).'
  }

  if (!message) {
    errors.message = `Pesan wajib diisi (minimal ${MIN_MESSAGE_LENGTH} karakter).`
  } else if (message.length < MIN_MESSAGE_LENGTH) {
    errors.message = `Pesan minimal ${MIN_MESSAGE_LENGTH} karakter.`
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  }
}

export default validateContact
