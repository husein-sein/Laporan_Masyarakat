import db from '../backend/config/database.js';

async function fixSchema() {
  try {
    console.log('Mengubah kolom status...');
    await db.query("ALTER TABLE laporan MODIFY COLUMN status ENUM('pending', 'diproses', 'selesai', 'ditolak') DEFAULT 'pending'");
    console.log('✅ Berhasil mengubah kolom status.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Gagal:', err.message);
    process.exit(1);
  }
}

fixSchema();
