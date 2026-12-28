"use client";

import { useEffect, useState } from "react";

// Hitung mundur ke kickoff (WIB = UTC+7). target: "2027-01-14T15:30:00+07:00"
export default function Countdown({ target }) {
  const [now, setNow] = useState(null);

  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (now === null) return null;
  const diff = Math.max(0, new Date(target).getTime() - now);
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);
  const cells = [
    [days, "Hari"],
    [hours, "Jam"],
    [minutes, "Menit"],
    [seconds, "Detik"],
  ];
  return (
    <div className="countdown" aria-label="Hitung mundur laga berikutnya">
      {cells.map(([value, unit]) => (
        <div className="countdown-cell" key={unit}>
          <div className="countdown-num display">{String(value).padStart(2, "0")}</div>
          <div className="countdown-unit">{unit}</div>
        </div>
      ))}
    </div>
  );
}
