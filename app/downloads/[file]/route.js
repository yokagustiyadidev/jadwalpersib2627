import { apkResponse } from "../../../lib/apk-response.js";

// URL publik unduhan APK: /downloads/JADWALSIB%21.apk
// (tanda seru ter-encode %21; segmen dinamis ini menerimanya setelah
// di-decode menjadi "JADWALSIB!.apk"). Nama lain ditolak 404.
export const dynamic = "force-dynamic";

export async function GET(request, { params }) {
  const { file } = await params;
  if (file !== "JADWALSIB!.apk") {
    return new Response("Tidak ditemukan", { status: 404 });
  }
  return apkResponse();
}
