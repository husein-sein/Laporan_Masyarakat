import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

async function migrate() {
  const db = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'pengaduan_masyarakat'
  });

  try {
    console.log("Adding OTP fields to users table...");
    
    try {
      await db.query(`ALTER TABLE users ADD COLUMN otp_code VARCHAR(6) NULL`);
      console.log("✓ Added otp_code to users");
    } catch(e) {
      console.log("! otp_code might already exist");
    }

    try {
      await db.query(`ALTER TABLE users ADD COLUMN otp_expires TIMESTAMP NULL`);
      console.log("✓ Added otp_expires to users");
    } catch(e) {
      console.log("! otp_expires might already exist");
    }

    console.log("\n🚀 Migration Successful!");
  } catch (err) {
    console.error("Migration failed:", err);
  } finally {
    await db.end();
  }
}

migrate();
