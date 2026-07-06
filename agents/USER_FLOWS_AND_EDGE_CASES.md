# User Flows & Edge Cases

## Kamera X Generative Art — Logika Bisnis & Skenario Tepi (Android)

> Dokumen ini mencatat alur pengguna utama serta skenario tepi (edge cases) pada aplikasi Kamera X Android (React + Vite + Capacitor) agar terjamin konsistensi pengalamannya di WebView.

---

## 1. Alur Utama: Buka Kamera → Pilih Filter → Jepret → Simpan

```
[Buka App]
   │
   ▼
[Cek Izin Kamera via Capacitor]
   ├── Belum pernah ditanya → Tampilkan dialog prompt izin kamera bawaan Android
   ├── Ditolak sebelumnya → Tampilkan CameraPermissionDeniedView (lihat §2.1)
   └── Diizinkan → Lanjut
   │
   ▼
[CameraPreviewScreen aktif, video stream termuat di canvas]
   │
   ▼
[User pilih filter dari Filter Selector Bar]
   ├── Filter on-device (canvas/WebGL) → langsung swap CSS/WebGL styles (instan)
   └── Filter cloud_ai + premium & belum subscribe → tampilkan Paywall (lihat §2.4)
   │
   ▼
[User atur slider intensitas] (opsional, memicu re-render canvas parameter)
   │
   ▼
[User tekan tombol shutter]
   ├── Filter on-device → Ambil frame canvas (canvas.toDataURL), proses instan
   └── Filter cloud_ai → Lihat alur §1.2 (asinkron via API)
   │
   ▼
[Preview Polaroid muncul + tombol Simpan / Buang / Edit Ulang]
   │
   ▼
[Simpan ke album foto lokal via Capacitor Filesystem & Media API]
```

### 1.1 Alur Detail: Capture dengan Filter Prosedural Canvas
1. User menekan shutter -> Ambil data URL gambar dari target canvas (`canvas.toDataURL('image/jpeg', 1.0)`) di resolusi penuh sensor.
2. Terapkan efek visual di canvas temporary ukuran penuh (offscreen rendering) untuk menjaga resolusi tinggi.
3. Kirim hasil olahan ke local state dan tampilkan preview polaroid di modal.

### 1.2 Alur Detail: Capture dengan Filter Cloud AI
1. User menekan shutter -> Ambil frame foto mentah dari kamera.
2. Tampilkan overlay loading melingkar beserta persentase progres (diperoleh dari taksiran waktu server API).
3. Kirim gambar mentah via `POST /api/v1/process-image`.
4. Jika server merespons dengan status `202 processing` -> Jalankan interval polling `GET /api/v1/process-image/status/{job_id}` setiap 1.5 detik.
5. Unduh hasil final dari URL CDN, simpan ke memori lokal, dan tampilkan preview.

---

## 2. Edge Cases (Kasus Tepi)

### 2.1 Izin Kamera/Galeri Android Ditolak

| Skenario | Perilaku yang Diharapkan |
|---|---|
| Izin kamera ditolak saat pertama kali | Tampilkan layar `CameraPermissionDeniedView` dengan ilustrasi dan tombol "Buka Pengaturan" yang menggunakan deep link Capacitor untuk membuka App Settings Android. |
| Izin media ditolak saat coba impor foto | Tampilkan modal dialog penjelasan pentingnya akses galeri sebelum memicu prompt perizinan sistem Android. |
| Izin dicabut saat aplikasi berjalan di background | Saat aplikasi kembali aktif (deteksi via event listener `App.addListener('appStateChange')`), re-evaluasi izin kamera dan hentikan stream jika dicabut secara aman. |

### 2.2 Koneksi Internet Bermasalah (Offline Mode)

| Skenario | Perilaku yang Diharapkan |
|---|---|
| Gagal memuat daftar filter server saat startup | Gunakan cadangan daftar filter yang di-cache di `localStorage` dari pengambilan terakhir. Jangan biarkan layar katalog kosong. |
| User mencoba memilih filter `cloud_ai` saat offline | Tampilkan toast warning: "Filter ini membutuhkan koneksi internet". Nonaktifkan tombol shutter untuk filter tersebut. |
| Koneksi terputus di tengah proses upload Cloud AI | Lakukan retry otomatis 1x dengan `Idempotency-Key` yang sama. Jika tetap gagal, batalkan proses dan kembalikan foto mentah asli agar tidak hilang. |

### 2.3 Kegagalan Proses AI (Server GPU Terlalu Padat)

| Skenario | Perilaku yang Diharapkan |
|---|---|
| HTTP 500 / `MODEL_INFERENCE_FAILED` | Tampilkan alert banner error di atas phone frame. Amankan foto asli di tab "Karya" dengan tag "Gagal diproses" agar user bisa mencobanya lagi nanti. |
| Polling status stuck > 30 detik | Hentikan polling otomatis, tampilkan tombol "Uji Ulang" atau opsi membatalkan proses dengan aman. |

### 2.4 Status Langganan Premium (Google Play Billing)

| Skenario | Perilaku yang Diharapkan |
|---|---|
| Memilih filter berlabel PRO | Tampilkan Paywall sheet dengan detail benefit dan harga langganan bulanan/tahunan. |
| Langganan kedaluwarsa saat aplikasi terbuka | Batasi akses filter PRO secara bertahap (graceful downgrade). Sesi capture aktif diperbolehkan selesai, tetapi akses terkunci saat keluar layar kamera. |
| Membuka aplikasi saat offline | Gunakan status cached premium yang disimpan di `Capacitor Preferences` (berlaku maksimum 48 jam sebelum validasi ulang wajib online). |

### 2.5 Penyimpanan Perangkat Penuh

| Skenario | Perilaku yang Diharapkan |
|---|---|
| Kapasitas memori internal Android habis | Tangkap error dari Capacitor Filesystem API, tampilkan modal dialog "Penyimpanan Penuh" dan arahkan alternatif simpan ke cache aplikasi sementara. |
