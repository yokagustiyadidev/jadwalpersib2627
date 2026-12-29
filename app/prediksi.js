"use client";

import { useEffect, useState } from "react";

// Prediksi skor di kartu laga berikutnya, tanpa nama panggilan:
// panel biru bertepi kuning, nama tim di atas stepper skor besar,
// pilihan cepat, simpan per perangkat, papan penebak akurat.
export default function PrediksiSkor({ matchId, homeIsPersib, leftName, rightName }) {
  const [left, setLeft] = useState(2);
  const [right, setRight] = useState(0);
  const [status, setStatus] = useState("");
  const [total, setTotal] = useState(null);
  const [board, setBoard] = useState([]);
  const [showBoard, setShowBoard] = useState(false);
  const [saved, setSaved] = useState(false);

  function deviceId() {
    let id = localStorage.getItem("jadwalsib-device");
    if (!id) {
      id = crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random();
      localStorage.setItem("jadwalsib-device", id);
    }
    return id;
  }

  useEffect(() => {
    fetch(`/api/predictions?match_id=${matchId}&device_id=${encodeURIComponent(deviceId())}`)
      .then((r) => r.json())
      .then((d) => {
        setTotal(d.total ?? 0);
        setBoard(d.leaderboard || []);
        if (d.mine) {
          setLeft(homeIsPersib ? d.mine.persib_goals : d.mine.opponent_goals);
          setRight(homeIsPersib ? d.mine.opponent_goals : d.mine.persib_goals);
          setSaved(true);
          setStatus("Prediksimu tersimpan, bisa diubah sebelum kickoff.");
        }
      })
      .catch(() => {});
  }, [matchId, homeIsPersib]);

  async function save() {
    setStatus("Menyimpan…");
    try {
      const res = await fetch("/api/predictions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          match_id: matchId,
          device_id: deviceId(),
          persib_goals: homeIsPersib ? left : right,
          opponent_goals: homeIsPersib ? right : left,
        }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "Gagal");
      setTotal(d.total ?? total);
      setBoard(d.leaderboard || []);
      setSaved(true);
      setStatus(`Prediksi ${left}–${right} tersimpan. Semoga tepat!`);
    } catch {
      setStatus("Gagal menyimpan, periksa koneksi.");
    }
  }

  const side = (name, value, setValue, isPersib) => (
    <div className={`pred-side${isPersib ? " pred-side-persib" : ""}`}>
      <span className="pred-team">{name}</span>
      <span className="pred-stepper">
        <button type="button" onClick={() => setValue(Math.max(0, value - 1))} aria-label={`Kurangi gol ${name}`}>−</button>
        <strong className="display">{value}</strong>
        <button type="button" onClick={() => setValue(Math.min(15, value + 1))} aria-label={`Tambah gol ${name}`}>+</button>
      </span>
    </div>
  );

  const quick = [[2, 0], [2, 1], [1, 0], [3, 1], [1, 1]];

  return (
    <div className="prediksi">
      <div className="pred-head">
        <span className="pred-title display">TEBAK SKOR</span>
        <span className="pred-total">{total !== null ? `${total} bobotoh sudah menebak` : ""}</span>
      </div>
      <div className="pred-main">
        {side(leftName, left, setLeft, homeIsPersib)}
        <span className="pred-colon display">:</span>
        {side(rightName, right, setRight, !homeIsPersib)}
      </div>
      <div className="pred-quick">
        {quick.map(([a, b]) => (
          <button
            key={`${a}-${b}`}
            type="button"
            className={left === a && right === b ? "active" : ""}
            onClick={() => { setLeft(a); setRight(b); }}
          >
            {a}–{b}
          </button>
        ))}
        <button type="button" className="pred-save" onClick={save}>
          {saved ? "Perbarui Prediksi" : "Simpan Prediksi"}
        </button>
      </div>
      <div className="pred-meta">
        <span>{status}</span>
        <button type="button" className="pred-board-btn" onClick={() => setShowBoard(!showBoard)}>
          Penebak akurat {showBoard ? "▴" : "▾"}
        </button>
      </div>
      {showBoard ? (
        board.length ? (
          <ol className="pred-board">
            {board.map((b, i) => (
              <li key={i}><span>{i + 1}. {b.name}</span><span>{b.exact} tepat dari {b.played} laga</span></li>
            ))}
          </ol>
        ) : (
          <p className="pred-empty">Belum ada tebakan yang dinilai. Penebak skor tepat akan tampil di sini setelah laga selesai.</p>
        )
      ) : null}
    </div>
  );
}
