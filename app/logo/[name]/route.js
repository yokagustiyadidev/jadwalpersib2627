import { LOGOS } from "../../../lib/logos.js";

// Logo klub disajikan dari data URI yang disematkan di lib/logos.js,
// supaya repo tetap bisa di-push sebagai teks dan deploy utuh dari GitHub.
export async function GET(request, { params }) {
  const { name } = await params;
  const dataUri = LOGOS[name];
  if (!dataUri) return new Response("Logo tidak ditemukan.", { status: 404 });
  const base64 = dataUri.split(",")[1];
  const bytes = Buffer.from(base64, "base64");
  return new Response(bytes, {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
