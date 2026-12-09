# Heuristic Evaluation Report (Draft Terisi – Minggu 3)

> **Pemilik:** Shafa (UI/UX)  
> **Task:** W3-SHAFA-03 (lanjutan W2-SHAFA-03, akan difinalisasi pada W4-SHAFA-01)  
> **Tanggal Evaluasi:** 2026-12-08  
> **Acuan:** 10 Usability Heuristics for User Interface Design (Jakob Nielsen)

---

## Skala Severity

| Skor | Tingkat | Keterangan |
|---|---|---|
| **0** | Not a problem | Bukan masalah usability. |
| **1** | Cosmetic | Masalah estetika ringan; diperbaiki jika ada sisa waktu. |
| **2** | Minor | Masalah usability kecil; prioritas perbaikan rendah. |
| **3** | Major | Masalah usability besar; penting untuk segera diperbaiki. |
| **4** | Catastrophe | Masalah kritis yang menghalangi alur pengguna; wajib diperbaiki sebelum rilis. |

---

## Hasil Evaluasi 10 Heuristik Nielsen (Minggu 3)

| No | Heuristik Nielsen | Aspek yang Diperiksa | Status | Temuan | Severity (0–4) | Saran Perbaikan |
|---|---|---|---|---|---|---|
| 1 | **Visibility of System Status** | Indikator loading/error/empty saat mengambil data API, status menu aktif di Navbar, feedback saat submit form Contact, serta indikator loading pada tombol. | [x] | `HomeView`, `AboutView`, dan `ProjectDetailView` sudah menampilkan `StateMessage` (loading/error/empty), dan `BaseButton` memiliki prop `loading`. Namun `ProjectsView` dan `ContactView` masih placeholder sehingga status pencarian dan feedback pengiriman form belum terlihat. | **3 (Major)** | Selesaikan implementasi `ProjectsView` (`W3-RICO-01/02`) dengan `StateMessage` dan `ContactView` (`W3-ALDINDA-01/02`) dengan indikator submit & pesan sukses. |
| 2 | **Match Between System and the Real World** | Bahasa Indonesia yang alami dan konsisten, label tombol/kategori jelas, serta ikon yang sesuai dengan arti umumnya. | [x] | Sebagian besar label sudah menggunakan Bahasa Indonesia yang jelas (`Lihat Detail`, `Coba Lagi`, `Kembali ke Project Showcase`), namun nama menu utama di `NavBar` masih campuran Inggris (`Home`, `About Team`, `Project Showcase`, `Contact`) sementara konten halaman berbahasa Indonesia. | **1 (Cosmetic)** | Pertahankan istilah navigasi yang disepakati di PRD (`Home`, `About Team`, `Project Showcase`, `Contact`) atau pastikan konsistensi label CTA di seluruh halaman. |
| 3 | **User Control and Freedom** | Kemudahan kembali dari Project Detail ke Showcase/About, tombol Reset filter & pencarian, serta menutup modal dengan tombol Esc, tombol ✕, atau klik overlay. | [x] | `BaseModal` dan `ImageGallery` sudah mendukung tutup via `Esc`, tombol `✕`, dan klik overlay; `ProjectDetailView` sudah menyediakan tombol kembali ke Showcase. Namun tombol Reset filter di `ProjectsView` belum tersedia karena halaman masih placeholder. | **2 (Minor)** | Pastikan tombol Reset filter pada `ProjectsView` (`W3-RICO-02`) langsung mengembalikan semua daftar project dengan satu klik. |
| 4 | **Consistency and Standards** | Konsistensi warna, tipografi, radius, dan spacing sesuai design token (`tailwind.config.js`), serta konsistensi tata letak Navbar/Footer di semua halaman. | [x] | `App.vue` masih memakai header/footer placeholder dengan warna Tailwind default (`bg-gray-50`, `text-blue-600`) alih-alih `NavBar`/`FooterBar` yang sudah memakai design token (`primary-600`, `neutral-50`). `ProjectsView` dan `ContactView` placeholder juga masih memakai warna `emerald` dan `purple`. | **3 (Major)** | Ganti header/footer di `App.vue` dengan `NavBar.vue` & `FooterBar.vue` (`W2-FAIZ-01`), dan terapkan design token pada `ProjectsView` serta `ContactView`. |
| 5 | **Error Prevention** | Validasi input pada form Contact sebelum pengiriman, tombol nonaktif saat proses submit berlangsung, dan penanganan fallback gambar/data kosong. | [x] | `ProfileCard`, `ProjectCard`, `ProjectDetailView`, dan `ImageGallery` sudah memiliki fallback placeholder saat gambar gagal dimuat (`@error`). Validasi form Contact belum dapat diuji karena `ContactForm` belum ter-merge ke branch utama. | **2 (Minor)** | Pastikan `ContactForm` (`W3-ALDINDA-01`) menonaktifkan tombol kirim saat submit berlangsung dan menampilkan validasi inline sebelum submit. |
| 6 | **Recognition Rather Than Recall** | Daftar kategori filter terlihat jelas, tag skill/teknologi mudah dipindai, dan placeholder/label form informatif. | [x] | `ProfileCard` dan `ProjectCard` sudah menampilkan badge kategori dan tag teknologi/skill yang mudah dipindai (dengan batas maksimal + indikator `+N`). Kategori filter dinamis di `ProjectsView` belum aktif. | **2 (Minor)** | Tampilkan daftar chip/dropdown kategori yang dihasilkan dinamis dari data project pada `CategoryFilter.vue` (`W3-RICO-02`). |
| 7 | **Flexibility and Efficiency of Use** | Pencarian cepat real-time di Project Showcase, navigasi langsung antar halaman melalui Navbar, dan navigasi prev/next pada galeri modal. | [x] | `ImageGallery` sudah mendukung tombol `Sebelumnya` / `Berikutnya` serta tombol panah keyboard (`ArrowLeft`/`ArrowRight`). Pencarian real-time dan persistensi filter saat kembali dari Detail (`W3-RICO-03`) belum aktif di `ProjectsView`. | **2 (Minor)** | Hubungkan `SearchBar` dan `CategoryFilter` ke Pinia `filter` store agar state pencarian tetap terjaga saat kembali dari `ProjectDetailView`. |
| 8 | **Aesthetic and Minimalist Design** | Tata letak bersih tanpa elemen mengganggu, hierarki visual jelas antara judul, ringkasan, dan metadata, serta ruang kosong (whitespace) proporsional. | [x] | `HomeView`, `AboutView`, `ProjectDetailView`, `ProfileCard`, dan `ProjectCard` sudah bersih dengan hierarki tipografi yang jelas (`Plus Jakarta Sans` + `Inter`) dan batas konten `1200px`. Tidak ditemukan elemen dekoratif yang berlebihan. | **0 (Not a problem)** | Pertahankan proporsi whitespace dan `line-clamp` pada kartu saat `ProjectsView` selesai diimplementasikan. |
| 9 | **Help Users Recognize, Diagnose, and Recover from Errors** | Pesan error API informatif disertai tombol "Coba Lagi", pesan validasi form spesifik per field, dan halaman 404 yang mengarahkan kembali ke Beranda. | [x] | `StateMessage.vue` sudah menyediakan pesan error yang jelas dengan `role="alert"` dan tombol `Coba Lagi` (`@retry`). `NotFoundView.vue` juga sudah tersedia untuk route 404. | **1 (Cosmetic)** | Pastikan pesan error timeout/offline di `api.js` tetap ramah pengguna saat diuji di Minggu 3 (`W3-REY-03`). |
| 10 | **Help and Documentation** | Tersedianya informasi kontak yang jelas, deskripsi ringkas pada setiap halaman/section, dan petunjuk jika hasil pencarian kosong. | [x] | `FooterBar` dan `HomeView`/`AboutView` sudah memiliki deskripsi ringkas dan tautan kontak. Halaman `ContactView` sebagai pusat informasi kontak & form masih placeholder. | **2 (Minor)** | Lengkapi `ContactView` (`W3-ALDINDA-02`) dengan email, GitHub, LinkedIn tim, dan petunjuk empty state yang jelas pada hasil pencarian kosong di Showcase. |

---

## Ringkasan Evaluasi (Minggu 3)

- **Tanggal Evaluasi:** `2026-12-08`
- **Evaluator:** Shafa
- **Total Temuan:** `9 temuan` (0 Catastrophe, 2 Major, 5 Minor, 2 Cosmetic, 1 aspek sudah memenuhi/Severity 0)
- **Catatan Tambahan:** Temuan *Major* terutama berasal dari `App.vue`, `ProjectsView.vue`, dan `ContactView.vue` yang masih dalam tahap integrasi/placeholder saat pengecekan Minggu 3 dilakukan. Akan dievaluasi ulang dan didokumentasikan perbandingan sebelum/sesudah pada Minggu 4 (`W4-SHAFA-01`).
