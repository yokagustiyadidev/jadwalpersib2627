import { BAGAN_ACL_TWO } from "../../lib/bagan.js";
import { createHash } from "crypto";

export const dynamic = "force-static";

// Gambar bagan ACL Two; cache seminggu + stale-while-revalidate + ETag.
export async function GET(request) {
  const bytes = Buffer.from(BAGAN_ACL_TWO.split(",")[1], "base64");
  const etag = '"' + createHash("sha1").update(bytes).digest("hex") + '"';
  const headers = {
    "Content-Type": "image/webp",
    "Cache-Control": "public, max-age=604800, s-maxage=604800, stale-while-revalidate=2592000",
    ETag: etag,
  };
  if ((request.headers.get("if-none-match") || "").replace(/^W\//, "") === etag) {
    return new Response(null, { status: 304, headers });
  }
  return new Response(bytes, { headers });
}
