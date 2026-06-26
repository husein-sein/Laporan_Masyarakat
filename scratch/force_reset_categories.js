import db from '../backend/config/database.js';

async function forceResetCategories() {
  const finalCategories = [
    "Infrastruktur",
    "Keamanan & Ketertiban",
    "Kesehatan",
    "Pendidikan",
    "Lingkungan",
    "Pelayanan Publik",
    "Sosial Masyarakat",
    "Administrasi & Kependudukan",
    "Bantuan Sosial",
    "Lainnya"
  ];

  try {
    console.log('🔄 Memulai Reset Kategori secara Paksa...');

    // 1. Matikan cek foreign key sementara biar bisa delete
    await db.query("SET FOREIGN_KEY_CHECKS = 0");

    // 2. Kosongkan tabel kategori dan reset auto_increment
    await db.query("TRUNCATE TABLE categories");
    console.log('🗑️ Tabel kategori dikosongkan.');

    // 3. Masukkan data sesuai urutan eksak
    for (const name of finalCategories) {
      await db.query("INSERT INTO categories (name) VALUES (?)", [name]);
      console.log(`✅ Dimasukkan: ${name}`);
    }

    // 4. Hidupkan lagi cek foreign key
    await db.query("SET FOREIGN_KEY_CHECKS = 1");

    // 5. Update laporan yang category_id nya jadi ngaco (karena IDs berubah)
    // Karena kita tidak tahu ID lama, kita asumsikan laporan sekarang harus di-set ke 'Lainnya' (ID 10) 
    // agar sistem tidak crash, nanti user bisa edit manual atau kita biarkan.
    // ATAU: Kita coba mapping sebisa mungkin. Tapi amannya set ke 'Lainnya' dulu.
    await db.query("UPDATE laporan SET category_id = 10 WHERE category_id NOT BETWEEN 1 AND 10");

    console.log('✨ Selesai! Urutan kategori sekarang sudah eksak sesuai permintaan.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error Fatal:', err);
    process.exit(1);
  }
}

forceResetCategories();
