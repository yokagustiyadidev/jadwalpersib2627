import { neon } from "@neondatabase/serverless";
import { SEED_MATCHES, SEED_STANDINGS } from "./seed.js";
import { SEED_PEOPLE, SEED_STATS } from "./squad.js";
import { SEED_SCORERS } from "./scorers.js";
import { SEED_BRACKET } from "./bracket.js";
import { SEED_PERFORMA } from "./performa.js";

// Lapisan data.
// - Bila DATABASE_URL diatur: Neon Postgres, tabel dibuat dan di-seed
//   otomatis (idempoten) saat pertama kali diakses.
// - Bila tidak: penyimpanan memori dari data seed, supaya web tetap bisa
//   dibuka untuk pratinjau. Perubahan admin pada mode ini tidak permanen.

let sqlClient = null;
let schemaPromise = null;

export function hasDatabase() {
  return Boolean(process.env.DATABASE_URL);
}

function getSql() {
  if (!sqlClient) sqlClient = neon(process.env.DATABASE_URL);
  return sqlClient;
}

async function ensureSchemaAndSeed() {
  if (!schemaPromise) {
    const sql = getSql();
    schemaPromise = (async () => {
      // Jalan pintas: bila skema+seed sudah pernah selesai, cukup satu
      // query penanda. Tanpa ini setiap cold start menjalankan ~100
      // query seed berurutan (terukur 35 detik di live).
      try {
        const flag = await sql`SELECT value FROM settings WHERE key = 'schema_v'`;
        if (flag[0]?.value === "8") return;
      } catch {}
      await sql`
        CREATE TABLE IF NOT EXISTS matches (
          id SERIAL PRIMARY KEY,
          competition TEXT NOT NULL,
          match_date DATE,
          kickoff TEXT,
          home_away TEXT NOT NULL CHECK (home_away IN ('HOME','AWAY')),
          opponent TEXT NOT NULL,
          opponent_logo TEXT,
          venue TEXT,
          note TEXT,
          score_persib INTEGER,
          score_opponent INTEGER,
          status TEXT NOT NULL DEFAULT 'scheduled'
            CHECK (status IN ('scheduled','finished')),
          sort_order INTEGER NOT NULL DEFAULT 0
        )`;
      await sql`
        CREATE TABLE IF NOT EXISTS standings (
          id SERIAL PRIMARY KEY,
          competition TEXT NOT NULL,
          position INTEGER NOT NULL,
          team TEXT NOT NULL,
          logo TEXT,
          played INTEGER NOT NULL DEFAULT 0,
          won INTEGER NOT NULL DEFAULT 0,
          drawn INTEGER NOT NULL DEFAULT 0,
          lost INTEGER NOT NULL DEFAULT 0,
          gf INTEGER NOT NULL DEFAULT 0,
          ga INTEGER NOT NULL DEFAULT 0,
          points INTEGER NOT NULL DEFAULT 0,
          updated_at DATE,
          UNIQUE (competition, position)
        )`;
      // Musim: data tahun berikutnya tinggal ditambah baris season baru,
      // tanpa mengubah struktur. Baris lama otomatis musim 2026/2027.
      await sql`ALTER TABLE matches ADD COLUMN IF NOT EXISTS season TEXT NOT NULL DEFAULT '2026/2027'`;
      await sql`ALTER TABLE standings ADD COLUMN IF NOT EXISTS season TEXT NOT NULL DEFAULT '2026/2027'`;
      await sql`ALTER TABLE matches ADD COLUMN IF NOT EXISTS scorers TEXT`;
      await sql`
        CREATE TABLE IF NOT EXISTS settings (
          key TEXT PRIMARY KEY,
          value TEXT
        )`;
      // Seed laga yang belum ada (kunci: ajang+tanggal+lawan) tanpa
      // menimpa baris yang sudah ada/sudah diubah admin.
      for (let i = 0; i < SEED_MATCHES.length; i++) {
        const m = SEED_MATCHES[i];
        await sql`
          INSERT INTO matches (competition, match_date, kickoff, home_away,
            opponent, opponent_logo, venue, note, score_persib,
            score_opponent, status, sort_order)
          SELECT ${m.competition}, ${m.match_date}, ${m.kickoff},
            ${m.home_away}, ${m.opponent}, ${m.opponent_logo}, ${m.venue},
            ${m.note}, ${m.score_persib}, ${m.score_opponent}, ${m.status}, ${i}
          WHERE NOT EXISTS (
            SELECT 1 FROM matches
            WHERE competition = ${m.competition}
              AND opponent = ${m.opponent}
              AND match_date IS NOT DISTINCT FROM ${m.match_date}::date
          )`;
      }
      for (const [key, scorers] of Object.entries(SEED_SCORERS)) {
        const [date, opponent] = key.split("|");
        await sql`
          UPDATE matches SET scorers = ${scorers}
          WHERE match_date = ${date}::date AND opponent = ${opponent} AND scorers IS NULL`;
      }
      await sql`
        CREATE TABLE IF NOT EXISTS people (
          id SERIAL PRIMARY KEY,
          season TEXT NOT NULL DEFAULT '2026/2027',
          slug TEXT NOT NULL,
          name TEXT NOT NULL,
          role TEXT NOT NULL,
          position TEXT,
          number INTEGER,
          sort_order INTEGER NOT NULL DEFAULT 0,
          UNIQUE (season, slug)
        )`;
      await sql`
        CREATE TABLE IF NOT EXISTS player_stats (
          id SERIAL PRIMARY KEY,
          season TEXT NOT NULL DEFAULT '2026/2027',
          slug TEXT NOT NULL,
          goals_league INTEGER NOT NULL DEFAULT 0,
          goals_acl INTEGER NOT NULL DEFAULT 0,
          goals_shopee INTEGER NOT NULL DEFAULT 0,
          assists_league INTEGER NOT NULL DEFAULT 0,
          updated_at DATE,
          UNIQUE (season, slug)
        )`;
      for (const p of SEED_PEOPLE) {
        await sql`
          INSERT INTO people (slug, name, role, position, number, sort_order)
          VALUES (${p.slug}, ${p.name}, ${p.role}, ${p.position}, ${p.number}, ${p.sort_order})
          ON CONFLICT (season, slug) DO NOTHING`;
      }
      for (const t of SEED_STATS) {
        await sql`
          INSERT INTO player_stats (slug, goals_league, goals_acl, goals_shopee, assists_league, updated_at)
          VALUES (${t.slug}, ${t.goals_league}, ${t.goals_acl}, ${t.goals_shopee}, ${t.assists_league}, ${t.updated_at})
          ON CONFLICT (season, slug) DO NOTHING`;
      }
      {
        for (const s of SEED_STANDINGS) {
          await sql`
            INSERT INTO standings (competition, position, team, logo, played,
              won, drawn, lost, gf, ga, points, updated_at)
            VALUES (${s.competition}, ${s.position}, ${s.team}, ${s.logo},
              ${s.played}, ${s.won}, ${s.drawn}, ${s.lost}, ${s.gf}, ${s.ga},
              ${s.points}, ${s.updated_at})
            ON CONFLICT (competition, position) DO NOTHING`;
        }
      }
      await sql`
        CREATE TABLE IF NOT EXISTS bracket_ties (
          id TEXT PRIMARY KEY,
          season TEXT NOT NULL DEFAULT '2026/2027',
          region TEXT NOT NULL,
          round TEXT NOT NULL,
          slot INTEGER NOT NULL DEFAULT 1,
          team1 TEXT, logo1 TEXT, team2 TEXT, logo2 TEXT,
          leg1_team1 INTEGER, leg1_team2 INTEGER,
          leg2_team1 INTEGER, leg2_team2 INTEGER,
          winner TEXT, note TEXT
        )`;
      for (const t of SEED_BRACKET) {
        await sql`
          INSERT INTO bracket_ties (id, region, round, slot, team1, logo1,
            team2, logo2, note)
          VALUES (${t.id}, ${t.region}, ${t.round}, ${t.slot}, ${t.team1},
            ${t.logo1}, ${t.team2}, ${t.logo2}, ${t.note})
          ON CONFLICT (id) DO NOTHING`;
      }
      await sql`
        CREATE TABLE IF NOT EXISTS performa (
          id SERIAL PRIMARY KEY,
          season TEXT NOT NULL DEFAULT '2026/2027',
          week INTEGER NOT NULL,
          position INTEGER,
          points INTEGER,
          played INTEGER,
          UNIQUE (season, week)
        )`;
      for (const r of SEED_PERFORMA) {
        await sql`
          INSERT INTO performa (week, position, points, played)
          VALUES (${r.week}, ${r.position}, ${r.points}, ${r.played})
          ON CONFLICT (season, week) DO NOTHING`;
      }
      await sql`
        CREATE TABLE IF NOT EXISTS feedback (
          id SERIAL PRIMARY KEY,
          kind TEXT NOT NULL DEFAULT 'komentar' CHECK (kind IN ('komentar','saran')),
          name TEXT NOT NULL,
          rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
          comment TEXT NOT NULL,
          device_id TEXT,
          ip_hash TEXT,
          approved BOOLEAN NOT NULL DEFAULT TRUE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )`;
      // Kiriman baru tidak menimpa komentar lama: setiap kiriman baris
      // baru. Indeks unik per perangkat lama dibuang; rating rata-rata
      // dihitung dari kiriman terakhir tiap perangkat (getFeedback).
      await sql`DROP INDEX IF EXISTS feedback_device_idx`;
      await sql`CREATE INDEX IF NOT EXISTS feedback_device_lookup_idx
        ON feedback (device_id, created_at DESC, id DESC)`;
      await sql`
        CREATE TABLE IF NOT EXISTS predictions (
          id SERIAL PRIMARY KEY,
          match_id INTEGER NOT NULL,
          device_id TEXT NOT NULL,
          name TEXT NOT NULL DEFAULT 'Bobotoh',
          persib_goals INTEGER NOT NULL CHECK (persib_goals BETWEEN 0 AND 15),
          opponent_goals INTEGER NOT NULL CHECK (opponent_goals BETWEEN 0 AND 15),
          created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
          UNIQUE (match_id, device_id)
        )`;
      await sql`
        INSERT INTO settings (key, value) VALUES ('schema_v', '8')
        ON CONFLICT (key) DO UPDATE SET value = '8'`;
    })().catch((error) => {
      schemaPromise = null;
      throw error;
    });
  }
  return schemaPromise;
}

// Penyimpanan memori untuk mode tanpa database.
function memoryStore() {
  if (!globalThis.__jadwalPersibMemory) {
    globalThis.__jadwalPersibMemory = {
      matches: SEED_MATCHES.map((m, i) => ({ id: i + 1, sort_order: i, scorers: SEED_SCORERS[`${m.match_date}|${m.opponent}`] || null, ...m })),
      standings: SEED_STANDINGS.map((s, i) => ({ id: i + 1, ...s })),
      people: SEED_PEOPLE.map((p, i) => ({ id: i + 1, season: '2026/2027', ...p })),
      stats: SEED_STATS.map((t, i) => ({ id: i + 1, season: '2026/2027', ...t })),
      bracket: SEED_BRACKET.map((t) => ({ season: '2026/2027', ...t })),
      performa: SEED_PERFORMA.map((r, i) => ({ id: i + 1, season: '2026/2027', ...r })),
      feedback: [],
      predictions: [],
      apkDownloads: [],
      nextMatchId: SEED_MATCHES.length + 1,
    };
  }
  return globalThis.__jadwalPersibMemory;
}

function normalizeMatch(row) {
  return {
    ...row,
    match_date: row.match_date
      ? String(row.match_date).slice(0, 10)
      : null,
  };
}
function normalizeStanding(row) {
  return {
    ...row,
    updated_at: row.updated_at ? String(row.updated_at).slice(0, 10) : null,
  };
}

// Penanda perubahan data untuk polling real time: satu query murah
// yang meng-hash isi semua tabel data. Klien (web/APK) memeriksa
// penanda ini berkala dan hanya mengambil data penuh bila berubah.
export async function getDataVersion() {
  if (!hasDatabase()) {
    const store = memoryStore();
    const text = JSON.stringify([
      store.matches, store.standings, store.people,
      store.stats, store.bracket, store.performa,
    ]);
    let hash = 0x811c9dc5;
    for (let i = 0; i < text.length; i++) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 0x01000193);
    }
    return "mem-" + (hash >>> 0).toString(16);
  }
  await ensureSchemaAndSeed();
  const sql = getSql();
  const rows = await sql`
    SELECT md5(
      (SELECT coalesce(string_agg(md5(m::text), '' ORDER BY m.id), '') FROM matches m) ||
      (SELECT coalesce(string_agg(md5(s::text), '' ORDER BY s.id), '') FROM standings s) ||
      (SELECT coalesce(string_agg(md5(p::text), '' ORDER BY p.id), '') FROM people p) ||
      (SELECT coalesce(string_agg(md5(t::text), '' ORDER BY t.id), '') FROM player_stats t) ||
      (SELECT coalesce(string_agg(md5(b::text), '' ORDER BY b.id), '') FROM bracket_ties b) ||
      (SELECT coalesce(string_agg(md5(f::text), '' ORDER BY f.id), '') FROM performa f)
    ) AS version`;
  return rows[0]?.version || null;
}

export async function getData() {
  if (!hasDatabase()) {
    const store = memoryStore();
    return {
      source: "memory",
      matches: store.matches.map(normalizeMatch),
      standings: store.standings.map(normalizeStanding),
      people: store.people,
      stats: store.stats,
      bracket: store.bracket,
      performa: store.performa,
    };
  }
  await ensureSchemaAndSeed();
  const sql = getSql();
  const [matches, standings, people, stats, bracket, performa] = await Promise.all([
    sql`
    SELECT id, season, competition, match_date::text AS match_date, kickoff,
      home_away, opponent, opponent_logo, venue, note, score_persib,
      score_opponent, status, sort_order, scorers
    FROM matches ORDER BY sort_order, id`,
    sql`
    SELECT id, season, competition, position, team, logo, played, won, drawn, lost,
      gf, ga, points, updated_at::text AS updated_at
    FROM standings ORDER BY competition, position`,
    sql`
    SELECT id, season, slug, name, role, position, number, sort_order
    FROM people ORDER BY sort_order, id`,
    sql`
    SELECT id, season, slug, goals_league, goals_acl, goals_shopee,
      assists_league, updated_at::text AS updated_at
    FROM player_stats ORDER BY id`,
    sql`
    SELECT id, season, region, round, slot, team1, logo1, team2, logo2,
      leg1_team1, leg1_team2, leg2_team1, leg2_team2, winner, note
    FROM bracket_ties ORDER BY region, round, slot`,
    sql`
    SELECT id, season, week, position, points, played
    FROM performa ORDER BY week`,
  ]);
  return {
    source: "database",
    matches: matches.map(normalizeMatch),
    standings: standings.map(normalizeStanding),
    people,
    stats: stats.map(normalizeStanding),
    bracket,
    performa,
  };
}

export async function updateMatch(id, fields) {
  const allowed = ["score_persib", "score_opponent", "status", "match_date", "kickoff", "venue", "note", "opponent"];
  const clean = {};
  for (const key of allowed) if (key in fields) clean[key] = fields[key];
  if (!hasDatabase()) {
    const store = memoryStore();
    const match = store.matches.find((m) => m.id === Number(id));
    if (!match) return null;
    Object.assign(match, clean);
    return normalizeMatch(match);
  }
  await ensureSchemaAndSeed();
  const sql = getSql();
  const current = await sql`
    SELECT id, season, competition, match_date::text AS match_date, kickoff,
      home_away, opponent, opponent_logo, venue, note, score_persib,
      score_opponent, status, sort_order
    FROM matches WHERE id = ${Number(id)}`;
  if (!current[0]) return null;
  const merged = { ...current[0], ...clean };
  const rows = await sql`
    UPDATE matches SET
      score_persib = ${merged.score_persib},
      score_opponent = ${merged.score_opponent},
      status = ${merged.status},
      match_date = ${merged.match_date},
      kickoff = ${merged.kickoff},
      venue = ${merged.venue},
      note = ${merged.note},
      opponent = ${merged.opponent}
    WHERE id = ${Number(id)}
    RETURNING id, competition, match_date::text AS match_date, kickoff,
      home_away, opponent, opponent_logo, venue, note, score_persib,
      score_opponent, status, sort_order`;
  return rows[0] ? normalizeMatch(rows[0]) : null;
}

export async function addMatch(fields) {
  if (!hasDatabase()) {
    const store = memoryStore();
    const match = {
      id: store.nextMatchId++,
      sort_order: store.matches.length,
      opponent_logo: null, venue: null, note: null,
      score_persib: null, score_opponent: null, status: "scheduled",
      ...fields,
    };
    store.matches.push(match);
    return normalizeMatch(match);
  }
  await ensureSchemaAndSeed();
  const sql = getSql();
  const [{ max }] = await sql`SELECT COALESCE(MAX(sort_order), -1)::int AS max FROM matches`;
  const rows = await sql`
    INSERT INTO matches (competition, match_date, kickoff, home_away,
      opponent, opponent_logo, venue, note, score_persib, score_opponent,
      status, sort_order)
    VALUES (${fields.competition}, ${fields.match_date || null},
      ${fields.kickoff || null}, ${fields.home_away}, ${fields.opponent},
      ${fields.opponent_logo || null}, ${fields.venue || null},
      ${fields.note || null}, ${fields.score_persib ?? null},
      ${fields.score_opponent ?? null}, ${fields.status || "scheduled"},
      ${max + 1})
    RETURNING id, competition, match_date::text AS match_date, kickoff,
      home_away, opponent, opponent_logo, venue, note, score_persib,
      score_opponent, status, sort_order`;
  return normalizeMatch(rows[0]);
}

export async function updateStanding(id, fields) {
  const allowed = ["position", "team", "played", "won", "drawn", "lost", "gf", "ga", "points", "updated_at"];
  const clean = {};
  for (const key of allowed) if (key in fields) clean[key] = fields[key];
  if (!hasDatabase()) {
    const store = memoryStore();
    const row = store.standings.find((s) => s.id === Number(id));
    if (!row) return null;
    Object.assign(row, clean);
    return normalizeStanding(row);
  }
  await ensureSchemaAndSeed();
  const sql = getSql();
  const current = await sql`
    SELECT id, season, competition, position, team, logo, played, won, drawn, lost,
      gf, ga, points, updated_at::text AS updated_at
    FROM standings WHERE id = ${Number(id)}`;
  if (!current[0]) return null;
  const merged = { ...current[0], ...clean };
  const rows = await sql`
    UPDATE standings SET
      position = ${merged.position},
      team = ${merged.team},
      played = ${merged.played},
      won = ${merged.won},
      drawn = ${merged.drawn},
      lost = ${merged.lost},
      gf = ${merged.gf},
      ga = ${merged.ga},
      points = ${merged.points},
      updated_at = ${merged.updated_at}
    WHERE id = ${Number(id)}
    RETURNING id, competition, position, team, logo, played, won, drawn,
      lost, gf, ga, points, updated_at::text AS updated_at`;
  return rows[0] ? normalizeStanding(rows[0]) : null;
}

// Update statistik pemain (gol/assist) oleh admin/asisten.
export async function updateStat(slug, fields) {
  const allowed = ["goals_league", "goals_acl", "goals_shopee", "assists_league", "updated_at"];
  const clean = {};
  for (const key of allowed) if (key in fields) clean[key] = fields[key];
  if (!hasDatabase()) {
    const store = memoryStore();
    let row = store.stats.find((t) => t.slug === slug);
    if (!row) { row = { id: store.stats.length + 1, slug, goals_league: 0, goals_acl: 0, goals_shopee: 0, assists_league: 0 }; store.stats.push(row); }
    Object.assign(row, clean);
    return row;
  }
  await ensureSchemaAndSeed();
  const sql = getSql();
  const current = await sql`SELECT * FROM player_stats WHERE slug = ${slug}`;
  const merged = { goals_league: 0, goals_acl: 0, goals_shopee: 0, assists_league: 0, updated_at: null, ...(current[0] || {}), ...clean };
  const rows = await sql`
    INSERT INTO player_stats (slug, goals_league, goals_acl, goals_shopee, assists_league, updated_at)
    VALUES (${slug}, ${merged.goals_league}, ${merged.goals_acl}, ${merged.goals_shopee}, ${merged.assists_league}, ${merged.updated_at})
    ON CONFLICT (season, slug) DO UPDATE SET
      goals_league = EXCLUDED.goals_league, goals_acl = EXCLUDED.goals_acl,
      goals_shopee = EXCLUDED.goals_shopee, assists_league = EXCLUDED.assists_league,
      updated_at = EXCLUDED.updated_at
    RETURNING id, season, slug, goals_league, goals_acl, goals_shopee, assists_league, updated_at::text AS updated_at`;
  return rows[0];
}

// Update satu pasangan bagan ACL Two (skor leg, pemenang, pengisi babak
// berikutnya) oleh admin/asisten. Contoh: {"action":"updateBracket",
// "id":"timur-16-3","leg1_team1":1,"leg1_team2":2}
export async function updateBracket(id, fields) {
  const allowed = ["team1", "logo1", "team2", "logo2", "leg1_team1",
    "leg1_team2", "leg2_team1", "leg2_team2", "winner", "note"];
  const clean = {};
  for (const key of allowed) if (key in fields) clean[key] = fields[key];
  if (!hasDatabase()) {
    const store = memoryStore();
    const row = store.bracket.find((t) => t.id === String(id));
    if (!row) return null;
    Object.assign(row, clean);
    return row;
  }
  await ensureSchemaAndSeed();
  const sql = getSql();
  const current = await sql`SELECT * FROM bracket_ties WHERE id = ${String(id)}`;
  if (!current[0]) return null;
  const m = { ...current[0], ...clean };
  const rows = await sql`
    UPDATE bracket_ties SET team1 = ${m.team1}, logo1 = ${m.logo1},
      team2 = ${m.team2}, logo2 = ${m.logo2},
      leg1_team1 = ${m.leg1_team1}, leg1_team2 = ${m.leg1_team2},
      leg2_team1 = ${m.leg2_team1}, leg2_team2 = ${m.leg2_team2},
      winner = ${m.winner}, note = ${m.note}
    WHERE id = ${String(id)}
    RETURNING *`;
  return rows[0];
}

// Isi/perbarui posisi klasemen Persib satu pekan (grafik Performa).
// Contoh: {"action":"updatePerforma","week":18,"position":3,"points":33,"played":17}
export async function updatePerforma(week, fields) {
  const allowed = ["position", "points", "played"];
  const clean = {};
  for (const key of allowed) if (key in fields) clean[key] = fields[key];
  if (!hasDatabase()) {
    const store = memoryStore();
    let row = store.performa.find((r) => r.week === Number(week));
    if (!row) { row = { id: store.performa.length + 1, season: "2026/2027", week: Number(week), position: null, points: null, played: null }; store.performa.push(row); }
    Object.assign(row, clean);
    return row;
  }
  await ensureSchemaAndSeed();
  const sql = getSql();
  const current = await sql`SELECT * FROM performa WHERE week = ${Number(week)}`;
  const m = { position: null, points: null, played: null, ...(current[0] || {}), ...clean };
  const rows = await sql`
    INSERT INTO performa (week, position, points, played)
    VALUES (${Number(week)}, ${m.position}, ${m.points}, ${m.played})
    ON CONFLICT (season, week) DO UPDATE SET
      position = EXCLUDED.position, points = EXCLUDED.points, played = EXCLUDED.played
    RETURNING id, season, week, position, points, played`;
  return rows[0];
}

// Saran, komentar, dan rating aplikasi dari pengguna.
// Setiap kiriman tersimpan sebagai baris baru, jadi komentar lama
// tidak pernah tertimpa/hilang. Rata-rata rating dihitung dari
// kiriman terakhir tiap perangkat saja (rating boleh diperbarui
// tanpa menggandakan hitungan); kiriman tanpa device_id dihitung
// masing-masing.
export async function getFeedback() {
  if (!hasDatabase()) {
    const rows = memoryStore().feedback.filter((f) => f.approved !== false);
    const latestByDevice = new Map();
    for (const f of rows) {
      const key = f.device_id || `row-${f.id}`;
      const prev = latestByDevice.get(key);
      if (!prev || f.id > prev.id) latestByDevice.set(key, f);
    }
    const latest = [...latestByDevice.values()];
    const count = latest.length;
    const average = count ? latest.reduce((a, f) => a + f.rating, 0) / count : 0;
    return { average, count, comments: [...rows].reverse().slice(0, 50).map(({ id, kind, name, rating, comment, created_at }) => ({ id, kind, name, rating, comment, created_at })) };
  }
  await ensureSchemaAndSeed();
  const sql = getSql();
  const [agg, comments] = await Promise.all([
    sql`SELECT COALESCE(AVG(rating), 0)::float AS average, COUNT(*)::int AS count
        FROM (
          SELECT DISTINCT ON (COALESCE(device_id, 'row-' || id::text)) rating
          FROM feedback WHERE approved
          ORDER BY COALESCE(device_id, 'row-' || id::text),
            created_at DESC, id DESC
        ) AS latest_per_device`,
    sql`SELECT id, kind, name, rating, comment, created_at
        FROM feedback WHERE approved ORDER BY created_at DESC, id DESC LIMIT 50`,
  ]);
  return { average: agg[0]?.average || 0, count: agg[0]?.count || 0, comments };
}

export async function addFeedback({ kind, name, rating, comment, device_id, ip_hash }) {
  if (!hasDatabase()) {
    const store = memoryStore();
    const row = {
      id: store.feedback.reduce((max, f) => Math.max(max, f.id), 0) + 1,
      kind, name, rating, comment, device_id, approved: true,
      created_at: new Date().toISOString(),
    };
    store.feedback.push(row);
    return { id: row.id, kind: row.kind, name: row.name, rating: row.rating, comment: row.comment };
  }
  await ensureSchemaAndSeed();
  const sql = getSql();
  const rows = await sql`
    INSERT INTO feedback (kind, name, rating, comment, device_id, ip_hash)
    VALUES (${kind}, ${name}, ${rating}, ${comment}, ${device_id || null}, ${ip_hash})
    RETURNING id, kind, name, rating, comment, created_at`;
  return rows[0];
}

// Moderasi: sembunyikan komentar spam dari API admin.
export async function deleteFeedback(id) {
  if (!hasDatabase()) {
    const row = memoryStore().feedback.find((f) => f.id === Number(id));
    if (!row) return null;
    row.approved = false;
    return row;
  }
  await ensureSchemaAndSeed();
  const sql = getSql();
  const rows = await sql`
    UPDATE feedback SET approved = FALSE WHERE id = ${Number(id)}
    RETURNING id, name, approved`;
  return rows[0] || null;
}

// Moderasi: daftar semua komentar termasuk yang tersembunyi (API admin saja).
export async function listFeedback() {
  if (!hasDatabase()) {
    return memoryStore().feedback.map(({ id, kind, name, rating, comment, approved, created_at }) => ({ id, kind, name, rating, comment, approved, created_at }));
  }
  await ensureSchemaAndSeed();
  const sql = getSql();
  return sql`SELECT id, kind, name, rating, comment, approved, created_at
             FROM feedback ORDER BY id`;
}

// Moderasi: ubah isi komentar (mis. atas permintaan pemilik aplikasi).
export async function updateFeedback(id, { name, rating, comment }) {
  if (!hasDatabase()) {
    const row = memoryStore().feedback.find((f) => f.id === Number(id));
    if (!row) return null;
    if (name !== undefined) row.name = name;
    if (rating !== undefined) row.rating = rating;
    if (comment !== undefined) row.comment = comment;
    return row;
  }
  await ensureSchemaAndSeed();
  const sql = getSql();
  const rows = await sql`
    UPDATE feedback SET
      name = COALESCE(${name ?? null}, name),
      rating = COALESCE(${rating ?? null}, rating),
      comment = COALESCE(${comment ?? null}, comment)
    WHERE id = ${Number(id)}
    RETURNING id, kind, name, rating, comment, approved, created_at`;
  return rows[0] || null;
}

// Moderasi: pulihkan komentar yang tersembunyi.
export async function restoreFeedback(id) {
  if (!hasDatabase()) {
    const row = memoryStore().feedback.find((f) => f.id === Number(id));
    if (!row) return null;
    row.approved = true;
    return row;
  }
  await ensureSchemaAndSeed();
  const sql = getSql();
  const rows = await sql`
    UPDATE feedback SET approved = TRUE WHERE id = ${Number(id)}
    RETURNING id, name, approved`;
  return rows[0] || null;
}


// ---------- Pencatat unduhan APK (agregat saja) ----------
// Hanya mencatat waktu dan sumber unduhan (web / app-update / direct).
// Tidak ada IP, nama, atau identitas pengunduh yang disimpan.
// Tabel dibuat di luar ensureSchemaAndSeed karena skema lama memakai
// jalan pintas schema_v; CREATE TABLE IF NOT EXISTS di sini idempoten.
async function ensureDownloadTable(sql) {
  await sql`
    CREATE TABLE IF NOT EXISTS apk_downloads (
      id SERIAL PRIMARY KEY,
      source TEXT NOT NULL DEFAULT 'web'
        CHECK (source IN ('web','app-update','direct')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`;
  await sql`CREATE INDEX IF NOT EXISTS apk_downloads_created_idx
    ON apk_downloads (created_at DESC)`;
}

export async function recordApkDownload(source) {
  const src = ["web", "app-update", "direct"].includes(source) ? source : "direct";
  if (!hasDatabase()) {
    memoryStore().apkDownloads.push({ source: src, created_at: new Date().toISOString() });
    return;
  }
  const sql = getSql();
  await ensureDownloadTable(sql);
  await sql`INSERT INTO apk_downloads (source) VALUES (${src})`;
}

export async function getApkDownloadStats() {
  if (!hasDatabase()) {
    const rows = memoryStore().apkDownloads;
    const dayOf = (iso) => new Date(iso).toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
    const today = dayOf(new Date().toISOString());
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const key = dayOf(d.toISOString());
      days.push({ date: key, count: rows.filter((r) => dayOf(r.created_at) === key).length });
    }
    return {
      total: rows.length,
      today: rows.filter((r) => dayOf(r.created_at) === today).length,
      last7Days: days,
      bySource: {
        web: rows.filter((r) => r.source === "web").length,
        "app-update": rows.filter((r) => r.source === "app-update").length,
        direct: rows.filter((r) => r.source === "direct").length,
      },
      lastAt: rows.length ? rows[rows.length - 1].created_at : null,
    };
  }
  const sql = getSql();
  await ensureDownloadTable(sql);
  const [totals, bySource, last7, last] = await Promise.all([
    sql`
      SELECT count(*)::int AS total,
        count(*) FILTER (
          WHERE (created_at AT TIME ZONE 'Asia/Jakarta')::date
              = (now() AT TIME ZONE 'Asia/Jakarta')::date
        )::int AS today
      FROM apk_downloads`,
    sql`
      SELECT source, count(*)::int AS count
      FROM apk_downloads GROUP BY source`,
    sql`
      SELECT d::date::text AS date, count(a.id)::int AS count
      FROM generate_series(
        (now() AT TIME ZONE 'Asia/Jakarta')::date - 6,
        (now() AT TIME ZONE 'Asia/Jakarta')::date,
        interval '1 day'
      ) AS d
      LEFT JOIN apk_downloads a
        ON (a.created_at AT TIME ZONE 'Asia/Jakarta')::date = d::date
      GROUP BY d ORDER BY d`,
    sql`SELECT max(created_at)::text AS last_at FROM apk_downloads`,
  ]);
  const sources = { web: 0, "app-update": 0, direct: 0 };
  for (const row of bySource) sources[row.source] = row.count;
  return {
    total: totals[0]?.total || 0,
    today: totals[0]?.today || 0,
    last7Days: last7.map((r) => ({ date: r.date, count: r.count })),
    bySource: sources,
    lastAt: last[0]?.last_at || null,
  };
}


// Prediksi skor laga berikutnya: satu prediksi per perangkat per laga,
// boleh diubah sebelum kickoff. Papan peringkat menghitung tebakan
// skor tepat (exact) dari laga yang sudah selesai.
export async function getPredictions(matchId, deviceId) {
  if (!hasDatabase()) {
    const store = memoryStore();
    const rows = store.predictions.filter((r) => r.match_id === Number(matchId));
    const mine = rows.find((r) => r.device_id === deviceId) || null;
    return { mine, total: rows.length, leaderboard: [] };
  }
  await ensureSchemaAndSeed();
  const sql = getSql();
  const [mineRows, totalRows, board] = await Promise.all([
    deviceId
      ? sql`SELECT name, persib_goals, opponent_goals FROM predictions
            WHERE match_id = ${Number(matchId)} AND device_id = ${deviceId} LIMIT 1`
      : Promise.resolve([]),
    sql`SELECT COUNT(*)::int AS total FROM predictions WHERE match_id = ${Number(matchId)}`,
    sql`SELECT 'Bobotoh #' || upper(substr(md5(p.device_id), 1, 4)) AS name,
               COUNT(*) FILTER (WHERE m.status = 'finished'
                 AND p.persib_goals = m.score_persib
                 AND p.opponent_goals = m.score_opponent)::int AS exact,
               COUNT(*) FILTER (WHERE m.status = 'finished')::int AS played
        FROM predictions p JOIN matches m ON m.id = p.match_id
        GROUP BY p.device_id
        HAVING COUNT(*) FILTER (WHERE m.status = 'finished') > 0
        ORDER BY exact DESC, played ASC LIMIT 5`,
  ]);
  return { mine: mineRows[0] || null, total: totalRows[0]?.total || 0, leaderboard: board };
}

export async function savePrediction({ match_id, device_id, name, persib_goals, opponent_goals }) {
  if (!hasDatabase()) {
    const store = memoryStore();
    const existing = store.predictions.find((r) => r.match_id === Number(match_id) && r.device_id === device_id);
    if (existing) Object.assign(existing, { name, persib_goals, opponent_goals });
    else store.predictions.push({ match_id: Number(match_id), device_id, name, persib_goals, opponent_goals });
    return getPredictions(match_id, device_id);
  }
  await ensureSchemaAndSeed();
  const sql = getSql();
  await sql`
    INSERT INTO predictions (match_id, device_id, name, persib_goals, opponent_goals)
    VALUES (${Number(match_id)}, ${device_id}, ${name}, ${persib_goals}, ${opponent_goals})
    ON CONFLICT (match_id, device_id) DO UPDATE
      SET name = EXCLUDED.name, persib_goals = EXCLUDED.persib_goals,
          opponent_goals = EXCLUDED.opponent_goals, updated_at = now()`;
  return getPredictions(match_id, device_id);
}
