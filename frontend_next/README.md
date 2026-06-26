<div align="center">
  
# 🎨 Laporan Masyarakat - Web Dashboard

[![Next.js](https://img.shields.io/badge/Next.js-14.x-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.x-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![React](https://img.shields.io/badge/React-18.x-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-RealTime-010101?style=for-the-badge&logo=socket.io)](https://socket.io/)

*Dashboard admin yang responsif, modern, dan interaktif untuk sistem pengaduan masyarakat.*

</div>

---

## 🌟 Tentang Frontend Ini

Proyek ini adalah bagian dasbor web (admin panel) dari aplikasi **Laporan Masyarakat**. Dibangun menggunakan _framework_ **Next.js**, antarmuka ini dirancang khusus untuk mempermudah instansi dan admin dalam mengawasi, memoderasi, dan menindaklanjuti keluhan masyarakat dengan cepat.

Antarmukanya mengadopsi prinsip desain yang bersih (_Clean UI_), interaktif, dan dilengkapi dengan **Pembaruan Real-Time**. Saat warga membuat laporan melalui aplikasi HP, laporan akan langsung muncul di layar admin dalam hitungan detik tanpa perlu melakukan _refresh_!

## ✨ Fitur Unggulan

- 📊 **Statistik Visual**: Dasbor yang merangkum data laporan (Menunggu, Diproses, Selesai, Ditolak) secara sekilas.
- ⚡ **Real-Time Feed**: Umpan aktivitas langsung berkat integrasi **Socket.IO**.
- 🗺️ **Peta Terintegrasi**: Melihat letak pasti pelaporan warga langsung di atas peta interaktif.
- 🎨 **Desain Elegan**: Komponen UI yang dibuat kustom dengan **Tailwind CSS**, memastikan tampilan yang mulus baik di layar besar maupun kecil.
- 🛡️ **Role-Based Access**: Pembatasan akses aman antara _Admin_ biasa dan _Superadmin_.

---

## 🚀 Memulai Pengembangan

Ikuti panduan berikut untuk menjalankan dasbor web ini di komputer lokal Anda.

### Persyaratan
- Node.js versi 18 atau lebih baru.
- _Backend server_ Laporan Masyarakat harus dalam keadaan menyala agar API dan _Socket_ bisa terhubung.

### Instalasi

1. **Navigasi ke direktori frontend** (jika Anda berada di folder utama):
   ```bash
   cd frontend_next
   ```

2. **Instal seluruh dependensi**:
   ```bash
   npm install
   ```

3. **Jalankan _Development Server_**:
   ```bash
   npm run dev
   ```

4. **Buka di Browser**:
   Akses [http://localhost:3000](http://localhost:3000) untuk melihat hasilnya.

---

## 📂 Struktur Folder Utama

```text
frontend_next/
├── src/
│   ├── app/           # App Router (Halaman dan Layout)
│   │   ├── dashboard/ # Dasbor terproteksi (Admin & Superadmin)
│   │   ├── login/     # Halaman otentikasi
│   │   └── page.js    # Halaman _Landing_ (Beranda Web)
│   ├── components/    # Komponen React yang bisa digunakan kembali (Navbar, Sidebar, Maps)
│   ├── context/       # State Management (AuthContext, ThemeContext)
│   └── lib/           # Konfigurasi utilitas seperti Axios (api.js)
├── public/            # Aset statis (ikon, gambar)
└── tailwind.config.js # Pengaturan desain sistem Tailwind
```

---

## 💻 Panduan Desain / Konvensi Kode

- **Komponen**: Selalu gunakan _Functional Components_ dan _React Hooks_ (`useState`, `useEffect`).
- **Styling**: Kami menghindari file CSS tradisional (kecuali `globals.css`). Semua _styling_ ditulis menggunakan kelas utilitas **Tailwind CSS** langsung pada atribut `className`.
- **Ikon**: Menggunakan perpustakaan **Lucide-React** untuk menjaga konsistensi desain yang modern dan minimalis.

---
<div align="center">
  <i>"Menghubungkan suara masyarakat dengan tindakan nyata, satu baris kode pada satu waktu."</i>
</div>
