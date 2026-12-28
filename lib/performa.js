// Performa klasemen Persib per pekan Super League 2026/2027.
// Posisi = peringkat Persib di klasemen setelah rangkaian pekan itu
// selesai (pekan 17 per 27 Des 2026; dua laga sisa 28 Des tidak bisa
// menggeser Persib dari peringkat 4). Sumber: klasemen per pekan
// media/I.League (afu.id pekan 1; kabarnaya pekan 2; koranmandala
// pekan 3; aktualita pekan 4; bisnis.com pekan 5 dan 8; detik via
// bsinews pekan 6; harianesia/obnews pekan 7; lapor.co.id pekan 9;
// tribunjabar pekan 10; bisnis.com pekan 11; obnews pekan 12;
// mediansport pekan 13 dan 15; perspektif24 pekan 14; soccerreporters
// pekan 16; joss.co.id pekan 17).
// Di-seed ke tabel performa; pekan berikutnya diisi lewat API admin
// (action updatePerforma) tanpa mengubah kode/APK.
const row = (week, position, points, played) => ({ week, position, points, played });

export const SEED_PERFORMA = [
  row(1, 2, 3, 1),
  row(2, 8, 3, 2),
  row(3, 5, 6, 3),
  row(4, 8, 7, 4),
  row(5, 5, 10, 5),
  row(6, 8, 10, 6),
  row(7, 4, 13, 7),
  row(8, 4, 16, 8),
  row(9, 5, 16, 9),
  row(10, 4, 19, 10),
  row(11, 6, 19, 11),
  row(12, 5, 22, 12),
  row(13, 6, 22, 12),
  row(14, 4, 25, 13),
  row(15, 4, 28, 14),
  row(16, 4, 29, 15),
  row(17, 4, 30, 16),
];
