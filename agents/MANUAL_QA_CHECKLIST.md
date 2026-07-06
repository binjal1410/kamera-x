# Manual QA Checklist - Kamera X Generative Art

Dokumen ini memuat panduan langkah demi langkah untuk melakukan pengujian manual (*Manual QA*) pada perangkat fisik Android sebelum aplikasi dikompilasi menjadi APK/AAB rilis resmi.

---

## 1. Pengujian Performa & Metrik Perangkat (Physical Device Profile)

Gunakan **Android Profiler** (melalui Android Studio) atau alat ukur FPS pihak ketiga yang terpercaya saat menguji performa visual.

### 1.1 Metrik Frame Rate (FPS) Preview Kamera
Buka aplikasi, aktifkan mode live preview kamera, dan geser tab filter. Amati kestabilan frame rate pada area preview:

- [ ] **Android Flagship (Snapdragon 8-series / Dimensity 9000+):**
  - *Target:* Rata-rata FPS **≥ 30 FPS** stabil.
  - *Verifikasi:* Tidak boleh ada stuttering atau penurunan frame rate di bawah 25 FPS saat menggeser slider intensitas filter secara cepat.
- [ ] **Android Mid-Range (Snapdragon 600/700-series / Dimensity 700/800):**
  - *Target:* Rata-rata FPS **≥ 24 FPS** stabil.
  - *Verifikasi:* Transisi filter terasa mulus, slider intensitas merespons perubahan < 50ms tanpa lagging visual yang mengganggu.
- [ ] **Android Low-End (Snapdragon 400-series):**
  - *Target:* Rata-rata FPS **15 - 20 FPS**.
  - *Verifikasi:* Aplikasi tidak crash/hang. Jika FPS drop di bawah 12 FPS, verifikasi apakah resolusi preview telah diturunkan secara otomatis di tingkat sistem.

### 1.2 Pengukuran Suhu & Manajemen Termal Perangkat
Lakukan simulasi pemakaian intensif: jepret foto terus-menerus selama **5 menit** dengan filter prosedural (seperti Basquiat atau Retro Film) aktif.
- [ ] **Suhu Baterai:** Pastikan suhu perangkat/baterai tidak melebihi **42°C** (gunakan aplikasi monitor suhu internal seperti CPU-Z atau Android Profiler).
- [ ] **Thermal Throttling:** Verifikasi bahwa frame rate preview tidak mengalami penurunan tajam (drop > 30% dari awal pengujian) akibat panas berlebih.

### 1.3 Memory Footprint & Uji Kebocoran Memori (Memory Leak)
Gunakan Android Studio Profiler (tab Memory) untuk memantau Heap Size aplikasi:
- [ ] **Filter Switching Stress-Test:** Ganti filter bolak-balik sebanyak 30 kali secara cepat.
  - *Target:* Delta penggunaan memori WebView **< 50MB** setelah pengujian selesai (Garbage Collector berhasil membersihkan WebGL/Canvas context lama).
- [ ] **View Switch Stress-Test:** Berpindah tab secara beruntun dari Kamera -> Katalog -> Karya sebanyak 10 putaran.
  - *Target:* Penggunaan heap memory kembali stabil ke batas awal (baseline) sesaat setelah aktivitas dihentikan.

---

## 2. Pengujian Skenario Fungsional & Kasus Tepi (Edge Cases)

### 2.1 Mode Offline (Tanpa Koneksi Internet)
Nonaktifkan koneksi Wi-Fi dan data seluler pada handphone, lalu buka aplikasi:
- [ ] Buka tab kamera dan pilih filter prosedural lokal (Retro 35mm, Magazine Collage, Expressionist). Pastikan filter visual tetap ter-render lancar pada canvas preview dan bisa disimpan ke galeri.
- [ ] Tap filter kategori `cloud_ai` (misal: Ekspresionisme AI). Pastikan banner warning offline muncul di bagian atas layar dan tombol jepret dinonaktifkan dengan pesan peringatan: *"Koneksi Offline. Filter Cloud AI terkunci sementara."*

### 2.2 Penanganan Izin Kamera Ditolak (Permissions Flow)
Buka pengaturan aplikasi Android di HP, cabut izin akses kamera untuk aplikasi Kamera X, kemudian jalankan kembali aplikasi:
- [ ] Pastikan layar berganti menampilkan halaman `CameraPermissionDeniedView` secara penuh dengan ilustrasi shield merah.
- [ ] Tekan tombol "Buka Pengaturan & Izinkan". Pastikan sistem memicu dialog permintaan izin native Android, atau mengarahkan pengguna ke halaman App Info di System Settings untuk mengaktifkannya secara manual.
- [ ] Setelah izin diberikan, pastikan stream kamera langsung aktif secara otomatis tanpa perlu me-restart paksa aplikasi.

### 2.3 Transisi Latar Belakang (Background/Foreground State)
Simulasikan interupsi sistem saat aplikasi sedang aktif memproses gambar:
- [ ] Jepret foto menggunakan filter berat. Saat loading spinner memproses gambar (baik cloud AI maupun local processing), tekan tombol Home HP untuk mengirim aplikasi ke background.
- [ ] Biarkan selama 10 detik, lalu buka kembali aplikasi Kamera X.
- [ ] Pastikan aplikasi kembali aktif ke keadaan semula (foreground), loading spinner melanjutkan status polling secara dinamis, dan hasil foto berhasil ter-render tanpa crash atau freeze pada layout polaroid preview.

### 2.4 Penyimpanan Galeri Native (DCIM/KameraX)
Jepret foto dengan filter apa saja dan klik "Simpan Karya":
- [ ] Buka aplikasi Google Photos atau Galeri bawaan HP Android.
- [ ] Cari album baru bernama `KameraX` di folder `DCIM`.
- [ ] Pastikan gambar tersimpan dengan benar dalam format `.jpg` dengan resolusi sesuai aspek rasio terpilih, serta efek filter visual telah ter-burn secara permanen pada piksel gambar (bukan gambar mentah tanpa efek).
