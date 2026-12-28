import { PHOTOS } from "../../../lib/photos.js";

export async function GET(_request, { params }) {
  const { slug } = await params;
  const data = PHOTOS[slug];
  if (!data) return new Response("Foto tidak ditemukan", { status: 404 });
  const base64 = data.replace(/^data:image\/\w+;base64,/, "");
  return new Response(Buffer.from(base64, "base64"), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=86400" },
  });
}
