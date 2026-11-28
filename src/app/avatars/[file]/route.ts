import { AVATAR_NAME, readAvatar } from "@/lib/uploads";

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (!AVATAR_NAME.test(file)) return new Response("Not found", { status: 404 });
  try {
    const { bytes, mime } = await readAvatar(file);
    return new Response(new Uint8Array(bytes), {
      headers: {
        "Content-Type": mime,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
