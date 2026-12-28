import { BAGAN_ACL_TWO } from "../../lib/bagan.js";

export const dynamic = "force-static";

// Gambar bagan ACL Two untuk aplikasi Android (sumber sama dengan web).
export async function GET() {
  const base64 = BAGAN_ACL_TWO.split(",")[1];
  const bytes = Buffer.from(base64, "base64");
  return new Response(bytes, {
    headers: { "content-type": "image/webp", "cache-control": "public, max-age=86400" },
  });
}
