import { createHash } from "crypto";
import { addFeedback, getFeedback } from "../../../lib/db.js";

export const dynamic = "force-dynamic";

// Saran, komentar, dan rating aplikasi dari pengguna.
// Anti-spam sederhana: honeypot, batas panjang, batas tautan,
// dan batas jumlah kiriman per alamat IP per jam. Setiap kiriman
// tersimpan sebagai baris baru (komentar lama tidak tertimpa);
// rata-rata rating dihitung dari kiriman terakhir tiap perangkat.
// Moderasi lewat API admin aksi deleteFeedback.

const recentByIp = new Map(); // ipHash -> [timestamp]
const MAX_PER_HOUR = 6;

function ipHash(request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  return createHash("sha256").update("jadwalsib-feedback:" + ip).digest("hex");
}

export async function GET() {
  try {
    const data = await getFeedback();
    return Response.json(data, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return Response.json(
      { error: "Gagal membaca komentar.", detail: String(error?.message || error) },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Body harus JSON." }, { status: 400 });
  }
  // Honeypot: bot mengisi kolom tersembunyi ini.
  if (body.website) return Response.json({ ok: true });

  const kind = body.kind === "saran" ? "saran" : "komentar";
  const name = String(body.name || "").trim().replace(/\s+/g, " ").slice(0, 40);
  const comment = String(body.comment || "").trim().replace(/\n{3,}/g, "\n\n").slice(0, 500);
  const rating = Number(body.rating);
  const deviceId = String(body.device_id || "").slice(0, 64);

  if (name.length < 2) return Response.json({ error: "Nama minimal 2 huruf." }, { status: 400 });
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return Response.json({ error: "Rating harus 1 sampai 5 bintang." }, { status: 400 });
  }
  if (comment.length < 3) return Response.json({ error: "Komentar terlalu pendek." }, { status: 400 });
  const links = (comment.match(/https?:\/\/|www\./gi) || []).length;
  if (links > 2) return Response.json({ error: "Terlalu banyak tautan dalam komentar." }, { status: 400 });
  if (/(.)\1{14,}/.test(comment)) {
    return Response.json({ error: "Komentar terdeteksi spam." }, { status: 400 });
  }

  const hash = ipHash(request);
  const now = Date.now();
  const recent = (recentByIp.get(hash) || []).filter((t) => now - t < 3600_000);
  if (recent.length >= MAX_PER_HOUR) {
    return Response.json(
      { error: "Terlalu sering mengirim. Coba lagi nanti." },
      { status: 429 },
    );
  }
  recent.push(now);
  recentByIp.set(hash, recent);

  try {
    const saved = await addFeedback({ kind, name, rating, comment, device_id: deviceId || null, ip_hash: hash });
    return Response.json({ ok: true, feedback: saved });
  } catch (error) {
    return Response.json(
      { error: "Gagal menyimpan.", detail: String(error?.message || error) },
      { status: 500 },
    );
  }
}
