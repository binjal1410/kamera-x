# Kamera X Backend - Service & Pipeline AI

Backend service asinkron untuk aplikasi Kamera X Generative Art. Berfungsi menangani otentikasi device, daftar filter dinamis, rate limiting, dan processing filter AI berat menggunakan Fast Style Transfer (ONNX).

---

## 1. Menjalankan Service

### Prasyarat
- Python 3.11+
- Redis Server (Opsional, otomatis fallback ke internal memory jika tidak aktif)

### Cara Menjalankan FastAPI Server (Lokal)
1. Buat virtual environment dan install requirements:
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   ```
2. Salin `.env.example` ke `.env` dan sesuaikan parameter.
3. Jalankan server:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```

### Cara Menjalankan Celery Worker
```bash
celery -A worker.celery_app.celery_app worker --loglevel=info
```
*Catatan: Jika Celery tidak aktif, server FastAPI secara otomatis memproses tugas secara asinkron menggunakan thread pool internal (`BackgroundTasks`).*

---

## 2. Pipeline Konversi Model AI

Kami menyediakan script reproduktif untuk mengonversi model Fast Style Transfer PyTorch (`.pt`) ke ONNX terkuantisasi float16.

### Jalankan Konversi
```bash
python scripts/convert_model.py --input models/expressionism.pt --output models/expressionism.onnx
```

### Optimasi & Target Ukuran
- **Kuantisasi Float16:** Bobot model dikonversi ke format 16-bit untuk mempercepat komputasi GPU dan menghemat penyimpanan.
- **Target Ukuran:** Model Fast Style Transfer terkuantisasi menghasilkan ukuran file sekitar **~14 MB** (di bawah target batas **≤ 20 MB**).

---

## 3. Strategi Penyimpanan & Distribusi Model

Untuk menghindari penumpukan ukuran container Docker dan mempercepat proses deployment, kami menerapkan aturan berikut:
1. **On-Demand CDN/S3 Download:** Berkas model `.onnx` berukuran besar **TIDAK dibundel** ke dalam image Docker. 
2. **Dynamic Loading:** Worker asinkron akan mengunduh model secara otomatis dari bucket S3/CDN pada saat pertama kali model filter tertentu dipanggil, lalu menaruhnya di cache lokal direktori `models/`.
3. **Pillow Fallback:** Jika berkas model tidak ditemukan (atau sedang diunduh), sistem secara otomatis menerapkan filter visual fallback menggunakan pustaka Pillow agar request tidak hang/gagal.
