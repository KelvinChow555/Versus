"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { row, run } from "@/lib/db";
import { attempt, fail, optionalText, text } from "@/lib/forms";
import { getSession } from "@/lib/session";
import type { ActionState } from "@/lib/types";

const USERNAME = /^[A-Za-z0-9_]{3,30}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function startSession(userId: number, next: string) {
  const session = await getSession();
  session.userId = userId;
  await session.save();
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/");
}

export async function register(_: ActionState, form: FormData): Promise<ActionState> {
  return attempt(async () => {
    const username = text(form, "username", { max: 30 });
    const email = text(form, "email", { max: 255 }).toLowerCase();
    const password = text(form, "password", { max: 72 });
    const bio = optionalText(form, "bio", 500);

    if (!USERNAME.test(username)) fail("Usernames are 3–30 letters, numbers or underscores.");
    if (!EMAIL.test(email)) fail("Enter a valid email address.");
    if (password.length < 8) fail("Passwords need at least 8 characters.");

    const existing = await row("SELECT 1 FROM Users WHERE username = ? OR email = ?", [username, email]);
    if (existing) fail("That username or email is already taken.");

    const hash = await bcrypt.hash(password, 12);
    const { insertId } = await run(
      "INSERT INTO Users (username, email, password, bio) VALUES (?, ?, ?, ?)",
      [username, email, hash, bio],
    );
    await startSession(insertId, "/");
  });
}

export async function login(_: ActionState, form: FormData): Promise<ActionState> {
  return attempt(async () => {
    const username = text(form, "username", { max: 30 });
    const password = text(form, "password", { max: 72 });
    const user = await row<{ userId: number; hash: string }>(
      "SELECT user_id AS userId, password AS hash FROM Users WHERE username = ?",
      [username],
    );
    if (!user || !(await bcrypt.compare(password, user.hash))) {
      fail("Invalid username or password.");
    }
    await startSession(user.userId, String(form.get("next") ?? "/"));
  });
}

export async function logout() {
  const session = await getSession();
  session.destroy();
  redirect("/");
}
