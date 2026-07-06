# Shader & Graphics Pipeline

## Kamera X Generative Art — Spesifikasi Teknis Filter Visual

Dokumen ini mencatat logika matematika dan pipeline rendering di balik tiap filter. Ini adalah dokumen paling krusial karena kekuatan aplikasi ada di kualitas dan performa manipulasi visual real-time.

---

## 1. Pipeline Grafis (High-Level)

```
┌───────────────────┐
│ HTML5 MediaDevices│  (Akses kamera via browser/Capacitor plugin)
└─────────┬──────────┘
          │ MediaStream (Track video mentah)
          ▼
┌───────────────────────────┐
│   HTML5 <video> Element   │  (Memutar feed kamera secara real-time)
└─────────┬─────────────────┘
          │ VideoFrame / Texture source
          ▼
┌────────────────────────────┐
│   WebGL / HTML5 Canvas     │
│  ┌──────────────────────┐  │
│  │ Vertex Shader (pass-  │  │  (Menggambar quad layar penuh 2D)
│  │ through, quad penuh)  │  │
│  └──────────┬───────────┘  │
│             ▼               │
│  ┌──────────────────────┐  │
│  │ Fragment Shader       │  │  ← logika filter GLSL/CSS efek di sini
│  │ (per filter aktif)    │  │
│  └──────────┬───────────┘  │
└─────────────┼──────────────┘
              │ Canvas Output Buffer (sudut pandang terfilter)
              ▼
     ┌─────────────────┐
     │ Rendered Canvas │  → Tampil di layar (preview webview real-time)
     └────────┬─────────┘
              │ (saat shutter ditekan)
              ▼
     ┌─────────────────┐
     │  canvas.toDataURL│ → Ekspor gambar via Capacitor Filesystem
     └─────────────────┘
```

### Prinsip Performa Wajib
- **Zero-copy texture upload**: Manfaatkan video frame upload langsung ke GPU texture WebGL (`gl.texImage2D` dengan element `<video>` sebagai source) tanpa salinan data CPU per frame — kunci utama performa 30+ FPS di WebView.
- **Single-pass rendering**: Gabungkan beberapa efek visual (noise, grain, color grade) ke dalam satu Fragment Shader GLSL, kecuali filter yang membutuhkan area sampling lebar (seperti Voronoi atau Gaussian Blur) yang memerlukan multi-pass frame buffer object (FBO).
- **Resolusi Preview vs Capture**: Lakukan rendering preview pada ukuran canvas yang responsif (mis. 720p atau 1080p), tetapi lakukan capture final pada canvas resolusi penuh (resolusi gambar asli) untuk menghasilkan kualitas cetak tinggi.

---

## 2. Spesifikasi Filter

### 2.1 Basquiat Mode

**Konsep visual:** garis kontur kasar seperti coretan kapur/kuas, palet warna kontras tinggi, elemen tipografi acak.

**Logika teknis:**
1. **Deteksi tepi (Edge Detection)** — terapkan **Sobel filter** pada citra grayscale hasil konversi dari frame kamera:
   - Konvolusi horizontal (Gx) dan vertikal (Gy) dengan kernel Sobel 3x3.
   - Magnitude tepi: `edge = sqrt(Gx² + Gy²)`.
   - Threshold magnitude untuk menghasilkan garis biner kasar (bukan gradien halus) — beri sedikit noise pada threshold agar garis terasa "digambar tangan", bukan presisi mesin.
2. **Distorsi garis (opsional, agar tidak terlalu presisi):** aplikasikan domain warping ringan (perturbasi UV coordinate dengan Perlin noise) sebelum sampling, supaya garis Sobel terlihat "goyang" seperti coretan tangan.
3. **Pencampuran warna kontras:**
   - Kuantisasi warna asli frame ke palet terbatas (posterization, 4–6 level warna) yang condong ke palet Basquiat (kuning mustard, merah bata, hitam, putih tulang, biru kobalt).
   - Blend mode: garis tepi (dari langkah 1) di-composite di atas hasil posterization dengan warna hitam/putih tergantung kecerahan area.
4. **Overlay elemen tipografi/ikon (opsional prosedural):** teks pendek acak atau ikon mahkota-coretan di-overlay di area kosong (area dengan variance rendah) menggunakan texture overlay + alpha blending, posisi ditentukan procedural berdasarkan grid.

**Parameter yang bisa di-slider:**
| Parameter | Range | Efek |
|---|---|---|
| `edgeThreshold` | 0.1–0.9 | Seberapa sensitif garis kontur muncul |
| `posterizeLevel` | 3–8 | Jumlah level warna (makin kecil makin "flat/raw") |
| `lineJitter` | 0.0–1.0 | Intensitas distorsi Perlin noise pada garis |

---

### 2.2 Kubisme Mode

**Konsep visual:** citra pecah menjadi bidang-bidang geometris bersudut, tiap bidang seolah punya sudut pandang/pencahayaan berbeda.

**Logika teknis:**
1. **Pemecahan ruang (Tessellation via Voronoi):**
   - Generate sebaran titik (seed points) di UV space — bisa statis per frame atau bergerak perlahan (animated seed) agar terasa dinamis.
   - Untuk tiap fragment, hitung jarak ke seed terdekat (dan kedua terdekat untuk efek garis batas/border) menggunakan **Voronoi/Worley noise** — hasilnya adalah ID sel/region.
2. **Sampling per sel dengan offset:**
   - Tiap sel Voronoi mengambil sampel warna dari frame asli, tapi dengan **UV offset kecil yang unik per sel** (berdasarkan hash dari ID sel) — ini mensimulasikan "sudut pandang sedikit berbeda" seperti prinsip kubisme (multi-perspektif dalam satu bidang).
3. **Variasi pencahayaan per bidang:**
   - Tiap sel diberi faktor brightness/kontras acak kecil (berdasarkan hash ID sel yang sama) untuk menciptakan kesan "bidang dengan pencahayaan berbeda-beda".
4. **Garis batas antar-bidang (edge dari Voronoi):**
   - Render garis tipis gelap di batas sel (selisih jarak ke seed terdekat vs kedua terdekat di bawah ambang tertentu) untuk mempertegas struktur geometris.

**Parameter yang bisa di-slider:**
| Parameter | Range | Efek |
|---|---|---|
| `cellDensity` | 8–64 | Jumlah sel Voronoi (makin banyak = pecahan makin kecil/detail) |
| `offsetStrength` | 0.0–0.3 | Seberapa jauh UV offset per sel (efek "pergeseran perspektif") |
| `lightingVariance` | 0.0–1.0 | Seberapa kontras perbedaan pencahayaan antar sel |

---

### 2.3 Mozaik Buku Mode

**Konsep visual:** frame kamera direkonstruksi dari ribuan "sampul buku" kecil yang disusun berdasarkan kecocokan warna/kecerahan.

**Logika teknis:**
1. **Downsample frame ke grid rendah** — mis. dari resolusi asli ke grid 60×80 sel (tergantung target ketajaman mosaic), tiap sel merepresentasikan satu "ubin" sampul buku.
2. **Hitung luminance rata-rata tiap sel grid** (`luminance = 0.299R + 0.587G + 0.114B`, standar ITU-R BT.601) sebagai kunci pencocokan.
3. **Luminance mapping ke indeks Texture Atlas:**
   - Texture Atlas berisi N sampul buku yang sudah diurutkan/dikategorikan berdasarkan luminance rata-ratanya masing-masing (pre-processing dilakukan sekali di luar runtime, disimpan sebagai metadata JSON: `{bookIndex: averageLuminance}`).
   - Untuk tiap sel grid, cari sampul buku dengan luminance ter-dekat menggunakan lookup table (bukan pencarian linear real-time — precompute sorted array + binary search, atau lebih sederhana: bagi rentang luminance 0–1 ke N bucket yang match langsung ke index atlas).
4. **Render tiap ubin:**
   - Untuk tiap sel grid, sampling UV dari Texture Atlas sesuai index hasil lookup, lalu gambar sebagai quad kecil di posisi grid tersebut.
   - Opsional: **tint ringan** ubin buku dengan warna dominan asli area tersebut (blend rendah, ~15–20%) agar mosaic tetap merefleksikan warna asli, bukan cuma grayscale-matched.
5. **(Opsional, deteksi wajah)** jika ingin versi lanjutan: gunakan Vision framework (iOS) untuk deteksi area wajah, lalu isi area tersebut dengan sampul buku bertema spesifik (mis. buku dengan warna kulit-matched) untuk hasil lebih halus di area wajah.

**Parameter yang bisa di-slider:**
| Parameter | Range | Efek |
|---|---|---|
| `gridResolution` | 20×30 – 100×140 | Jumlah ubin buku (makin tinggi = makin detail tapi makin berat) |
| `colorTintStrength` | 0.0–0.5 | Seberapa kuat warna asli di-blend ke ubin buku |
| `atlasCategory` | enum | Pilihan tema atlas (fiksi klasik, majalah retro, komik, dll) |

**Catatan performa khusus:** mode ini paling berat karena melibatkan banyak texture sampling dari atlas besar. Gunakan **instanced rendering** (menggambar semua ubin dalam satu draw call via instancing) alih-alih draw call terpisah per ubin.

---

## 3. Catatan Umum Implementasi

- Semua filter di atas idealnya diimplementasikan sebagai **WebGL Fragment Shader** terpisah (atau kode GLSL yang di-compile dinamis) atau memanfaatkan **CSS Filters** (seperti `contrast`, `saturate`, `sepia`, `hue-rotate`) di-combine dengan **SVG/Canvas patterns** untuk filter prosedural cepat (lihat implementasi di [CameraView.tsx](file:///home/galihhirpana/Projects/kamera-x/src/components/CameraView.tsx#L183-L218)).
- Gunakan **uniform variables** (atau CSS custom properties) untuk menyalurkan parameter slider (edgeThreshold, cellDensity, dll) agar visual ter-update secara real-time tanpa perlu re-compile shader.
- Semua filter wajib diuji performanya di minimal 3 tier perangkat Android: chipset lama kelas bawah (mis. Snapdragon 400-series), menengah (Snapdragon 600/700-series), dan flagship terbaru (Snapdragon 8-series / MediaTek Dimensity 9000-series) — untuk memastikan target ≥24 FPS tercapai di seluruh tier.
- Untuk fase 2 (AI Style Transfer via ONNX/TensorFlow.js), pipeline canvas di atas tetap digunakan sebagai fallback/opsi "Fast Mode" bagi perangkat yang tidak sanggup memproses neural network secara real-time.
