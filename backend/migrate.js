import mysql from 'mysql2/promise';

async function migrate() {
  const db = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'pengaduan_masyarakat'
  });

  try {
    console.log("Starting master migration...");

    // ─── 1. LAPORAN TABLE UPDATES ──────────────────────────────────────────────
    try {
      await db.query(`ALTER TABLE laporan ADD COLUMN priority ENUM('low', 'medium', 'high') DEFAULT 'low'`);
      console.log("✓ Added priority to laporan");
    } catch(e) {}

    try {
      await db.query(`ALTER TABLE laporan ADD COLUMN location VARCHAR(255) NULL`);
      console.log("✓ Added location to laporan");
    } catch(e) {}

    try {
      await db.query(`ALTER TABLE laporan ADD COLUMN latitude DOUBLE NULL`);
      await db.query(`ALTER TABLE laporan ADD COLUMN longitude DOUBLE NULL`);
      console.log("✓ Added coordinates to laporan");
    } catch(e) {}

    // ─── 2. NEW TABLES ────────────────────────────────────────────────────────
    await db.query(`
      CREATE TABLE IF NOT EXISTS report_images (
        id INT AUTO_INCREMENT PRIMARY KEY,
        report_id INT NOT NULL,
        image_url VARCHAR(255) NOT NULL,
        FOREIGN KEY (report_id) REFERENCES laporan(id) ON DELETE CASCADE
      )
    `);
    console.log("✓ Table report_images ready");

    await db.query(`
      CREATE TABLE IF NOT EXISTS likes (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        report_id INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (report_id) REFERENCES laporan(id) ON DELETE CASCADE,
        UNIQUE KEY unique_like (user_id, report_id)
      )
    `);
    console.log("✓ Table likes ready");

    await db.query(`
      CREATE TABLE IF NOT EXISTS notifications (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        title VARCHAR(255) NULL,
        message TEXT NOT NULL,
        type VARCHAR(50) NULL,
        is_read BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    console.log("✓ Table notifications ready");

    // Ensure notifications has title and type if already exists
    try { await db.query(`ALTER TABLE notifications ADD COLUMN title VARCHAR(255) AFTER user_id`); } catch(e) {}
    try { await db.query(`ALTER TABLE notifications ADD COLUMN type VARCHAR(50) AFTER message`); } catch(e) {}

    await db.query(`
      CREATE TABLE IF NOT EXISTS logs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        activity VARCHAR(255) NOT NULL,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    console.log("✓ Table logs ready");

    // ─── 3. COMMENTS UPDATES ──────────────────────────────────────────────────
    try {
      await db.query(`ALTER TABLE comments ADD COLUMN parent_id INT NULL`);
      await db.query(`ALTER TABLE comments ADD CONSTRAINT fk_parent_comment FOREIGN KEY (parent_id) REFERENCES comments(id) ON DELETE CASCADE`);
      console.log("✓ Added parent_id to comments");
    } catch(e) {}

    console.log("\n🚀 Master Migration Successful! Database is up to date.");
  } catch (err) {
    console.error("Migration failed:", err);
  } finally {
    await db.end();
  }
}

migrate();
