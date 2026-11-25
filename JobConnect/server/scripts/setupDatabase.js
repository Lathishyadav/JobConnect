import pg from 'pg';
import fs from 'node:fs/promises';
import path from 'node:path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

const serverDirectory = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(serverDirectory, '..', '.env') });

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error('DATABASE_URL is not configured');
}

const adminUrl = new URL(databaseUrl);
adminUrl.pathname = '/postgres';

const { Pool } = pg;
const admin = new Pool({ connectionString: adminUrl.toString(), ssl: false });
const result = await admin.query(
  'SELECT 1 FROM pg_database WHERE datname = $1',
  ['jobconnect_db'],
);

if (result.rowCount === 0) {
  await admin.query('CREATE DATABASE jobconnect_db');
  console.log('Created jobconnect_db');
}

await admin.end();

const database = new Pool({ connectionString: databaseUrl, ssl: false });
const schemaPath = path.resolve(serverDirectory, '..', '..', 'database', 'schema.sql');
const schema = await fs.readFile(schemaPath, 'utf8');

await database.query(schema);
await database.end();
console.log('Applied database/schema.sql');
