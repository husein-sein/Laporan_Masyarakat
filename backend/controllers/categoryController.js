import db from '../config/database.js';

// ─── GET ALL CATEGORIES ───────────────────────────────────────────────────────
export const getAllCategories = async (req, res) => {
  try {
    const [categories] = await db.query('SELECT * FROM categories ORDER BY id ASC');
    return res.status(200).json({ success: true, data: categories });
  } catch (err) {
    console.error('getAllCategories error:', err);
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server.' });
  }
};

// ─── CREATE CATEGORY ──────────────────────────────────────────────────────────
export const createCategory = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, message: 'Nama kategori wajib diisi.' });
    }

    const [existing] = await db.query('SELECT id FROM categories WHERE name = ?', [name]);
    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: 'Kategori sudah ada.' });
    }

    const [result] = await db.query('INSERT INTO categories (name) VALUES (?)', [name]);

    return res.status(201).json({
      success: true,
      message: 'Kategori berhasil dibuat.',
      data: { id: result.insertId, name },
    });
  } catch (err) {
    console.error('createCategory error:', err);
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server.' });
  }
};
