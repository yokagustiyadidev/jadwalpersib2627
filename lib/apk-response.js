import { APK_BASE64 } from "./apk-base64.js";

// Respons unduhan APK Android JADWALSIB! dari web ini sendiri.
// Nama file yang tersimpan di HP persis "JADWALSIB!.apk" (tanpa nomor
// versi), diatur lewat Content-Disposition. Byte-nya persis build
// terbaru (versionCode 38, 414.729 byte,
// sha256 05e4574b33dac72f01161934d44ea4def7809504492f73d33789976741858976).
export function apkResponse() {
  const bytes = Buffer.from(APK_BASE64, "base64");
  return new Response(bytes, {
    headers: {
      "Content-Type": "application/vnd.android.package-archive",
      "Content-Disposition":
        "attachment; filename=\"JADWALSIB!.apk\"; filename*=UTF-8''JADWALSIB%21.apk",
      "Content-Length": String(bytes.length),
      "Cache-Control": "public, max-age=3600",
    },
  });
}
