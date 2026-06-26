import db from '../backend/config/database.js';

async function checkCommentsTable() {
  try {
    const [columns] = await db.query("SHOW COLUMNS FROM comments");
    console.log('Columns in comments table:', columns);
    process.exit(0);
  } catch (err) {
    console.error('Error checking comments table:', err);
    process.exit(1);
  }
}

checkCommentsTable();
