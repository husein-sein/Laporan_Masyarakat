import db from '../config/database.js';

export const getNotifications = async (req, res) => {
  try {
    const user_id = req.user.id;
    const [rows] = await db.query(
      'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 20',
      [user_id]
    );
    res.status(200).json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('UPDATE notifications SET is_read = 1 WHERE id = ?', [id]);
    res.status(200).json({ success: true, message: 'Notifikasi dibaca' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const createNotification = async (user_id, title, message, type) => {
  try {
    console.log(`[Notification] Creating for user ${user_id}: ${title}`);
    await db.query(
      'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
      [user_id, title, message, type]
    );
    console.log(`[Notification] Success for user ${user_id}`);
    return true;
  } catch (err) {
    console.error("[Notification] Error:", err.message);
    return false;
  }
};
