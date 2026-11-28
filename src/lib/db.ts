import "server-only";
import mysql, { type Pool, type PoolConnection, type ResultSetHeader, type RowDataPacket } from "mysql2/promise";

type Params = (string | number | boolean | Date | null)[];

const globalForDb = globalThis as unknown as { versusPool?: Pool };

function createPool() {
  const created = mysql.createPool({
    host: process.env.DB_HOST ?? "localhost",
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER ?? "root",
    password: process.env.DB_PASSWORD ?? "",
    database: process.env.DB_NAME ?? "versus",
    connectionLimit: 10,
    timezone: "Z",
    dateStrings: false,
    decimalNumbers: true,
  });
  created.on("connection", (connection) => {
    connection.query("SET time_zone = '+00:00'");
  });
  return created;
}

export const pool = globalForDb.versusPool ?? createPool();
if (process.env.NODE_ENV !== "production") globalForDb.versusPool = pool;

type Runner = Pool | PoolConnection;

export async function rows<T>(sql: string, params: Params = [], runner: Runner = pool): Promise<T[]> {
  const [result] = await runner.query<RowDataPacket[]>(sql, params);
  return result as T[];
}

export async function row<T>(sql: string, params: Params = [], runner: Runner = pool): Promise<T | null> {
  const [first] = await rows<T>(sql, params, runner);
  return first ?? null;
}

export async function run(sql: string, params: Params = [], runner: Runner = pool): Promise<ResultSetHeader> {
  const [result] = await runner.query<ResultSetHeader>(sql, params);
  return result;
}

export async function transaction<T>(work: (conn: PoolConnection) => Promise<T>): Promise<T> {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const result = await work(conn);
    await conn.commit();
    return result;
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

export class UserFacingError extends Error {}

export function errorMessage(error: unknown): string {
  if (error instanceof UserFacingError) return error.message;
  const sqlError = error as { code?: string; sqlState?: string; sqlMessage?: string };
  if (sqlError.sqlState === "45000" && sqlError.sqlMessage) return sqlError.sqlMessage;
  if (sqlError.code === "ER_DUP_ENTRY") return "That already exists.";
  console.error(error);
  return "Something went wrong. Please try again.";
}
