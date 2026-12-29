import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { addMatch, deleteFeedback, getApkDownloadStats, getData, listFeedback, restoreFeedback, updateBracket, updateFeedback, updateMatch, updatePerforma, updateStanding, updateStat } from "../../../lib/db.js";

export const dynamic = "force-dynamic";

// API admin, dilindungi PIN (env ADMIN_PIN) + pembatas percobaan sederhana.
// PIN dikirim lewat header "x-admin-pin" atau field "pin" pada body JSON.
//
// Contoh memperbarui skor (ganti PIN dan id laga):
//   curl -X POST https://jadwalpersib2627.vercel.app/api/admin \
//     -H 'Content-Type: application/json' \
//     -H 'x-admin-pin: <PIN>' \
//     -d '{"action":"updateMatch","id":4,"score_persib":2,"score_opponent":1,"status":"finished"}'
//
// Aksi lain:
//   {"action":"list"}                                   -> semua data + id
//   {"action":"addMatch","competition":"acl-two","match_date":"2027-03-05",
//    "kickoff":"19.00","home_away":"HOME","opponent":"...","venue":"...","note":"..."}
//   {"action":"updateStanding","id":4,"played":17,"won":10,"drawn":3,
//    "lost":4,"gf":34,"ga":20,"points":33,"updated_at":"2027-01-14"}

const attempts = new Map(); // ip -> { count, firstAt }
const MAX_ATTEMPTS = 10;
const WINDOW_MS = 10 * 60 * 1000;

function pinMatches(input, expected) {
  const a = Buffer.from(String(input || ""));
  const b = Buffer.from(String(expected || ""));
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

function rateLimited(ip) {
  const now = Date.now();
  const entry = attempts.get(ip);
  if (!entry || now - entry.firstAt > WINDOW_MS) return false;
  return entry.count >= MAX_ATTEMPTS;
}
function recordFailure(ip) {
  const now = Date.now();
  const entry = attempts.get(ip);
  if (!entry || now - entry.firstAt > WINDOW_MS) {
    attempts.set(ip, { count: 1, firstAt: now });
  } else {
    entry.count += 1;
  }
}

function intOrNull(value) {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isInteger(n) && n >= 0 && n <= 99 ? n : undefined;
}

export async function POST(request) {
  const adminPin = process.env.ADMIN_PIN;
  if (!adminPin) {
    return NextResponse.json(
      { error: "ADMIN_PIN belum diatur di environment variable.", configMissing: true },
      { status: 503 },
    );
  }
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan PIN yang salah. Coba lagi nanti." },
      { status: 429 },
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Body harus JSON." }, { status: 400 });
  }

  const pin = request.headers.get("x-admin-pin") || body.pin;
  if (!pinMatches(pin, adminPin)) {
    recordFailure(ip);
    return NextResponse.json({ error: "PIN salah." }, { status: 401 });
  }
  attempts.delete(ip);

  try {
    if (body.action === "list") {
      return NextResponse.json(await getData());
    }

    if (body.action === "updateMatch") {
      const fields = {};
      for (const key of ["score_persib", "score_opponent"]) {
        if (key in body) {
          const value = intOrNull(body[key]);
          if (value === undefined) {
            return NextResponse.json({ error: `${key} tidak valid.` }, { status: 400 });
          }
          fields[key] = value;
        }
      }
      if ("status" in body) {
        if (!["scheduled", "finished"].includes(body.status)) {
          return NextResponse.json({ error: "status tidak valid." }, { status: 400 });
        }
        fields.status = body.status;
      }
      for (const key of ["match_date", "kickoff", "venue", "note", "opponent"]) {
        if (key in body) fields[key] = body[key] === "" ? null : body[key];
      }
      const match = await updateMatch(body.id, fields);
      if (!match) return NextResponse.json({ error: "Laga tidak ditemukan." }, { status: 404 });
      return NextResponse.json({ ok: true, match });
    }

    if (body.action === "addMatch") {
      if (!["super-league", "acl-two", "shopee-cup"].includes(body.competition)) {
        return NextResponse.json({ error: "competition tidak valid." }, { status: 400 });
      }
      if (!["HOME", "AWAY"].includes(body.home_away) || !body.opponent) {
        return NextResponse.json({ error: "home_away dan opponent wajib diisi." }, { status: 400 });
      }
      const match = await addMatch({
        competition: body.competition,
        match_date: body.match_date || null,
        kickoff: body.kickoff || null,
        home_away: body.home_away,
        opponent: String(body.opponent),
        opponent_logo: body.opponent_logo || null,
        venue: body.venue || null,
        note: body.note || null,
        score_persib: intOrNull(body.score_persib) ?? null,
        score_opponent: intOrNull(body.score_opponent) ?? null,
        status: body.status === "finished" ? "finished" : "scheduled",
      });
      return NextResponse.json({ ok: true, match });
    }

    if (body.action === "updateStanding") {
      const fields = {};
      for (const key of ["position", "played", "won", "drawn", "lost", "gf", "ga", "points"]) {
        if (key in body) {
          const value = intOrNull(body[key]);
          if (value === undefined || value === null) {
            return NextResponse.json({ error: `${key} tidak valid.` }, { status: 400 });
          }
          fields[key] = value;
        }
      }
      if ("team" in body) fields.team = String(body.team);
      if ("updated_at" in body) fields.updated_at = body.updated_at || null;
      const standing = await updateStanding(body.id, fields);
      if (!standing) return NextResponse.json({ error: "Baris klasemen tidak ditemukan." }, { status: 404 });
      return NextResponse.json({ ok: true, standing });
    }

    if (body.action === "updateStat") {
      if (!body.slug) return NextResponse.json({ error: "slug wajib diisi." }, { status: 400 });
      const fields = {};
      for (const key of ["goals_league", "goals_acl", "goals_shopee", "assists_league"]) {
        if (key in body) {
          const value = intOrNull(body[key]);
          if (value === undefined || value === null) return NextResponse.json({ error: `${key} tidak valid.` }, { status: 400 });
          fields[key] = value;
        }
      }
      if ("updated_at" in body) fields.updated_at = body.updated_at || null;
      return NextResponse.json({ ok: true, stat: await updateStat(String(body.slug), fields) });
    }

    if (body.action === "updateBracket") {
      if (!body.id) return NextResponse.json({ error: "id wajib diisi." }, { status: 400 });
      const fields = {};
      for (const key of ["leg1_team1", "leg1_team2", "leg2_team1", "leg2_team2"]) {
        if (key in body) {
          const value = intOrNull(body[key]);
          if (value === undefined) return NextResponse.json({ error: `${key} tidak valid.` }, { status: 400 });
          fields[key] = value;
        }
      }
      for (const key of ["team1", "logo1", "team2", "logo2", "winner", "note"]) {
        if (key in body) fields[key] = body[key] === "" ? null : String(body[key]);
      }
      const tie = await updateBracket(body.id, fields);
      if (!tie) return NextResponse.json({ error: "Pasangan bagan tidak ditemukan." }, { status: 404 });
      return NextResponse.json({ ok: true, tie });
    }

    if (body.action === "updatePerforma") {
      const week = intOrNull(body.week);
      if (week === undefined || week === null || week < 1) {
        return NextResponse.json({ error: "week wajib bilangan pekan yang valid." }, { status: 400 });
      }
      const fields = {};
      for (const key of ["position", "points", "played"]) {
        if (key in body) {
          const value = intOrNull(body[key]);
          if (value === undefined) return NextResponse.json({ error: `${key} tidak valid.` }, { status: 400 });
          fields[key] = value;
        }
      }
      return NextResponse.json({ ok: true, performa: await updatePerforma(week, fields) });
    }

    if (body.action === "deleteFeedback") {
      const row = await deleteFeedback(body.id);
      if (!row) return NextResponse.json({ error: "Komentar tidak ditemukan." }, { status: 404 });
      return NextResponse.json({ ok: true, feedback: row });
    }

    if (body.action === "downloadStats") {
      return NextResponse.json({ ok: true, downloads: await getApkDownloadStats() });
    }

    if (body.action === "listFeedback") {
      return NextResponse.json({ ok: true, feedback: await listFeedback() });
    }

    if (body.action === "updateFeedback") {
      const fields = {};
      if (body.name !== undefined) fields.name = String(body.name).trim().slice(0, 40);
      if (body.rating !== undefined) {
        const rating = Number(body.rating);
        if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
          return NextResponse.json({ error: "Rating harus 1 sampai 5 bintang." }, { status: 400 });
        }
        fields.rating = rating;
      }
      if (body.comment !== undefined) fields.comment = String(body.comment).trim().slice(0, 500);
      if (!Object.keys(fields).length) {
        return NextResponse.json({ error: "Tidak ada field yang diubah." }, { status: 400 });
      }
      const row = await updateFeedback(body.id, fields);
      if (!row) return NextResponse.json({ error: "Komentar tidak ditemukan." }, { status: 404 });
      return NextResponse.json({ ok: true, feedback: row });
    }

    if (body.action === "restoreFeedback") {
      const row = await restoreFeedback(body.id);
      if (!row) return NextResponse.json({ error: "Komentar tidak ditemukan." }, { status: 404 });
      return NextResponse.json({ ok: true, feedback: row });
    }

    return NextResponse.json({ error: "action tidak dikenal." }, { status: 400 });
  } catch (error) {
    return NextResponse.json(
      { error: "Gagal memproses.", detail: String(error?.message || error) },
      { status: 500 },
    );
  }
}
