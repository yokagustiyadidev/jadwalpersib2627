import { createHash } from "crypto";
import { getData } from "../../../lib/db.js";

export const dynamic = "force-dynamic";

// Data publik: cache CDN 30 detik + stale-while-revalidate 10 menit,
// ETag agar klien yang datanya sama menerima 304 tanpa badan.
export async function GET(request) {
  try {
    const data = await getData();
    const body = JSON.stringify(data);
    const etag = '"' + createHash("sha1").update(body).digest("hex") + '"';
    const headers = {
      "Content-Type": "application/json",
      "Cache-Control": "public, max-age=0, s-maxage=30, stale-while-revalidate=600",
      "CDN-Cache-Control": "public, s-maxage=30, stale-while-revalidate=600",
      ETag: etag,
    };
    if ((request.headers.get("if-none-match") || "").replace(/^W\//, "") === etag) {
      return new Response(null, { status: 304, headers });
    }
    return new Response(body, { headers });
  } catch (error) {
    return Response.json(
      { error: "Gagal membaca data.", detail: String(error?.message || error) },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
