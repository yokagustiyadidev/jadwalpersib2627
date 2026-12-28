import { getData } from "../../lib/db.js";

export const dynamic = "force-dynamic";

function icsDate(date, kickoff) {
  const [hh, mm] = (kickoff || "19.00").split(".");
  // WIB = UTC+7
  const utc = new Date(Date.UTC(
    Number(date.slice(0, 4)), Number(date.slice(5, 7)) - 1, Number(date.slice(8, 10)),
    Number(hh) - 7, Number(mm),
  ));
  return utc.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

// Unduh berkas .ics satu laga: /kalender?id=<id laga>
export async function GET(request) {
  const id = Number(new URL(request.url).searchParams.get("id"));
  const data = await getData();
  const m = data.matches.find((x) => x.id === id);
  if (!m || !m.match_date) return new Response("Laga tidak ditemukan", { status: 404 });
  const home = m.home_away === "HOME" ? "Persib Bandung" : m.opponent;
  const away = m.home_away === "HOME" ? m.opponent : "Persib Bandung";
  const start = icsDate(m.match_date, m.kickoff);
  const endDate = new Date(Date.UTC(
    Number(m.match_date.slice(0, 4)), Number(m.match_date.slice(5, 7)) - 1, Number(m.match_date.slice(8, 10)),
    Number((m.kickoff || "19.00").split(".")[0]) - 7 + 2, Number((m.kickoff || "19.00").split(".")[1]),
  ));
  const end = endDate.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//jadwalpersib2627//ID",
    "BEGIN:VEVENT",
    `UID:jadwalpersib2627-${m.id}@jadwalpersib2627.vercel.app`,
    `DTSTAMP:${start}`, `DTSTART:${start}`, `DTEND:${end}`,
    `SUMMARY:${home} vs ${away}`,
    m.venue ? `LOCATION:${m.venue}` : "",
    `DESCRIPTION:${m.home_away} · Jadwal Persib 2026/2027`,
    "BEGIN:VALARM", "TRIGGER:-PT1H", "ACTION:DISPLAY",
    `DESCRIPTION:${home} vs ${away} 1 jam lagi`, "END:VALARM",
    "END:VEVENT", "END:VCALENDAR",
  ].filter(Boolean).join("\r\n");
  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="persib-vs-${m.opponent.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.ics"`,
    },
  });
}
