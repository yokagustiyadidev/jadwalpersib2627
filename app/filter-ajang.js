"use client";

import { useEffect, useState } from "react";

const FILTERS = [
  ["semua", "Semua Ajang"],
  ["super-league", "Super League"],
  ["acl-two", "ACL Two"],
  ["shopee-cup", "Shopee Cup"],
];

// Filter ajang tanpa refresh: kartu laga sudah dirender server semua,
// klik chip langsung menyembunyikan/menampilkan kartu di tempat dan
// memperbarui URL lewat history.replaceState (tanpa muat ulang).
export default function FilterAjang({ tab, initial }) {
  const [active, setActive] = useState(initial || "semua");

  useEffect(() => {
    const cards = document.querySelectorAll("#jadwal .match-card[data-competition]");
    let visible = 0;
    cards.forEach((card) => {
      const show = active === "semua" || card.dataset.competition === active;
      card.style.display = show ? "" : "none";
      if (show) visible += 1;
    });
    const empty = document.getElementById("jadwal-kosong");
    if (empty) empty.style.display = visible ? "none" : "";
  }, [active]);

  function pick(value) {
    setActive(value);
    const url = value === "semua" ? `/?tab=${tab}` : `/?tab=${tab}&ajang=${value}`;
    window.history.replaceState(null, "", url);
  }

  return (
    <div className="filter-row" role="tablist" aria-label="Filter ajang">
      {FILTERS.map(([value, label]) => (
        <button
          key={value}
          type="button"
          role="tab"
          aria-selected={active === value}
          className={`filter-chip${active === value ? " active" : ""}`}
          onClick={() => pick(value)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
