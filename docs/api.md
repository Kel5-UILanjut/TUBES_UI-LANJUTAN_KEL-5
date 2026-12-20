# Dokumentasi API (MockAPI.io)

Dokumen ini menjelaskan struktur resource, endpoint, contoh request/response, normalisasi error, serta bukti integrasi API untuk proyek **Team Portfolio Website**.

> **Catatan Free Plan MockAPI.io:**
> Batas maksimal adalah **2 resource** (`members` dan `projects`) dengan total maksimal **100 record**. Jangan membuat resource ketiga.

---

## 1. Base URL & Environment

Base URL disimpan di file `.env` (lokal, tidak di-commit ke Git) dan di **Environment Variables** Vercel:

```env
VITE_API_BASE_URL=https://<project-id>.mockapi.io/api/v1
```

Seluruh request HTTP di aplikasi wajib melalui [src/services/api.js](file:///c:/Users/reyxm/TUBES_UI-LANJUTAN_KEL-5/src/services/api.js), [membersService.js](file:///c:/Users/reyxm/TUBES_UI-LANJUTAN_KEL-5/src/services/membersService.js), dan [projectsService.js](file:///c:/Users/reyxm/TUBES_UI-LANJUTAN_KEL-5/src/services/projectsService.js) (tidak boleh hardcode URL di komponen Vue).

---

## 2. Daftar Resource & Skema Field

### Resource 1: `members` (5 record)

| Field | Tipe | Keterangan |
|---|---|---|
| `id` | `string` | Otomatis dari MockAPI |
| `name` | `string` | Nama lengkap anggota |
| `role` | `string` | Peran di tim |
| `skema` | `string` | `Programming` / `IT Governance` / `UI/UX` |
| `skills` | `string[]` | Daftar keahlian |
| `avatar` | `string` | Path lokal di `public/`, mis. `/images/members/rey.webp` |
| `bio` | `string` | Deskripsi singkat anggota |
| `github` | `string` | URL profil GitHub |
| `linkedin` | `string` | URL profil LinkedIn |
| `email` | `string` | Alamat email |

### Resource 2: `projects` (5 record, 1 per anggota)

| Field | Tipe | Keterangan |
|---|---|---|
| `id` | `string` | Otomatis dari MockAPI |
| `memberId` | `string` | Relasi ke `members.id` |
| `title` | `string` | Judul project |
| `summary` | `string` | Ringkasan singkat untuk kartu showcase |
| `category` | `string` | Kategori filter (`Web`, `IT Governance`, `Security`, `UI/UX Design`, `Data`, `Mobile`, `Other`) |
| `technologies` | `string[]` | Daftar teknologi yang digunakan |
| `background` | `string` | Latar belakang masalah project |
| `goal` | `string` | Tujuan project |
| `features` | `string[]` | Daftar fitur utama |
| `screenshots` | `string[]` | Path lokal di `public/`, mis. `/images/projects/rey-project-1.webp` |
| `contribution` | `string` | Kontribusi anggota pada project tersebut |
| `repoUrl` | `string` | URL repository GitHub |
| `demoUrl` | `string` | URL demo (opsional, boleh string kosong `""`) |

---

## 3. Daftar Endpoint & Contoh Request-Response

| Method | Endpoint | Service / Pengirim | Deskripsi | Status Sukses |
|---|---|---|---|---|
| `GET` | `/members` | `membersService.getAll()` | Mengambil semua data anggota tim | `200 OK` |
| `GET` | `/members/:id` | `membersService.getById(id)` | Mengambil detail 1 anggota berdasarkan `id` | `200 OK` |
| `PUT` | `/members/:id` | `membersService.update(id, payload)` | Memperbarui profil anggota (`skills`, `bio`, `github`, `linkedin`) dari Developer Portal | `200 OK` |
| `POST` | `/members` | `scripts/seed.js` | Menambahkan data anggota dari JSON repo | `201 Created` |
| `DELETE` | `/members/:id` | `scripts/seed.js` | Menghapus data anggota saat reset seed | `200 OK` |
| `GET` | `/projects` | `projectsService.getAll()` | Mengambil semua data project | `200 OK` |
| `GET` | `/projects/:id` | `projectsService.getById(id)` | Mengambil detail 1 project berdasarkan `id` | `200 OK` |
| `POST` | `/projects` | `scripts/seed.js` | Menambahkan data project dengan `memberId` | `201 Created` |
| `DELETE` | `/projects/:id` | `scripts/seed.js` | Menghapus data project saat reset seed | `200 OK` |

### Contoh Request & Response `GET /members`

**Request:**
```http
GET /api/v1/members HTTP/1.1
Accept: application/json
```

**Response (`200 OK`):**
```json
[
  {
    "id": "2",
    "name": "Reynaldy",
    "role": "Fullstack Developer",
    "skema": "Programming",
    "skills": ["Node.js", "Next.js", "Express.js", "System Analyst", "System Design", "UML Modelling"],
    "avatar": "/images/members/rey.webp",
    "bio": "Developer pada skema Programming yang berperan sebagai fullstack developer dalam membangun sistem informasi manajemen Kerja Praktik (KP) berbasis web...",
    "github": "https://github.com/reynaldy234",
    "linkedin": "https://www.linkedin.com/in/reynaldyirsyad/",
    "email": "reynaldy@example.com"
  }
]
```

### Contoh Request & Response `GET /projects/:id`

**Request:**
```http
GET /api/v1/projects/2 HTTP/1.1
Accept: application/json
```

**Response (`200 OK`):**
```json
{
  "id": "2",
  "memberId": "2",
  "title": "Sistem Informasi Manajemen Kerja Praktik (KP)",
  "summary": "Aplikasi web untuk mengelola proses Kerja Praktik secara terpusat, mulai dari pendaftaran KP oleh mahasiswa, pemantauan progres oleh dosen pembimbing, hingga penilaian oleh mentor.",
  "category": "Web",
  "technologies": ["Node.js", "Next.js", "Express.js"],
  "background": "Pengelolaan Kerja Praktik yang melibatkan mahasiswa, dosen pembimbing, dan mentor lapangan sering dilakukan secara manual dan tersebar...",
  "goal": "Menyediakan platform terpadu yang memudahkan mahasiswa mengajukan dan melaporkan KP...",
  "features": [
    "Pengajuan pendaftaran KP dan unggah hasil KP oleh mahasiswa",
    "Pemantauan progres KP mahasiswa bimbingan oleh dosen, termasuk status pengajuan hasil KP",
    "Pengisian nilai mahasiswa bimbingan oleh mentor",
    "Penampilan nilai KP bagi dosen pembimbing"
  ],
  "screenshots": ["/images/projects/rey-project-1.webp"],
  "contribution": "Berperan sebagai fullstack developer yang melakukan analisis kebutuhan dan perancangan sistem dengan pemodelan UML...",
  "repoUrl": "",
  "demoUrl": ""
}
```

### Contoh Request & Response `POST /projects` (saat `npm run seed`)

**Request (`Content-Type: application/json`):**
```json
{
  "memberId": "2",
  "title": "Sistem Informasi Manajemen Kerja Praktik (KP)",
  "summary": "Aplikasi web untuk mengelola proses Kerja Praktik secara terpusat...",
  "category": "Web",
  "technologies": ["Node.js", "Next.js", "Express.js"],
  "background": "...",
  "goal": "...",
  "features": ["..."],
  "screenshots": ["/images/projects/rey-project-1.webp"],
  "contribution": "...",
  "repoUrl": "",
  "demoUrl": ""
}
```

**Response (`201 Created`):**
```json
{
  "id": "2",
  "memberId": "2",
  "title": "Sistem Informasi Manajemen Kerja Praktik (KP)",
  "...": "..."
}
```

### Contoh Response Error (`404 Not Found`)

**Request:**
```http
GET /api/v1/projects/999 HTTP/1.1
```

**Response (`404 Not Found`):**
```json
"Not found"
```
> Pada `useProjectsStore.fetchById()`, respons `404` dipetakan ke `detailStatus = 'empty'` agar UI menampilkan state kosong (*"Project Tidak Ditemukan"*).

---

## 4. Normalisasi Error & Cold Start Retry (`src/services/api.js`)

Konfigurasi instance Axios:
- `timeout`: **`20000` ms (20 detik)** untuk mengakomodasi *cold start* MockAPI.io (~15 detik).
- **Auto-retry 1x**: Request `GET` yang mengalami timeout akan dicoba ulang otomatis 1 kali setelah jeda `400 ms` sebelum melempar error ke UI.

Pemetaan pesan error oleh `normalizeApiError(error)`:

| Kondisi | Flag / Status | Pesan ke UI |
|---|---|---|
| Timeout (`ECONNABORTED`, `ETIMEDOUT`, `408`) | `isTimeout: true` | `"Koneksi ke server melebihi batas waktu. Silakan coba lagi."` |
| Offline (`navigator.onLine === false`) | `isNetworkError: true` | `"Tidak ada koneksi internet. Periksa jaringan Anda lalu coba lagi."` |
| Network Error (tanpa respons server) | `isNetworkError: true` | `"Tidak dapat terhubung ke server. Periksa koneksi internet atau konfigurasi API."` |
| HTTP `400` | `status: 400` | `"Permintaan tidak valid."` |
| HTTP `404` | `isNotFound: true`, `status: 404` | `"Data tidak ditemukan."` |
| HTTP `429` | `status: 429` | `"Terlalu banyak permintaan ke server. Silakan tunggu sebentar."` |
| HTTP `500+` | `status >= 500` | `"Terjadi kesalahan pada server. Silakan coba lagi nanti."` |

---

## 5. Bukti Integrasi API & State UI (`docs/api-evidence/`)

Dokumentasi bukti request-response serta screenshot state UI (`loading`, `error`, `empty`, dan `success` pada Project Detail) tersimpan di folder [docs/api-evidence/](file:///c:/Users/reyxm/TUBES_UI-LANJUTAN_KEL-5/docs/api-evidence/README.md):

- `docs/api-evidence/state-loading.png` — Indikator `StateMessage` saat request API sedang berlangsung.
- `docs/api-evidence/state-error.png` — Pesan error terstruktur beserta tombol **Coba Lagi** saat API gagal merespons.
- `docs/api-evidence/state-empty.png` — Tampilan *empty state* saat ID project tidak ditemukan (`404`).
- `docs/api-evidence/project-detail-success.png` — Halaman Project Detail lengkap dengan `ImageGallery` setelah data API berhasil dimuat.

---

## 6. Seed Data dari Repo (`scripts/seed.js`)

Sumber kebenaran data berada di `docs/project-data/*.json`. Script `scripts/seed.js` (Node 18+) melakukan validasi schema & file gambar di `public/`, menghapus data lama di `/projects` dan `/members`, lalu mengunggah ulang data beserta relasi `memberId`.

```bash
# Validasi seluruh JSON & cek keberadaan gambar tanpa menyentuh MockAPI
npm run seed -- --dry-run

# Reset dan isi ulang data MockAPI dari docs/project-data/*.json (membutuhkan .env)
npm run seed
```
