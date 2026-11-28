"use server";

import type { PoolConnection } from "mysql2/promise";
import { pool, row, run } from "@/lib/db";
import { attempt, optionalText } from "@/lib/forms";
import { requireViewer } from "@/lib/session";
import { removeAvatar, saveAvatar } from "@/lib/uploads";
import type { ActionState } from "@/lib/types";

export async function updateProfile(_: ActionState, form: FormData): Promise<ActionState> {
  return attempt(async () => {
    const viewer = await requireViewer();
    const bio = optionalText(form, "bio", 500);
    const photo = form.get("photo");
    const hasPhoto = photo instanceof File && photo.size > 0;
    const removePhoto = form.get("removePhoto") === "on";

    const current = await row<{ profileImage: string | null }>(
      "SELECT profile_image AS profileImage FROM Users WHERE user_id = ?",
      [viewer.userId],
    );
    const nextImage = hasPhoto ? await saveAvatar(photo) : removePhoto ? null : (current?.profileImage ?? null);

    await run("UPDATE Users SET bio = ?, profile_image = ? WHERE user_id = ?", [bio, nextImage, viewer.userId]);
    if (current?.profileImage !== nextImage) await removeAvatar(current?.profileImage ?? null);
    return "Profile updated.";
  });
}

export type QueryState = ActionState & {
  query?: string;
  columns?: string[];
  rows?: Record<string, unknown>[];
  truncated?: boolean;
};

const MAX_ROWS = 200;
const READ_STATEMENT = /^\s*(select|with|show|describe|desc|explain)\b/i;
const WRITE_CLAUSE = /\binto\s+(outfile|dumpfile)\b/i;

export async function runReadOnlyQuery(_: QueryState, form: FormData): Promise<QueryState> {
  const viewer = await requireViewer();
  const query = String(form.get("query") ?? "").trim();
  if (!viewer.isAdmin) return { query, error: "Admins only." };
  if (!READ_STATEMENT.test(query) || WRITE_CLAUSE.test(query)) {
    return { query, error: "Only single SELECT, WITH, SHOW, DESCRIBE or EXPLAIN statements can run here." };
  }

  const conn: PoolConnection = await pool.getConnection();
  try {
    await conn.query("START TRANSACTION READ ONLY");
    const [data, fields] = await conn.query({ sql: query, rowsAsArray: false });
    const rows = Array.isArray(data) ? (data as Record<string, unknown>[]) : [];
    return {
      query,
      columns: fields?.map((field) => field.name) ?? [],
      rows: rows.slice(0, MAX_ROWS).map(serializeRow),
      truncated: rows.length > MAX_ROWS,
      success: `${rows.length} ${rows.length === 1 ? "row" : "rows"}`,
    };
  } catch (error) {
    return { query, error: (error as { sqlMessage?: string }).sqlMessage ?? "Query failed." };
  } finally {
    await conn.query("ROLLBACK").catch(() => undefined);
    conn.release();
  }
}

function serializeRow(record: Record<string, unknown>) {
  return Object.fromEntries(
    Object.entries(record).map(([key, value]) => [
      key,
      value instanceof Date ? value.toISOString() : Buffer.isBuffer(value) ? `<${value.length} bytes>` : value,
    ]),
  );
}
