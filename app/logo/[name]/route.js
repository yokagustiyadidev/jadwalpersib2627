import { LOGOS } from "../../../lib/logos.js";
import { imageResponse } from "../../../lib/image-response.js";

// Logo klub WebP dari lib/logos.js, cache immutable + ETag.
export async function GET(request, { params }) {
  const { name } = await params;
  const dataUri = LOGOS[name];
  if (!dataUri) return new Response("Logo tidak ditemukan.", { status: 404 });
  return imageResponse(request, dataUri);
}
