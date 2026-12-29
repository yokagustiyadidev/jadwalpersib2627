// Service worker JADWALSIB! v2.
//
// Perbaikan 29 Des 2026: versi lama (cache "jadwalsib-v1") memakai
// stale-while-revalidate untuk halaman, sehingga HP yang pernah membuka
// web menyajikan HTML lama dari cache (tombol Download APK tidak muncul)
// dan baru berubah pada kunjungan berikutnya. Sekarang:
// - Navigasi/HTML: network-first, cache hanya cadangan saat offline.
// - /api/* dan /downloads/*: selalu jaringan, tidak pernah dicache
//   (data real-time, cek versi aplikasi, dan pencatat unduhan harus segar).
// - Gambar logo/foto/ikon: cache-first (immutable di server).
// - Aset statis ber-hash (/_next/static/): cache-first.
// Nama cache dinaikkan agar cache lama dibuang saat aktivasi, dan
// skipWaiting + clients.claim membuat versi baru langsung mengambil alih
// tanpa pengguna menghapus cache manual.
const CACHE = "jadwalsib-v2";
const SHELL = ["/manifest.webmanifest", "/ikon/192", "/ikon/512"];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(SHELL))
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("message", (e) => {
  if (e.data && e.data.type === "SKIP_WAITING") self.skipWaiting();
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;

  // API dan unduhan APK: selalu jaringan, jangan sentuh cache sama sekali.
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/downloads/")) {
    return;
  }

  // Gambar logo/foto/ikon dan aset ber-hash: cache-first.
  if (/^\/(logo|foto|ikon)\//.test(url.pathname) || url.pathname.startsWith("/_next/static/")) {
    e.respondWith(
      caches.match(e.request).then((hit) =>
        hit || fetch(e.request).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(e.request, copy));
          }
          return res;
        })
      )
    );
    return;
  }

  // Navigasi dan sisanya: network-first, cache hanya saat offline.
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok && e.request.mode === "navigate") {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      .catch(async () => {
        const hit = await caches.match(e.request);
        if (hit) return hit;
        if (e.request.mode === "navigate") {
          const shell = await caches.match("/");
          if (shell) return shell;
        }
        throw new Error("offline");
      })
  );
});
