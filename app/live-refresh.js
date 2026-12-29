"use client";
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

// Data real time tanpa refresh browser: periksa penanda perubahan
// tiap 30 detik saat tab terlihat. Bila data di database berubah,
// router.refresh() memperbarui tampilan di tempat — posisi scroll,
// menu yang sedang dibuka, dan teks pencarian yang sedang diketik
// tetap dipertahankan Next.js karena state klien tidak dibuang.
export default function LiveRefresh({ initialVersion }) {
  const router = useRouter();
  const versionRef = useRef(initialVersion || null);

  useEffect(() => {
    let stopped = false;
    async function check() {
      if (stopped || document.visibilityState !== "visible") return;
      try {
        const res = await fetch("/api/data/version", { cache: "no-store" });
        if (!res.ok) return;
        const { version } = await res.json();
        if (!version) return;
        if (versionRef.current && version !== versionRef.current) {
          versionRef.current = version;
          router.refresh();
        } else {
          versionRef.current = version;
        }
      } catch {
        // Jaringan sesaat gagal: coba lagi pada interval berikutnya.
      }
    }
    const timer = setInterval(check, 30000);
    const onVisible = () => {
      if (document.visibilityState === "visible") check();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      stopped = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [router]);

  return null;
}
