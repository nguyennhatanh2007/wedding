import fs from 'fs/promises';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function runMigration() {
  const migrationFile = process.argv[2] || './sql/migrations/20260325_dedupe_and_unique.sql';
  const sql = await fs.readFile(migrationFile, 'utf8');

  const conn = await mysql.createConnection({
    host: process.env.MYSQL_HOST || 'localhost',
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || 'HappyServer$1',
    database: process.env.MYSQL_DATABASE || 'mysql81',
    multipleStatements: true,
  });

  try {
    console.log(`Running migration: ${migrationFile}`);
    await conn.query(sql);
    console.log('Migration completed successfully.');
  } finally {
    await conn.end();
  }
}

runMigration().catch((error) => {
  console.error('Migration failed:', error && error.stack ? error.stack : error);
  process.exit(1);
});
