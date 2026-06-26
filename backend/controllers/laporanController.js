import db from '../config/database.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createNotification } from './notificationController.js';
import { getIO } from '../socket.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ─── GET ALL LAPORAN ──────────────────────────────────────────────────────────
export const getAllLaporan = async (req, res) => {
  try {
    const { status, category_id, priority, search } = req.query;
    let query = `
      SELECT l.*, u.name AS user_name, u.photo AS user_photo, c.name AS category_name,
      (SELECT COUNT(*) FROM likes WHERE report_id = l.id) as likes_count,
      (SELECT COUNT(*) FROM comments WHERE laporan_id = l.id) as comments_count
      FROM laporan l
      JOIN users u ON l.user_id = u.id
      JOIN categories c ON l.category_id = c.id
      WHERE 1=1
    `;
    const params = [];

    if (status) {
      query += ' AND l.status = ?';
      params.push(status);
    }
    if (category_id) {
      query += ' AND l.category_id = ?';
      params.push(category_id);
    }
    if (priority) {
      query += ' AND l.priority = ?';
      params.push(priority);
    }
    if (search) {
      query += ' AND (l.title LIKE ? OR l.description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    if (req.query.user_id) {
      query += ' AND l.user_id = ?';
      params.push(req.query.user_id);
    }

    query += ' ORDER BY l.created_at DESC';

    const [laporan] = await db.query(query, params);

    // Get images for each report
    for (let item of laporan) {
      const [images] = await db.query('SELECT image_url FROM report_images WHERE report_id = ?', [item.id]);
      item.images = images.map(img => img.image_url);
    }

    return res.status(200).json({ success: true, data: laporan });
  } catch (err) {
    console.error('getAllLaporan error:', err);
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server.' });
  }
};

// ─── GET LAPORAN BY ID ────────────────────────────────────────────────────────
export const getLaporanById = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await db.query(`
      SELECT l.*, u.name AS user_name, u.photo AS user_photo, c.name AS category_name,
      (SELECT COUNT(*) FROM likes WHERE report_id = l.id) as likes_count
      FROM laporan l
      JOIN users u ON l.user_id = u.id
      JOIN categories c ON l.category_id = c.id
      WHERE l.id = ?
    `, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Laporan tidak ditemukan.' });
    }

    const laporan = rows[0];
    const [images] = await db.query('SELECT image_url FROM report_images WHERE report_id = ?', [id]);
    laporan.images = images.map(img => img.image_url);

    return res.status(200).json({ success: true, data: laporan });
  } catch (err) {
    console.error('getLaporanById error:', err);
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server.' });
  }
};

// ─── CREATE LAPORAN ───────────────────────────────────────────────────────────
export const createLaporan = async (req, res) => {
  try {
    const { category_id, title, description, priority, location, latitude, longitude } = req.body;
    const user_id = req.user.id;

    if (!category_id || !title || !description) {
      return res.status(400).json({
        success: false,
        message: 'category_id, title, dan description wajib diisi.',
      });
    }

    const [result] = await db.query(
      'INSERT INTO laporan (user_id, category_id, title, description, priority, location, latitude, longitude) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [user_id, category_id, title, description, priority || 'low', location, latitude || null, longitude || null]
    );

    const reportId = result.insertId;

    // Handle multiple images
    if (req.files && req.files.length > 0) {
      const imagePromises = req.files.map(file => {
        const imageUrl = `uploads/${file.filename}`;
        return db.query('INSERT INTO report_images (report_id, image_url) VALUES (?, ?)', [reportId, imageUrl]);
      });
      await Promise.all(imagePromises);
    }

    // Log activity
    await db.query('INSERT INTO logs (user_id, activity) VALUES (?, ?)', [user_id, `Membuat laporan: ${title}`]);

    // Notify Admins and Superadmins
    const [admins] = await db.query('SELECT id FROM users WHERE role IN ("admin", "superadmin")');
    const notifyPromises = admins.map(admin => 
      createNotification(
        admin.id,
        'Laporan Baru Masuk',
        `Ada laporan baru: "${title}" dari ${req.user.name || 'Seseorang'}`,
        'new_report'
      )
    );
    await Promise.all(notifyPromises);

    // Notify the User (Confirmation)
    await createNotification(
      user_id,
      'Laporan Terkirim',
      `Laporan "${title}" berhasil dikirim dan sedang menunggu moderasi.`,
      'report_confirmation'
    );

    return res.status(201).json({
      success: true,
      message: 'Laporan berhasil dibuat.',
      data: { id: reportId },
    });
  } catch (err) {
    console.error('createLaporan error:', err);
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server.' });
  }
};



// ─── LIKE LAPORAN ─────────────────────────────────────────────────────────────
export const likeLaporan = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.id;

    // Check if already liked
    const [existing] = await db.query('SELECT id FROM likes WHERE user_id = ? AND report_id = ?', [user_id, id]);

    if (existing.length > 0) {
      await db.query('DELETE FROM likes WHERE user_id = ? AND report_id = ?', [user_id, id]);
      return res.status(200).json({ success: true, message: 'Batal menyukai laporan.' });
    } else {
      await db.query('INSERT INTO likes (user_id, report_id) VALUES (?, ?)', [user_id, id]);
      return res.status(200).json({ success: true, message: 'Menyukai laporan.' });
    }
  } catch (err) {
    console.error('likeLaporan error:', err);
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server.' });
  }
};

// ─── GET STATISTICS ───────────────────────────────────────────────────────────
export const getStatistics = async (req, res) => {
  try {
    const { id, role } = req.user;
    
    let countsQuery = '';
    let activityQuery = '';
    let params = [];

    if (role === 'user') {
      countsQuery = `
        SELECT 
          (SELECT COUNT(*) FROM laporan WHERE user_id = ?) as total_reports,
          (SELECT COUNT(*) FROM laporan WHERE user_id = ? AND status = 'pending') as pending_reports,
          (SELECT COUNT(*) FROM laporan WHERE user_id = ? AND status = 'diproses') as process_reports,
          (SELECT COUNT(*) FROM laporan WHERE user_id = ? AND status = 'selesai') as completed_reports,
          (SELECT COUNT(*) FROM laporan WHERE user_id = ? AND status = 'ditolak') as rejected_reports
      `;
      params = [id, id, id, id, id];
      activityQuery = `
        SELECT l.*, u.name as user_name, c.name as category_name
        FROM laporan l
        JOIN users u ON l.user_id = u.id
        JOIN categories c ON l.category_id = c.id
        WHERE l.user_id = ?
        ORDER BY l.created_at DESC LIMIT 5
      `;
    } else {
      countsQuery = `
        SELECT 
          (SELECT COUNT(*) FROM users) as total_users,
          (SELECT COUNT(*) FROM laporan) as total_reports,
          (SELECT COUNT(*) FROM laporan WHERE status = 'pending') as pending_reports,
          (SELECT COUNT(*) FROM laporan WHERE status = 'diproses') as process_reports,
          (SELECT COUNT(*) FROM laporan WHERE status = 'selesai') as completed_reports,
          (SELECT COUNT(*) FROM laporan WHERE status = 'ditolak') as rejected_reports
      `;
      activityQuery = `
        SELECT l.*, u.name as user_name 
        FROM logs l 
        JOIN users u ON l.user_id = u.id 
        ORDER BY timestamp DESC LIMIT 10
      `;
    }

    const [counts] = await db.query(countsQuery, params);
    const [recentActivity] = await db.query(activityQuery, role === 'user' ? [id] : []);

    return res.status(200).json({ success: true, data: { counts: counts[0], recentActivity } });
  } catch (err) {
    console.error('getStatistics error:', err);
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server.' });
  }
};

export const deleteLaporan = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM laporan WHERE id = ?', [id]);
    return res.status(200).json({ success: true, message: 'Laporan dihapus.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error server.' });
  }
};

// ─── UPDATE STATUS LAPORAN ────────────────────────────────────────────────────
export const updateStatusLaporan = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, rejection_reason } = req.body;

    console.log(`[updateStatus] id=${id}, status=${status}, user=${req.user?.id}, role=${req.user?.role}`);

    const validStatuses = ['pending', 'diproses', 'selesai', 'ditolak'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: `Status '${status}' tidak valid.` });
    }

    const [check] = await db.query('SELECT title, user_id FROM laporan WHERE id = ?', [id]);
    if (check.length === 0) {
      return res.status(404).json({ success: false, message: 'Laporan tidak ditemukan.' });
    }

    const reportTitle = check[0].title;
    const userId = check[0].user_id;

    // Update status and rejection_reason (if any)
    await db.query(
      'UPDATE laporan SET status = ?, rejection_reason = ? WHERE id = ?', 
      [status, status === 'ditolak' ? rejection_reason : null, id]
    );

    // Notify user about status change
    let msg = `Laporan "${reportTitle}" Anda kini berstatus: ${status.toUpperCase()}.`;
    if (status === 'ditolak' && rejection_reason) {
      msg += ` Alasan: ${rejection_reason}`;
    }

    await createNotification(userId, 'Update Status Laporan', msg, 'status_update');

    // Emit socket event to notify clients of status update
    getIO().emit('status_updated', { reportId: id, status: status });

    console.log(`[updateStatus] SUCCESS: laporan #${id} -> ${status}`);
    return res.status(200).json({ success: true, message: `Status berhasil diubah ke ${status}.` });
  } catch (err) {
    console.error('[updateStatus] ERROR:', err.message);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ─── UPDATE LAPORAN (OWNER ONLY) ──────────────────────────────────────────────
export const updateLaporan = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, category_id, location, priority, latitude, longitude } = req.body;
    const user_id = req.user.id;

    const [laporan] = await db.query('SELECT user_id FROM laporan WHERE id = ?', [id]);
    if (laporan.length === 0) return res.status(404).json({ success: false, message: 'Laporan tidak ditemukan.' });
    
    // Admin/Superadmin bypass check or strictly owner
    if (laporan[0].user_id !== user_id && req.user.role === 'user') {
      return res.status(403).json({ success: false, message: 'Akses ditolak.' });
    }

    await db.query(
      'UPDATE laporan SET title = ?, description = ?, category_id = ?, location = ?, priority = ?, latitude = ?, longitude = ? WHERE id = ?',
      [title, description, category_id, location, priority, latitude || null, longitude || null, id]
    );

    if (req.files && req.files.length > 0) {
      const imagePromises = req.files.map(file => {
        const imageUrl = `uploads/${file.filename}`;
        return db.query('INSERT INTO report_images (report_id, image_url) VALUES (?, ?)', [id, imageUrl]);
      });
      await Promise.all(imagePromises);
    }

    return res.status(200).json({ success: true, message: 'Laporan berhasil diperbarui.' });
  } catch (err) {
    console.error('updateLaporan error:', err);
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server.' });
  }
};
