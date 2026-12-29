import { getDataVersion } from "../../../../lib/db.js";

export const dynamic = "force-dynamic";

// Penanda perubahan data yang murah untuk polling real time web & APK
// (tiap 30 detik saat terbuka). Klien hanya mengambil data penuh /
// me-refresh tampilan bila version berubah. Cache CDN singkat agar
// Neon tidak dibebani, perubahan tampil maks sekitar interval polling
// ditambah cache ini setelah data masuk database.
export async function GET() {
  try {
    const version = await getDataVersion();
    return Response.json(
      { version },
      {
        headers: {
          "Cache-Control": "public, max-age=0, s-maxage=15, stale-while-revalidate=30",
          "CDN-Cache-Control": "public, s-maxage=15, stale-while-revalidate=30",
        },
      },
    );
  } catch (error) {
    return Response.json(
      { error: "Gagal membaca penanda data.", detail: String(error?.message || error) },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
