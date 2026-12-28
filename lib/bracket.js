// Bagan babak gugur ACL Two 2026/2027 (hasil undian AFC 17 Desember 2026).
// Baris ini di-seed ke tabel bracket_ties; skor leg, nama pemenang, dan
// pengisi babak berikutnya diubah lewat API admin (action updateBracket)
// tanpa mengubah kode. team/logo kosong = kolom pemenang yang belum terisi.
const tie = (id, region, round, slot, team1, logo1, team2, logo2, note = null) => ({
  id, region, round, slot, team1, logo1, team2, logo2,
  leg1_team1: null, leg1_team2: null, leg2_team1: null, leg2_team2: null,
  winner: null, note,
});

export const SEED_BRACKET = [
  // Wilayah Barat — 16 besar
  tie("barat-16-1", "barat", "16-besar", 1, "Kuwait SC", "kuwait", "Al Shorta", "shorta"),
  tie("barat-16-2", "barat", "16-besar", 2, "Al Rayyan", "rayyan", "Al Jazira", "jazira"),
  tie("barat-16-3", "barat", "16-besar", 3, "FC Arkadag", "arkadag", "Al Taawoun", "taawoun"),
  tie("barat-16-4", "barat", "16-besar", 4, "Al Hussein", "hussein", "Al Wahda", "wahda"),
  // Wilayah Barat — perempat final & semifinal
  tie("barat-8-1", "barat", "perempat-final", 1, null, null, null, null),
  tie("barat-8-2", "barat", "perempat-final", 2, null, null, null, null),
  tie("barat-4-1", "barat", "semifinal", 1, null, null, null, null),
  // Wilayah Timur — 16 besar
  tie("timur-16-1", "timur", "16-besar", 1, "Shanghai Shenhua", "shenhua", "Lion City Sailors", "lioncity"),
  tie("timur-16-2", "timur", "16-besar", 2, "FC Seoul", "fcseoul", "Gangwon FC", "gangwon"),
  tie("timur-16-3", "timur", "16-besar", 3, "BG Pathum United", "bgpathum", "Persib Bandung", "persib",
    "Leg 1: 11 Feb 2027, Pathum Thani · Leg 2: 18 Feb 2027, GBLA"),
  tie("timur-16-4", "timur", "16-besar", 4, "Phnom Penh Crown", "ppc", "FC Machida Zelvia", "machida"),
  // Wilayah Timur — perempat final & semifinal
  tie("timur-8-1", "timur", "perempat-final", 1, null, null, null, null),
  tie("timur-8-2", "timur", "perempat-final", 2, null, null, null, null),
  tie("timur-4-1", "timur", "semifinal", 1, null, null, null, null),
  // Final satu laga, tuan rumah Wilayah Timur
  tie("final", "final", "final", 1, null, null, null, null,
    "15 Mei 2027 · Juara Barat vs Juara Timur"),
];
