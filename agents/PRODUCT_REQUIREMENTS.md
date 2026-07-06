# Product Requirements Document (PRD)
## Kamera X Generative Art — Versi 1.0 (MVP)

Status: Draft
Terakhir diperbarui: (isi tanggal saat Anda mengedit dokumen ini)

---

## 1. Latar Belakang & Masalah

Aplikasi kamera retro seperti Dazz Cam, Huji Cam, dan Fimo sudah memenuhi pasar "nostalgia visual". Namun belum ada aplikasi kamera mobile yang secara serius mengangkat estetika seni rupa (fine art) — Basquiat, Kubisme, Ekspresionisme, Mozaik — sebagai filter real-time yang mudah diakses siapa saja lewat kamera HP. Ada gap pasar antara "filter kamera kasual" dan "generative art tool" yang biasanya hanya tersedia di software desktop seperti TouchDesigner.

## 2. Tujuan Produk (Goals)

- Memvalidasi apakah filter bergaya seni rupa (bukan sekadar vintage) menarik minat pengguna.
- Menghasilkan MVP yang stabil di Android dengan minimal 4 filter unggulan.
- Membangun fondasi produk yang bisa diperluas ke fitur sosial (preset sharing) di versi berikutnya.

### Non-Goals (di luar cakupan v1.0)
- Fitur sosial (like, comment, follow, feed publik)
- Custom preset builder oleh pengguna
- Dukungan iOS (menyusul setelah validasi di Android)
- Real-time video filter untuk livestream

## 3. User Persona

| Persona | Deskripsi | Kebutuhan Utama |
|---|---|---|
| **Kreator Konten (Primary)** | Usia 18–28, aktif di Instagram/TikTok, mencari visual yang beda dari filter mainstream | Hasil foto/video yang langsung terlihat "artistik" tanpa perlu edit manual |
| **Mahasiswa/Pegiat Seni Rupa (Secondary)** | Familiar dengan istilah Basquiat, Kubisme, dsb. Menghargai referensi seni yang akurat | Filter yang terasa "niat" secara konseptual, bukan asal distorsi |
| **Pengguna Kasual (Tertiary)** | Ingin filter kamera yang menarik untuk story sehari-hari | Filter film analog klasik (Retro/VHS) sebagai fitur aman |

## 4. Core Features (Fitur Gelombang Pertama)

### 4.1 Kategori "The Gallery / Fine Art"
| Filter | Deskripsi Singkat | Prioritas |
|---|---|---|
| Basquiat Mode | Deteksi kontur wajah/objek → garis coretan kasar + palet warna kontras + teks acak overlay | P0 |
| Kubisme Mode | Layar kamera pecah jadi bidang geometris (Voronoi/pixelation) dengan pencahayaan berbeda tiap bidang | P0 |
| Ekspresionisme Mode | Coretan kuas digital dinamis mengikuti gerakan, warna impulsif | P1 |

### 4.2 Kategori "The Materials"
| Filter | Deskripsi Singkat | Prioritas |
|---|---|---|
| Mozaik Buku Mode | Gambar kamera dipetakan jadi susunan sampul buku kecil (texture atlas berbasis brightness) | P0 |
| Collage/Majalah Mode | Efek potongan kertas koran/majalah, gaya ransom note/dadaisme | P2 |

### 4.3 Kategori "The Cinematic"
| Filter | Deskripsi Singkat | Prioritas |
|---|---|---|
| Retro Film (Super 8/VHS/35mm) | Grain, light leak, color grading klasik | P0 (fitur aman untuk pengguna kasual) |

> **Prioritas P0** = wajib ada di v1.0. **P1/P2** = bisa menyusul di update minor setelah rilis awal.

### 4.4 Fitur Pendukung (Wajib di v1.0)
- **Live Preview (WYSIWYG):** Pengguna melihat efek secara real-time sebelum menekan shutter.
- **Slider Intensitas Efek:** Kontrol kekuatan grain, light leak, distorsi (celah yang belum digarap kompetitor).
- **Impor dari Galeri:** Terapkan filter ke foto yang sudah ada, tidak dikunci di balik paywall (celah dari Huji Cam).
- **Simpan ke Galeri Perangkat.**

## 5. Scope Versi 1.0

**Termasuk dalam scope:**
- 4–5 filter fungsional (prioritas P0 di atas)
- Kamera real-time preview dengan HTML5 Canvas / WebGL
- Slider intensitas efek per filter
- Impor foto dari galeri
- Simpan hasil ke galeri (foto saja, video menyusul)

**Tidak termasuk dalam scope (ditunda ke versi berikutnya):**
- Fitur sosial / komunitas / sharing preset
- Video real-time filter (fokus v1.0 hanya foto)
- iOS build
- Style transfer berbasis AI (ONNX Runtime Web / TensorFlow.js) — akan dievaluasi di fase 2 setelah filter prosedural (shader) tervalidasi

## 6. Monetisasi (Awal)

- Model **freemium**: filter Retro Film + 1 filter Fine Art gratis sebagai hook.
- Filter premium (Kubisme, Mozaik Buku, dll) dikunci di balik langganan bulanan/tahunan.
- Impor galeri **tetap gratis** untuk semua pengguna (diferensiasi dari Huji Cam).

## 7. Metrik Keberhasilan (Success Metrics)

| Metrik | Target Awal |
|---|---|
| Retensi hari ke-7 | ≥ 20% |
| Rata-rata FPS preview kamera | ≥ 24 FPS di iPhone 12 ke atas |
| Konversi ke langganan premium | ≥ 3% dari total install |
| Crash-free session rate | ≥ 98% |

## 8. Risiko & Mitigasi

| Risiko | Mitigasi |
|---|---|
| Shader terlalu berat → HP panas/lag | Uji di beberapa generasi chipset Android (Snapdragon 6-series, 7-series, 8-series, MediaTek Dimensity), optimasi resolusi preview vs resolusi capture |
| Filter dianggap "gimmick" tanpa nilai artistik | Kolaborasi dengan mahasiswa/pegiat seni rupa untuk validasi kualitas visual sebelum rilis |
| Google Play Store menolak karena kemiripan gaya seniman tertentu | Pastikan filter terinspirasi gaya (style-inspired), bukan reproduksi karya asli; hindari klaim nama seniman secara eksplisit di listing Play Store |

## 9. Timeline Kasar (High-Level)

| Fase | Estimasi Durasi |
|---|---|
| Riset & moodboard | 2 minggu |
| Prototipe shader (1 filter) | 3 minggu |
| Pengembangan filter P0 lainnya | 4–6 minggu |
| Polish UI + slider intensitas | 2 minggu |
| Beta testing (TestFlight) | 2–3 minggu |
| Rilis App Store | - |

## 10. Lampiran

- Referensi kompetitor: Nomo Cam, Huji Cam, Fimo (lihat riset kompetitor terpisah)
- Moodboard visual: (tautkan ke `docs/design/` di repositori)
