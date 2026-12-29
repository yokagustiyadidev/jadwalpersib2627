"use client";
import { useEffect } from "react";

// Registrasi service worker dengan pemeriksaan update aktif:
// - updateViaCache "none" agar skrip /sw.js selalu dicek ke jaringan,
//   tidak tertahan cache HTTP (penyebab tombol Download APK lama
//   muncul di HP yang pernah membuka web).
// - registration.update() saat halaman dibuka dan saat tab kembali
//   terlihat, supaya versi baru cepat ditemukan.
// - Bila service worker baru mengambil alih halaman yang sedang terbuka
//   (controllerchange) dan halaman ini sebelumnya dikendalikan versi
//   lama, muat ulang sekali agar HTML terbaru langsung tampil tanpa
//   pengguna menghapus cache manual.
export default function PwaRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const hadController = Boolean(navigator.serviceWorker.controller);
    let reloaded = false;
    const onControllerChange = () => {
      if (!hadController || reloaded) return;
      reloaded = true;
      window.location.reload();
    };
    navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);

    let registration = null;
    const checkUpdate = () => {
      if (registration) registration.update().catch(() => {});
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") checkUpdate();
    };
    document.addEventListener("visibilitychange", onVisible);

    navigator.serviceWorker
      .register("/sw.js", { updateViaCache: "none" })
      .then((reg) => {
        registration = reg;
        checkUpdate();
      })
      .catch(() => {});

    return () => {
      navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);
  return null;
}
