# Project Roadmap & To-Do List

Dokumen ini mencantumkan daftar tugas (To-Do List) komprehensif untuk merealisasikan proyek **Kamera X Generative Art** ke produksi, terbagi atas pengembangan Backend, peningkatan Frontend native, QA, dan DevOps.

---

## 1. Backend Development (FastAPI + Python)
Backend diperlukan untuk menangani filter AI berat (`cloud_ai`) secara asinkron dan konfigurasi filter dinamis.

- [ ] **Setup Project Base & Environment:**
  - [ ] Inisialisasi proyek FastAPI dengan Python 3.11+.
  - [ ] Setup file environment (`.env`) untuk konfigurasi database, AWS, dan API keys.
  - [ ] Buat `Dockerfile` berbasis runtime CUDA (`nvidia/cuda:12.1.0-runtime-ubuntu22.04`) agar container dapat mengakses GPU host.

- [ ] **Implementasi API Endpoints (selaras dengan [BACKEND_API_SPEC.md](file:///home/galihhirpana/Projects/kamera-x/agents/BACKEND_API_SPEC.md)):**
  - [ ] **`POST /api/v1/auth/token`**: Registrasi anonymous device-id dan hasilkan JWT token yang kedaluwarsa dalam 1 jam.
  - [ ] **`GET /api/v1/filters`**: Mengembalikan metadata filter aktif (mengambil dari PostgreSQL / JSON config).
  - [ ] **`POST /api/v1/process-image`**:
    - [ ] Validasi payload (ukuran gambar <10MB, filter_id valid, token auth).
    - [ ] Simpan gambar asli ke folder temporer / AWS S3.
    - [ ] Masukkan tugas inferensi AI ke antrean tugas (Task Queue) menggunakan **Celery + Redis** (atau RQ) secara asinkron.
    - [ ] Kembalikan respons `202 Accepted` dengan `job_id` dan `estimated_time_ms`.
  - [ ] **`GET /api/v1/process-image/status/{job_id}`**: Mengembalikan status antrean (`queued`, `processing`, `completed`, `failed`) dan URL hasil gambar jika selesai.

- [ ] **Inference Worker & ML Pipeline:**
  - [ ] Implementasikan script worker Celery untuk memuat model Fast Style Transfer (.onnx / PyTorch).
  - [ ] Lakukan optimasi model (kuantisasi float16) untuk kecepatan inferensi sub-detik di GPU.
  - [ ] Integrasikan hasil olahan gambar langsung ter-upload ke AWS S3 bucket secara otomatis.

- [ ] **Security & Optimization:**
  - [ ] Terapkan Rate Limiter (maksimum 30 request/menit per token JWT).
  - [ ] Integrasikan AWS CloudFront CDN di depan S3 bucket untuk mempercepat pengunduhan hasil gambar oleh aplikasi Android.

---

## 2. Frontend & Capacitor Native Integration (React + TypeScript)
Meningkatkan fungsionalitas React web app saat ini agar terintegrasi erat dengan hardware Android native.

- [ ] **Integrasi API Perangkat Keras Native via Capacitor:**
  - [ ] **Camera Permission**: Ganti simulasi izin di [CameraView.tsx](file:///home/galihhirpana/Projects/kamera-x/src/components/CameraView.tsx) dengan `@capacitor/camera` untuk meminta izin kamera native Android asli.
  - [ ] **Android Gallery Saving**: Hubungkan tombol "Simpan Karya" menggunakan `@capacitor/filesystem` dan plugin Media untuk menyimpan file gambar hasil olahan langsung ke galeri foto Android (`DCIM/KameraX`).
  - [ ] **Haptic Feedback**: Integrasikan `@capacitor/haptics` pada tombol shutter kamera untuk memberikan getaran fisik ringan saat user mengambil foto.
  - [ ] **Android Back Button**: Tangani event tombol kembali fisik Android menggunakan `@capacitor/app` untuk menutup modal aktif (Paywall, polaroid preview) daripada menutup paksa aplikasi.

- [ ] **Implementasi Visual Filter WebGL/Canvas Nyata:**
  - [ ] Ganti simulasi filter berbasis gaya CSS inline di [CameraView.tsx](file:///home/galihhirpana/Projects/kamera-x/src/components/CameraView.tsx#L183-L218) dengan rendering **HTML5 Canvas 2D / WebGL** sesungguhnya.
  - [ ] Tulis shader GLSL atau algoritma manipulasi piksel untuk:
    - [ ] **Basquiat Mode**: Deteksi tepi Sobel + posterisasi warna kontras tinggi + scribble overlay.
    - [ ] **Kubisme Mode**: Worley/Voronoi tessellation dengan shading kecerahan acak per bidang sel.
    - [ ] **Mozaik Buku Mode**: Downsampling grid + lookup index dari metadata atlas gambar buku.

- [ ] **Integrasi In-App Purchase & Billing:**
  - [ ] Hubungkan komponen [PaywallSheet.tsx](file:///home/galihhirpana/Projects/kamera-x/src/components/PaywallSheet.tsx) dengan Google Play Billing Client (menggunakan plugin billing Capacitor).
  - [ ] Implementasikan validasi tanda terima (receipt validation) di sisi klien atau server saat inisialisasi aplikasi.

---

## 3. QA & Pengujian (Quality Assurance)
- [ ] Setup test suite unit menggunakan **Vitest** dan tulis test case untuk logic state transitions.
- [ ] Pasang **Cypress** atau **Playwright** untuk mensimulasikan user journey (Webcam -> jepret -> polaroid preview -> save).
- [ ] Lakukan profiling memori dan performa FPS menggunakan **Chrome DevTools** (Performance tab) dan **Android Studio Profiler** pada berbagai tingkatan chipset HP Android (Low, Mid, Flagship) untuk memastikan tidak ada memory leak pada webview canvas.

---

## 4. DevOps & Release (Kompilasi Akhir)
- [ ] Buat keystore Android rilis (`.jks`) untuk keperluan penandatanganan APK.
- [ ] Buat aplikasi baru di **Google Play Console** dan isi formulir kelengkapan kebijakan privasi (Data Safety Form).
- [ ] Setup **Fastlane** di dalam folder `android/` untuk mengotomasi proses build rilis AAB (`./gradlew bundleRelease`) dan mengunggahnya secara langsung ke internal testing track di Google Play Store.
