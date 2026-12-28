// Data awal terverifikasi per 28 Desember 2026.
// Skor/klasemen TIDAK dikarang: hanya hasil yang diketahui yang diisi.
// competition: 'super-league' | 'acl-two' | 'shopee-cup'
// home_away: 'HOME' | 'AWAY' (ditulis lengkap di tampilan)
// match_date: 'YYYY-MM-DD' atau null bila belum ditentukan.
// kickoff: 'HH.MM' WIB atau null.
// score_persib/score_opponent: null bila belum main.

export const COMPETITIONS = {
  "super-league": "Super League",
  "acl-two": "ACL Two",
  "shopee-cup": "Shopee Cup",
};

const GBLA = "Stadion Gelora Bandung Lautan Api (GBLA)";

export const SEED_MATCHES = [
  // ---- Super League putaran pertama (sudah dimainkan) ----
  // Sumber: arsip hasil memersib.id (merujuk laporan I.League), cocok
  // dengan klasemen: 16 laga, 9 menang, 3 seri, 4 kalah, gol 32-19.
  { competition: "super-league", match_date: "2026-09-06", kickoff: null, home_away: "HOME", opponent: "PSM Makassar", opponent_logo: "psm", venue: GBLA, note: "Pekan 1", score_persib: 3, score_opponent: 1, status: "finished" },
  { competition: "super-league", match_date: "2026-09-12", kickoff: null, home_away: "AWAY", opponent: "Persija Jakarta", opponent_logo: "persija", venue: null, note: "Pekan 2", score_persib: 1, score_opponent: 2, status: "finished" },
  { competition: "super-league", match_date: "2026-09-20", kickoff: null, home_away: "AWAY", opponent: "Persijap Jepara", opponent_logo: "persijap", venue: "Stadion Gelora Bumi Kartini", note: "Pekan 3", score_persib: 2, score_opponent: 1, status: "finished" },
  { competition: "super-league", match_date: "2026-10-11", kickoff: null, home_away: "HOME", opponent: "Dewa United", opponent_logo: "dewa", venue: GBLA, note: null, score_persib: 2, score_opponent: 2, status: "finished" },
  { competition: "super-league", match_date: "2026-10-18", kickoff: null, home_away: "HOME", opponent: "Persik Kediri", opponent_logo: "persik", venue: GBLA, note: null, score_persib: 1, score_opponent: 0, status: "finished" },
  { competition: "super-league", match_date: "2026-10-22", kickoff: null, home_away: "AWAY", opponent: "Madura United", opponent_logo: "madura", venue: null, note: null, score_persib: 0, score_opponent: 1, status: "finished" },
  { competition: "super-league", match_date: "2026-10-25", kickoff: null, home_away: "AWAY", opponent: "Garudayaksa FC", opponent_logo: "garudayaksa", venue: null, note: null, score_persib: 2, score_opponent: 1, status: "finished" },
  { competition: "super-league", match_date: "2026-11-01", kickoff: null, home_away: "HOME", opponent: "Isenmulang Kalteng FC", opponent_logo: "isenmulang", venue: GBLA, note: "Pekan 8", score_persib: 4, score_opponent: 0, status: "finished" },
  { competition: "super-league", match_date: "2026-11-08", kickoff: null, home_away: "AWAY", opponent: "Java United", opponent_logo: "java", venue: null, note: "Pekan 9", score_persib: 1, score_opponent: 2, status: "finished" },
  { competition: "super-league", match_date: "2026-11-22", kickoff: null, home_away: "HOME", opponent: "Bali United", opponent_logo: "bali", venue: GBLA, note: "Pekan 10", score_persib: 2, score_opponent: 1, status: "finished" },
  { competition: "super-league", match_date: "2026-11-29", kickoff: null, home_away: "AWAY", opponent: "Persita Tangerang", opponent_logo: "persita", venue: null, note: "Pekan 11", score_persib: 1, score_opponent: 2, status: "finished" },
  { competition: "super-league", match_date: "2026-12-06", kickoff: null, home_away: "AWAY", opponent: "Persebaya Surabaya", opponent_logo: "persebaya", venue: "Stadion Gelora Bung Tomo", note: "Pekan 12", score_persib: 3, score_opponent: 1, status: "finished" },
  { competition: "super-league", match_date: "2026-12-14", kickoff: null, home_away: "HOME", opponent: "PSS Sleman", opponent_logo: "pss", venue: GBLA, note: "Pekan 14", score_persib: 4, score_opponent: 2, status: "finished" },
  // Pekan 13 vs Borneo FC ditunda ke 14 Januari 2027 (di bawah).

  { competition: "super-league", match_date: "2026-12-20", kickoff: null, home_away: "AWAY", opponent: "Arema FC", opponent_logo: "arema", venue: "Stadion Kanjuruhan", note: "Pekan 15", score_persib: 6, score_opponent: 3, status: "finished" },
  { competition: "super-league", match_date: "2026-12-23", kickoff: null, home_away: "HOME", opponent: "Bhayangkara FC", opponent_logo: "bhayangkara", venue: GBLA, note: "Pekan 16", score_persib: 0, score_opponent: 0, status: "finished" },
  { competition: "super-league", match_date: "2026-12-27", kickoff: null, home_away: "HOME", opponent: "PSIM Yogyakarta", opponent_logo: "psim", venue: GBLA, note: "Pekan 17", score_persib: 0, score_opponent: 0, status: "finished" },
  // ---- Super League: sisa jadwal ----
  { competition: "super-league", match_date: "2027-01-14", kickoff: "15.30", home_away: "HOME", opponent: "Borneo FC", opponent_logo: "borneo", venue: GBLA, note: "Laga tunda", score_persib: null, score_opponent: null, status: "scheduled" },
  { competition: "super-league", match_date: "2027-01-18", kickoff: "15.30", home_away: "AWAY", opponent: "Dewa United", opponent_logo: "dewa", venue: "Banten International Stadium", note: null, score_persib: null, score_opponent: null, status: "scheduled" },
  { competition: "super-league", match_date: "2027-01-23", kickoff: "19.00", home_away: "HOME", opponent: "Madura United", opponent_logo: "madura", venue: GBLA, note: null, score_persib: null, score_opponent: null, status: "scheduled" },
  { competition: "super-league", match_date: "2027-01-30", kickoff: "15.30", home_away: "AWAY", opponent: "Isenmulang Kalteng FC", opponent_logo: "isenmulang", venue: "Stadion Tuah Pahoe", note: null, score_persib: null, score_opponent: null, status: "scheduled" },
  { competition: "super-league", match_date: "2027-02-03", kickoff: "19.00", home_away: "HOME", opponent: "Persijap Jepara", opponent_logo: "persijap", venue: GBLA, note: null, score_persib: null, score_opponent: null, status: "scheduled" },
  { competition: "super-league", match_date: "2027-02-07", kickoff: "15.30", home_away: "AWAY", opponent: "PSIM Yogyakarta", opponent_logo: "psim", venue: "Stadion Sultan Agung", note: null, score_persib: null, score_opponent: null, status: "scheduled" },
  { competition: "super-league", match_date: "2027-02-21", kickoff: "20.30", home_away: "HOME", opponent: "Java United", opponent_logo: "java", venue: GBLA, note: null, score_persib: null, score_opponent: null, status: "scheduled" },
  { competition: "super-league", match_date: "2027-02-28", kickoff: "20.30", home_away: "AWAY", opponent: "PSS Sleman", opponent_logo: "pss", venue: "Stadion Maguwoharjo", note: null, score_persib: null, score_opponent: null, status: "scheduled" },
  { competition: "super-league", match_date: "2027-03-21", kickoff: "19.00", home_away: "HOME", opponent: "Arema FC", opponent_logo: "arema", venue: GBLA, note: null, score_persib: null, score_opponent: null, status: "scheduled" },
  { competition: "super-league", match_date: "2027-04-03", kickoff: "19.00", home_away: "AWAY", opponent: "Bali United", opponent_logo: "bali", venue: "Stadion I Wayan Dipta", note: null, score_persib: null, score_opponent: null, status: "scheduled" },
  { competition: "super-league", match_date: "2027-04-11", kickoff: "15.30", home_away: "HOME", opponent: "Persija Jakarta", opponent_logo: "persija", venue: GBLA, note: null, score_persib: null, score_opponent: null, status: "scheduled" },
  { competition: "super-league", match_date: "2027-04-18", kickoff: "19.00", home_away: "AWAY", opponent: "Borneo FC", opponent_logo: "borneo", venue: "Stadion Segiri", note: null, score_persib: null, score_opponent: null, status: "scheduled" },
  { competition: "super-league", match_date: "2027-04-24", kickoff: "19.00", home_away: "HOME", opponent: "Garudayaksa FC", opponent_logo: "garudayaksa", venue: GBLA, note: null, score_persib: null, score_opponent: null, status: "scheduled" },
  { competition: "super-league", match_date: "2027-05-03", kickoff: "19.00", home_away: "AWAY", opponent: "PSM Makassar", opponent_logo: "psm", venue: "Stadion Gelora BJ Habibie", note: null, score_persib: null, score_opponent: null, status: "scheduled" },
  { competition: "super-league", match_date: "2027-05-08", kickoff: "15.30", home_away: "HOME", opponent: "Persebaya Surabaya", opponent_logo: "persebaya", venue: GBLA, note: null, score_persib: null, score_opponent: null, status: "scheduled" },
  { competition: "super-league", match_date: "2027-05-12", kickoff: "19.00", home_away: "AWAY", opponent: "Persik Kediri", opponent_logo: "persik", venue: "Stadion Brawijaya", note: null, score_persib: null, score_opponent: null, status: "scheduled" },
  { competition: "super-league", match_date: "2027-05-23", kickoff: "19.00", home_away: "AWAY", opponent: "Bhayangkara FC", opponent_logo: "bhayangkara", venue: "Stadion PKOR Sumpah Pemuda", note: null, score_persib: null, score_opponent: null, status: "scheduled" },
  { competition: "super-league", match_date: null, kickoff: null, home_away: "HOME", opponent: "Persita Tangerang", opponent_logo: "persita", venue: GBLA, note: "Tanggal belum ditentukan", score_persib: null, score_opponent: null, status: "scheduled" },

  // ---- ACL Two: 16 besar ----
  { competition: "acl-two", match_date: "2027-02-11", kickoff: "19.15", home_away: "AWAY", opponent: "BG Pathum United", opponent_logo: "bgpathum", venue: "Pathum Thani Stadium", note: "16 besar, leg pertama", score_persib: null, score_opponent: null, status: "scheduled" },
  { competition: "acl-two", match_date: "2027-02-18", kickoff: "20.45", home_away: "HOME", opponent: "BG Pathum United", opponent_logo: "bgpathum", venue: GBLA, note: "16 besar, leg kedua", score_persib: null, score_opponent: null, status: "scheduled" },
  { competition: "acl-two", match_date: null, kickoff: null, home_away: "HOME", opponent: "Pemenang Phnom Penh Crown / Machida Zelvia", opponent_logo: null, venue: null, note: "Bila lolos: perempat final, Maret 2027", score_persib: null, score_opponent: null, status: "scheduled" },
  { competition: "acl-two", match_date: null, kickoff: null, home_away: "HOME", opponent: "Semifinal Wilayah Timur", opponent_logo: null, venue: null, note: "Bila lolos: semifinal 7 dan 14 April 2027; final 15 Mei 2027", score_persib: null, score_opponent: null, status: "scheduled" },

  // ---- Shopee Cup Grup B: sudah main ----
  { competition: "shopee-cup", match_date: "2026-10-08", kickoff: null, home_away: "AWAY", opponent: "Port FC", opponent_logo: "port", venue: null, note: "Grup B", score_persib: 3, score_opponent: 1, status: "finished" },
  { competition: "shopee-cup", match_date: "2026-11-19", kickoff: null, home_away: "HOME", opponent: "Shan United", opponent_logo: "shan", venue: GBLA, note: "Grup B", score_persib: 6, score_opponent: 0, status: "finished" },
  { competition: "shopee-cup", match_date: "2026-12-10", kickoff: null, home_away: "AWAY", opponent: "Lion City Sailors", opponent_logo: "lioncity", venue: null, note: "Grup B", score_persib: 0, score_opponent: 3, status: "finished" },
  { competition: "shopee-cup", match_date: "2026-12-17", kickoff: null, home_away: "HOME", opponent: "Johor Darul Ta'zim", opponent_logo: "jdt", venue: GBLA, note: "Grup B", score_persib: 0, score_opponent: 0, status: "finished" },
  // ---- Shopee Cup Grup B: sisa ----
  { competition: "shopee-cup", match_date: "2027-02-25", kickoff: "19.00", home_away: "AWAY", opponent: "PKR Svay Rieng", opponent_logo: "svayrieng", venue: "Morodok Techo National Stadium", note: "Grup B", score_persib: null, score_opponent: null, status: "scheduled" },
  { competition: "shopee-cup", match_date: "2027-03-04", kickoff: "19.00", home_away: "HOME", opponent: "Cong An Ha Noi", opponent_logo: "cahn", venue: GBLA, note: "Grup B", score_persib: null, score_opponent: null, status: "scheduled" },
  { competition: "shopee-cup", match_date: null, kickoff: null, home_away: "HOME", opponent: "Perempat final Shopee Cup", opponent_logo: null, venue: null, note: "Bila lolos: perempat final 19–20 Mei 2027; semifinal 27 Mei dan 3 Juni 2027; final 17 dan 30 Juni 2027", score_persib: null, score_opponent: null, status: "scheduled" },
];

// Klasemen Super League per 28 Desember 2026 pagi, sebelum laga hari itu
// (Arema vs Persita 15.30 dan Borneo vs Madura 19.00). Sumber: tabel
// I.League yang diperiksa 28 Desember 2026. Java United dan Isenmulang
// Kalteng tercatat pengurangan 2 poin pada tabel resmi; poin di bawah
// sudah poin resmi setelah pengurangan.
export const SEED_STANDINGS_SUPER_LEAGUE = [
  [1, "Dewa United", "dewa", 17, 11, 4, 2, 37, 16, 37],
  [2, "Persija Jakarta", "persija", 17, 11, 3, 3, 35, 14, 36],
  [3, "Persita Tangerang", "persita", 16, 9, 5, 2, 31, 19, 32],
  [4, "Persib Bandung", "persib", 16, 9, 3, 4, 32, 19, 30],
  [5, "Bali United", "bali", 17, 9, 3, 5, 40, 20, 30],
  [6, "Bhayangkara FC", "bhayangkara", 17, 6, 9, 2, 19, 16, 27],
  [7, "Madura United", "madura", 16, 7, 4, 5, 22, 17, 25],
  [8, "Borneo FC", "borneo", 15, 7, 2, 6, 20, 16, 23],
  [9, "Persik Kediri", "persik", 17, 7, 2, 8, 26, 27, 23],
  [10, "PSM Makassar", "psm", 17, 5, 7, 5, 21, 26, 22],
  [11, "Java United", "java", 17, 6, 6, 5, 25, 25, 22],
  [12, "Isenmulang Kalteng FC", "isenmulang", 17, 6, 4, 7, 16, 26, 20],
  [13, "PSIM Yogyakarta", "psim", 17, 5, 4, 8, 19, 23, 19],
  [14, "Arema FC", "arema", 16, 5, 3, 8, 28, 37, 18],
  [15, "Garudayaksa FC", "garudayaksa", 17, 5, 2, 10, 18, 37, 17],
  [16, "Persebaya Surabaya", "persebaya", 17, 3, 5, 9, 12, 24, 14],
  [17, "PSS Sleman", "pss", 17, 3, 4, 10, 27, 38, 13],
  [18, "Persijap Jepara", "persijap", 17, 0, 2, 15, 12, 40, 2],
].map(([position, team, logo, played, won, drawn, lost, gf, ga, points]) => ({
  competition: "super-league", position, team, logo, played, won, drawn, lost, gf, ga, points,
  updated_at: "2026-12-28",
}));

// Klasemen Grup B Shopee Cup setelah matchday 4, 17 Desember 2026.
// Sumber: ASEAN United FC (kalender dan hasil resmi).
export const SEED_STANDINGS_SHOPEE_CUP = [
  [1, "Johor Darul Ta'zim", "jdt", 4, 3, 1, 0, 14, 1, 10],
  [2, "Persib Bandung", "persib", 4, 2, 1, 1, 9, 4, 7],
  [3, "PKR Svay Rieng", "svayrieng", 4, 1, 2, 1, 7, 10, 5],
  [4, "Lion City Sailors", "lioncity", 3, 1, 1, 1, 5, 3, 4],
  [5, "Cong An Ha Noi", "cahn", 3, 1, 1, 1, 3, 4, 4],
  [6, "Port FC", "port", 3, 1, 0, 2, 5, 8, 3],
  [7, "Shan United", "shan", 3, 0, 0, 3, 1, 14, 0],
].map(([position, team, logo, played, won, drawn, lost, gf, ga, points]) => ({
  competition: "shopee-cup", position, team, logo, played, won, drawn, lost, gf, ga, points,
  updated_at: "2026-12-17",
}));

export const SEED_STANDINGS = [...SEED_STANDINGS_SUPER_LEAGUE, ...SEED_STANDINGS_SHOPEE_CUP];
