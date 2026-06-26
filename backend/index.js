import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import http from 'http';
import { initSocket } from './socket.js';

// Routes
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import laporanRoutes from './routes/laporanRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import commentRoutes from './routes/commentRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Database connection
import db from './config/database.js';

const app = express();
const PORT = process.env.PORT || 3000;
const server = http.createServer(app);

// Initialize Socket.IO
initSocket(server);

// ─── MIDDLEWARE ───────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ─── ROUTES ───────────────────────────────────────────────────────────────────
app.use('/api/auth',       authRoutes);
app.use('/api/users',      userRoutes);
app.use('/api/laporan',    laporanRoutes);
app.use('/api/categories',    categoryRoutes);
app.use('/api/comments',      commentRoutes);
app.use('/api/notifications', notificationRoutes);

// ─── ROOT ─────────────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: '🚀 API Pelaporan Pengaduan Masyarakat berjalan dengan baik.',
    version: '1.0.0',
    endpoints: {
      auth:       '/api/auth',
      users:      '/api/users',
      laporan:    '/api/laporan',
      categories:    '/api/categories',
      comments:      '/api/comments',
      notifications: '/api/notifications',
    },
  });
});

// ─── 404 HANDLER ─────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.url} tidak ditemukan.` });
});

// ─── GLOBAL ERROR HANDLER ─────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);

  // Multer errors
  if (err.name === 'MulterError') {
    return res.status(400).json({ success: false, message: `Upload error: ${err.message}` });
  }

  if (err.message && err.message.includes('Hanya file gambar')) {
    return res.status(400).json({ success: false, message: err.message });
  }

  return res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server.' });
});

// ─── START SERVER ─────────────────────────────────────────────────────────────
server.listen(PORT, () => {
  console.log(`\n🚀 Server berjalan di http://localhost:${PORT}`);
  console.log(`📂 Upload folder: ${path.join(__dirname, 'uploads')}`);
  console.log(`📋 Environment  : ${process.env.NODE_ENV || 'development'}\n`);
});
