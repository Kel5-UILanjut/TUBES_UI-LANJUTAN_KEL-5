# Dokumentasi Test Case & Strategi Pengujian

> PIC QA Automation: **Faiz**  
> Referensi: NFR-05 (Heuristik usability & keandalan alur utama), FR-01 s/d FR-10  
> Eksekusi Sprint 3 terakhir: **2026-12-09** (Chrome headless via Selenium WebDriver + Vitest)

## Strategi Pengujian

Pengujian aplikasi Team Portfolio dilakukan secara berlapis dengan menggabungkan pengujian fungsional otomatis *end-to-end* (E2E) menggunakan Selenium WebDriver untuk memverifikasi alur utama pengguna (`Home -> Project Showcase -> Project Detail -> Contact`), navigasi antarhalaman, fitur pencarian dan filter kategori, validasi form kontak, serta penanganan state data (`loading`, `error`, dan `empty`), yang dilengkapi dengan *unit test* ringan menggunakan Vitest untuk fungsi murni pada `src/utils/` dan state store Pinia. Eksekusi pengujian dimulai dari *smoke test* lokal pada Sprint 1, dilanjutkan pengujian fitur inti pada Sprint 2 dan Sprint 3 di lingkungan lokal, serta diakhiri dengan *regression test* lintas browser modern (Chrome, Firefox, dan Microsoft Edge) dan pemeriksaan responsivitas (360px, 768px, dan 1280px) pada URL produksi Vercel di Sprint 4, di mana setiap ketidaksesuaian yang ditemukan dicatat pada kolom temuan untuk ditindaklanjuti sebagai *issue bug* sesuai prioritas.

## Daftar Test Case

### Sprint 1 & Sprint 2 — Navbar, Footer, dan Halaman Home (`W1-FAIZ-02`, `W2-FAIZ-03`)

| ID | Skenario | Langkah | Expected | Actual | Pass/Fail | Temuan |
|---|---|---|---|---|---|---|
| TC-001 | Smoke test halaman Home terbuka | 1. Jalankan server aplikasi lokal<br>2. Buka URL `/` melalui Selenium WebDriver (`smoke.home.test.js`) | Halaman `/` terbuka tanpa error, `<title>` memuat `Home - Team Portfolio`, dan heading utama tampil | Halaman `/` terbuka, title `Home - Team Portfolio`, heading `Halo, Kami Adalah Tim Kelompok 5` tampil | Pass | - |
| TC-002 | Navigasi Navbar antar halaman utama | 1. Buka `/` <br>2. Klik menu `About Team`, `Project Showcase`, `Contact`, lalu kembali ke `Home` (`navigation.test.js`) | Setiap link mengarah ke route `/about`, `/projects`, `/contact`, dan `/`; judul & heading masing-masing halaman tampil | Seluruh perpindahan route berhasil dengan judul dan heading halaman sesuai | Pass | `src/App.vue` masih memakai header placeholder Rico (lihat `BUG-001`) |
| TC-003 | Penandaan menu aktif pada `NavBar.vue` | 1. Buka `/` lalu pindah ke `/about`, `/projects`, `/projects/:id`, dan `/contact`<br>2. Periksa class aktif & `aria-current="page"` | Link rute aktif memiliki gaya highlight `bg-primary-50 font-semibold text-primary-700` dan atribut `aria-current="page"` | `src/App.vue` masih memakai header placeholder (`<NavBar />` belum dipasang) | Fail | Lihat `BUG-001` (PIC: Rico, Prioritas: High) |
| TC-004 | Menu hamburger responsif pada mobile (360px) | 1. Atur viewport browser ke lebar `360px`<br>2. Klik tombol hamburger di `NavBar.vue`<br>3. Pilih salah satu menu | Tombol hamburger tampil, drawer `#mobile-nav-menu` terbuka, dan otomatis tertutup setelah memilih menu atau menekan `Esc` | Tombol hamburger tidak ada di UI karena `src/App.vue` masih memakai header placeholder | Fail | Lihat `BUG-001` (PIC: Rico, Prioritas: High) |
| TC-005 | `FooterBar.vue` menampilkan navigasi dan tautan kontak | 1. Gulir ke bagian bawah halaman mana saja<br>2. Periksa daftar navigasi cepat dan tautan kontak | Footer menampilkan navigasi 4 rute utama, email tim (`mailto:`), link GitHub tim, dan tautan ke `/contact` | Footer di `src/App.vue` masih placeholder teks copyright statis (`<FooterBar />` belum dipasang) | Fail | Lihat `BUG-001` (PIC: Rico, Prioritas: High) |
| TC-006 | Home menampilkan Hero identitas tim, 3 fokus tim, dan CTA | 1. Buka `/` (`navigation.test.js`)<br>2. Periksa `#home-hero-heading`, 3 kartu fokus tim, dan klik CTA `Lihat Project Kami` | Hero identitas Kelompok 5 tampil, terdapat tepat 3 kartu fokus kolaborasi, dan klik CTA mengarah ke `/projects` | Hero tampil, ditemukan 3 kartu fokus tim, klik CTA berpindah ke `/projects` | Pass | - |
| TC-007 | Home menampilkan Highlight Project dari Pinia store | 1. Pastikan `.env` dengan `VITE_API_BASE_URL` aktif terpasang<br>2. Buka `/` dan periksa kartu pada section Highlight Project | Section Highlight Project menampilkan kartu `ProjectCard` dari `useProjectsStore` yang dapat diklik menuju `/projects/:id` | Kartu Highlight Project tampil dari MockAPI dan berhasil diklik menuju `/projects/:id` saat eksekusi `TC-011` | Pass | Pada cold start MockAPI (~15s), request awal sempat melebihi timeout 10s sebelum retry berhasil (lihat `BUG-007`) |
| TC-008 | Home menangani state `loading`, `error`, dan `empty` | 1. Buka `/` saat data kosong atau tanpa `.env` (`empty`) dan saat `VITE_API_BASE_URL` salah (`error`)<br>2. Klik tombol `Coba Lagi` | `StateMessage` tampil sesuai kondisi dan tombol retry memanggil ulang `fetchAll({ force: true })` | State `empty` terverifikasi di Sprint 2 dan state `error` + tombol `Coba Lagi` terverifikasi lewat `TC-013` | Pass | - |

### Sprint 3 — Alur Utama, Search/Filter, State Error, dan Unit Test (`W3-FAIZ-01`, `W3-FAIZ-02`, `W3-FAIZ-03`)

| ID | Skenario | Langkah | Expected | Actual | Pass/Fail | Temuan |
|---|---|---|---|---|---|---|
| TC-009 | Home -> Showcase menampilkan daftar `ProjectCard` | 1. Buka `/` lalu klik CTA `Lihat Project Kami` (`main-flow.e2e.js`)<br>2. Periksa daftar `ProjectCard` pada `/projects` | Halaman `/projects` menampilkan grid `ProjectCard` dari store (`a[href^="/projects/"]`) | Belum ada `ProjectCard` di `/projects`; halaman masih placeholder Minggu 1 | Fail | Lihat `BUG-002` (PIC: Rico, Prioritas: High) |
| TC-010a | Search di Showcase menampilkan hasil yang cocok | 1. Buka `/projects` (`search-filter-state.e2e.js`)<br>2. Ketik kata kunci judul project pada input pencarian | Daftar `ProjectCard` tersaring menampilkan project yang cocok | Input pencarian masih `disabled` pada placeholder `ProjectsView.vue` | Fail | Lihat `BUG-003` (PIC: Rico, Prioritas: High) |
| TC-010b | Search tanpa hasil menampilkan *empty state* di Showcase | 1. Buka `/projects` (`search-filter-state.e2e.js`)<br>2. Ketik kata kunci yang tidak ada di data | 0 kartu tampil dan `StateMessage` (`[role="status"]`) tampil | Input pencarian masih `disabled` pada placeholder `ProjectsView.vue` | Fail | Lihat `BUG-003` (PIC: Rico, Prioritas: High) |
| TC-010c | Filter kategori dan tombol Reset di Showcase | 1. Buka `/projects` (`search-filter-state.e2e.js`)<br>2. Pilih kategori lalu klik tombol Reset | Kartu tersaring sesuai kategori dan kembali penuh setelah Reset | Filter kategori masih tombol `disabled` pada placeholder `ProjectsView.vue` | Fail | Lihat `BUG-003` (PIC: Rico, Prioritas: High) |
| TC-011 | Alur Project Detail, modal screenshot + `Esc`, dan navigasi kembali | 1. Buka `/` lalu klik `ProjectCard` menuju `/projects/:id` (`main-flow.e2e.js`)<br>2. Periksa section detail, klik screenshot lalu tekan `Esc`<br>3. Uji navigasi ke `/projects`, `/about`, dan `/contact` | Detail tampil lengkap, modal preview terbuka dan tertutup dengan `Esc`, serta tautan kembali ke Showcase, About, dan Contact berfungsi | Detail `"Sistem Pendukung Keputusan (SPK) Rekomendasi Tempat Magang Berbasis Profile Matching"` tampil lengkap, modal + `Esc` berfungsi, navigasi kembali ke Showcase/About/Contact berhasil | Pass | Galeri di `ProjectDetailView.vue` masih stub sementara, belum memakai `<ImageGallery />` (`BUG-005`, PIC: Rey, Prioritas: Medium) |
| TC-012 | Halaman Contact menampilkan `ContactForm` aktif | 1. Buka `/contact` (`main-flow.e2e.js`)<br>2. Periksa keberadaan `<form>` dengan input aktif dan tombol submit | Informasi kontak tim dan `ContactForm` interaktif tampil di `/contact` | `ContactView.vue` masih placeholder Minggu 1, belum ada elemen form | Fail | Lihat `BUG-004` (PIC: Aldinda, Prioritas: High) |
| TC-013 | Simulasi error API dengan `VITE_API_BASE_URL` salah | 1. Jalankan server port `5174` dengan `VITE_API_BASE_URL=http://127.0.0.1:59999/api/v1` (`search-filter-state.e2e.js`)<br>2. Buka `/` dan klik tombol `Coba Lagi` | `StateMessage` (`[role="alert"]`) tampil dengan pesan jelas dan tombol `Coba Lagi` dapat diklik | Alert `"Gagal Memuat Highlight Project"` tampil dan tombol `Coba Lagi` responsif | Pass | - |
| TC-014 | Eksekusi unit test Vitest (`npx vitest run`) | 1. Jalankan `npx vitest run` | Seluruh test di `tests/unit/` pass tanpa memicu error suite lain | 10 unit test di `tests/unit/filterProjects.spec.js` pass, tetapi 2 file E2E lama (`*.test.js`) ikut dijalankan Vitest dan gagal (`No test suite found in file`) | Fail | Lihat `BUG-006` (PIC: Rico / Faiz, Prioritas: Medium) |

---

## Daftar Temuan / Issue Bug (Hasil Eksekusi Sprint 3)

Setiap temuan dari eksekusi pengujian di atas dicatat untuk dibuatkan *issue bug* pada GitHub Projects:

| ID Bug | Terkait TC | Deskripsi Temuan | File Terdampak | PIC | Prioritas | Status |
|---|---|---|---|---|---|---|
| BUG-001 | TC-002, TC-003, TC-004, TC-005 | `src/App.vue` masih memakai header & footer placeholder sehingga `<NavBar />` (menu aktif, hamburger 360px) dan `<FooterBar />` (tautan kontak) belum aktif di UI | `src/App.vue` | **Rico** | **High** | Open |
| BUG-002 | TC-009 | Halaman Project Showcase masih berupa placeholder Minggu 1, belum menampilkan grid `ProjectCard` dan `StateMessage` (`W3-RICO-01`) | `src/views/ProjectsView.vue` | **Rico** | **High** | Open |
| BUG-003 | TC-010a, TC-010b, TC-010c | Fitur `SearchBar` dan `CategoryFilter` belum diimplementasikan di Showcase; elemen input & tombol masih `disabled` (`W3-RICO-02`) | `src/views/ProjectsView.vue`, `src/components/SearchBar.vue`, `src/components/CategoryFilter.vue` | **Rico** | **High** | Open |
| BUG-004 | TC-012 | Halaman Contact masih berupa placeholder Minggu 1; `ContactForm` dan tautan kontak tim belum tersedia (`W3-ALDI-01`, `W3-ALDI-02`) | `src/views/ContactView.vue`, `src/components/ContactForm.vue` | **Aldinda** | **High** | Open |
| BUG-005 | TC-011 | Galeri screenshot di `ProjectDetailView.vue` masih memakai stub modal sementara, belum mengintegrasikan komponen `<ImageGallery />` (`W3-SHAFA-01`) | `src/views/ProjectDetailView.vue` | **Rey** | **Medium** | Open |
| BUG-006 | TC-014 | `npx vitest run` gagal pada exit code karena Vitest ikut memindai `tests/e2e/smoke.home.test.js` dan `tests/e2e/navigation.test.js` | `vite.config.js` / `tests/e2e/*.test.js` | **Rico / Faiz** | **Medium** | Open |
| BUG-007 | TC-007 | Saat cold start MockAPI (~15 detik), request awal melebihi `DEFAULT_TIMEOUT_MS = 10000` sehingga memunculkan error timeout sebelum user klik `Coba Lagi` | `src/services/api.js` | **Rey** | **Low** | Open |

---

## Aturan Pengisian

- **ID**: Kode unik test case (`TC-XXX`).
- **Skenario**: Nama ringkas fitur atau alur yang diuji.
- **Langkah**: Urutan aksi yang dilakukan penguji atau skrip otomatis.
- **Expected**: Hasil yang diharapkan sesuai FR/NFR pada PRD.
- **Actual**: Hasil aktual yang diamati saat eksekusi pengujian.
- **Pass/Fail**: Status hasil uji (`Pass`, `Fail`, atau `Pending`).
- **Temuan**: Ringkasan bug/catatan beserta referensi nomor *issue* jika status `Fail`.
