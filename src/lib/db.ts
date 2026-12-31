import 'server-only';
import mysql from 'mysql2/promise';

type Param = string | number | null;
const g = globalThis as unknown as { pool?: mysql.Pool };

function pool() {
  return (g.pool ??= mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    charset: 'utf8mb4',
    connectionLimit: 8,
    dateStrings: true,
    decimalNumbers: true,
  }));
}

export async function rows<T = Record<string, unknown>>(sql: string, params: Param[] = []): Promise<T[]> {
  const [r] = await pool().query(sql, params);
  return JSON.parse(JSON.stringify(r)) as T[];
}

export async function run(sql: string, params: Param[] = []) {
  const [r] = await pool().execute(sql, params);
  return r as mysql.ResultSetHeader;
}
