import { createHash } from "crypto";

// Respons gambar dengan cache CDN/browser agresif + ETag (304 bila sama).
export function imageResponse(request, dataUri) {
  const base64 = dataUri.split(",")[1];
  const bytes = Buffer.from(base64, "base64");
  const etag = '"' + createHash("sha1").update(bytes).digest("hex") + '"';
  const headers = {
    "Content-Type": "image/webp",
    "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
    "CDN-Cache-Control": "public, max-age=31536000, immutable",
    ETag: etag,
  };
  if ((request.headers.get("if-none-match") || "").replace(/^W\//, "") === etag) {
    return new Response(null, { status: 304, headers });
  }
  return new Response(bytes, { headers });
}
