# Deployment Guide

## Kamera X Generative Art — Panduan Rilis Android APK/AAB via CapacitorJS

Dokumen ini mencakup panduan lengkap untuk merilis aplikasi Kamera X menjadi aplikasi Android asli (.apk atau .aab) menggunakan CapacitorJS, serta opsi deployment server backend AI.

---

## Bagian A — Front-End (Android Mobile App)

Karena proyek frontend menggunakan React + Vite, kita memanfaatkan **CapacitorJS** untuk membungkus web asset menjadi aplikasi Android asli.

### A.1 Persiapan Lingkungan (Prasyarat)
Sebelum melakukan build Android, pastikan mesin Anda telah memiliki:
1. **Node.js & NPM** (v18+)
2. **Java Development Kit (JDK) 17** (diperlukan oleh Gradle untuk Android build)
3. **Android Studio** beserta **Android SDK** dan **Command-line Tools** terpasang.

---

### A.2 Alur Kompilasi & Pemaketan APK/AAB

Lakukan langkah-langkah berikut di terminal root proyek `/home/galihhirpana/Projects/kamera-x`:

#### Langkah 1: Compile Web Assets
Lakukan build terhadap proyek React + Vite:
```bash
npm run build
```
Perintah ini akan menghasilkan direktori `dist/` yang berisi HTML, JS, CSS, dan gambar terkompresi.

#### Langkah 2: Sinkronisasi Aset ke Android Container
Salin aset web terbaru ke dalam proyek Android native Capacitor:
```bash
npx cap sync
```

#### Langkah 3: Membuka Proyek di Android Studio
Buka proyek Android native untuk melakukan build visual atau debug di device:
```bash
npx cap open android
```

#### Langkah 4: Kompilasi APK / AAB untuk Rilis
Ada dua cara untuk menghasilkan berkas akhir:

**Opsi 1: Lewat Android Studio (GUI)**
1. Setelah proyek terbuka di Android Studio, tunggu Gradle sync selesai.
2. Di menu bar atas, pilih **Build > Build Bundle(s) / APK(s) > Build APK(s)** untuk menghasilkan file debug `.apk`.
3. Pilih **Build > Generate Signed Bundle / APK...** untuk rilis resmi ke Play Store.

**Opsi 2: Lewat Command Line (CLI)**
Masuk ke direktori `android` dan jalankan wrapper Gradle:
```bash
cd android
# Build debug APK (Menghasilkan app-debug.apk)
./gradlew assembleDebug

# Build release APK (Menghasilkan app-release-unsigned.apk)
./gradlew assembleRelease

# Build release Android App Bundle (Menghasilkan app-release.aab untuk Play Store)
./gradlew bundleRelease
```
File hasil compile akan berada di direktori `android/app/build/outputs/apk/debug/` atau `android/app/build/outputs/bundle/release/`.

---

### A.3 Pembuatan Keystore (Signing Key)
Google Play Store mewajibkan setiap aplikasi ditandatangani secara digital dengan kunci rilis sebelum dapat diunggah.

1. Generate keystore baru menggunakan `keytool` (termasuk bawaan JDK):
   ```bash
   keytool -genkey -v -keystore kamerax-release-key.jks -keyalg RSA -keysize 2048 -validity 10000 -alias kamerax-alias
   ```
2. Simpan berkas `kamerax-release-key.jks` dengan aman di luar repositori publik Git.
3. Konfigurasikan file `android/app/build.gradle` agar otomatis membaca keystore tersebut saat melakukan build release, atau gunakan fitur penandatanganan otomatis Google Play Console (**Play App Signing**).

---

### A.4 Konfigurasi In-App Purchase (Google Play Billing)
Untuk memonetisasi filter premium:
1. Daftarkan produk subscription di **Google Play Console > Monetize > Products > Subscriptions**.
2. Daftarkan Product ID (mis. `com.kamerax.generativeart.premium.monthly`).
3. Integrasikan menggunakan plugin Capacitor resmi `@capgo/capacitor-updater` atau `@capacitor-community/in-app-purchases`.

---

### A.5 Checklist Rilis Front-End
- [ ] Berkas `capacitor.config.ts` terkonfigurasi dengan nama aplikasi dan appId (`com.kamerax.generativeart`) yang valid.
- [ ] Izin Kamera (`android.permission.CAMERA`) dan penyimpanan telah dideklarasikan di file `android/app/src/main/AndroidManifest.xml`.
- [ ] Menguji debug APK di perangkat fisik Android kelas menengah untuk memvalidasi performa render canvas.
- [ ] Konfigurasi Google Play Billing telah diuji di Google Play Console dengan akun License Testing.

---

## Bagian B — Back-End (Server AI)

Sama seperti spesifikasi awal, jika filter AI menggunakan server-side inference (`cloud_ai`):
1. **Docker Container**: Gunakan docker image berbasis NVIDIA CUDA untuk memuat model FastAPI dan ONNX/PyTorch.
2. **Pilihan Platform**: Hugging Face Spaces (GPU T4) untuk MVP, atau AWS EC2 G5 instance (GPU A10G) untuk skala produksi dengan Auto Scaling Group dan S3 bucket sebagai penyimpanan hasil olahan gambar.
