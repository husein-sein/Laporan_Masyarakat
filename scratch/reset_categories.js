import db from '../backend/config/database.js';

async function resetCategories() {
  const newCategories = [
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
    console.log('Resetting categories to match user request...');

    // 1. Dapatkan kategori lama
    const [oldCategories] = await db.query("SELECT * FROM categories");
    
    // 2. Buat kategori "Lainnya" dulu atau pastikan ada untuk fallback
    let [lainnyaRes] = await db.query("SELECT id FROM categories WHERE name = 'Lainnya'");
    let lainnyaId;
    if (lainnyaRes.length === 0) {
      const [insertRes] = await db.query("INSERT INTO categories (name) VALUES ('Lainnya')");
      lainnyaId = insertRes.insertId;
    } else {
      lainnyaId = lainnyaRes[0].id;
    }

    // 3. Masukkan/Update kategori baru
    for (const name of newCategories) {
      const [exists] = await db.query("SELECT id FROM categories WHERE name = ?", [name]);
      if (exists.length === 0) {
        await db.query("INSERT INTO categories (name) VALUES (?)", [name]);
      }
    }

    // 4. Pindahkan laporan dari kategori lama yang mau dihapus ke 'Lainnya'
    // Cari kategori yang TIDAK ADA di list baru
    for (const old of oldCategories) {
      if (!newCategories.includes(old.name)) {
        console.log(`Moving reports from '${old.name}' to 'Lainnya'...`);
        await db.query("UPDATE laporan SET category_id = ? WHERE category_id = ?", [lainnyaId, old.id]);
        await db.query("DELETE FROM categories WHERE id = ?", [old.id]);
      }
    }

    console.log('✅ Categories successfully updated!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err);
    process.exit(1);
  }
}

resetCategories();
