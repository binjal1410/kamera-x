# Backend API Specification

## Kamera X Generative Art — Kontrak Komunikasi Mobile App ↔ Server

> **Catatan penting:** Backend ini **hanya dibutuhkan jika** Anda menggunakan AI Style Transfer berat (model yang tidak sanggup jalan real-time di HP, mis. Stable Diffusion Mobile) atau fitur `GET /filters` dinamis. Jika seluruh filter berbasis shader prosedural (Metal/GLSL, seperti Basquiat/Kubisme/Mozaik di `SHADER_AND_GRAPHICS.md`), **backend ini bisa diabaikan sepenuhnya di v1.0** — semua pemrosesan terjadi on-device.

Gaya dokumentasi: mengikuti konvensi OpenAPI 3.0 (disederhanakan dalam Markdown untuk kemudahan baca; file `.yaml`/`.json` OpenAPI resmi disimpan terpisah di `backend/openapi.yaml`).

---

## 1. Informasi Umum

| Aspek | Detail |
|---|---|
| Base URL (Production) | `https://api.kamerax-generativeart.app/api/v1` |
| Base URL (Staging) | `https://staging-api.kamerax-generativeart.app/api/v1` |
| Format Data | JSON (request & response), gambar dikirim sebagai `multipart/form-data` atau base64 (lihat catatan §2.1) |
| Autentikasi | Bearer Token (JWT) di header `Authorization` |
| Rate Limiting | 30 request/menit per user untuk `process-image` (proses AI mahal secara komputasi) |
| Versioning | Path-based (`/api/v1/...`), breaking changes akan naik ke `/api/v2/` |

---

## 2. Endpoints

### 2.1 `POST /api/v1/process-image`

Mengirim foto mentah dari HP untuk diproses oleh model AI di server (style transfer berat), menerima hasil foto yang sudah diubah.

**Request**

```
POST /api/v1/process-image
Content-Type: multipart/form-data
Authorization: Bearer <token>
```

| Field | Tipe | Wajib | Deskripsi |
|---|---|---|---|
| `image` | file (JPEG/PNG, max 10MB) | Ya | Foto mentah dari kamera/galeri |
| `filter_id` | string | Ya | ID filter AI yang dipilih, mis. `"expressionism_v2"` |
| `intensity` | float (0.0–1.0) | Tidak (default `1.0`) | Kekuatan efek style transfer |
| `output_resolution` | enum: `"preview"` \| `"full"` | Tidak (default `"preview"`) | `preview` = 512px untuk cek cepat, `full` = resolusi asli untuk hasil akhir |

**Contoh Request (form-data disederhanakan sebagai JSON untuk ilustrasi):**
```json
{
  "filter_id": "expressionism_v2",
  "intensity": 0.8,
  "output_resolution": "full"
}
```

**Response — Sukses (200 OK)**
```json
{
  "status": "success",
  "data": {
    "job_id": "job_9f8a1c2e",
    "result_image_url": "https://cdn.kamerax-generativeart.app/results/9f8a1c2e.jpg",
    "processing_time_ms": 1840,
    "filter_id": "expressionism_v2"
  }
}
```

**Response — Diproses Asinkron (202 Accepted)**

Jika model AI berat dan tidak bisa selesai dalam batas waktu request sinkron (mis. > 5 detik), server mengembalikan job ID untuk di-poll:
```json
{
  "status": "processing",
  "data": {
    "job_id": "job_9f8a1c2e",
    "poll_url": "/api/v1/process-image/status/job_9f8a1c2e",
    "estimated_time_ms": 4000
  }
}
```

**Response — Error (4xx/5xx)**
```json
{
  "status": "error",
  "error": {
    "code": "IMAGE_TOO_LARGE",
    "message": "Ukuran gambar melebihi batas 10MB."
  }
}
```

| Kode Error | HTTP Status | Keterangan |
|---|---|---|
| `IMAGE_TOO_LARGE` | 413 | Gambar melebihi batas ukuran |
| `INVALID_FILTER_ID` | 400 | `filter_id` tidak dikenali/tidak aktif |
| `RATE_LIMIT_EXCEEDED` | 429 | User melewati batas request per menit |
| `MODEL_INFERENCE_FAILED` | 500 | Model AI gagal memproses (mis. OOM di server) |
| `UNAUTHORIZED` | 401 | Token tidak valid/kedaluwarsa |

---

### 2.2 `GET /api/v1/process-image/status/{job_id}`

Polling status untuk job asinkron (lihat respons 202 di atas).

**Response**
```json
{
  "status": "completed",
  "data": {
    "job_id": "job_9f8a1c2e",
    "result_image_url": "https://cdn.kamerax-generativeart.app/results/9f8a1c2e.jpg"
  }
}
```
Kemungkinan nilai `status`: `"queued"`, `"processing"`, `"completed"`, `"failed"`.

---

### 2.3 `GET /api/v1/filters`

Mengambil daftar filter aktif dari server — memungkinkan penambahan/penonaktifan filter tanpa perlu update aplikasi lewat App Store/Play Store.

**Request**
```
GET /api/v1/filters?platform=android&app_version=1.0.0
```

| Query Param | Tipe | Wajib | Deskripsi |
|---|---|---|---|
| `platform` | enum: `"ios"` \| `"android"` | Ya | Untuk filter kompatibilitas (mis. filter shader tertentu belum di-porting ke Android) |
| `app_version` | string | Tidak | Untuk server bisa sembunyikan filter yang butuh versi app lebih baru |

**Response**
```json
{
  "status": "success",
  "data": {
    "filters": [
      {
        "filter_id": "basquiat_v1",
        "display_name": "Basquiat",
        "category": "fine_art",
        "type": "on_device_shader",
        "is_premium": false,
        "min_app_version": "1.0.0",
        "thumbnail_url": "https://cdn.kamerax-generativeart.app/thumbs/basquiat.jpg"
      },
      {
        "filter_id": "expressionism_v2",
        "display_name": "Ekspresionisme (AI)",
        "category": "fine_art",
        "type": "cloud_ai",
        "is_premium": true,
        "min_app_version": "1.2.0",
        "thumbnail_url": "https://cdn.kamerax-generativeart.app/thumbs/expressionism.jpg"
      }
    ]
  }
}
```

**Field penting:**
- `type`: `"on_device_shader"` (diproses lokal di HP, tidak panggil `process-image`) vs `"cloud_ai"` (wajib panggil `process-image`). Field ini yang menentukan alur mana yang dipakai FE.
- `is_premium`: menentukan apakah perlu cek status langganan sebelum menampilkan filter sebagai "unlocked".

---

### 2.4 `POST /api/v1/auth/token` (pendukung, ringkas)

Autentikasi sederhana (anonymous device-based, tanpa perlu akun email di v1.0 — opsional upgrade ke akun penuh di fase fitur sosial).

**Request**
```json
{
  "device_id": "A1B2C3D4-ANDROID-DEVICE-UUID"
}
```

**Response**
```json
{
  "status": "success",
  "data": {
    "access_token": "eyJhbGciOi...",
    "expires_in": 3600
  }
}
```

---

## 3. Pertimbangan Desain API

- **Async by default untuk model berat**: jangan asumsikan semua model AI selesai < 2 detik. Desain FE harus siap menangani pola polling (§2.2), bukan hanya request-response sinkron.
- **CDN untuk hasil gambar**: jangan kirim balik gambar sebagai base64 di response JSON untuk resolusi `full` — gunakan URL CDN (`result_image_url`) agar payload tetap ringan.
- **Idempotency**: pertimbangkan `Idempotency-Key` header di `process-image` agar retry dari FE (mis. karena timeout jaringan) tidak memicu proses AI dua kali (biaya compute AI cukup mahal).
- **Filter versioning**: `filter_id` menyertakan versi (`_v1`, `_v2`) agar update model AI tidak merusak kompatibilitas dengan app versi lama yang masih mereferensikan `filter_id` lama.
