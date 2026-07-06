# AI Model Card

## Kamera X Generative Art — Dokumentasi Model AI Style Transfer

> **Catatan penting:** Dokumen ini hanya relevan untuk filter berjenis `cloud_ai` atau on-device AI (lihat `type` di `BACKEND_API_SPEC.md` §2.3). Filter prosedural berbasis shader (Basquiat, Kubisme, Mozaik Buku — lihat `SHADER_AND_GRAPHICS.md`) **tidak membutuhkan model AI** dan tidak dicakup di sini.

Model card ini mengikuti semangat *Model Cards for Model Reporting* (Mitchell et al.) — disederhanakan untuk konteks tim produk kecil, bukan untuk kebutuhan riset akademis.

---

## 1. Ringkasan Model

| Aspek | Detail |
|---|---|
| Nama Model | `ExpressionismStyleNet` (contoh penamaan internal) |
| Filter Terkait | Ekspresionisme (AI), dan filter fine-art lain yang butuh akurasi visual tinggi mirip lukisan asli |
| Tujuan | Mengubah foto kamera menjadi gaya lukisan ekspresionis/abstrak dengan hasil yang lebih "meyakinkan" dibanding shader prosedural |
| Status | Draft / Riset (isi ulang sesuai progres eksperimen tim) |

---

## 2. Arsitektur Model

| Opsi Arsitektur | Kelebihan | Kekurangan | Cocok Untuk |
|---|---|---|---|
| **Fast Style Transfer** (feed-forward CNN, mis. Johnson et al. 2016) | Sangat ringan, inferensi cepat (<100ms di GPU mobile), mudah dikuantisasi | Satu model = satu gaya tetap (tidak fleksibel ganti gaya on-the-fly tanpa retrain) | **Direkomendasikan untuk v1.0/fase 2** — cocok untuk on-device (ONNX Runtime Web / TFLite Web) |
| **CycleGAN** | Bisa belajar mapping gaya tanpa pasangan data berlabel (unpaired) | Model lebih besar, inferensi lebih berat, sering artefak jika data training terbatas | Riset/eksperimen gaya baru, bukan untuk real-time on-device |
| **Stable Diffusion Mobile (distilled/LCM)** | Hasil paling meyakinkan & fleksibel (text-guided style) | Berat, butuh cloud GPU atau WebGPU browser terbaru, latensi tinggi (detik, bukan milidetik) | Hanya sebagai `cloud_ai` (server-side), untuk filter premium "hasil terbaik" |

**Rekomendasi bertahap:**
1. Mulai dengan **Fast Style Transfer** per gaya (satu model kecil per filter: Basquiat-AI, Ekspresionisme-AI, dst) untuk berjalan on-device via ONNX Runtime Web dengan backend WebGL/WebGPU.
2. Jika kualitas dirasa kurang meyakinkan, pertimbangkan **Stable Diffusion Mobile terdistilasi** sebagai opsi `cloud_ai` premium untuk pengguna yang mau menunggu beberapa detik demi hasil terbaik.

---

## 3. Optimasi & Kuantisasi (On-Device Model)

Tujuan: model yang di-training di server (biasanya PyTorch, ukuran besar) harus dikompres agar layak jalan di HP tanpa menghabiskan storage/RAM pengguna.

### Alur Konversi

```
PyTorch (.pt)  ~400–500 MB (float32, training checkpoint)
      │
      ▼  (1) Pruning — hapus neuron/channel dengan kontribusi minim
PyTorch (.pt)  ~250 MB
      │
      ▼  (2) Quantization — float32 → float16 atau int8
PyTorch (.pt)  ~60–120 MB
      │
      ▼  (3) Konversi format
      ├──► ONNX format (.onnx)                 — untuk ONNX Runtime Web (WebGL/WebGPU)
      └──► TensorFlow Lite (.tflite)           — untuk Android native fallback (NNAPI)
      │
      ▼  (4) Kuantisasi lanjutan khusus web/mobile format
Hasil akhir: ~15–25 MB
```

### Teknik Kuantisasi yang Dipakai

| Teknik | Deskripsi | Trade-off |
|---|---|---|
| **Float16 Quantization** | Bobot model dari 32-bit ke 16-bit | Ukuran turun ~50%, akurasi turun minimal, aman untuk hampir semua kasus |
| **Int8 Quantization (Post-Training)** | Bobot & aktivasi ke 8-bit integer | Ukuran turun ~75%, butuh calibration dataset, sedikit risiko artefak warna di style transfer |
| **Pruning** | Menghapus channel/filter konvolusi yang bobotnya mendekati nol | Mengurangi ukuran & compute, butuh fine-tuning ulang setelah pruning agar kualitas tidak drop drastis |
| **Knowledge Distillation** (opsional lanjutan) | Melatih model kecil ("student") meniru output model besar ("teacher") | Hasil model kecil lebih optimal dibanding sekadar pruning model besar, tapi butuh effort training tambahan |

### Target Ukuran Akhir

| Platform / Runtime | Format Target | Target Ukuran per Filter |
|---|---|---|
| WebGL / WebGPU WebView | `.onnx` (ONNX Runtime Web terkompresi) | ≤ 20 MB |
| Android Native Fallback | `.tflite` (dengan GPU delegate / NNAPI) | ≤ 20 MB |

> Catatan: jika aplikasi punya banyak filter AI on-device (mis. 5+ gaya), total ukuran app bisa membengkak signifikan. Pertimbangkan **on-demand download model** (unduh model filter dari CDN hanya saat pertama kali dipilih pengguna) daripada bundling semua model di dalam build awal.

---

## 4. Benchmark Performa

> **Isi tabel di bawah dengan angka aktual hasil pengujian tim.** Placeholder berikut adalah struktur & rentang wajar berdasarkan kelas perangkat, bukan angka final produk Anda.

### 4.1 On-Device Inference (Fast Style Transfer, setelah kuantisasi float16)

> [!IMPORTANT]
> **Status Verifikasi:** Angka performa berikut belum diverifikasi di GPU fisik lingkungan produksi nyata; data benchmark di bawah masih berupa estimasi teoritis dan simulasi.

| Perangkat | Chipset / GPU | Resolusi Input | FPS (Preview) | Waktu Inferensi Full-Res |
|---|---|---|---|---|
| Android Flagship | Snapdragon 8 Gen 3 / Adreno 750 | 512×512 (preview) | ~28–30 FPS | ~90 ms (foto full-res) |
| Android Kelas Atas | Snapdragon 8 Gen 1 / Adreno 730 | 512×512 (preview) | ~20–24 FPS | ~150 ms (foto full-res) |
| Android Kelas Menengah | Snapdragon 7 Gen 1 / Adreno 644 | 512×512 (preview) | ~12–18 FPS | ~250–350 ms (foto full-res) |
| Android Kelas Bawah | Snapdragon 4 Gen 1 / Adreno 619 | 512×512 (preview) | < 10 FPS (tidak direkomendasikan real-time) | ~500+ ms |

### 4.2 Cloud AI Inference (Stable Diffusion Mobile / model berat, server-side)

| Aspek | Nilai Tipikal |
|---|---|
| Latensi rata-rata (server GPU, mis. A10/T4) | 2–5 detik per gambar |
| Latensi termasuk network round-trip (4G/5G) | +0.5–2 detik tambahan |
| Concurrent request per instance server | Tergantung GPU memory (perlu load testing) |

### 4.3 Kesimpulan Rekomendasi Berdasarkan Benchmark

- **Perangkat kelas atas (Snapdragon 8-series ke atas):** aman menjalankan Fast Style Transfer on-device secara real-time preview menggunakan akselerasi WebGL/WebGPU.
- **Perangkat kelas menengah ke bawah:** sebaiknya **matikan real-time AI preview**, ganti dengan alur "ambil foto dulu → proses AI sekali → tampilkan hasil" (non real-time), agar tidak memberi pengalaman patah-patah.
- **Semua filter AI berat (Stable Diffusion-class):** wajib lewat cloud (`cloud_ai`), tidak layak on-device di perangkat Android manapun untuk saat ini.

---

## 5. Batasan & Risiko Model (Limitations)

- Model style transfer klasik cenderung kurang baik menangani wajah manusia secara detail (bisa terjadi distorsi tidak diinginkan di area mata/mulut) — perlu QA khusus dengan variasi foto wajah sebelum rilis.
- Hasil AI generative berpotensi tidak konsisten antar-frame jika dipaksakan untuk video real-time (flickering) — untuk v1.0, fitur AI style transfer disarankan **hanya untuk foto**, bukan video, sesuai scope di `PRODUCT_REQUIREMENTS.md`.
- Pertimbangan lisensi & etika: pastikan dataset training model tidak melanggar hak cipta karya seniman yang menjadi inspirasi gaya (gunakan gaya sebagai *inspirasi teknik*, bukan reproduksi ciri khas karya spesifik yang bisa memicu isu hak cipta saat submit ke App Store).
