import { Pool } from 'pg';
const g = globalThis;
export const pool = g._pool || (g._pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false }, max: 3 }));
export const q = (t, p) => pool.query(t, p).then(r => r.rows);
