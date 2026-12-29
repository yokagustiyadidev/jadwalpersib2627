import { getPredictions, savePrediction } from "../../../lib/db.js";

export const dynamic = "force-dynamic";

// Prediksi skor: GET ?match_id=&device_id=, POST simpan per perangkat.
export async function GET(request) {
  const url = new URL(request.url);
  const matchId = Number(url.searchParams.get("match_id"));
  const deviceId = String(url.searchParams.get("device_id") || "").slice(0, 64);
  if (!Number.isInteger(matchId) || matchId <= 0) {
    return Response.json({ error: "match_id tidak valid." }, { status: 400 });
  }
  try {
    return Response.json(await getPredictions(matchId, deviceId), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    return Response.json({ error: "Gagal membaca prediksi." }, { status: 500 });
  }
}

export async function POST(request) {
  let body;
  try { body = await request.json(); } catch {
    return Response.json({ error: "Body harus JSON." }, { status: 400 });
  }
  const matchId = Number(body.match_id);
  const deviceId = String(body.device_id || "").slice(0, 64);
  const name = String(body.name || "Bobotoh").trim().replace(/\s+/g, " ").slice(0, 30) || "Bobotoh";
  const pg = Number(body.persib_goals);
  const og = Number(body.opponent_goals);
  if (!Number.isInteger(matchId) || matchId <= 0 || deviceId.length < 8) {
    return Response.json({ error: "Data tidak valid." }, { status: 400 });
  }
  if (!Number.isInteger(pg) || !Number.isInteger(og) || pg < 0 || og < 0 || pg > 15 || og > 15) {
    return Response.json({ error: "Skor harus 0 sampai 15." }, { status: 400 });
  }
  try {
    const data = await savePrediction({
      match_id: matchId, device_id: deviceId, name,
      persib_goals: pg, opponent_goals: og,
    });
    return Response.json({ ok: true, ...data });
  } catch (error) {
    return Response.json({ error: "Gagal menyimpan prediksi." }, { status: 500 });
  }
}
