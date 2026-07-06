# Google Play Console - Data Safety Form Checklist

Aplikasi **Kamera X** meminta izin kamera (`CAMERA`) dan izin media/penyimpanan (`READ_MEDIA_IMAGES` / `WRITE_EXTERNAL_STORAGE`) untuk mengoperasikan preview kamera dan menyimpan karya seni ke galeri Android.

Gunakan checklist ini sebagai panduan resmi saat mengisi kuesioner **Data Safety** di Google Play Console.

---

## 1. Ringkasan Pengumpulan Data

| Kategori Data | Dikumpulkan? | Dibagikan? | Alasan / Tujuan |
|---|---|---|---|
| **Foto / Video** | **Ya** | **Tidak** | Fungsionalitas Aplikasi (*App Functionality*) |
| **Berkas & Dokumen** | **Ya** (opsional)* | **Tidak** | Fungsionalitas Aplikasi (*App Functionality*) |

*\*Catatan: Hanya berlaku saat pengguna secara aktif menggunakan fitur "Import Foto" untuk memuat berkas foto dari penyimpanan eksternal.*

---

## 2. Rincian Pengisian Formulir (Langkah demi Langkah)

### 2.1 Kuesioner Keamanan Data Umum
- **Apakah aplikasi Anda mengumpulkan atau membagikan salah satu tipe data pengguna yang diperlukan?**
  *Jawaban:* **Ya**
- **Apakah semua data pengguna yang dikumpulkan oleh aplikasi Anda dienkripsi saat transit?**
  *Jawaban:* **Ya** (semua upload cloud AI menggunakan protokol HTTPS aman).
- **Apakah Anda menyediakan cara bagi pengguna untuk meminta penghapusan data mereka?**
  *Jawaban:* **Ya** (karena foto diproses on-device atau asinkron di server cloud tanpa disimpan permanen di database server).

### 2.2 Tipe Data: Foto dan Video (Photos and Videos)
Centang opsi **Foto** pada daftar tipe data.
- **Apakah data foto dikumpulkan, dibagikan, atau keduanya?**
  *Jawaban:* Centang **Dikumpulkan** (Collected). Jangan centang Dibagikan (Shared).
- **Apakah data foto ini diproses secara fana (ephemeral)?**
  *Jawaban:* **Ya** (jika memproses cloud AI, file di-upload secara HTTPS, diolah di memori GPU, lalu dihapus dari server sementara sesaat setelah unduhan sukses).
- **Apakah data foto ini diperlukan untuk aplikasi atau opsional?**
  *Jawaban:* **Pengumpulan data diperlukan** (karena aplikasi ini adalah aplikasi kamera).
- **Pilih tujuan pengumpulan data foto:**
  *Jawaban:* Centang **Fungsionalitas Aplikasi** (App Functionality).

### 2.3 Tipe Data: Berkas dan Dokumen (Files and Docs)
Centang opsi **Berkas dan Dokumen** pada daftar tipe data (karena mengakses filesystem perangkat untuk impor).
- **Apakah berkas dikumpulkan, dibagikan, atau keduanya?**
  *Jawaban:* Centang **Dikumpulkan** (Collected).
- **Apakah data ini diproses secara fana (ephemeral)?**
  *Jawaban:* **Ya** (hanya dibaca sementara ke memori lokal canvas untuk diproses).
- **Apakah data ini diperlukan atau opsional?**
  *Jawaban:* **Pengumpulan data opsional** (pengguna masih bisa memakai fitur live camera tanpa harus mengimpor berkas dari galeri).
- **Pilih tujuan pengumpulan data:**
  *Jawaban:* Centang **Fungsionalitas Aplikasi** (App Functionality).

---

## 3. Deklarasi Kebijakan Privasi (Privacy Policy Links)
Anda wajib menyertakan URL kebijakan privasi pada kuesioner. Kebijakan Privasi Kamera X harus menyatakan secara eksplisit:
1. Aplikasi meminta izin kamera dan penyimpanan murni untuk keperluan visualisasi filter dan penyimpanan karya secara lokal di galeri HP.
2. Gambar mentah yang di-upload ke server pemrosesan filter AI (`cloud_ai`) hanya diproses secara asinkron di RAM server GPU dan otomatis dihapus secara permanen segera setelah gambar terkirim balik ke HP pengguna (tidak disimpan di database server jangka panjang).
