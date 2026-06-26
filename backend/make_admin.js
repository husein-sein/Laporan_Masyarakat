import db from './config/database.js';

async function makeAdmin() {
  const email = process.argv[2];

  if (!email) {
    console.log("❌ Masukkan email! Contoh: node make_admin.js email@gmail.com");
    process.exit(1);
  }

  try {
    const [result] = await db.query("UPDATE users SET role = 'admin' WHERE email = ?", [email]);
    
    if (result.affectedRows > 0) {
      console.log(`✅ Berhasil! Akun ${email} sekarang sudah menjadi SUPERADMIN/ADMIN.`);
    } else {
      console.log(`❌ Email ${email} tidak ditemukan di database. Pastikan sudah daftar/login dulu ya!`);
    }
  } catch (error) {
    console.error("Terjadi kesalahan:", error);
  } finally {
    process.exit();
  }
}

makeAdmin();
