import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function check() {
  try {
    const conn = await mysql.createConnection({
      host: process.env.MYSQL_HOST || 'localhost',
      port: Number(process.env.MYSQL_PORT || 3306),
      user: process.env.MYSQL_USER || 'root',
      password: process.env.MYSQL_PASSWORD || 'HappyServer$1',
    });
    const [rows] = await conn.query('SHOW DATABASES');
    console.log('Databases:', rows.map(r => r.Database).join(', '));
    await conn.end();
  } catch (err) {
    console.error('DB connection error:', err);
    process.exit(1);
  }
}

check();
