import "./globals.css";
import PwaRegister from "./pwa.js";

export const metadata = {
  title: "JADWALSIB!",
  description:
    "Jadwal, hasil, dan klasemen Persib Bandung musim 2026/2027 di Super League, ACL Two, dan Shopee Cup.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "JADWALSIB!", statusBarStyle: "black-translucent" },
  icons: { apple: "/ikon/apple-180?v=2", icon: "/ikon/192?v=2" },
};

export const viewport = { themeColor: "#04101F" };

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>
        {children}
        <PwaRegister />
      </body>
    </html>
  );
}
