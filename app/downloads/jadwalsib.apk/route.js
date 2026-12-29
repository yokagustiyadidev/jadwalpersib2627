import { APK_BASE64 } from "../../../lib/apk-base64.js";

// Unduhan langsung APK Android JADWALSIB! v37 dari web ini sendiri.
// Byte-nya persis jadwalsib-v37.apk (410.633 byte,
// sha256 561d9525b62343f07ac1f2e44aeafb0effee3f8071ff3e5e3cb77de4d5960ad1).
export const dynamic = "force-static";

export function GET() {
  const bytes = Buffer.from(APK_BASE64, "base64");
  return new Response(bytes, {
    headers: {
      "Content-Type": "application/vnd.android.package-archive",
      "Content-Disposition": 'attachment; filename="jadwalsib.apk"',
      "Content-Length": String(bytes.length),
      "Cache-Control": "public, max-age=3600",
    },
  });
}
