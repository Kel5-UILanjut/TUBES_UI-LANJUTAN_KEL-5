# Bukti Integrasi API & State UI (`docs/api-evidence/`)

Folder ini berisi bukti visual penanganan state API (`loading`, `error`, `empty`, dan `success`) pada aplikasi **Team Portfolio Website**, beserta contoh *request-response* dari layanan MockAPI.io.

---

## 1. Screenshot State Data (FR-09)

| State | Kondisi Uji | File Bukti |
|---|---|---|
| **Loading** | Request `GET /projects/2` sedang menunggu respons server | ![State Loading](./state-loading.png) |
| **Error** | Server mengembalikan error (`5xx` / timeout / jaringan putus); tombol **Coba Lagi** memanggil ulang `fetchById(..., { force: true })` | ![State Error](./state-error.png) |
| **Empty** | ID project tidak ditemukan (`404 Not Found` pada `GET /projects/999`) | ![State Empty](./state-empty.png) |
| **Success** | Data project dan pembuat berhasil dimuat, galeri screenshot memakai `<ImageGallery />` | ![Project Detail Success](./project-detail-success.png) |

---

## 2. Contoh Request & Response Endpoint Utama

### `GET /api/v1/members` (`200 OK`)

```json
[
  {
    "id": "1",
    "name": "Enrico Steven Ernest",
    "role": "Fullstack Web Developer",
    "skema": "Programming",
    "avatar": "/images/members/rico.webp"
  },
  {
    "id": "2",
    "name": "Reynaldy",
    "role": "Fullstack Developer",
    "skema": "Programming",
    "avatar": "/images/members/rey.webp"
  }
]
```

### `GET /api/v1/projects/2` (`200 OK`)

```json
{
  "id": "2",
  "memberId": "2",
  "title": "Sistem Informasi Manajemen Kerja Praktik (KP)",
  "category": "Web",
  "technologies": ["Node.js", "Next.js", "Express.js"],
  "screenshots": ["/images/projects/rey-project-1.webp"]
}
```

### `GET /api/v1/projects/999` (`404 Not Found`)

```json
"Not found"
```
> Diubah oleh `useProjectsStore.fetchById()` menjadi `detailStatus = 'empty'` sehingga menampilkan pesan *"Project Tidak Ditemukan"*.
