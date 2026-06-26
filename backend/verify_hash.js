import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const db = await mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'pengaduan_masyarakat'
});

const [users] = await db.query('SELECT * FROM users WHERE email = "superadmin@gmail.com"');
if (users.length > 0) {
    const user = users[0];
    console.log('Hash in DB:', user.password);
    const isMatch = await bcrypt.compare('password123', user.password);
    console.log('Match with password123:', isMatch);
} else {
    console.log('User not found!');
}
process.exit(0);
