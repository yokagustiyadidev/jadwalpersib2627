import { apkResponse } from "../../../lib/apk-response.js";

// Rute internal huruf kecil; URL publiknya /downloads/JADWALSIB%21.apk
// dilayani rute dinamis di sebelahnya dengan respons yang sama.
export const dynamic = "force-static";

export function GET() {
  return apkResponse();
}
