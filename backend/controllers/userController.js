import db from '../config/database.js';
import bcrypt from 'bcryptjs';

// Get all users (Hanya untuk Super Admin)
export const getAllUsers = async (req, res) => {
  try {
    const [users] = await db.query('SELECT id, name, email, role, photo, cover, created_at FROM users ORDER BY created_at DESC');
    res.status(200).json({ success: true, data: users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Update Profile (Untuk semua user)
export const updateProfile = async (req, res) => {
  try {
    console.log('Update Profile Body:', req.body);
    console.log('Update Profile Files:', req.files);
    
    const { name, currentPassword, newPassword } = req.body;
    const userId = req.user.id;

    // 1. Update Profile Fields
    const updates = [];
    const params = [];

    if (name) { 
      updates.push('name = ?'); 
      params.push(name); 
    }

    // Handle File Uploads (Multer)
    if (req.files) {
      if (req.files.photo && req.files.photo.length > 0) {
        const photoPath = `/uploads/${req.files.photo[0].filename}`;
        updates.push('photo = ?');
        params.push(photoPath);
        console.log('Setting photo path:', photoPath);
      }
      if (req.files.cover && req.files.cover.length > 0) {
        const coverPath = `/uploads/${req.files.cover[0].filename}`;
        updates.push('cover = ?');
        params.push(coverPath);
        console.log('Setting cover path:', coverPath);
      }
    }

    if (updates.length > 0) {
      params.push(userId);
      console.log('Running query:', `UPDATE users SET ${updates.join(', ')} WHERE id = ?`, params);
      await db.query(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, params);
    }

    // 2. Update Password if provided
    if (currentPassword && newPassword) {
      const [users] = await db.query('SELECT password FROM users WHERE id = ?', [userId]);
      const isMatch = await bcrypt.compare(currentPassword, users[0].password);
      
      if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Password saat ini salah.' });
      }

      const hashed = await bcrypt.hash(newPassword, 10);
      await db.query('UPDATE users SET password = ? WHERE id = ?', [hashed, userId]);
    }

    res.status(200).json({ success: true, message: 'Profil berhasil diperbarui.' });
  } catch (err) {
    console.error('updateProfile error:', err);
    res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server: ' + err.message });
  }
};

// Update User Role (Hanya untuk Super Admin)
export const updateRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!['user', 'admin', 'superadmin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Role tidak valid.' });
    }

    await db.query('UPDATE users SET role = ? WHERE id = ?', [role, id]);
    res.status(200).json({ success: true, message: 'Role berhasil diperbarui.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Delete User
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM users WHERE id = ?', [id]);
    res.status(200).json({ success: true, message: 'User berhasil dihapus.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
