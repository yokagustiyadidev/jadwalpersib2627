import { getFeedback } from "../../../../lib/db.js";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

// Realtime komentar/rating lewat Server-Sent Events (SSE).
// Vercel serverless tidak menyediakan server WebSocket persisten,
// jadi SSE adalah jalur yang cocok: server mendorong data baru ke
// klien yang sedang membuka halaman/aplikasi tanpa refresh.
// Satu koneksi dibatasi 25 detik agar sesuai batas fungsi Vercel;
// EventSource di web dan klien APK menyambung ulang otomatis,
// dan data awal langsung dikirim lagi pada sambungan berikutnya.
const STREAM_MS = 25000;
const CHECK_MS = 2000;

export async function GET(request) {
  const encoder = new TextEncoder();
  let closed = false;
  let timer = null;
  let deadline = null;
  let signature = "";

  const stream = new ReadableStream({
    async start(controller) {
      const send = (text) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(text));
        } catch {
          closed = true;
        }
      };
      const finish = () => {
        if (closed) return;
        closed = true;
        if (timer) clearInterval(timer);
        if (deadline) clearTimeout(deadline);
        try {
          controller.close();
        } catch {}
      };
      const check = async () => {
        if (closed) return;
        try {
          const data = await getFeedback();
          const next = JSON.stringify(data);
          if (next !== signature) {
            signature = next;
            send(`data: ${next}\n\n`);
          } else {
            send(": ping\n\n");
          }
        } catch {
          send(": ping\n\n");
        }
      };

      send("retry: 2000\n\n");
      await check();
      timer = setInterval(check, CHECK_MS);
      deadline = setTimeout(finish, STREAM_MS);
      request.signal?.addEventListener("abort", finish);
    },
    cancel() {
      closed = true;
      if (timer) clearInterval(timer);
      if (deadline) clearTimeout(deadline);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
