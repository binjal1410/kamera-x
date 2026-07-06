# Data Models

## Kamera X Generative Art — Definisi Struktur Data Konkret (TypeScript)

> Dokumen ini mencatat kontrak definisi struktur data (TypeScript) yang digunakan di dalam aplikasi Kamera X Android (React + Vite). Semua komponen web dan wrapper CapacitorJS harus merujuk pada struktur data ini agar terjamin konsistensinya.

---

## 1. Model Filter (CameraFilter)

Definisi model filter yang merepresentasikan filter procedural atau filter berbasis AI:

```typescript
export type FilterCategory = 'Fine Art' | 'Materials' | 'Cinematic';

export interface FilterParameter {
  name: string;
  min: number;
  max: number;
  defaultValue: number;
  currentValue: number;
}

export interface CameraFilter {
  id: string;               // ID unik filter (mis. 'filter_basquiat')
  name: string;             // Nama tampilan filter (mis. 'Basquiat Art')
  category: FilterCategory; // Kategori filter
  description: string;      // Deskripsi singkat efek filter
  isPremium: boolean;       // Status berbayar/premium
  sampleImage: string;      // Referensi gambar demo atau background warna
  parameters: FilterParameter[]; // Array parameter slider filter
  visualEffectClass: string; // Kelas visual CSS / parameter engine WebGL
}
```

**Aturan penting:**
- Setiap penambahan filter baru wajib mengikuti kategori yang telah didefinisikan (`Fine Art`, `Materials`, `Cinematic`).
- Nilai `currentValue` digunakan untuk merespons perubahan slider secara real-time pada UI.

---

## 2. Model Karya yang Ditangkap (CapturedWork)

Karya seni yang berhasil dibuat dan disimpan oleh pengguna secara lokal:

```typescript
export interface CapturedWork {
  id: string;              // ID unik karya (mis. 'work_982301')
  filterId: string;        // ID filter yang digunakan
  filterName: string;      // Nama filter saat disimpan (denormalisasi)
  timestamp: string;       // Waktu pengambilan (mis. '11:42 - Yesterday')
  imageUrl: string;        // Lokasi berkas lokal (data URL / Capacitor file path)
  intensity: number;       // Nilai intensitas utama yang diterapkan
  parameters: {
    name: string;
    value: number;
  }[];                     // Salinan nilai parameter slider saat capture
}
```

**Aturan penting:**
- Properti `parameters` wajib disimpan agar status edit intensitas (jika diaktifkan di masa mendatang) dapat mengetahui nilai presisi yang digunakan sebelumnya.
- `imageUrl` pada Android menyimpan path lokal hasil capture yang diperoleh via Capacitor Filesystem API, atau Data URL base64 untuk cache memori sementara.

---

## 3. Model Profil & Pencapaian (UserProfile & Achievement)

Data statistik pengguna dan gamifikasi berupa lencana/lencana pencapaian (Achievements):

```typescript
export interface Achievement {
  id: string;              // ID unik pencapaian (mis. 'ach_all_categories')
  title: string;           // Judul lencana (mis. 'Eksplorasi Gaya')
  description: string;     // Cara membuka lencana
  isUnlocked: boolean;     // Status terkunci/terbuka
  iconName: string;        // Nama ikon Lucide (mis. 'Award', 'Flame')
}

export interface UserProfile {
  name: string;            // Nama pengguna
  streak: number;          // Jumlah hari pemakaian berturut-turut
  totalWorks: number;      // Total foto yang berhasil dibuat
  favoriteFilter: string;  // Nama/ID filter yang paling sering digunakan
  isPremiumUser: boolean;  // Status langganan aktif
  achievements: Achievement[]; // Daftar pencapaian pengguna
}
```

**Aturan penting:**
- State `UserProfile` di-persiskan di penyimpanan lokal Android menggunakan `localStorage` webview atau Capacitor Preferences plugin.
- Status `isPremiumUser` wajib divalidasi ulang dengan billing provider (Google Play Billing / Capacitor Billing) saat inisialisasi aplikasi untuk menghindari bypass lokal.

---

## 4. Model API Request/Response (Selaras dengan BACKEND_API_SPEC.md)

Struktur data penunjang untuk pemrosesan gambar asinkron di server AI Cloud (jika diaktifkan):

```typescript
// Request ke POST /api/v1/process-image
export interface ProcessImageRequest {
  image: string;           // Base64 string gambar mentah
  filter_id: string;       // ID filter AI Cloud
  intensity: number;       // 0.0 - 1.0
  output_resolution: 'preview' | 'full';
}

// Response dari POST /api/v1/process-image
export interface APIError {
  code: string;            // Kode error (mis. 'IMAGE_TOO_LARGE')
  message: string;         // Pesan ramah pengguna
}

export interface ProcessImageData {
  job_id: string;
  result_image_url?: string; // Ada jika status "success"
  processing_time_ms?: number;
  poll_url?: string;       // Ada jika status "processing"
  estimated_time_ms?: number;
}

export interface ProcessImageResponse {
  status: 'success' | 'processing' | 'error';
  data?: ProcessImageData;
  error?: APIError;
}
```

---

## 5. Ringkasan Relasi Model

```
UserProfile (localStorage / Preferences)
   └── achievements: Achievement[]

CapturedWork (lokal grid di ProfileView)
   └── filterId → referensi ke CameraFilter.id

CameraFilter (katalog di FilterLab & preview di CameraView)
   └── parameters: FilterParameter[]
```
