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

> **Catatan:** Seluruh skrip E2E otomatis mendeteksi apakah Vite dev server sudah berjalan di `http://localhost:5173`. Jika belum, skrip menyalakan server sementara dan mematikannya kembali setelah test selesai.

## Opsi Environment Variable

| Variabel | Default | Keterangan |
|---|---|---|
| `E2E_BASE_URL` | `http://localhost:5173` | URL target pengujian (mis. URL preview lokal atau URL Vercel) |
| `E2E_BROWSER` | `chrome` | Pilihan browser: `chrome` atau `edge` |
| `E2E_HEADLESS` | `true` | Set `false` jika ingin melihat jendela browser terbuka saat test berjalan |

Contoh menjalankan di Edge dengan jendela browser terlihat (PowerShell):
```powershell
$env:E2E_BROWSER="edge"; $env:E2E_HEADLESS="false"; node tests/e2e/navigation.test.js
```

## Daftar File Pengujian

- `helpers.js`: Helper bersama untuk server lokal Vite dan inisialisasi WebDriver Chrome/Edge.
- `smoke.home.test.js` (**Minggu 1 - `W1-FAIZ-02`**): Memverifikasi halaman Home (`/`) terbuka, `<main>` dan heading tampil, serta `<title>` sesuai.
- `navigation.test.js` (**Minggu 2 - `W2-FAIZ-03`**):
  1. Skenario navigasi Navbar antar halaman (`Home -> About Team -> Project Showcase -> Contact -> Home`).
  2. Skenario halaman Home (Hero identitas tim, 3 fokus tim, section Highlight Project / state, dan klik CTA menuju `/projects`).
