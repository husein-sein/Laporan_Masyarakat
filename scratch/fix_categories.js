import db from '../backend/config/database.js';

async function fixCategories() {
  try {
    console.log('Memulai pembersihan kategori...');
    
    // Update laporan yang pakai id 4 (Infrastruktur) ke id 1
    await db.query("UPDATE laporan SET category_id = 1 WHERE category_id = 4");
    // Update laporan yang pakai id 7 (Kesehatan) ke id 2
    await db.query("UPDATE laporan SET category_id = 2 WHERE category_id = 7");
    
    // Hapus duplikat
    await db.query("DELETE FROM categories WHERE id IN (4, 7)");
    
    console.log('✅ Berhasil membersihkan duplikat kategori.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Gagal:', err.message);
    process.exit(1);
  }
}

fixCategories();
