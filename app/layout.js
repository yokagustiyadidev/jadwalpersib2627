import "./globals.css";

export const metadata = {
  title: "Jadwal Persib 2026/2027 — Super League, ACL Two, Shopee Cup",
  description:
    "Jadwal, hasil, dan klasemen Persib Bandung musim 2026/2027 di Super League, ACL Two, dan Shopee Cup.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
