import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function addColumns() {
  const db = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'pengaduan_masyarakat'
  });

  try {
    console.log("Adding photo and cover columns to users table...");
    
    try {
      await db.query('ALTER TABLE users ADD COLUMN photo VARCHAR(255) DEFAULT NULL');
      console.log("✓ Added photo column");
    } catch (e) {
      console.log("! Photo column might already exist");
    }

    try {
      await db.query('ALTER TABLE users ADD COLUMN cover VARCHAR(255) DEFAULT NULL');
      console.log("✓ Added cover column");
    } catch (e) {
      console.log("! Cover column might already exist");
    }

    console.log("Done.");
  } catch (err) {
    console.error(err);
  } finally {
    await db.end();
  }
}

addColumns();
