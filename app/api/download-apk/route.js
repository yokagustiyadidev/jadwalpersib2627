import { recordApkDownload } from "../../../lib/db.js";

// Pencatat unduhan APK: tombol di web (?src=web) dan tombol update di
// dalam aplikasi (?src=app-update, lewat apkUrl /api/app-version)
// melewati endpoint ini, hitungan agregat ditambah satu di Neon,
// lalu pengguna diarahkan ke file JADWALSIB!.apk yang sebenarnya.
// Nama file unduhan tetap persis "JADWALSIB!.apk" dari
// Content-Disposition rute /downloads. Tidak ada IP/identitas dicatat.
export const dynamic = "force-dynamic";

export async function GET(request) {
  const src = new URL(request.url).searchParams.get("src");
  const source = src === "web" || src === "app-update" ? src : "direct";
  try {
    await recordApkDownload(source);
  } catch {
    // Pencatatan gagal tidak boleh menghalangi unduhan pengguna.
  }
  return new Response(null, {
    status: 302,
    headers: {
      Location: "/downloads/JADWALSIB%21.apk",
      "Cache-Control": "no-store",
    },
  });
}
