// Skuad + statistik Persib musim 2026/2027.
// Sumber skuad/ofisial: pengumuman launching 32 pemain 25 Agustus 2026
// (Tribunnews/iNews) — pelatih kepala Igor Tolic, asisten Zlatko Runje &
// Achmad Jufriyanto, pelatih kiper Mario Jozic & I Made Wirawan.
// Sumber gol/assist: infobdg.com/statistik-persib per 20 Desember 2026
// (diolah dari I.League/AFC/persib.co.id); dua laga berikutnya 0-0
// (Bhayangkara 23 Des, PSIM 27 Des) sehingga angka tidak berubah.
// Assist hanya Super League, dicocokkan FotMob/media — bukan data resmi
// operator, ditampilkan apa adanya di UI.

export const SEED_PEOPLE = [
  // [slug, nama, peran, posisi, nomor]
  ["igor-tolic", "Igor Tolic", "staf", "Pelatih Kepala", null],
  ["zlatko-runje", "Zlatko Runje", "staf", "Asisten Pelatih", null],
  ["achmad-jufriyanto", "Achmad Jufriyanto", "staf", "Asisten Pelatih", null],
  ["mario-jozic", "Mario Jozic", "staf", "Pelatih Kiper", null],
  ["i-made-wirawan", "I Made Wirawan", "staf", "Pelatih Kiper", null],
  ["teja-paku-alam", "Teja Paku Alam", "kiper", "Penjaga Gawang", 14],
  ["muhammad-rakha-bilhuda", "Muhammad Rakha Bilhuda", "kiper", "Penjaga Gawang", 60],
  ["fitrah-maulana", "Fitrah Maulana", "kiper", "Penjaga Gawang", 81],
  ["eliano-reijnders", "Eliano Reijnders", "bek", "Bek", 2],
  ["gabriel-mutombo", "Gabriel Mutombo", "bek", "Bek Tengah", 3],
  ["julio-cesar", "Julio Cesar", "bek", "Bek Tengah", 4],
  ["kakang-rudianto", "Kakang Rudianto", "bek", "Bek", 5],
  ["sandy-walsh", "Sandy Walsh", "bek", "Bek", 6],
  ["faris-abdul-hafizh", "Faris Abdul Hafizh", "bek", "Bek", 21],
  ["danijel-loncar", "Danijel Loncar", "bek", "Bek Tengah", 22],
  ["dion-markx", "Dion Markx", "bek", "Bek", 44],
  ["patricio-matricardi", "Patricio Matricardi", "bek", "Bek Tengah", 48],
  ["kevin-pasha", "Kevin Pasha", "bek", "Bek", 66],
  ["beckham-putra", "Beckham Putra", "tengah", "Gelandang Serang", 7],
  ["luciano-guaycochea", "Luciano Guaycochea", "tengah", "Gelandang Serang", 8],
  ["dedi-kusnandar", "Dedi Kusnandar", "tengah", "Gelandang Bertahan", 11],
  ["febri-hariyadi", "Febri Hariyadi", "tengah", "Sayap", 13],
  ["gakuto-notsuda", "Gakuto Notsuda", "tengah", "Gelandang Tengah", 17],
  ["adam-alis", "Adam Alis", "tengah", "Gelandang Tengah", 18],
  ["nazriel-alfaro", "Nazriel Alfaro", "tengah", "Gelandang", 19],
  ["marc-klok", "Marc Klok", "tengah", "Gelandang Tengah · Kapten", 23],
  ["rafi-rasyiq", "Rafi Rasyiq", "tengah", "Gelandang", 30],
  ["thom-haye", "Thom Haye", "tengah", "Gelandang Bertahan", 33],
  ["athaya-zahran", "Athaya Zahran", "tengah", "Gelandang", 36],
  ["ikhwan-tanamal", "Ikhwan Tanamal", "tengah", "Sayap", 40],
  ["saddil-ramdani", "Saddil Ramdani", "tengah", "Sayap", 67],
  ["ragnar-oratmangoen", "Ragnar Oratmangoen", "tengah", "Sayap", 77],
  ["luka-menalo", "Luka Menalo", "depan", "Penyerang Sayap", 9],
  ["mariano-peralta", "Mariano Peralta", "depan", "Penyerang Sayap", 10],
  ["uilliam-barros", "Uilliam Barros", "depan", "Penyerang Tengah", 94],
  ["berguinho", "Berguinho", "depan", "Penyerang", 97],
  ["balsa-sekulic", "Balsa Sekulic", "depan", "Penyerang Tengah", 99],
].map(([slug, name, role, position, number], i) => ({
  slug, name, role, position, number, sort_order: i,
}));

// gol: [superLeague, aclTwo, shopeeCup], assist: Super League saja.
export const SEED_STATS = [
  ["balsa-sekulic", 8, 3, 2, 1],
  ["luka-menalo", 6, 2, 2, 3],
  ["mariano-peralta", 4, 3, 2, 5],
  ["uilliam-barros", 2, 1, 1, 2],
  ["beckham-putra", 2, 1, 0, 0],
  ["adam-alis", 2, 0, 1, 3],
  ["marc-klok", 2, 0, 0, 1],
  ["patricio-matricardi", 2, 0, 0, 0],
  ["julio-cesar", 1, 1, 0, 1],
  ["berguinho", 1, 0, 1, 1],
  ["thom-haye", 1, 0, 0, 4],
  ["gabriel-mutombo", 1, 0, 0, 0],
  ["ikhwan-tanamal", 0, 0, 0, 2],
  ["ragnar-oratmangoen", 0, 0, 0, 2],
  ["luciano-guaycochea", 0, 0, 0, 1],
].map(([slug, goals_league, goals_acl, goals_shopee, assists_league]) => ({
  slug, goals_league, goals_acl, goals_shopee, assists_league,
  updated_at: "2026-12-20",
}));
