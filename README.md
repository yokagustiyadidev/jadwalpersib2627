# Jadwal Persib 2026/2027

Web jadwal, hasil, dan klasemen **Persib Bandung** musim 2026/2027 untuk tiga
ajang: **Super League**, **ACL Two**, dan **Shopee Cup** (Grup B).

- `/` — halaman publik dengan menu tab: **Jadwal** (laga berikutnya +
  hitung mundur dan laga mendatang), **Hasil** (semua laga selesai
  termasuk putaran pertama, skor besar di tengah kartu), dan
  **Klasemen** (Super League + Grup B Shopee Cup, tampil hanya saat
  menu Klasemen diklik). Filter ajang Super League/ACL Two/Shopee Cup.
  Label **HOME**/**AWAY** ditulis lengkap; logo Persib tanpa bintang.
- `/admin` — panel admin ber-PIN: isi/ubah skor laga, ubah status
  (mendatang/selesai), tambah laga, dan perbarui baris klasemen.
- `/api/data` — data publik dalam JSON (jadwal, hasil, klasemen).
- `/api/admin` — API admin (POST, dilindungi PIN) untuk pembaruan skor
  secara programatis, mis. oleh asisten saat laga selesai.

## Database

Neon Postgres lewat environment variable `DATABASE_URL`. Tabel `matches`,
`standings`, dan `settings` dibuat dan di-seed otomatis (idempoten) saat
API/halaman pertama kali diakses, dari data terverifikasi di `lib/seed.js`.

Struktur tabel:

- `matches(id, competition, match_date, kickoff, home_away, opponent,
  opponent_logo, venue, note, score_persib, score_opponent, status,
  sort_order)` — `status` bernilai `scheduled` atau `finished`;
  `match_date`/`kickoff` boleh kosong untuk laga yang belum terjadwal.
- `standings(id, competition, position, team, logo, played, won, drawn,
  lost, gf, ga, points, updated_at)`
- `settings(key, value)`

Bila `DATABASE_URL` tidak diatur, web berjalan dalam mode pratinjau dari
data seed di memori server; perubahan admin pada mode ini tidak permanen.

## Environment variable

| Nama | Keterangan |
| --- | --- |
| `DATABASE_URL` | Connection string PostgreSQL Neon (dari integrasi Neon di Vercel). |
| `ADMIN_PIN` | PIN panel `/admin` dan API `/api/admin`. Wajib diatur. |

Atur keduanya di Vercel (Project Settings → Environment Variables), lalu
deploy ulang. Jangan pernah menulis nilai aslinya ke dalam repo.

## Memperbarui skor secara real time (untuk asisten)

Setelah laga selesai, asisten dapat memperbarui skor lewat API admin.
PIN disimpan di berkas lokal pemilik (mode 600), tidak di repo ini.

1. Lihat daftar laga beserta `id`-nya:

   ```bash
   curl -X POST https://jadwalpersib2627.vercel.app/api/admin \
     -H 'Content-Type: application/json' \
     -H 'x-admin-pin: <PIN>' \
     -d '{"action":"list"}'
   ```

2. Isi skor laga yang selesai (contoh: laga `id` 4, Persib menang 2–1).
   Skor selalu dari sudut pandang Persib: `score_persib` dan
   `score_opponent`, apa pun status HOME/AWAY-nya:

   ```bash
   curl -X POST https://jadwalpersib2627.vercel.app/api/admin \
     -H 'Content-Type: application/json' \
     -H 'x-admin-pin: <PIN>' \
     -d '{"action":"updateMatch","id":4,"score_persib":2,"score_opponent":1,"status":"finished"}'
   ```

3. Perbarui baris klasemen terkait (contoh baris `id` 4):

   ```bash
   curl -X POST https://jadwalpersib2627.vercel.app/api/admin \
     -H 'Content-Type: application/json' \
     -H 'x-admin-pin: <PIN>' \
     -d '{"action":"updateStanding","id":4,"played":17,"won":10,"drawn":3,"lost":4,"gf":34,"ga":20,"points":33,"updated_at":"2027-01-14"}'
   ```

4. Tambah laga baru (mis. babak gugur yang lawannya sudah diketahui):

   ```bash
   curl -X POST https://jadwalpersib2627.vercel.app/api/admin \
     -H 'Content-Type: application/json' \
     -H 'x-admin-pin: <PIN>' \
     -d '{"action":"addMatch","competition":"acl-two","match_date":"2027-03-05","kickoff":"19.00","home_away":"HOME","opponent":"Nama Lawan","venue":"Stadion Gelora Bandung Lautan Api (GBLA)","note":"Perempat final, leg pertama"}'
   ```

Catatan: jangan mengarang skor atau klasemen. Perbarui hanya dari hasil
resmi yang terverifikasi, dan sesuaikan tanggal `updated_at` klasemen.

## Menjalankan lokal

```bash
npm install
ADMIN_PIN=12345678 npm run dev   # tanpa DATABASE_URL = mode pratinjau
```

## Deploy

Repo `yokagustiyadidev/jadwalpersib2627` dihubungkan ke proyek Vercel
`jadwalpersib2627` (domain `jadwalpersib2627.vercel.app`). Push ke branch
`main` memicu deploy otomatis. Tambahkan integrasi Neon pada proyek Vercel
agar `DATABASE_URL` terisi, lalu atur `ADMIN_PIN` secara manual.

Logo klub dan font Oswald disematkan sebagai base64 (`lib/logos.js` dan
`app/globals.css`) agar repo dapat di-push dan di-deploy utuh tanpa berkas
biner; logo disajikan lewat rute `/logo/<nama>`.
