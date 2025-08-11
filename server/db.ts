import { Pool as NeonPool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from "ws";
import * as schema from "@shared/schema";
import dotenv from 'dotenv';
import mysql from 'mysql2/promise';

dotenv.config();

neonConfig.webSocketConstructor = ws;

// Database setup
let pool: NeonPool | undefined = undefined;
let db: ReturnType<typeof drizzle> | undefined = undefined;

// MySQL setup
let mysqlPool: mysql.Pool | undefined = undefined;

if (process.env.DATABASE_URL) {
  pool = new NeonPool({ connectionString: process.env.DATABASE_URL });
  db = drizzle({ client: pool, schema });
  console.log("Database mode aktif (Neon/Postgres).");
} else {
  console.warn("DATABASE_URL tidak ditemukan. Beralih ke mode MySQL.");

  if (
    process.env.MYSQL_HOST &&
    process.env.MYSQL_USER &&
    process.env.MYSQL_PASSWORD &&
    process.env.MYSQL_DATABASE
  ) {
    mysqlPool = mysql.createPool({
      host: process.env.MYSQL_HOST || 'localhost',
      user: process.env.MYSQL_USER || 'root',
      password: process.env.MYSQL_PASSWORD,
      database: process.env.MYSQL_DATABASE || 'cafe',
      port: Number(process.env.MYSQL_PORT) || 3306,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });
    console.log("Koneksi MySQL aktif.");
  } else {
    console.warn("Konfigurasi MySQL belum lengkap di .env");
  }
}

export { pool, db, mysqlPool };