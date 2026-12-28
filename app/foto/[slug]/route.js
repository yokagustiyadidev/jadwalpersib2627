import { PHOTOS } from "../../../lib/photos.js";
import { imageResponse } from "../../../lib/image-response.js";

export async function GET(request, { params }) {
  const { slug } = await params;
  const data = PHOTOS[slug];
  if (!data) return new Response("Foto tidak ditemukan", { status: 404 });
  return imageResponse(request, data);
}
