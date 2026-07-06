# Kamera X Generative Art

Aplikasi kamera mobile yang mengubah input kamera real-time menjadi karya seni generatif — terinspirasi gaya Basquiat, Kubisme, Mozaik Buku, hingga filter film analog. Berbeda dari aplikasi kamera retro pada umumnya (Dazz Cam, Huji, Fimo), aplikasi ini memposisikan diri sebagai "Interactive Generative Art App", bukan sekadar filter vintage.

## 1. Ringkasan Proyek

| Aspek | Keterangan |
|---|---|
| Nama Kerja (Codename) | Kamera X Generative Art |
| Platform Prioritas | Android (MVP) via CapacitorJS (React + Vite) |
| Kategori | Photo & Video / Generative Art Camera |
| Target Pengguna | Kreator konten, mahasiswa/pegiat seni rupa, pengguna Pinterest/Letterboxd yang menyukai estetika indie-eksperimental |
| Model Bisnis | Freemium + langganan (filter premium) |

## 2. Value Proposition

Kompetitor (Nomo Cam, Huji, Fimo) fokus pada emulasi kamera analog. Aplikasi ini mengambil celah pasar (gap opportunity) dengan menawarkan:
- Filter berbasis gaya seni rupa (Basquiat, Kubisme, Ekspresionisme, Mozaik, Op Art, dll), bukan cuma "vintage look".
- Kustomisasi intensitas efek (slider), bukan efek mutlak on/off.
- Kemungkinan preset sharing antar pengguna di rilis lanjutan.

## 3. Arsitektur Tingkat Tinggi (High-Level Architecture)┌─────────────────────────────────────────────────────┐
│                 Mobile App (Android)                │
│  ┌───────────────┐   ┌────────────────────────────┐ │
│  │   UI Layer     │   │   Camera Pipeline           │ │
│  │ (React+Vite)   │   │  HTML5 MediaDevices/Webcam │ │
│  └───────┬───────┘   └───────────────┬────────────┘ │
│          │                            │              │
│          │                    ┌───────▼────────┐     │
│          │                    │ WebGL / Canvas  │     │
│          │                    │ Render Pipeline│     │
│          │                    │ (real-time FX)  │     │
│          │                    └───────┬────────┘     │
│          │                            │              │
│          │                    ┌───────▼────────┐     │
│          │                    │ (Opsional)     │     │
│          │                    │ ONNX / TF.js   │     │
│          │                    └───────┬────────┘     │
│          └────────────────────────────┘              │
│                        │                              │
│                 ┌──────▼──────┐                       │
│                 │ Export/Save │  → Capacitor Filesystem│
│                 └─────────────┘                       │
└─────────────────────────────────────────────────────┘
```

**Alur singkat:** Kamera menangkap frame via Web browser container (MediaDevices API) → frame diproses oleh WebGL/Canvas shader (efek prosedural: grain, distorsi, voronoi, texture atlas) atau library AI Web (untuk style transfer) → hasil ditampilkan sebagai preview real-time (WYSIWYG) → pengguna menekan shutter → hasil disimpan ke galeri perangkat menggunakan Capacitor Filesystem & Media plugins.

## 4. Teknologi yang Digunakan

| Layer | Teknologi | Alasan |
|---|---|---|
| UI | React + Vite + TailwindCSS | Framework web modern, cepat dikembangkan, responsif |
| Kamera | HTML5 MediaDevices API + Capacitor Camera | Mengakses video stream webview & modul kamera native |
| Rendering efek | HTML5 Canvas / WebGL (GLSL) / CSS filters | Rendering dipercepat GPU langsung di dalam webview |
| AI Style Transfer (opsional, fase 2) | ONNX Runtime Web / TensorFlow.js | Model AI terkompresi yang berjalan di browser environment |
| Penyimpanan lokal | Capacitor Filesystem & Media plugin | Menyimpan hasil foto ke galeri Android native |
| Wrapper Mobile | CapacitorJS | Membungkus aset web modern menjadi aplikasi Android native (.apk) |
| Backend (jika ada preset sharing) | Python FastAPI + PostgreSQL | Ringan, cepat dikembangkan, cocok untuk MVP backend |

## 5. Struktur Folder Repositori

```
kamera-x/
├── README.md
├── PRODUCT_REQUIREMENTS.md
├── agents/                     # dokumentasi dan spesifikasi AI
├── src/                        # source code React + Vite
│   ├── components/             # komponen UI (CameraView, ProfileView, dll)
│   ├── types.ts                # tipe data TypeScript
│   └── data.ts                 # data inisialisasi & simulasi
├── android/                    # folder proyek Android native
├── assets/
│   ├── texture-atlas/          # atlas gambar untuk mozaik buku
│   └── fonts/
```
## 6. Cara Menjalankan Proyek di Lokal (Setup Environment)

### Prasyarat
- Node.js (v18+) & NPM
- Android Studio & Android SDK
- Perangkat Android fisik dengan USB Debugging aktif (atau emulator Android)

### Langkah Setup
1. Clone repositori & install dependensi:
   ```bash
   git clone <url-repo-anda>
   cd kamera-x
   npm install
   ```
2. Build aplikasi web React + Vite:
   ```bash
   npm run build
   ```
3. Sinkronisasikan file build ke proyek Android:
   ```bash
   npx cap sync
   ```
4. Buka proyek Android di Android Studio:
   ```bash
   npx cap open android
   ```
5. Kompilasi & Jalankan langsung dari Android Studio ke perangkat Android Anda.

### Kompilasi Android via CLI

Untuk melakukan build APK atau AAB langsung menggunakan terminal tanpa perlu membuka Android Studio, masuk ke direktori `android` dan gunakan Gradle Wrapper (`gradlew`):

1. **Build Debug APK:**
   Menghasilkan berkas `app-debug.apk` yang belum dioptimasi untuk pengujian cepat di emulator/perangkat fisik:
   ```bash
   cd android
   ./gradlew assembleDebug
   ```
   *File Output:* `android/app/build/outputs/apk/debug/app-debug.apk`

2. **Build Release APK:**
   Menghasilkan berkas APK rilis yang optimal:
   ```bash
   cd android
   ./gradlew assembleRelease
   ```
   *File Output:* `android/app/build/outputs/apk/release/app-release.apk`

3. **Build Release Android App Bundle (AAB):**
   Menghasilkan berkas bundel `.aab` untuk diunggah ke Google Play Console:
   ```bash
   cd android
   ./gradlew bundleRelease
   ```
   *File Output:* `android/app/build/outputs/bundle/release/app-release.aab`

### (Opsional) Setup Backend untuk Preset Sharing
```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## 7. Status Proyek

- [ ] Fase 0: Riset kompetitor & moodboard visual
- [ ] Fase 1: Prototipe shader Metal untuk 1 filter (mis. Retro Film)
- [ ] Fase 2: Tambah filter Basquiat, Kubisme, Mozaik Buku
- [ ] Fase 3: UI polish + slider intensitas efek
- [ ] Fase 4: Beta testing (TestFlight)
- [ ] Fase 5: Rilis App Store

## 8. Referensi Riset

Lihat `docs/architecture/` untuk detail teknis dan `PRODUCT_REQUIREMENTS.md` untuk cakupan fitur dan target pengguna.
