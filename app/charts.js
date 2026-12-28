"use client";

import { useEffect, useRef } from "react";
import Chart from "chart.js/auto";

// Grafik statistik permainan Persib (Super League) dari data hasil:
// poin kumulatif per laga dan gol memasukkan/kemasukan per laga.
// Posisi klasemen per pekan tidak digambar karena riwayat klasemen
// tiap pekan tidak ada di database (tidak dikarang).
export default function PersibCharts({ matches }) {
  const pointsRef = useRef(null);
  const goalsRef = useRef(null);

  useEffect(() => {
    const league = (matches || [])
      .filter((m) => m.competition === "super-league" && m.status === "finished"
        && m.score_persib !== null && m.score_opponent !== null)
      .sort((a, b) => String(a.match_date).localeCompare(String(b.match_date)));
    if (!league.length) return;
    const labels = league.map((m, i) => m.note && m.note.startsWith("Pekan") ? m.note.replace("Pekan ", "P") : `L${i + 1}`);
    let pts = 0;
    const cumulative = league.map((m) => {
      pts += m.score_persib > m.score_opponent ? 3 : m.score_persib === m.score_opponent ? 1 : 0;
      return pts;
    });
    const common = {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { labels: { color: "#c9dcf2", font: { family: "Inter, sans-serif", size: 12 } } },
        tooltip: {
          callbacks: {
            title: (items) => {
              const m = league[items[0].dataIndex];
              return `${m.note || ""} · vs ${m.opponent} (${m.score_persib}–${m.score_opponent})`.trim();
            },
          },
        },
      },
      scales: {
        x: { ticks: { color: "#9db9d8", maxRotation: 0, autoSkip: true }, grid: { color: "rgba(255,255,255,0.06)" } },
        y: { beginAtZero: true, ticks: { color: "#9db9d8", precision: 0 }, grid: { color: "rgba(255,255,255,0.08)" } },
      },
    };
    const c1 = new Chart(pointsRef.current, {
      type: "line",
      data: {
        labels,
        datasets: [{
          label: "Poin kumulatif",
          data: cumulative,
          borderColor: "#ffd23f",
          backgroundColor: "rgba(255,210,63,0.18)",
          fill: true, tension: 0.3, pointRadius: 3, pointBackgroundColor: "#ffd23f",
        }],
      },
      options: common,
    });
    const c2 = new Chart(goalsRef.current, {
      type: "bar",
      data: {
        labels,
        datasets: [
          { label: "Gol memasukkan", data: league.map((m) => m.score_persib), backgroundColor: "#1c6dd9", borderRadius: 4 },
          { label: "Gol kemasukan", data: league.map((m) => m.score_opponent), backgroundColor: "#e05252", borderRadius: 4 },
        ],
      },
      options: common,
    });
    return () => { c1.destroy(); c2.destroy(); };
  }, [matches]);

  return (
    <>
      <div className="chart-card">
        <h3 className="chart-title display">Poin Kumulatif per Laga</h3>
        <div className="chart-wrap"><canvas ref={pointsRef} /></div>
      </div>
      <div className="chart-card">
        <h3 className="chart-title display">Gol per Laga</h3>
        <div className="chart-wrap"><canvas ref={goalsRef} /></div>
      </div>
    </>
  );
}
