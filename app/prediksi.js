"use client";

import { useEffect, useState } from "react";

// Prediksi skor ringkas di kartu laga berikutnya: stepper skor kiri-kanan
// sesuai urutan tim yang tampil, nama panggilan, simpan per perangkat,
// papan peringkat penebak akurat (skor tepat) bisa dibuka-tutup.
export default function PrediksiSkor({ matchId, homeIsPersib, leftName, rightName }) {
  const [left, setLeft] = useState(2);
  const [right, setRight] = useState(0);
  const [name, setName] = useState("");
  const [status, setStatus] = useState("");
  const [total, setTotal] = useState(null);
  const [board, setBoard] = useState([]);
  const [showBoard, setShowBoard] = useState(false);

  function deviceId() {
    let id = localStorage.getItem("jadwalsib-device");
    if (!id) {
      id = crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random();
      localStorage.setItem("jadwalsib-device", id);
    }
    return id;
  }

  useEffect(() => {
    setName(localStorage.getItem("jadwalsib-nama") || "");
    fetch(`/api/predictions?match_id=${matchId}&device_id=${encodeURIComponent(deviceId())}`)
      .then((r) => r.json())
      .then((d) => {
        setTotal(d.total ?? 0);
        setBoard(d.leaderboard || []);
        if (d.mine) {
          setLeft(homeIsPersib ? d.mine.persib_goals : d.mine.opponent_goals);
          setRight(homeIsPersib ? d.mine.opponent_goals : d.mine.persib_goals);
          if (d.mine.name) setName(d.mine.name);
          setStatus("Prediksimu tersimpan, bisa diubah sebelum kickoff.");
        }
      })
      .catch(() => {});
  }, [matchId, homeIsPersib]);

  async function save() {
    const cleanName = name.trim() || "Bobotoh";
    localStorage.setItem("jadwalsib-nama", cleanName);
    setStatus("Menyimpan…");
    try {
      const res = await fetch("/api/predictions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          match_id: matchId,
          device_id: deviceId(),
          name: cleanName,
          persib_goals: homeIsPersib ? left : right,
          opponent_goals: homeIsPersib ? right : left,
        }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "Gagal");
      setTotal(d.total ?? total);
      setBoard(d.leaderboard || []);
      setStatus(`Prediksi ${left}–${right} tersimpan. Semoga tepat!`);
    } catch {
      setStatus("Gagal menyimpan, periksa koneksi.");
    }
  }

  const stepper = (value, setValue, label) => (
    <span className="pred-stepper" aria-label={label}>
      <button type="button" onClick={() => setValue(Math.max(0, value - 1))} aria-label="Kurangi">−</button>
      <strong className="display">{value}</strong>
      <button type="button" onClick={() => setValue(Math.min(15, value + 1))} aria-label="Tambah">+</button>
    </span>
  );

  return (
    <div className="prediksi">
      <div className="pred-row">
        <span className="pred-label">Prediksi skor</span>
        {stepper(left, setLeft, leftName)}
        <span className="pred-colon display">:</span>
        {stepper(right, setRight, rightName)}
        <input
          className="pred-name"
          placeholder="Nama panggilan"
          value={name}
          maxLength={30}
          onChange={(e) => setName(e.target.value)}
        />
        <button type="button" className="pred-save" onClick={save}>Simpan</button>
      </div>
      <div className="pred-meta">
        <span>{status || (total !== null ? `${total} bobotoh sudah menebak laga ini.` : "")}</span>
        <button type="button" className="pred-board-btn" onClick={() => setShowBoard(!showBoard)}>
          Papan penebak akurat {showBoard ? "▴" : "▾"}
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
