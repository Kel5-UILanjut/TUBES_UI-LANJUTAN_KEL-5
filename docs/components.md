# Dokumentasi Komponen UI (Sprint 3)

> PIC: **Aldinda** (`W2-ALDINDA-03`, diperbarui pada `W3-ALDINDA-03`)  
> Referensi: **NFR-03** (Reusable components & struktur kode terorganisasi)  

Dokumen ini mencatat seluruh komponen reusable yang tersedia di `src/components/`, mencakup tujuan, daftar *props*/*events*/*slots*, serta contoh pemakaiannya.

> **Konvensi Komponen (sesuai PRD Bagian 9):**
> - Penamaan file komponen menggunakan *PascalCase* multi-kata (`ProfileCard.vue`, `ContactForm.vue`).
> - Komponen reusable menerima data melalui `props` dan mengirim aksi ke parent melalui `emit` (tidak melakukan *fetch* API langsung di dalam komponen).
> - Styling mengikuti design token pada [`tailwind.config.js`](../tailwind.config.js) dan [`docs/design-system.md`](./design-system.md).

---

## Ringkasan Daftar Komponen

| Komponen | PIC | Tujuan Singkat |
|---|---|---|
| [`BaseButton.vue`](#11-basebuttonvue) | Shafa | Tombol reusable dengan varian, ukuran, dan state loading/disabled |
| [`BaseModal.vue`](#12-basemodalvue) | Shafa | Dialog modal reusable (`v-model`, tutup via `Esc` & overlay) |
| [`StateMessage.vue`](#13-statemessagevue) | Rey | Tampilan seragam untuk state `loading`, `error`, dan `empty` |
| [`NavBar.vue`](#21-navbarvue) | Faiz | Header navigasi global responsif (desktop + drawer mobile) |
| [`FooterBar.vue`](#22-footerbarvue) | Faiz | Footer global dengan navigasi cepat dan kontak tim |
| [`PageBreadcrumb.vue`](#23-pagebreadcrumbvue) | Tim | Breadcrumb navigasi dinamis sesuai route aktif |
| [`ProfileCard.vue`](#31-profilecardvue) | Aldinda | Kartu profil anggota tim (avatar fallback, skills, sosmed, link project) |
| [`ProjectCard.vue`](#32-projectcardvue) | Shafa | Kartu ringkasan project untuk Home dan Project Showcase |
| [`ImageGallery.vue`](#33-imagegalleryvue) | Shafa | Grid screenshot dengan modal preview dan navigasi prev/next |
| [`SearchBar.vue`](#34-searchbarvue) | Rico | Input pencarian project dengan tombol hapus cepat |
| [`CategoryFilter.vue`](#35-categoryfiltervue) | Rico | Dropdown filter kategori project dinamis |
| [`ContactForm.vue`](#36-contactformvue) | Aldinda | Formulir kontak dengan validasi inline, loading submit, dan feedback sukses |

---

## 1. Komponen Dasar & State

### 1.1 `BaseButton.vue`
- **Lokasi:** [`src/components/BaseButton.vue`](../src/components/BaseButton.vue)
- **PIC:** Shafa (`W2-SHAFA-01`)
- **Requirement:** `NFR-03`, `NFR-05`
- **Tujuan:** Menyediakan tombol standar yang konsisten dengan design system, mendukung varian warna, ukuran, status `disabled`, dan indikator spinner saat `loading`.

#### Props & Slots
| Nama | Tipe | Wajib | Default | Keterangan |
|---|---|---|---|---|
| `variant` | `String` | Tidak | `'primary'` | Varian visual: `'primary'`, `'secondary'`, atau `'ghost'`. |
| `size` | `String` | Tidak | `'md'` | Ukuran tombol: `'sm'`, `'md'`, atau `'lg'`. |
| `type` | `String` | Tidak | `'button'` | Tipe tombol HTML: `'button'`, `'submit'`, atau `'reset'`. |
| `disabled` | `Boolean` | Tidak | `false` | Menonaktifkan interaksi tombol. |
| `loading` | `Boolean` | Tidak | `false` | Menampilkan spinner dan otomatis menonaktifkan tombol (`aria-busy="true"`). |
| *slot* `default` | — | — | — | Label atau konten di dalam tombol. |

#### Contoh Pemakaian
```vue
<template>
  <BaseButton variant="primary" size="md" type="submit" :loading="isSubmitting">
    Kirim Pesan
  </BaseButton>
</template>
```

---

### 1.2 `BaseModal.vue`
- **Lokasi:** [`src/components/BaseModal.vue`](../src/components/BaseModal.vue)
- **PIC:** Shafa (`W2-SHAFA-01`)
- **Requirement:** `NFR-03`, `NFR-05`
- **Tujuan:** Menampilkan dialog modal melalui `<Teleport to="body">` dengan dukungan `v-model`, penguncian scroll body saat terbuka, serta penutupan via tombol close, klik overlay, dan tombol `Escape`.

#### Props, Events & Slots
| Jenis | Nama | Tipe / Payload | Default | Keterangan |
|---|---|---|---|---|
| Prop | `modelValue` | `Boolean` | `false` | Mengontrol buka/tutup modal via `v-model`. |
| Prop | `title` | `String` | `''` | Judul header modal (jika tidak memakai slot `header`). |
| Prop | `closeOnOverlay` | `Boolean` | `true` | Menutup modal saat area backdrop diklik. |
| Prop | `maxWidthClass` | `String` | `'max-w-2xl'` | Kelas lebar maksimum kontainer modal. |
| Emit | `update:modelValue` | `boolean` | — | Memperbarui state `v-model` menjadi `false` saat ditutup. |
| Emit | `close` | — | — | Dipicu setiap kali modal ditutup. |
| Slot | `header`, `default`, `footer` | — | — | Area header kustom, isi utama, dan tombol aksi footer. |

#### Contoh Pemakaian
```vue
<template>
  <BaseModal v-model="isOpen" title="Preview Gambar" max-width-class="max-w-4xl">
    <p>Konten di dalam modal.</p>
    <template #footer>
      <BaseButton variant="primary" size="sm" @click="isOpen = false">Tutup</BaseButton>
    </template>
  </BaseModal>
</template>
```

---

### 1.3 `StateMessage.vue`
- **Lokasi:** [`src/components/StateMessage.vue`](../src/components/StateMessage.vue)
- **PIC:** Rey (`W2-REY-03`)
- **Requirement:** `FR-09`
- **Tujuan:** Menampilkan indikator status data secara seragam untuk seluruh halaman yang mengambil data dari API (`loading`, `error`, dan `empty`).

#### Props, Events & Slots
| Jenis | Nama | Tipe | Default | Keterangan |
|---|---|---|---|---|
| Prop | `type` | `String` | `'empty'` | Tipe status: `'loading'`, `'error'`, atau `'empty'`. |
| Prop | `title` | `String` | `''` | Judul pesan (memakai judul default jika kosong). |
| Prop | `message` | `String` | `''` | Deskripsi pesan (memakai pesan default jika kosong). |
| Prop | `retryLabel` | `String` | `'Coba Lagi'` | Label tombol retry yang tampil saat `type === 'error'`. |
| Emit | `retry` | — | — | Dipicu saat tombol retry diklik pada state `error`. |
| Slot | `default` | — | — | Konten aksi opsional (mis. tombol reset) saat `type === 'empty'`. |

#### Contoh Pemakaian
```vue
<template>
  <StateMessage
    type="error"
    title="Gagal Memuat Data"
    :message="error"
    @retry="fetchData(true)"
  />
</template>
```

---

## 2. Komponen Navigasi & Layout

### 2.1 `NavBar.vue`
- **Lokasi:** [`src/components/NavBar.vue`](../src/components/NavBar.vue)
- **PIC:** Faiz (`W2-FAIZ-01`)
- **Requirement:** `FR-01`
- **Tujuan:** Header navigasi sticky di seluruh halaman dengan penanda route aktif (`aria-current="page"`), tombol CTA ke Project Showcase, serta menu hamburger responsif di mobile yang otomatis menutup saat berpindah route atau menekan `Escape`.
- **Props / Events:** Tidak menerima props maupun emit; membaca route aktif melalui `useRoute()`.

```vue
<template>
  <NavBar />
</template>
```

---

### 2.2 `FooterBar.vue`
- **Lokasi:** [`src/components/FooterBar.vue`](../src/components/FooterBar.vue)
- **PIC:** Faiz (`W2-FAIZ-01`)
- **Requirement:** `FR-01`
- **Tujuan:** Footer global di bagian bawah halaman yang menampilkan identitas tim, navigasi cepat ke 4 route utama, serta tautan kontak email, repository GitHub, dan halaman `/contact`.
- **Props / Events:** Tidak menerima props maupun emit.

```vue
<template>
  <FooterBar />
</template>
```

---

### 2.3 `PageBreadcrumb.vue`
- **Lokasi:** [`src/components/PageBreadcrumb.vue`](../src/components/PageBreadcrumb.vue)
- **Requirement:** `FR-10`
- **Tujuan:** Menampilkan jalur navigasi breadcrumb otomatis berdasarkan route aktif (`useRoute()`), kategori aktif di `useFilterStore()`, dan judul project aktif di `useProjectsStore()`.
- **Props / Events:** Tidak menerima props maupun emit.

```vue
<template>
  <PageBreadcrumb />
</template>
```

---

## 3. Komponen Fitur Halaman

### 3.1 `ProfileCard.vue`
- **Lokasi:** [`src/components/ProfileCard.vue`](../src/components/ProfileCard.vue)
- **PIC:** Aldinda (`W2-ALDINDA-01`)
- **Requirement:** `FR-03`
- **Tujuan:** Menampilkan kartu profil satu anggota tim (avatar dengan fallback inisial otomatis, nama, peran, badge skema, bio singkat, maksimal 5 skills + indikator `+N lainnya`, tautan GitHub & LinkedIn, serta tombol menuju halaman detail project anggota).

#### Props
| Nama | Tipe | Wajib | Default | Keterangan |
|---|---|---|---|---|
| `member` | `Object` | Ya | — | Objek anggota (`name`, `role`, `skema`, `skills`, `avatar`, `bio`, `github`, `linkedin`). |
| `projectId` | `String \| Number` | Tidak | `''` | ID project anggota untuk tombol menuju `/projects/:id`. Jika kosong, tombol nonaktif. |

#### Contoh Pemakaian
```vue
<template>
  <ProfileCard :member="member" :project-id="memberProjectId" />
</template>
```

---

### 3.2 `ProjectCard.vue`
- **Lokasi:** [`src/components/ProjectCard.vue`](../src/components/ProjectCard.vue)
- **PIC:** Shafa (`W2-SHAFA-02`)
- **Requirement:** `FR-04`
- **Tujuan:** Menampilkan ringkasan kartu project (thumbnail `screenshots[0]` rasio `16:9` dengan fallback placeholder, badge kategori, judul, ringkasan, maksimal 4 tag teknologi + `+N`, serta link klik kartu ke `/projects/:id`).

#### Props
| Nama | Tipe | Wajib | Default | Keterangan |
|---|---|---|---|---|
| `project` | `Object` | Ya | — | Objek project (`id`, `title`, `summary`, `category`, `technologies`, `screenshots`). |

#### Contoh Pemakaian
```vue
<template>
  <ProjectCard v-for="project in projects" :key="project.id" :project="project" />
</template>
```

---

### 3.3 `ImageGallery.vue`
- **Lokasi:** [`src/components/ImageGallery.vue`](../src/components/ImageGallery.vue)
- **PIC:** Shafa (`W3-SHAFA-01`)
- **Requirement:** `FR-07`
- **Tujuan:** Menampilkan grid thumbnail screenshot project (`2` kolom mobile, `3` kolom `md+`) dengan fallback gambar gagal load serta modal preview menggunakan `BaseModal` dan `BaseButton` (mendukung tombol `Sebelumnya`/`Berikutnya`, panah keyboard `ArrowLeft`/`ArrowRight`, dan `Escape` untuk menutup).

#### Props
| Nama | Tipe | Wajib | Default | Keterangan |
|---|---|---|---|---|
| `images` | `Array<string \| { src: string, alt?: string }>` | Tidak | `[]` | Daftar URL/path screenshot atau objek `{ src, alt }`. |
| `projectTitle` | `String` | Tidak | `'Project'` | Judul project untuk membentuk teks `alt` default. |

#### Contoh Pemakaian
```vue
<template>
  <ImageGallery :images="project.screenshots" :project-title="project.title" />
</template>
```

---

### 3.4 `SearchBar.vue`
- **Lokasi:** [`src/components/SearchBar.vue`](../src/components/SearchBar.vue)
- **PIC:** Rico (`W3-RICO-02`)
- **Requirement:** `FR-05`
- **Tujuan:** Input pencarian project dengan ikon pencarian, label aksesibel (`sr-only`), dan tombol hapus cepat saat input terisi.

#### Props & Events
| Jenis | Nama | Tipe | Default | Keterangan |
|---|---|---|---|---|
| Prop | `modelValue` | `String` | `''` | Nilai kata kunci pencarian (`v-model`). |
| Prop | `placeholder` | `String` | `'Cari project berdasarkan judul, ringkasan, atau teknologi...'` | Teks placeholder input. |
| Prop | `label` | `String` | `'Cari project'` | Teks label aksesibilitas input. |
| Emit | `update:modelValue` | `string` | — | Dipicu saat input berubah atau tombol hapus diklik. |

#### Contoh Pemakaian
```vue
<template>
  <SearchBar v-model="filterStore.query" />
</template>
```

---

### 3.5 `CategoryFilter.vue`
- **Lokasi:** [`src/components/CategoryFilter.vue`](../src/components/CategoryFilter.vue)
- **PIC:** Rico (`W3-RICO-02`)
- **Requirement:** `FR-05`
- **Tujuan:** Dropdown filter kategori project yang menyusun opsi unik secara dinamis dari array `categories` ditambah opsi default `Semua Kategori` (`'all'`).

#### Props & Events
| Jenis | Nama | Tipe | Default | Keterangan |
|---|---|---|---|---|
| Prop | `modelValue` | `String` | `'all'` | Kategori terpilih (`v-model`). |
| Prop | `categories` | `Array<string>` | `[]` | Daftar kategori unik dari data project. |
| Emit | `update:modelValue` | `string` | — | Dipicu saat pengguna memilih kategori baru. |

#### Contoh Pemakaian
```vue
<template>
  <CategoryFilter v-model="filterStore.category" :categories="availableCategories" />
</template>
```

---

### 3.6 `ContactForm.vue`
- **Lokasi:** [`src/components/ContactForm.vue`](../src/components/ContactForm.vue)
- **PIC:** Aldinda (`W3-ALDINDA-01`)
- **Requirement:** `FR-08`
- **Tujuan:** Formulir kontak interaktif untuk mengirim pesan kepada tim dengan validasi inline melalui fungsi murni [`validateContact`](../src/utils/validateContact.js) (nama wajib, email berformat valid, pesan minimal 10 karakter), menonaktifkan input & tombol submit (`BaseButton` loading) saat proses pengiriman simulasi berlangsung, serta menampilkan banner umpan balik sukses tanpa resource MockAPI baru.

#### Props & Events
| Jenis | Nama | Tipe / Payload | Keterangan |
|---|---|---|---|
| Props | — | — | Tidak memerlukan props. |
| Emit | `submitted` | `{ name: string, email: string, message: string }` | Dipicu setelah validasi lolos dan simulasi pengiriman selesai. |

#### Contoh Pemakaian
```vue
<script setup>
import ContactForm from '@/components/ContactForm.vue'

function onMessageSubmitted(payload) {
  console.log('Pesan terkirim:', payload)
}
</script>

<template>
  <ContactForm @submitted="onMessageSubmitted" />
</template>
```
