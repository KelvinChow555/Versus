import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getIronSession } from "iron-session";
import { row } from "@/lib/db";
import type { Viewer } from "@/lib/types";

type SessionData = { userId?: number };

function sessionSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET must be set to at least 32 characters");
  }
  return secret;
}

export async function getSession() {
  return getIronSession<SessionData>(await cookies(), {
    password: sessionSecret(),
    cookieName: "versus_session",
    cookieOptions: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    },
  });
}

export const getViewer = cache(async (): Promise<Viewer | null> => {
  const { userId } = await getSession();
  if (!userId) return null;
  return row<Viewer>(
    `SELECT user_id AS userId, username, profile_image AS profileImage, is_admin AS isAdmin
     FROM Users WHERE user_id = ?`,
    [userId],
  ).then((viewer) => viewer && { ...viewer, isAdmin: Boolean(viewer.isAdmin) });
});

export async function requireViewer(): Promise<Viewer> {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  return viewer;
}
