import { ICONS } from "../../../lib/icons.js";
import { createHash } from "crypto";

export async function GET(request, { params }) {
  const { name } = await params;
  const dataUri = ICONS[name];
  if (!dataUri) return new Response("Ikon tidak ditemukan.", { status: 404 });
  const bytes = Buffer.from(dataUri.split(",")[1], "base64");
  const etag = '"' + createHash("sha1").update(bytes).digest("hex") + '"';
  const headers = {
    "Content-Type": "image/png",
    "Cache-Control": "public, max-age=31536000, immutable",
    ETag: etag,
  };
  const inm = (request.headers.get("if-none-match") || "").replace(/^W\//, "");
  if (inm === etag) return new Response(null, { status: 304, headers });
  return new Response(bytes, { headers });
}
