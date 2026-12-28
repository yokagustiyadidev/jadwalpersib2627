"use client";

import { useEffect, useRef } from "react";
import Chart from "chart.js/auto";

// Grafik performa Persib (Super League):
// 1) Posisi klasemen per pekan (sumbu Y terbalik: peringkat 1 di atas),
//    data dari tabel performa di database (diisi admin tiap pekan).
//    Pekan yang posisinya belum diketahui bernilai null dan garisnya
//    putus di titik itu (tidak dikarang / tidak diinterpolasi diam-diam).
// 2) Gol memasukkan vs kemasukan per laga, dari data hasil.
export default function PersibCharts({ matches, performa }) {
  const posRef = useRef(null);
  const goalsRef = useRef(null);

  useEffect(() => {
    const league = (matches || [])
      .filter((m) => m.competition === "super-league" && m.status === "finished"
        && m.score_persib !== null && m.score_opponent !== null)
      .sort((a, b) => String(a.match_date).localeCompare(String(b.match_date)));
    const perf = [...(performa || [])].sort((a, b) => a.week - b.week);
    const charts = [];
    const tick = { color: "#9db9d8" };
    const grid = { color: "rgba(255,255,255,0.07)" };
    const legend = { labels: { color: "#c9dcf2", font: { family: "Inter, sans-serif", size: 12 } } };

    if (perf.length && posRef.current) {
      charts.push(new Chart(posRef.current, {
        type: "line",
        data: {
          labels: perf.map((p) => `P${p.week}`),
          datasets: [{
            label: "Posisi klasemen",
            data: perf.map((p) => (p.position == null ? null : p.position)),
            borderColor: "#ffd23f",
            backgroundColor: "rgba(255,210,63,0.16)",
            fill: true, tension: 0.25, spanGaps: false,
            pointRadius: 4, pointBackgroundColor: "#ffd23f",
            pointBorderColor: "#071a33", pointBorderWidth: 1.5,
          }],
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          interaction: { mode: "index", intersect: false },
          plugins: {
            legend,
            tooltip: {
              callbacks: {
                title: (items) => `Pekan ${perf[items[0].dataIndex].week}`,
                label: (item) => {
                  const p = perf[item.dataIndex];
                  if (p.position == null) return "Posisi belum diketahui";
                  let s = `Peringkat ${p.position}`;
                  if (p.points != null) s += ` · ${p.points} poin`;
                  if (p.played != null) s += ` · ${p.played} laga`;
                  return s;
                },
              },
            },
          },
          scales: {
            x: { ticks: { ...tick, maxRotation: 0, autoSkip: true }, grid },
            y: {
              reverse: true, min: 1, max: 18,
              ticks: { ...tick, stepSize: 1, precision: 0, autoSkip: true, maxTicksLimit: 9 },
              grid,
              title: { display: true, text: "Peringkat", color: "#9db9d8" },
            },
          },
        },
      }));
    }

    if (league.length && goalsRef.current) {
      const labels = league.map((m, i) => m.note && m.note.startsWith("Pekan") ? m.note.replace("Pekan ", "P") : `L${i + 1}`);
      charts.push(new Chart(goalsRef.current, {
        type: "bar",
        data: {
          labels,
          datasets: [
            { label: "Gol memasukkan", data: league.map((m) => m.score_persib), backgroundColor: "#1c6dd9", borderRadius: 4 },
            { label: "Gol kemasukan", data: league.map((m) => m.score_opponent), backgroundColor: "#e05252", borderRadius: 4 },
          ],
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          interaction: { mode: "index", intersect: false },
          plugins: {
            legend,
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
            x: { ticks: { ...tick, maxRotation: 0, autoSkip: true }, grid },
            y: { beginAtZero: true, ticks: { ...tick, precision: 0 }, grid },
          },
        },
      }));
    }
    return () => charts.forEach((c) => c.destroy());
  }, [matches, performa]);

  return (
    <>
      <div className="chart-card">
        <h3 className="chart-title display">Posisi Klasemen per Pekan</h3>
        <div className="chart-wrap"><canvas ref={posRef} /></div>
      </div>
      <div className="chart-card">
        <h3 className="chart-title display">Gol per Laga</h3>
        <div className="chart-wrap"><canvas ref={goalsRef} /></div>
      </div>
    </>
  );
}
