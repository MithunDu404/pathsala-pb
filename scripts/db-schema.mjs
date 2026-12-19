// Runs db/schema.sql on the Neon database in DATABASE_URL (.env.local). Safe to run again.
import fs from 'node:fs';
import { neonConfig, Pool } from '@neondatabase/serverless';

if (fs.existsSync('.env.local')) process.loadEnvFile('.env.local');
const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is not set (.env.local). Run: neon env pull --file .env.local -e DATABASE_URL');

neonConfig.webSocketConstructor = globalThis.WebSocket;
const pool = new Pool({ connectionString: url });
try {
  await pool.query(fs.readFileSync('db/schema.sql', 'utf8'));
  const { rows } = await pool.query("select table_name from information_schema.tables where table_schema = 'public' order by 1");
  console.log(`Schema applied. Tables: ${rows.map((r) => r.table_name).join(', ')}`);
} finally {
  await pool.end();
}
