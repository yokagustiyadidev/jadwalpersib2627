// Versi APK Android terbaru. Aplikasi memeriksa endpoint ini saat
// dibuka dan di latar belakang; bila versionCode di sini lebih besar
// dari yang terpasang, pengguna menerima notifikasi update dan bisa
// langsung mengunduh JADWALSIB!.apk dari apkUrl.
//
// Merilis versi berikutnya: build APK baru, ganti isi
// lib/apk-base64.js dengan APK baru itu, lalu naikkan versionCode dan
// versionName di sini bersamaan dalam satu deploy.
export const dynamic = "force-static";

export function GET() {
  return Response.json(
    {
      versionCode: 42,
      versionName: "5.1",
      apkUrl: "https://jadwalsib.v-project.web.id/api/download-apk?src=app-update",
      releaseNotes:
        "Update kini bisa diunduh langsung dari notifikasi. Kartu laga tampil baru: logo besar dekat VS dan ikon info putih.",
    },
    {
      headers: {
        "Cache-Control": "public, max-age=300, s-maxage=300",
      },
    },
  );
}
