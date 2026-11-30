# Dokumentasi Test Case & Strategi Pengujian

> PIC QA Automation: **Faiz**  
> Referensi: NFR-05 (Heuristik usability & keandalan alur utama), FR-01 s/d FR-10

## Strategi Pengujian

Pengujian aplikasi Team Portfolio dilakukan secara berlapis dengan menggabungkan pengujian fungsional otomatis *end-to-end* (E2E) menggunakan Selenium WebDriver untuk memverifikasi alur utama pengguna (`Home -> Project Showcase -> Project Detail -> Contact`), navigasi antarhalaman, fitur pencarian dan filter kategori, validasi form kontak, serta penanganan state data (`loading`, `error`, dan `empty`), yang dilengkapi dengan *unit test* ringan menggunakan Vitest untuk fungsi murni pada `src/utils/` dan state store Pinia. Eksekusi pengujian dimulai dari *smoke test* lokal pada Sprint 1, dilanjutkan pengujian fitur inti pada Sprint 2 dan Sprint 3 di lingkungan lokal, serta diakhiri dengan *regression test* lintas browser modern (Chrome, Firefox, dan Microsoft Edge) dan pemeriksaan responsivitas (360px, 768px, dan 1280px) pada URL produksi Vercel di Sprint 4, di mana setiap ketidaksesuaian yang ditemukan dicatat pada kolom temuan untuk ditindaklanjuti sebagai *issue bug* sesuai prioritas.

## Daftar Test Case

### Sprint 1 & Sprint 2 — Navbar, Footer, dan Halaman Home (`W1-FAIZ-02`, `W2-FAIZ-03`)

| ID | Skenario | Langkah | Expected | Actual | Pass/Fail | Temuan |
|---|---|---|---|---|---|---|
| TC-001 | Smoke test halaman Home terbuka | 1. Jalankan server aplikasi lokal<br>2. Buka URL `/` melalui Selenium WebDriver (`smoke.home.test.js`) | Halaman `/` terbuka tanpa error, `<title>` memuat `Home - Team Portfolio`, dan heading utama tampil | Halaman `/` terbuka, title `Home - Team Portfolio`, heading `Halo, Kami Adalah Tim Kelompok 5` tampil | Pass | - |
| TC-002 | Navigasi Navbar antar halaman utama | 1. Buka `/` <br>2. Klik menu `About Team`, `Project Showcase`, `Contact`, lalu kembali ke `Home` (`navigation.test.js`) | Setiap link mengarah ke route `/about`, `/projects`, `/contact`, dan `/`; judul & heading masing-masing halaman tampil | Seluruh perpindahan route berhasil dengan judul dan heading halaman sesuai | Pass | `src/App.vue` masih memakai header placeholder Rico; perlu verifikasi ulang setelah `<NavBar />` diintegrasikan di `App.vue` |
| TC-003 | Penandaan menu aktif pada `NavBar.vue` | 1. Buka `/` lalu pindah ke `/about`, `/projects`, `/projects/:id`, dan `/contact`<br>2. Periksa class aktif & `aria-current="page"` | Link rute aktif memiliki gaya highlight `bg-primary-50 text-primary-700` dan atribut `aria-current="page"` | - | Pending | Menunggu integrasi `<NavBar />` oleh Rico di `src/App.vue` |
| TC-004 | Menu hamburger responsif pada mobile (360px) | 1. Atur viewport browser ke lebar `360px`<br>2. Klik tombol hamburger di `NavBar.vue`<br>3. Pilih salah satu menu | Tombol hamburger tampil, drawer `#mobile-nav-menu` terbuka, dan otomatis tertutup setelah memilih menu atau menekan `Esc` | - | Pending | Menunggu integrasi `<NavBar />` oleh Rico di `src/App.vue` |
| TC-005 | `FooterBar.vue` menampilkan navigasi dan tautan kontak | 1. Gulir ke bagian bawah halaman mana saja<br>2. Periksa daftar navigasi cepat dan tautan kontak | Footer menampilkan navigasi 4 rute utama, email tim (`mailto:`), link GitHub tim, dan tautan ke `/contact` | - | Pending | Menunggu integrasi `<FooterBar />` oleh Rico di `src/App.vue` |
| TC-006 | Home menampilkan Hero identitas tim, 3 fokus tim, dan CTA | 1. Buka `/` (`navigation.test.js`)<br>2. Periksa `#home-hero-heading`, 3 kartu fokus tim, dan klik CTA `Lihat Project Kami` | Hero identitas Kelompok 5 tampil, terdapat tepat 3 kartu fokus kolaborasi, dan klik CTA mengarah ke `/projects` | Hero tampil, ditemukan 3 kartu fokus tim, klik CTA berpindah ke `/projects` | Pass | - |
| TC-007 | Home menampilkan 3 Highlight Project dari Pinia store | 1. Konfigurasi `.env` dengan `VITE_API_BASE_URL` aktif berisi 5 project<br>2. Buka `/` | Section Highlight Project menampilkan maksimal 3 `ProjectCard` dari `useProjectsStore` yang dapat diklik ke `/projects/:id` | - | Pending | Belum diuji dengan MockAPI live karena `.env` belum tersedia di lokal |
| TC-008 | Home menangani state `loading`, `error`, dan `empty` | 1. Buka `/` saat fetch berjalan (`loading`), saat API gagal (`error`), dan saat data kosong (`empty`)<br>2. Klik tombol `Coba Lagi` / `Muat Ulang` | `StateMessage` tampil sesuai kondisi dan tombol retry memanggil ulang `fetchAll({ force: true })` | Tanpa `.env`, section Highlight Project aman menampilkan `StateMessage` (`role="status"`, state `empty`) tanpa error runtime | Pass (Parsial) | Kondisi `loading` dan `error` dengan simulasi API gagal akan dilengkapi di Sprint 3 |

### Sprint 3 (Terencana) — Showcase, Detail, dan Contact

| ID | Skenario | Langkah | Expected | Actual | Pass/Fail | Temuan |
|---|---|---|---|---|---|---|
| TC-009 | Daftar project tampil di Showcase | 1. Buka `/projects`<br>2. Tunggu data selesai dimuat | Kartu project tampil memuat judul, ringkasan, badge kategori, tag teknologi, dan gambar | - | Pending | - |
| TC-010 | Pencarian & filter kategori di Showcase | 1. Buka `/projects`<br>2. Ketik kata kunci pada kolom pencarian dan pilih kategori<br>3. Klik tombol reset | Daftar project terfilter sesuai input, *empty state* muncul bila hasil kosong, dan reset mengembalikan daftar awal | - | Pending | - |
| TC-011 | Halaman Project Detail & galeri modal | 1. Klik salah satu kartu di `/projects`<br>2. Buka modal preview gambar dan tekan tombol `Esc` | Detail project tampil lengkap (latar belakang, tujuan, fitur, kontribusi, link repo), modal preview terbuka dan tertutup dengan `Esc` | - | Pending | - |
| TC-012 | Validasi dan pengiriman form Contact | 1. Buka `/contact`<br>2. Kirim form kosong lalu isi data valid dan kirim ulang | Pesan error inline tampil saat field tidak valid, dan umpan balik sukses tampil setelah data valid dikirim | - | Pending | - |

## Aturan Pengisian

- **ID**: Kode unik test case (`TC-XXX`).
- **Skenario**: Nama ringkas fitur atau alur yang diuji.
- **Langkah**: Urutan aksi yang dilakukan penguji atau skrip otomatis.
- **Expected**: Hasil yang diharapkan sesuai FR/NFR pada PRD.
- **Actual**: Hasil aktual yang diamati saat eksekusi pengujian.
- **Pass/Fail**: Status hasil uji (`Pass`, `Fail`, atau `Pending`).
- **Temuan**: Ringkasan bug/catatan beserta referensi nomor *issue* jika status `Fail`.
