import { ORNAMEN } from "../../../lib/ornamen.js";
import { imageResponse } from "../../../lib/image-response.js";

// Ornamen maung/stadion WebP, cache immutable + ETag.
export async function GET(request, { params }) {
  const { name } = await params;
  const dataUri = ORNAMEN[name];
  if (!dataUri) return new Response("Ornamen tidak ditemukan.", { status: 404 });
  return imageResponse(request, dataUri);
}
