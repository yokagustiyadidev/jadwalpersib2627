import { neon } from "@neondatabase/serverless";
import { SEED_MATCHES, SEED_STANDINGS } from "./seed.js";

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
      matches: SEED_MATCHES.map((m, i) => ({ id: i + 1, sort_order: i, ...m })),
      standings: SEED_STANDINGS.map((s, i) => ({ id: i + 1, ...s })),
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

export async function getData() {
  if (!hasDatabase()) {
    const store = memoryStore();
    return {
      source: "memory",
      matches: store.matches.map(normalizeMatch),
      standings: store.standings.map(normalizeStanding),
    };
  }
  await ensureSchemaAndSeed();
  const sql = getSql();
  const matches = await sql`
    SELECT id, season, competition, match_date::text AS match_date, kickoff,
      home_away, opponent, opponent_logo, venue, note, score_persib,
      score_opponent, status, sort_order
    FROM matches ORDER BY sort_order, id`;
  const standings = await sql`
    SELECT id, season, competition, position, team, logo, played, won, drawn, lost,
      gf, ga, points, updated_at::text AS updated_at
    FROM standings ORDER BY competition, position`;
  return {
    source: "database",
    matches: matches.map(normalizeMatch),
    standings: standings.map(normalizeStanding),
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
