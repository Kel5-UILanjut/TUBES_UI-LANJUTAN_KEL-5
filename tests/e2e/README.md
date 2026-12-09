# E2E Testing (Selenium WebDriver)

Folder ini berisi automated functional / end-to-end (E2E) test menggunakan **Selenium WebDriver (Node.js)**.

## Prasyarat

1. **Node.js 18+** terpasang.
2. Browser **Google Chrome** (default) atau **Microsoft Edge** terpasang di perangkat.
   > Selenium WebDriver v4 menggunakan **Selenium Manager** bawaan, sehingga driver browser (`chromedriver` / `msedgedriver`) akan dikelola secara otomatis tanpa instalasi manual.
3. Dependensi proyek sudah terpasang:
   ```bash
   npm install
   ```
4. Untuk skenario yang mengambil data dari MockAPI (seperti `main-flow.e2e.js`), pastikan file `.env` sudah dikonfigurasi dengan `VITE_API_BASE_URL` yang valid.

## Cara Menjalankan Test E2E

### 1. Smoke Test ("Home terbuka" — `W1-FAIZ-02`)
```bash
npm run test:e2e
```
Atau langsung via Node:
```bash
node tests/e2e/smoke.home.test.js
```

### 2. Test Navigasi & Halaman Home (`W2-FAIZ-03`)
```bash
node tests/e2e/navigation.test.js
```

### 3. Test Alur Utama Home sampai Contact (`W3-FAIZ-01`)
```bash
node tests/e2e/main-flow.e2e.js
```

### 4. Test Search, Filter, dan Error State (`W3-FAIZ-02`)
```bash
node tests/e2e/search-filter-state.e2e.js
```

> **Catatan:** Seluruh skrip E2E otomatis mendeteksi apakah Vite dev server sudah berjalan di `http://localhost:5173`. Jika belum, skrip menyalakan server sementara dan mematikannya kembali setelah test selesai. Untuk skenario simulasi error API (`TC-013`), skrip menyalakan server sementara di port `5174` dengan `VITE_API_BASE_URL` tidak valid tanpa mengubah file `.env`.

## Opsi Environment Variable

| Variabel | Default | Keterangan |
|---|---|---|
| `E2E_BASE_URL` | `http://localhost:5173` | URL target pengujian (mis. URL preview lokal atau URL Vercel) |
| `E2E_BROWSER` | `chrome` | Pilihan browser: `chrome` atau `edge` |
| `E2E_HEADLESS` | `true` | Set `false` jika ingin melihat jendela browser terbuka saat test berjalan |

Contoh menjalankan di Edge dengan jendela browser terlihat (PowerShell):
```powershell
$env:E2E_BROWSER="edge"; $env:E2E_HEADLESS="false"; node tests/e2e/main-flow.e2e.js
```

## Daftar File Pengujian

- `helpers.js`: Helper bersama untuk server lokal Vite, inisialisasi WebDriver Chrome/Edge, dan ringkasan hasil skenario.
- `smoke.home.test.js` (**Minggu 1 - `W1-FAIZ-02`**): Memverifikasi halaman Home (`/`) terbuka, `<main>` dan heading tampil, serta `<title>` sesuai.
- `navigation.test.js` (**Minggu 2 - `W2-FAIZ-03`**):
  1. Skenario navigasi Navbar antar halaman (`Home -> About Team -> Project Showcase -> Contact -> Home`).
  2. Skenario halaman Home (Hero identitas tim, 3 fokus tim, section Highlight Project / state, dan klik CTA menuju `/projects`).
- `main-flow.e2e.js` (**Minggu 3 - `W3-FAIZ-01`**):
  1. Alur `Home -> Showcase` (`ProjectCard` tampil di `/projects`).
  2. Alur `Home -> Project Detail`, verifikasi detail lengkap + modal preview screenshot & tombol `Esc`, serta navigasi kembali ke `Showcase`, `About Team`, dan `Contact`.
  3. Verifikasi `ContactForm` aktif pada halaman `Contact`.
- `search-filter-state.e2e.js` (**Minggu 3 - `W3-FAIZ-02`**):
  1. Pencarian dengan hasil yang cocok.
  2. Pencarian tanpa hasil (*empty state*).
  3. Filter kategori dan tombol Reset.
  4. Simulasi error API dengan `VITE_API_BASE_URL` salah untuk memverifikasi *error state* dan tombol `Coba Lagi`.
