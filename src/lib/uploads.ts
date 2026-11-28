import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { fail } from "@/lib/forms";

const MAX_BYTES = 2 * 1024 * 1024;
export const AVATAR_NAME = /^[0-9a-f-]{36}\.(png|jpg|gif|webp)$/;

const SIGNATURES: { ext: string; mime: string; matches: (bytes: Uint8Array) => boolean }[] = [
  { ext: "png", mime: "image/png", matches: (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 },
  { ext: "jpg", mime: "image/jpeg", matches: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { ext: "gif", mime: "image/gif", matches: (b) => b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 },
  {
    ext: "webp",
    mime: "image/webp",
    matches: (b) => String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP",
  },
];

const UPLOAD_DIR = path.join(process.cwd(), "uploads");

export async function saveAvatar(file: File): Promise<string> {
  if (file.size > MAX_BYTES) fail("Profile photos must be under 2 MB.");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = SIGNATURES.find((signature) => signature.matches(bytes));
  if (!type) fail("Profile photos must be PNG, JPG, GIF or WEBP images.");

  const name = `${randomUUID()}.${type.ext}`;
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, name), bytes);
  return name;
}

export async function removeAvatar(name: string | null) {
  if (name && AVATAR_NAME.test(name)) {
    await unlink(path.join(UPLOAD_DIR, name)).catch(() => undefined);
  }
}

export async function readAvatar(name: string) {
  const ext = name.split(".").pop();
  const mime = SIGNATURES.find((signature) => signature.ext === ext)?.mime ?? "application/octet-stream";
  return { bytes: await readFile(path.join(UPLOAD_DIR, name)), mime };
}
