import mysql from 'mysql2/promise';

export function createPoolFromEnv() {
  return mysql.createPool({
    host: process.env.MYSQL_HOST || 'localhost',
    port: Number(process.env.MYSQL_PORT || 3306),
    database: process.env.MYSQL_DATABASE || 'mysql81',
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || 'HappyServer$1',
    waitForConnections: true,
    connectionLimit: 10,
    namedPlaceholders: true,
  });
}