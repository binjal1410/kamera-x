# Testing & QA Standards

## Kamera X Generative Art — Standar Pengujian untuk Konsistensi Kode (React & Web)

> Dokumen ini mendefinisikan strategi dan standar pengujian pada aplikasi Kamera X Android (React + Vite + Capacitor) agar terhindar dari regresi visual shader dan fungsional.

---

## 1. Filosofi Testing untuk Proyek Ini

Karena inti aplikasi adalah **manipulasi visual real-time di WebView**, testing dibagi menjadi tiga lapisan utama:

1. **Unit Test**: Untuk menguji logika bisnis non-visual (seperti state management di `App.tsx`, kalkulasi statistik, parsing respons API) menggunakan **Vitest** / **Jest**.
2. **Visual/Snapshot Test**: Untuk memvalidasi output rendering canvas / CSS filter. Karena formula shader matematika bisa salah render tanpa memicu crash program, snapshot pembandingan piksel sangat penting.
3. **Manual QA Berbasis Perangkat Android**: Pengujian performa nyata (FPS, suhu baterai, memory footprint) langsung pada perangkat Android fisik menggunakan **Android Profiler** (Android Studio).

---

## 2. Unit Testing (Vitest / Jest)

### 2.1 Cakupan Wajib

| Area | Yang Harus Diuji | Contoh Kasus Test |
|---|---|---|
| `selectedFilterId` state | Perpindahan filter tidak merusak stream kamera | Mengaktifkan filter baru, memastikan status stream kamera tetap aktif |
| `FilterParameter` state | Slider reset ke nilai default saat ganti filter | Mengubah nilai slider filter A, ganti ke filter B, memastikan nilai slider filter B kembali ke default |
| Parsing response API | Pengolahan JSON ke model TypeScript | Memparsing response API status `202 processing`, memastikan tidak ada properti bernilai undefined yang menyebabkan crash |
| Validasi Premium | Pembatasan filter premium untuk user gratis | Mengklik filter premium saat `isPremiumUser: false`, memastikan fungsi memicu callback sheet paywall |

### 2.2 Konvensi Penulisan Unit Test

```typescript
import { describe, it, expect, vi } from 'vitest';
import { handleSelectFilter } from '../src/App';

describe('Camera Filter Selection Logic', () => {
  it('should reset intensity sliders to default when switching filters', () => {
    // Given
    const filters = INITIAL_FILTERS;
    const currentFilter = filters[0];
    currentFilter.parameters[0].currentValue = 90; // User change slider

    // When
    const nextFilter = filters[1];
    
    // Then
    expect(nextFilter.parameters[0].currentValue).toBe(nextFilter.parameters[0].defaultValue);
  });
});
```

---

## 3. Visual/Snapshot Testing untuk Canvas Shader

Karena bug rendering visual di canvas / WebGL tidak memicu error compiler web, snapshot test digunakan untuk mencocokkan piksel.

### 3.1 Pendekatan

1. Siapkan **golden images** di `tests/fixtures/golden-images/` (berupa file gambar standard: wajah, lanskap).
2. Terapkan filter visual canvas ke golden images tersebut secara otomatis.
3. Bandingkan hasil render canvas (menggunakan `canvas.toDataURL()`) dengan gambar referensi menggunakan pustaka perbandingan piksel (misalnya **pixelmatch** atau Playwright Visual Regression).
4. Berikan batas toleransi perbedaan warna piksel (precision threshold ~98%).

---

## 4. UI Testing (Cypress / Playwright)

### 4.1 Alur Kritis yang Wajib Diuji

1. **Alur capture dasar**: Buka aplikasi -> webcam aktif -> pilih filter -> tekan tombol jepret -> preview polaroid hasil jepretan muncul di layar.
2. **Alur Paywall**: Tap filter berlabel PRO -> sheet paywall terbuka -> klik tutup -> kembali ke kamera tanpa filter PRO aktif.
3. **Alur Impor Galeri**: Klik tombol "Import Foto" -> pilih berkas gambar -> filter visual berhasil diterapkan ke gambar tersebut.

---

## 5. Manual QA Checklist (Sebelum Setiap Rilis APK)

### 5.1 Performa Perangkat Android (Wajib diuji di perangkat fisik)

| Item | Perangkat Uji | Target Metrik |
|---|---|---|
| Frame Rate Preview | Android Low-end (Snapdragon 400) | Min 15-20 FPS (Preview diturunkan resolusinya) |
| Frame Rate Preview | Android Flagship (Snapdragon 8-series) | Min 30 FPS stabil |
| Suhu Perangkat | Pengujian 5 menit jepret terus menerus | Suhu baterai tidak melebihi 42°C |
| Memory Footprint | Transisi antar tab & filter berkali-kali | Penggunaan memori webview tidak bocor (Memory Leak < 50MB delta) |

### 5.2 Fungsional
- [ ] Mode Offline: Buka aplikasi tanpa koneksi internet, pastikan filter prosedural lokal tetap berfungsi.
- [ ] Penanganan izin kamera ditolak: Pastikan tampilan `CameraPermissionDeniedView` muncul dengan instruksi jelas.
- [ ] Transisi latar belakang (Background/Foreground): Kirim aplikasi ke background saat memproses cloud AI, buka kembali dan pastikan polling status berlanjut dengan benar.
