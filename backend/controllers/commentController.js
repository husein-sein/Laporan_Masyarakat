import db from '../config/database.js';
import { createNotification } from './notificationController.js';

// ─── GET COMMENTS BY LAPORAN ID ───────────────────────────────────────────────
export const getCommentsByLaporan = async (req, res) => {
  try {
    const { laporan_id } = req.params;

    // Verify laporan exists
    const [laporan] = await db.query('SELECT id FROM laporan WHERE id = ?', [laporan_id]);
    if (laporan.length === 0) {
      return res.status(404).json({ success: false, message: 'Laporan tidak ditemukan.' });
    }

    const [comments] = await db.query(`
      SELECT c.*, u.name AS user_name, u.photo AS user_photo
      FROM comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.laporan_id = ?
      ORDER BY c.created_at ASC
    `, [laporan_id]);

    return res.status(200).json({ success: true, data: comments });
  } catch (err) {
    console.error('getCommentsByLaporan error:', err);
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server.' });
  }
};

// ─── CREATE COMMENT ───────────────────────────────────────────────────────────
export const createComment = async (req, res) => {
  try {
    const { laporan_id, comment } = req.body;
    const user_id = req.user.id;

    if (!laporan_id || !comment) {
      return res.status(400).json({ success: false, message: 'laporan_id dan comment wajib diisi.' });
    }

    // Verify laporan exists and get owner id
    const [laporanRows] = await db.query('SELECT id, user_id, title FROM laporan WHERE id = ?', [laporan_id]);
    if (laporanRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Laporan tidak ditemukan.' });
    }
    const report = laporanRows[0];

    const [result] = await db.query(
      'INSERT INTO comments (user_id, laporan_id, comment) VALUES (?, ?, ?)',
      [user_id, laporan_id, comment]
    );

    // Kirim notifikasi ke pemilik laporan jika yang komentar bukan pemiliknya
    if (report.user_id !== user_id) {
      await createNotification(
        report.user_id,
        'Komentar Baru',
        `${req.user.name} memberikan komentar pada laporan Anda: "${report.title}"`,
        'comment'
      );
    }

    return res.status(201).json({
      success: true,
      message: 'Komentar berhasil ditambahkan.',
      data: { id: result.insertId, user_id, laporan_id, comment },
    });
  } catch (err) {
    console.error('createComment error:', err);
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server.' });
  }
};
