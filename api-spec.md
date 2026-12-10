# API Spec: Pengelolaan Role dan Permission

Base URL: `http://localhost:3000`
Format data: JSON (`Content-Type: application/json`)

## 1. Daftar Endpoint

| Method | Endpoint | Fungsi |
|--------|----------|--------|
| GET | `/roles` | Melihat daftar role |
| POST | `/roles` | Membuat role |
| PATCH | `/roles/:id` | Mengubah role |
| DELETE | `/roles/:id` | Menghapus role |
| GET | `/permissions` | Melihat daftar permission |
| POST | `/permissions` | Membuat permission |
| PATCH | `/permissions/:id` | Mengubah permission |
| DELETE | `/permissions/:id` | Menghapus permission |
| POST | `/roles/:id/permissions` | Menambahkan permission ke role |
| DELETE | `/roles/:id/permissions/:permissionId` | Mencabut permission dari role |
| POST | `/users/:id/roles` | Memberikan role kepada user |
| DELETE | `/users/:id/roles/:roleId` | Mencabut role dari user |

Semua `id` berupa UUID.

## 2. Model Data

**roles**

| Field | Tipe | Keterangan |
|-------|------|------------|
| id | uuid | Primary key |
| name | string, maks 65 | Nama role |
| description | string, nullable | Deskripsi role |
| created_at | datetime | Waktu dibuat |
| updated_at | datetime | Waktu diubah |
| deleted_at | datetime, nullable | Terisi saat role dihapus (soft delete) |

**permissions**

| Field | Tipe | Keterangan |
|-------|------|------------|
| id | uuid | Primary key |
| action | string, maks 50 | create, read, update, delete, manage |
| subject | string, maks 100 | Resource, contoh: Book |
| conditions | object, nullable | Kondisi ABAC, contoh `{"authorId": "$user.id"}` |
| inverted | boolean | Default `false`, `true` berarti aturan penolakan |
| description | string, nullable | Deskripsi permission |

**user_roles** (penghubung user dan role)

| Field | Tipe |
|-------|------|
| user_id | uuid |
| role_id | uuid |

**role_permissions** (penghubung role dan permission)

| Field | Tipe |
|-------|------|
| role_id | uuid |
| permission_id | uuid |

## 3. Format Error

| Kode | Arti |
|------|------|
| 400 | Body request tidak valid (gagal validasi) |
| 404 | Data tidak ditemukan |
| 409 | Data bentrok (nama kembar atau masih dipakai) |

Contoh:
```json
{
  "statusCode": 409,
  "message": "Role sudah tersedia",
  "error": "Conflict"
}
```

## 4. Roles

### GET /roles
Melihat daftar role beserta permission-nya. Role yang sudah dihapus tidak ditampilkan.

Response `200 OK`:
```json
[
  {
    "id": "7c9e6679-7425-40de-944b-e07fc1f90ae7",
    "name": "editor",
    "description": "Mengelola buku",
    "createdAt": "2026-12-01T08:00:00.000Z",
    "updatedAt": "2026-12-01T08:00:00.000Z",
    "deletedAt": null,
    "rolePermissions": [
      {
        "roleId": "7c9e6679-7425-40de-944b-e07fc1f90ae7",
        "permissionId": "3f2504e0-4f89-11d3-9a0c-0305e82c3301",
        "permission": {
          "id": "3f2504e0-4f89-11d3-9a0c-0305e82c3301",
          "action": "update",
          "subject": "Book",
          "conditions": null,
          "inverted": false,
          "description": null
        }
      }
    ]
  }
]
```

### POST /roles
Membuat role.

Request body:
```json
{
  "name": "editor",
  "description": "Mengelola buku"
}
```

| Field | Wajib | Aturan |
|-------|-------|--------|
| name | ya | String, tidak kosong, maks 65 karakter |
| description | tidak | String |

Response `201 Created`:
```json
{
  "id": "7c9e6679-7425-40de-944b-e07fc1f90ae7",
  "name": "editor",
  "description": "Mengelola buku",
  "createdAt": "2026-12-01T08:00:00.000Z",
  "updatedAt": "2026-12-01T08:00:00.000Z",
  "deletedAt": null
}
```

| Error | Keterangan |
|-------|------------|
| 400 | Validasi gagal |
| 409 | `Role sudah tersedia` |

### PATCH /roles/:id
Mengubah role. Semua field opsional.

Request body:
```json
{
  "name": "senior-editor",
  "description": "Mengelola dan menerbitkan buku"
}
```

Response `200 OK`: objek role terbaru.

| Error | Keterangan |
|-------|------------|
| 400 | Validasi gagal |
| 404 | `Role tidak ditemukan` |
| 409 | `Role sudah tersedia` (nama dipakai role lain) |

### DELETE /roles/:id
Menghapus role (soft delete, kolom `deleted_at` terisi). Role yang masih dipegang user tidak bisa dihapus. Permission yang menempel pada role ikut dilepas.

Response `200 OK`:
```json
{
  "message": "Role berhasil dihapus"
}
```

| Error | Keterangan |
|-------|------------|
| 404 | `Role tidak ditemukan` |
| 409 | `Role masih dipakai oleh user` |

## 5. Permissions

### GET /permissions
Melihat daftar permission.

Response `200 OK`:
```json
[
  {
    "id": "3f2504e0-4f89-11d3-9a0c-0305e82c3301",
    "action": "update",
    "subject": "Book",
    "conditions": { "authorId": "$user.id" },
    "inverted": false,
    "description": "Update buku milik sendiri"
  }
]
```

### POST /permissions
Membuat permission.

Request body:
```json
{
  "action": "update",
  "subject": "Book",
  "conditions": { "authorId": "$user.id" },
  "inverted": false,
  "description": "Update buku milik sendiri"
}
```

| Field | Wajib | Aturan |
|-------|-------|--------|
| action | ya | String, tidak kosong, maks 50 karakter |
| subject | ya | String, tidak kosong, maks 100 karakter |
| conditions | tidak | Object |
| inverted | tidak | Boolean, default `false` |
| description | tidak | String |

Response `201 Created`: objek permission yang baru dibuat.

| Error | Keterangan |
|-------|------------|
| 400 | Validasi gagal |
| 409 | `Permission sudah tersedia` (action, subject, inverted sama, tanpa conditions) |

### PATCH /permissions/:id
Mengubah permission. Semua field opsional.

Request body:
```json
{
  "description": "Mengubah data buku"
}
```

Response `200 OK`: objek permission terbaru.

| Error | Keterangan |
|-------|------------|
| 400 | Validasi gagal |
| 404 | `Permission tidak ditemukan` |

### DELETE /permissions/:id
Menghapus permission. Permission yang masih dipakai role tidak bisa dihapus.

Response `200 OK`:
```json
{
  "message": "Permission berhasil dihapus"
}
```

| Error | Keterangan |
|-------|------------|
| 404 | `Permission tidak ditemukan` |
| 409 | `Permission masih dipakai oleh role` |

## 6. Permission pada Role

### POST /roles/:id/permissions
Menambahkan permission ke role. Jika relasinya sudah ada, API mengembalikan relasi yang lama.

Request body:
```json
{
  "permissionId": "3f2504e0-4f89-11d3-9a0c-0305e82c3301"
}
```

Response `201 Created`:
```json
{
  "roleId": "7c9e6679-7425-40de-944b-e07fc1f90ae7",
  "permissionId": "3f2504e0-4f89-11d3-9a0c-0305e82c3301"
}
```

| Error | Keterangan |
|-------|------------|
| 400 | `permissionId` bukan UUID |
| 404 | `Role tidak ditemukan` atau `Permission tidak ditemukan` |

### DELETE /roles/:id/permissions/:permissionId
Mencabut permission dari role.

Response `200 OK`:
```json
{
  "message": "Permission berhasil dicabut dari role"
}
```

| Error | Keterangan |
|-------|------------|
| 404 | `Role tidak memiliki permission tersebut` |

## 7. Role pada User

### POST /users/:id/roles
Memberikan role kepada user. Jika sudah dimiliki, API mengembalikan relasi yang lama.

Request body:
```json
{
  "roleId": "7c9e6679-7425-40de-944b-e07fc1f90ae7"
}
```

Response `201 Created`:
```json
{
  "userId": "c56a4180-65aa-42ec-a945-5fd21dec0538",
  "roleId": "7c9e6679-7425-40de-944b-e07fc1f90ae7"
}
```

| Error | Keterangan |
|-------|------------|
| 400 | `roleId` bukan UUID |
| 404 | `User tidak ditemukan` atau `Role tidak ditemukan` |

### DELETE /users/:id/roles/:roleId
Mencabut role dari user.

Response `200 OK`:
```json
{
  "message": "Role berhasil dicabut dari user"
}
```

| Error | Keterangan |
|-------|------------|
| 404 | `User tidak memiliki role tersebut` |

## 8. Catatan

- Sesuai materi, semua endpoint pengelolaan ini seharusnya dilindungi permission, misalnya hanya user dengan `manage Role` yang boleh mengelola role. Perlindungan itu dikerjakan lewat guard dan belum termasuk dalam dokumen ini.
- Menambahkan permission baru di database tidak otomatis membuat fitur baru. Database hanya mengatur siapa yang boleh menjalankan fitur yang sudah dibuat di backend.
