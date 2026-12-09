import { describe, expect, it } from 'vitest'
import { MIN_MESSAGE_LENGTH, validateContact } from '@/utils/validateContact'

describe('validateContact (pure function)', () => {
  it('menolak nama yang kosong atau hanya berisi spasi', () => {
    const emptyResult = validateContact({
      name: '',
      email: 'aldinda@example.com',
      message: 'Halo tim, saya tertarik berkolaborasi dengan kalian.',
    })

    const whitespaceResult = validateContact({
      name: '   ',
      email: 'aldinda@example.com',
      message: 'Halo tim, saya tertarik berkolaborasi dengan kalian.',
    })

    expect(emptyResult.isValid).toBe(false)
    expect(emptyResult.errors.name).toBeTruthy()
    expect(emptyResult.errors.email).toBeUndefined()
    expect(emptyResult.errors.message).toBeUndefined()

    expect(whitespaceResult.isValid).toBe(false)
    expect(whitespaceResult.errors.name).toBeTruthy()
  })

  it('menolak email yang kosong atau berformat tidak valid', () => {
    const emptyEmail = validateContact({
      name: 'Aldinda',
      email: '',
      message: 'Pesan valid lebih dari sepuluh karakter.',
    })

    const invalidEmails = ['bukan-email', 'aldinda@', '@domain.com', 'aldinda@domain', 'a b@c.com']

    expect(emptyEmail.isValid).toBe(false)
    expect(emptyEmail.errors.email).toBeTruthy()

    for (const email of invalidEmails) {
      const result = validateContact({
        name: 'Aldinda',
        email,
        message: 'Pesan valid lebih dari sepuluh karakter.',
      })
      expect(result.isValid).toBe(false)
      expect(result.errors.email).toBeTruthy()
    }
  })

  it(`menolak pesan yang kosong atau kurang dari ${MIN_MESSAGE_LENGTH} karakter setelah trim`, () => {
    const emptyMessage = validateContact({
      name: 'Aldinda',
      email: 'aldinda@example.com',
      message: '',
    })

    const shortMessage = validateContact({
      name: 'Aldinda',
      email: 'aldinda@example.com',
      message: 'Halo tim!',
    })

    const paddedShortMessage = validateContact({
      name: 'Aldinda',
      email: 'aldinda@example.com',
      message: '   pendek   ',
    })

    expect(emptyMessage.isValid).toBe(false)
    expect(emptyMessage.errors.message).toBeTruthy()

    expect(shortMessage.isValid).toBe(false)
    expect(shortMessage.errors.message).toContain(String(MIN_MESSAGE_LENGTH))

    expect(paddedShortMessage.isValid).toBe(false)
    expect(paddedShortMessage.errors.message).toBeTruthy()
  })

  it('menerima input yang valid tanpa memutasi objek input', () => {
    const input = {
      name: '  Aldinda Cinta Lestari  ',
      email: '  cintaaldinda@gmail.com  ',
      message: '  Saya ingin berdiskusi mengenai proyek portofolio tim.  ',
    }
    const snapshot = structuredClone(input)

    const result = validateContact(input)

    expect(result).toEqual({
      isValid: true,
      errors: {},
    })
    expect(input).toEqual(snapshot)
  })

  it('mengembalikan semua error sekaligus jika seluruh field kosong atau input tidak valid', () => {
    const result = validateContact(null)

    expect(result.isValid).toBe(false)
    expect(result.errors.name).toBeTruthy()
    expect(result.errors.email).toBeTruthy()
    expect(result.errors.message).toBeTruthy()
  })
})
