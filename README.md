# 📢 Aplikasi Pengaduan Masyarakat (Laporan Masyarakat)

![Status](https://img.shields.io/badge/Status-Active-brightgreen)
![React Native](https://img.shields.io/badge/Mobile-React%20Native%20(Expo)-blue)
![Next.js](https://img.shields.io/badge/Web-Next.js-black)
![Node.js](https://img.shields.io/badge/Backend-Node.js-green)
![MySQL](https://img.shields.io/badge/Database-MySQL-orange)

Sistem Pengaduan Masyarakat terpadu yang memungkinkan warga untuk melaporkan infrastruktur rusak, keluhan fasilitas umum, dan berbagai masalah lainnya secara langsung. Aplikasi ini mengutamakan **Transparansi**, **Kecepatan Tindak Lanjut**, dan fitur **Real-Time**.

## ✨ Fitur Utama

- **📱 Aplikasi Mobile (Warga)**
  - Otentikasi dan Profil Pengguna
  - Buat Laporan dengan unggah Foto & Penandaan Lokasi (Map)
  - _Explore Laporan_: Galeri interaktif untuk melihat laporan warga lain
  - Detail Laporan lengkap beserta status terkininya
  - Fitur Notifikasi Real-Time saat status laporan diubah oleh admin

- **💻 Web Dashboard (Admin & Superadmin)**
  - Dasbor Analitik (Statistik Total Laporan, Laporan Selesai, Menunggu, dll)
  - Manajemen Laporan Warga
  - Manajemen Kategori Laporan
  - Moderasi Laporan (Terima, Proses, Tolak, Selesai)
  - Manajemen Pengguna dan Hak Akses

- **⚡ Sistem Real-Time (Socket.IO)**
  - Perubahan status laporan di _Web Dashboard_ otomatis terbarui seketika di layar HP pelapor tanpa perlu memuat ulang (_refresh_) aplikasi.

## 🛠️ Teknologi yang Digunakan

Proyek ini dibangun menggunakan struktur _Monorepo_ dengan tiga bagian utama:

1. **`backend`**: Node.js, Express.js, Socket.IO, MySQL (Database)
2. **`frontend_next`**: Next.js (React), TailwindCSS
3. **`mobile`**: React Native, Expo, React Navigation, Axios

---

## 🚀 Cara Menjalankan Proyek Secara Lokal

Pastikan komputer Anda telah terinstal **Node.js** dan **MySQL**.

### 1. Persiapan Database
1. Buka MySQL / XAMPP / PhpMyAdmin Anda.
2. Buat database baru bernama `laporan_masyarakat`.
3. Konfigurasikan koneksi database di file `backend/.env`.

### 2. Menjalankan Backend
```bash
cd backend
npm install
# Jalankan server
npm run dev
```
_Server backend akan berjalan di http://localhost:5000_

### 3. Menjalankan Web Dashboard (Next.js)
Buka terminal baru:
```bash
cd frontend_next
npm install
# Jalankan web
npm run dev
```
_Akses dasbor web di http://localhost:3000_

### 4. Menjalankan Aplikasi Mobile (Expo)
Pastikan IP Lokal di file `mobile/src/services/api.js` sudah disesuaikan dengan IP jaringan Wi-Fi komputermu (misal: `192.168.1.x`).
Buka terminal baru:
```bash
cd mobile
npm install
# Jalankan Expo
npm run start -- -c
```
_Gunakan aplikasi **Expo Go** di HP Anda, lalu scan QR Code yang muncul di terminal untuk membuka aplikasi mobile._

---

## 👥 Hak Akses / Peran
Sistem ini menggunakan 3 tingkatan peran (Role):
- **Warga (User)**: Hanya bisa membuat dan melihat laporan.
- **Admin**: Bisa memoderasi (mengubah status) laporan dan mengelola laporan masuk.
- **Superadmin**: Memiliki akses tertinggi, bisa mengelola (tambah/hapus) akun admin dan kategori pelaporan.

---
_Dibuat dengan ❤️ untuk kemudahan komunikasi antara masyarakat dan pemerintah/instansi terkait._
