export default function manifest() {
  return {
    name: "JADWALSIB!",
    short_name: "JADWALSIB!",
    description: "Jadwal, hasil, klasemen, statistik, dan skuad Persib Bandung.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#04101F",
    theme_color: "#04101F",
    lang: "id",
    icons: [
      { src: "/ikon/192?v=2", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/ikon/512?v=2", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/ikon/maskable-512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
