# Responsive Check Report

> **Pemilik:** Shafa (UI/UX)  
> **Task:** W3-SHAFA-02 (NFR-01)  
> **Tanggal Pengecekan:** 2026-12-08  
> **Breakpoint Uji:** `360px` (Mobile), `768px` (Tablet), `1280px` (Desktop)

---

## 1. Ringkasan Pengecekan per Halaman & Komponen

Pengecekan dilakukan terhadap struktur layout, grid, tipografi, dan kelas Tailwind pada setiap halaman/komponen di 3 ukuran layar (`360px`, `768px`, `1280px`).

| Halaman / Komponen | File | PIC | 360px (Mobile) | 768px (Tablet) | 1280px (Desktop) | Status |
|---|---|---|---|---|---|---|
| **Layout Utama** | `src/App.vue` | Rico | ⚠️ Perlu Perbaikan | ⚠️ Perlu Perbaikan | ⚠️ Perlu Perbaikan | Issue untuk PIC |
| **Navbar** | `src/components/NavBar.vue` | Faiz | ✅ OK (Hamburger) | ✅ OK (`md:flex`) | ✅ OK | Siap dipakai di `App.vue` |
| **Footer** | `src/components/FooterBar.vue` | Faiz | ✅ OK (1 kol) | ✅ OK (3 kol) | ✅ OK (3 kol) | Siap dipakai di `App.vue` |
| **Home** | `src/views/HomeView.vue` | Faiz | ✅ OK (1 kol) | ✅ OK (2–3 kol) | ✅ OK (3 kol) | Lulus |
| **About Team** | `src/views/AboutView.vue` | Aldinda | ✅ OK (1 kol) | ✅ OK (2 kol) | ✅ OK (3 kol) | Lulus |
| **ProfileCard** | `src/components/ProfileCard.vue` | Aldinda | ✅ OK | ✅ OK | ✅ OK | Lulus |
| **Project Showcase** | `src/views/ProjectsView.vue` | Rico | ⚠️ Placeholder | ⚠️ Placeholder | ⚠️ Placeholder | Issue untuk PIC |
| **Project Detail** | `src/views/ProjectDetailView.vue` | Rey | ✅ OK (1 kol) | ✅ OK | ✅ OK (2 kol) | Perlu integrasi `ImageGallery` |
| **Contact** | `src/views/ContactView.vue` | Aldinda | ⚠️ Placeholder | ⚠️ Placeholder | ⚠️ Placeholder | Issue untuk PIC |
| **BaseButton** | `src/components/BaseButton.vue` | Shafa | ✅ OK | ✅ OK | ✅ OK | Lulus |
| **BaseModal** | `src/components/BaseModal.vue` | Shafa | ✅ OK (`p-4`, `max-h-[90vh]`) | ✅ OK | ✅ OK | Lulus |
| **ProjectCard** | `src/components/ProjectCard.vue` | Shafa | ✅ OK | ✅ OK | ✅ OK | Lulus |
| **ImageGallery** | `src/components/ImageGallery.vue` | Shafa | ✅ OK (2 kol) | ✅ OK (3 kol) | ✅ OK (3 kol) | Lulus |
| **StateMessage** | `src/components/StateMessage.vue` | Rey | ✅ OK | ✅ OK | ✅ OK | Lulus |

---

## 2. Detail Pengecekan Komponen Milik Sendiri (Shafa)

1. **`BaseButton.vue`**
   - **360px / 768px / 1280px:** Padding dan ukuran font (`sm`, `md`, `lg`) proporsional, tidak menyebabkan overflow horizontal, focus ring terlihat jelas.
2. **`BaseModal.vue`**
   - **360px:** Container modal memakai `p-4` pada overlay dan `w-full max-h-[90vh] overflow-y-auto`, sehingga konten panjang tetap bisa di-scroll vertikal dan tidak terpotong di layar kecil.
   - **768px / 1280px:** Modal terpusat dengan lebar maksimal terkontrol (`max-w-2xl` default / `max-w-4xl` untuk galeri).
3. **`ProjectCard.vue`**
   - **360px / 768px / 1280px:** Thumbnail memakai `aspect-video` sehingga tinggi kartu seragam; judul (`line-clamp-2`) dan ringkasan (`line-clamp-3`) menjaga tinggi kartu tetap rapi; daftar teknologi memakai `flex-wrap` agar tidak meluber ke samping.
4. **`ImageGallery.vue`**
   - **360px:** Grid thumbnail `grid-cols-2 gap-3`, cukup lega dan mudah disentuh; gambar di dalam modal memakai `max-h-[70vh] object-contain` agar muat utuh di layar ponsel.
   - **768px / 1280px:** Grid otomatis berubah menjadi 3 kolom (`md:grid-cols-3`); tombol navigasi `Sebelumnya` dan `Berikutnya` di footer modal tersusun rapi.

---

## 3. Temuan di File Anggota Lain (Untuk Dibuatkan Issue ke PIC)

Sesuai aturan kepemilikan file (`PRD.md` bagian 12.3), temuan di luar file Shafa dicatat di sini agar dibuatkan issue untuk masing-masing PIC:

| No | File | PIC | Breakpoint Terdampak | Deskripsi Temuan | Rekomendasi Perbaikan |
|---|---|---|---|---|---|
| 1 | `src/App.vue` | **Rico** | `360px`, `768px`, `1280px` | Masih menggunakan header & footer placeholder (belum memakai `<NavBar />` dan `<FooterBar />`). Pada `360px`, deretan 4 link navigasi horizontal di header placeholder berisiko berdesakan/wrap karena belum ada hamburger menu. Selain itu, warna masih memakai `bg-gray-50` & `text-blue-600` (bukan token `neutral-50` / `primary-600`). | Integrasikan `<NavBar />` dan `<FooterBar />` (`W2-FAIZ-01`), serta gunakan kelas token `bg-neutral-50` dan `.content-wrapper`. |
| 2 | `src/views/ProjectsView.vue` | **Rico** | `360px` | Halaman masih berupa placeholder Minggu 1 (`W3-RICO-01` & `W3-RICO-02` belum ter-merge). Baris search + filter memakai `flex items-center gap-3` tanpa `flex-col sm:flex-row`, sehingga di `360px` input dan tombol filter berdesakan. | Implementasikan halaman Showcase final dengan grid responsif (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3`), `SearchBar`, `CategoryFilter` (`flex-col sm:flex-row`), dan `ProjectCard`. |
| 3 | `src/views/ContactView.vue` | **Aldinda** | `360px`, `768px`, `1280px` | Halaman masih berupa placeholder Minggu 1 (`W3-ALDINDA-01` & `W3-ALDINDA-02` belum ter-merge) dan masih memakai warna `bg-purple-50`. | Implementasikan layout responsif (`grid-cols-1 lg:grid-cols-2`) dengan `ContactForm` dan info kontak tim sesuai design token. |
| 4 | `src/views/ProjectDetailView.vue` | **Rey** | `360px`, `768px`, `1280px` | Masih menggunakan stub galeri sementara. | Ganti stub galeri dengan komponen `<ImageGallery :images="screenshots" :project-title="project.title" />` (`W3-SHAFA-01`). |
