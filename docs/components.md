# Dokumentasi Komponen UI (Sprint 2)

> PIC: **Aldinda** (`W2-ALDINDA-03`)  
> Referensi: **NFR-03** (Reusable components & struktur kode terorganisasi)  

Dokumen ini mencatat daftar komponen reusable yang sudah tersedia di `src/components/` hingga Sprint 2, mencakup tujuan, daftar *props*/*events*/*slots*, serta contoh pemakaiannya.

> **Konvensi Komponen (sesuai PRD Bagian 9):**
> - Penamaan file komponen menggunakan *PascalCase* multi-kata (`ProfileCard.vue`, `StateMessage.vue`).
> - Komponen reusable menerima data melalui `props` dan mengirim aksi ke parent melalui `emit` (tidak melakukan *fetch* API langsung di dalam komponen).
> - Styling mengikuti design token pada [`tailwind.config.js`](../tailwind.config.js) dan [`docs/design-system.md`](./design-system.md).

---

## 1. Daftar Komponen yang Sudah Tersedia

### 1.1 `ProfileCard.vue`
- **Lokasi:** [`src/components/ProfileCard.vue`](../src/components/ProfileCard.vue)
- **PIC:** Aldinda (`W2-ALDINDA-01`)
- **Requirement:** `FR-03`
- **Tujuan:** Menampilkan kartu profil satu anggota tim secara ringkas dan konsisten, mencakup avatar (dengan fallback inisial otomatis jika gambar gagal dimuat atau kosong), nama, peran, badge skema, bio singkat, daftar keahlian (*skills*), tautan GitHub & LinkedIn, serta tombol navigasi menuju halaman detail project milik anggota tersebut.

#### Props
| Nama | Tipe | Wajib | Default | Keterangan |
|---|---|---|---|---|
| `member` | `Object` | Ya | — | Objek data anggota dari resource `members` (`name`, `role`, `skema`, `skills`, `avatar`, `bio`, `github`, `linkedin`). |
| `projectId` | `String \| Number` | Tidak | `''` | ID project milik anggota untuk mengarahkan tombol **Lihat Project** ke route `/projects/:id`. Jika kosong, tombol ditampilkan dalam status nonaktif (*Project Belum Tersedia*). |

#### Perilaku Bawaan
- **Fallback Avatar:** Jika `member.avatar` kosong atau gagal dimuat (`@error`), komponen menampilkan avatar inisial dari nama anggota (maksimal 2 huruf kapital).
- **Tampilan Skills:** Menampilkan maksimal 5 *skill* pertama dan indikator `+N lainnya` jika jumlah *skill* melebihi 5 agar tinggi kartu tetap seragam di dalam grid.
- **Tautan Eksternal:** Tautan `GitHub` dan `LinkedIn` hanya dirender jika properti URL tersedia dan dibuka di tab baru dengan `rel="noopener noreferrer"`.

#### Contoh Pemakaian
```vue
<script setup>
import ProfileCard from '@/components/ProfileCard.vue'

const member = {
  id: '1',
  name: 'Aldinda Cinta Lestari',
  role: 'IT Governance & Information Security',
  skema: 'IT Governance',
  skills: ['IT Governance', 'ISO/IEC 27001:2022', 'ISMS', 'IT Risk Management', 'SOP Development'],
  avatar: '/images/members/aldinda.webp',
  bio: 'Berfokus pada tata kelola TI dan keamanan informasi.',
  github: 'https://github.com/aldindacl',
  linkedin: 'https://www.linkedin.com/in/aldinda-cinta-lestari/',
}
</script>

<template>
  <ProfileCard :member="member" project-id="1" />
</template>
```

---

### 1.2 `StateMessage.vue`
- **Lokasi:** [`src/components/StateMessage.vue`](../src/components/StateMessage.vue)
- **PIC:** Rey (`W2-REY-03`)
- **Requirement:** `FR-09`
- **Tujuan:** Menampilkan indikator status data secara seragam untuk seluruh halaman yang mengambil data dari API, yaitu state `loading` (spinner), `error` (pesan error + tombol coba lagi), dan `empty` (pesan data kosong + opsional slot aksi).

#### Props
| Nama | Tipe | Wajib | Default | Keterangan |
|---|---|---|---|---|
| `type` | `String` | Tidak | `'empty'` | Menentukan tampilan state. Nilai yang valid: `'loading'`, `'error'`, `'empty'`. |
| `title` | `String` | Tidak | `''` | Judul pesan. Jika kosong, memakai judul default sesuai `type` (`Memuat Data`, `Gagal Memuat Data`, `Data Tidak Ditemukan`). |
| `message` | `String` | Tidak | `''` | Deskripsi pesan. Jika kosong, memakai pesan default sesuai `type`. |
| `retryLabel` | `String` | Tidak | `'Coba Lagi'` | Teks tombol aksi yang hanya tampil saat `type === 'error'`. |

#### Events (`emit`)
| Nama Event | Payload | Keterangan |
|---|---|---|
| `retry` | — | Dipicu ketika pengguna mengklik tombol retry pada state `error`. |

#### Slots
| Nama Slot | Keterangan |
|---|---|
| `default` | Konten tambahan opsional (misalnya tombol reset filter atau muat ulang) yang dirender pada state `empty`. |

#### Contoh Pemakaian
```vue
<script setup>
import StateMessage from '@/components/StateMessage.vue'

function handleRetry() {
  // Panggil ulang fetch store dengan force: true
}
</script>

<template>
  <!-- State Loading -->
  <StateMessage
    type="loading"
    title="Memuat Profil Tim"
    message="Sedang mengambil data anggota tim dari server..."
  />

  <!-- State Error -->
  <StateMessage
    type="error"
    title="Gagal Memuat Profil Tim"
    message="Tidak dapat terhubung ke server."
    retry-label="Coba Lagi"
    @retry="handleRetry"
  />

  <!-- State Empty dengan slot aksi -->
  <StateMessage
    type="empty"
    title="Data Tidak Ditemukan"
    message="Tidak ada project yang sesuai dengan pencarian Anda."
  >
    <button type="button" class="rounded-button bg-primary-600 px-4 py-2 text-sm text-white">
      Reset Filter
    </button>
  </StateMessage>
</template>
```

---

## 2. Daftar Komponen Terkait pada Rencana Sprint 2 (Menunggu Merge)

Komponen berikut termasuk dalam lingkup Sprint 2 pada backlog tim namun belum tersedia di `src/components/` pada branch ini dan akan didokumentasikan detail *props*/*emit*-nya setelah di-merge:

| Komponen | PIC | Task ID | Tujuan Singkat |
|---|---|---|---|
| `NavBar.vue` | Faiz | `W2-FAIZ-01` | Navigasi global 5 halaman (desktop & hamburger menu mobile) |
| `FooterBar.vue` | Faiz | `W2-FAIZ-01` | Footer global dengan tautan kontak dan informasi tim |
| `BaseButton.vue` | Shafa | `W2-SHAFA-01` | Tombol reusable dengan varian `primary`/`secondary`/`ghost`, ukuran, `disabled`, dan `loading` |
| `BaseModal.vue` | Shafa | `W2-SHAFA-01` | Modal reusable (`v-model`, tutup via `Esc` dan klik overlay) |
| `ProjectCard.vue` | Shafa | `W2-SHAFA-02` | Kartu ringkasan project untuk Home dan Project Showcase |
