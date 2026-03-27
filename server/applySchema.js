import fs from 'fs/promises';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function apply() {
  const sql = await fs.readFile('./sql/schema.sql', 'utf8');
  const conn = await mysql.createConnection({
    host: process.env.MYSQL_HOST || 'localhost',
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || 'HappyServer$1',
    multipleStatements: true,
  });

  try {
    console.log('Applying schema to database...');
    // run each statement separately for better visibility
    const statements = sql.split(/;\s*\n/).map(s => s.trim()).filter(Boolean);
    for (const stmt of statements) {
      try {
        console.log('Executing statement (truncated):', stmt.slice(0, 120).replace(/\n/g, ' '));
        await conn.query(stmt);
      } catch (err) {
        console.error('Statement failed, continuing:', err && err.message ? err.message : err);
      }
    }
    console.log('Schema apply completed.');
  } catch (err) {
    console.error('Failed to apply schema', err);
  } finally {
    await conn.end();
  }
}

apply();
