# Kamera X Backend - Production Infrastructure Provisioning Guide

Dokumen ini menjelaskan langkah konkret untuk melakukan provisioning infrastruktur produksi asli (cloud) untuk backend Kamera X.

---

## 1. AWS S3 Bucket & IAM User (Least Privilege)

Aplikasi membutuhkan penyimpanan S3 untuk menyimpan gambar hasil pemrosesan filter AI secara permanen sebelum disajikan via CDN.

### 1.1 IAM Policy Minimal (Least Privilege)
Buat IAM user bernama `kamerax-s3-uploader` dan lampirkan inline policy berikut (ganti `kamerax-art-outputs` dengan nama bucket asli Anda):

```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Action": [
                "s3:PutObject",
                "s3:GetObject"
            ],
            "Resource": "arn:aws:s3:::kamerax-art-outputs/results/*"
        },
        {
            "Effect": "Allow",
            "Action": [
                "s3:ListBucket"
            ],
            "Resource": "arn:aws:s3:::kamerax-art-outputs"
        }
    ]
}
```

### 1.2 Konfigurasi S3 Bucket Policy
Untuk menyajikan gambar ke publik melalui CloudFront secara aman, konfigurasikan **Origin Access Control (OAC)** pada CloudFront dan terapkan policy berikut pada S3 Bucket:

```json
{
    "Version": "2012-10-17",
    "Statement": {
        "Sid": "AllowCloudFrontServicePrincipalReadOnly",
        "Effect": "Allow",
        "Principal": {
            "Service": "cloudfront.amazonaws.com"
        },
        "Action": "s3:GetObject",
        "Resource": "arn:aws:s3:::kamerax-art-outputs/results/*",
        "Condition": {
            "StringEquals": {
                "AWS:SourceArn": "arn:aws:cloudfront::YOUR_AWS_ACCOUNT_ID:distribution/YOUR_DISTRIBUTION_ID"
            }
        }
    }
}
```

---

## 2. CloudFront CDN Setup

Menempatkan CDN di depan S3 bucket untuk mengurangi latensi download hasil gambar dan menghemat biaya bandwidth keluar S3.

1. Buka **AWS CloudFront Console** -> **Create Distribution**.
2. **Origin Domain:** Pilih S3 bucket `kamerax-art-outputs`.
3. **Origin Access:** Pilih **Origin Access Control (OAC)**, buat OAC baru, dan klik tombol copy policy untuk ditempel di S3 bucket policy (langkah 1.2).
4. **Cache Behavior:** 
   - HTTP Methods: `GET, HEAD, OPTIONS`
   - Cache Policy: `CachingOptimized` (untuk cache agresif gambar statis).
5. Salin domain CloudFront yang dihasilkan (mis. `https://d3abcde12345.cloudfront.net`) dan masukkan ke variabel `CLOUDFRONT_URL` di berkas `.env` server.

---

## 3. Database & Redis Produksi

### 3.1 Managed Redis (AWS ElastiCache / Redis Cloud)
- **Tujuan:** Digunakan sebagai broker Celery task queue dan sliding-window rate limiter per JWT Token.
- **Langkah Setup:**
  1. Buat klaster AWS ElastiCache for Redis (pilih instans `cache.t4g.medium` untuk efisiensi biaya MVP, atau `cache.m6g.large` untuk produksi tinggi).
  2. Pastikan port `6379` terbuka di security group untuk diakses oleh EC2/Hugging Face worker.
  3. Konfigurasikan `REDIS_URL` dengan format: `redis://:password@elasticache-endpoint:6379/0`.

### 3.2 Managed PostgreSQL (AWS RDS / Supabase)
- **Tujuan:** Penyimpanan metadata filter dinamis, profil pengguna, dan history karya.
- **Langkah Setup:**
  1. Buat instans database PostgreSQL di AWS RDS atau gunakan layanan serverless di Supabase.
  2. Set database URL di `.env` dengan format: `postgresql://username:password@rds-endpoint:5432/kamerax_db`.

---

## 4. Analisis Trade-off Platform (MVP vs Skala Produksi)

| Parameter | Opsi A: Hugging Face Spaces (GPU T4) - MVP | Opsi B: AWS EC2 G5 Instance (A10G GPU) - Produksi |
|---|---|---|
| **Estimasi Biaya** | **Sangat Murah** ($0.00 untuk CPU basic, ~$0.60/jam untuk T4 GPU) | **Mahal** (~$1.00 - $1.69/jam per EC2 g5.xlarge instance) |
| **Kelebihan** | - Setup deployment zero-config (Git push).<br>- Cocok untuk demonstrasi awal/investor.<br>- Managed HTTPS SSL otomatis. | - Performa GPU A10G jauh lebih cepat daripada T4.<br>- Bandwidth internal AWS cepat ke S3.<br>- Mendukung auto scaling grup. |
| **Kekurangan** | - Cold start lambat (container sering sleep jika idle).<br>- Bandwidth egress terbatas.<br>- Kecepatan inferensi T4 sedang (~250-400ms). | - Kompleksitas konfigurasi tinggi (VPC, Security Group, ALB).<br>- Harus mengelola OS/NVIDIA driver sendiri. |
| **Rekomendasi** | Gunakan Hugging Face Spaces untuk **Fase MVP / Beta Testing** terbatas. | Migrasi ke AWS EC2 G5 ketika **pengguna harian aktif (DAU) > 1,000** atau latensi di bawah 100ms menjadi kebutuhan mutlak bisnis. |
