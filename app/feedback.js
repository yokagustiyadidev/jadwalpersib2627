"use client";

import { useEffect, useRef, useState } from "react";

// Saran, komentar, rating aplikasi, dan dukungan donasi.
// Data tersimpan di database lewat /api/feedback.
// Komentar dan rating realtime tanpa refresh halaman lewat
// Server-Sent Events (/api/feedback/stream): server mendorong data
// baru begitu ada komentar/rating masuk. Polling 20 detik hanya
// cadangan bila stream tertahan proksi, plus muat ulang saat tab
// kembali fokus/terlihat.
const POLL_MS = 20000;

const DONASI_NOMOR = "085862194431";
const DONASI_NAMA = "yokameonk";
const SEABANK_NOMOR = "901846753821";
const SEABANK_NAMA = "Yoka Gustiyadi";

function deviceId() {
  try {
    let id = localStorage.getItem("jadwalsib-device");
    if (!id) {
      id = Math.random().toString(36).slice(2) + Date.now().toString(36);
      localStorage.setItem("jadwalsib-device", id);
    }
    return id;
  } catch {
    return "";
  }
}

function Stars({ value, onPick, size }) {
  return (
    <span className="fb-stars" role={onPick ? "radiogroup" : undefined} aria-label={`Rating ${value} dari 5`}>
      {[1, 2, 3, 4, 5].map((n) =>
        onPick ? (
          <button
            key={n}
            type="button"
            className={`fb-star${n <= value ? " on" : ""}`}
            style={size ? { fontSize: size } : undefined}
            onClick={() => onPick(n)}
            aria-label={`${n} bintang`}
          >
            ★
          </button>
        ) : (
          <span key={n} className={`fb-star${n <= value ? " on" : ""}`} style={size ? { fontSize: size } : undefined}>
            ★
          </span>
        ),
      )}
    </span>
  );
}

export default function FeedbackSection() {
  const [data, setData] = useState(null);
  const [kind, setKind] = useState("komentar");
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);
  const [copied, setCopied] = useState("");
  const signatureRef = useRef("");
  const loadingRef = useRef(false);

  async function load() {
    if (loadingRef.current) return;
    loadingRef.current = true;
    try {
      const res = await fetch("/api/feedback", { cache: "no-store" });
      if (res.ok) {
        const next = await res.json();
        const signature = JSON.stringify(next);
        if (signature !== signatureRef.current) {
          signatureRef.current = signature;
          setData(next);
        }
      }
    } catch {
    } finally {
      loadingRef.current = false;
    }
  }
  useEffect(() => {
    load();
    let source = null;
    try {
      source = new EventSource("/api/feedback/stream");
      source.onmessage = (event) => {
        try {
          const next = JSON.parse(event.data);
          const signature = JSON.stringify(next);
          if (signature !== signatureRef.current) {
            signatureRef.current = signature;
            setData(next);
          }
        } catch {}
      };
    } catch {}
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") load();
    }, POLL_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") load();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);
    return () => {
      if (source) source.close();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (sending) return;
    setSending(true);
    setStatus("");
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, name, rating, comment, device_id: deviceId(), website: "" }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || "Gagal mengirim.");
      setStatus("Terima kasih! Saran dan rating kamu sudah tersimpan.");
      setComment("");
      await load();
    } catch (error) {
      setStatus(String(error.message || error));
    } finally {
      setSending(false);
    }
  }

  async function copyNomor(nomor, label) {
    try {
      await navigator.clipboard.writeText(nomor);
      setCopied(label);
      setTimeout(() => setCopied(""), 2500);
    } catch {}
  }

  const average = data?.average ? Number(data.average) : 0;
  const count = data?.count || 0;

  return (
    <section className="section fb-section" id="saran-dukung">
      <div className="section-head">
        <h2 className="section-title display">Saran, Komentar &amp; Rating</h2>
        <div className="section-note">
          {count ? `${average.toFixed(1)} dari 5 · ${count} penilaian` : "Jadilah yang pertama menilai"}
        </div>
      </div>
      {count ? (
        <p className="fb-average">
          <Stars value={Math.round(average)} size={22} />
          <strong>{average.toFixed(1)}</strong>
          <span>rata-rata rating aplikasi dari {count} pengguna</span>
        </p>
      ) : null}
      <div className="fb-grid">
        <form className="fb-card" onSubmit={submit}>
          <div className="fb-kind" role="tablist" aria-label="Jenis masukan">
            {[["komentar", "Komentar"], ["saran", "Saran & Masukan"]].map(([value, label]) => (
              <button
                key={value}
                type="button"
                className={kind === value ? "active" : ""}
                onClick={() => setKind(value)}
              >
                {label}
              </button>
            ))}
          </div>
          <label className="fb-label">
            Rating aplikasi
            <Stars value={rating} onPick={setRating} size={30} />
          </label>
          <label className="fb-label">
            Nama
            <input
              className="fb-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={40}
              placeholder="Nama kamu (boleh nama panggilan)"
              required
            />
          </label>
          <label className="fb-label">
            {kind === "saran" ? "Saran dan masukan" : "Komentar"}
            <textarea
              className="fb-input fb-textarea"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              maxLength={500}
              rows={4}
              placeholder={kind === "saran" ? "Fitur apa yang perlu ditambah atau diperbaiki?" : "Bagaimana pengalamanmu memakai JADWALSIB!?"}
              required
            />
          </label>
          <button className="fb-submit" type="submit" disabled={sending}>
            {sending ? "Mengirim…" : "Kirim"}
          </button>
          {status ? <p className="fb-status">{status}</p> : null}
        </form>

        <div className="fb-side">
          <div className="fb-card fb-donasi">
            <h3 className="display">Dukung JADWALSIB!</h3>
            <p>
              Aplikasi ini gratis dan datanya diperbarui terus. Kalau berkenan
              mendukung biaya server dan pengembangan, donasi seikhlasnya lewat
              ShopeePay atau SeaBank:
            </p>
            <p className="fb-donasi-nomor">{DONASI_NOMOR}</p>
            <p className="fb-donasi-nama">ShopeePay atas nama {DONASI_NAMA}</p>
            <button className="fb-submit" type="button" onClick={() => copyNomor(DONASI_NOMOR, "shopeepay")}>
              {copied === "shopeepay" ? "Nomor tersalin ✓" : "Salin Nomor ShopeePay"}
            </button>
            <p className="fb-donasi-nomor" style={{ marginTop: 16 }}>{SEABANK_NOMOR}</p>
            <p className="fb-donasi-nama">SeaBank atas nama {SEABANK_NAMA}</p>
            <button className="fb-submit" type="button" onClick={() => copyNomor(SEABANK_NOMOR, "seabank")}>
              {copied === "seabank" ? "Nomor tersalin ✓" : "Salin Nomor SeaBank"}
            </button>
          </div>
          <div className="fb-card">
            <h3 className="display">Komentar Pengguna</h3>
            {data?.comments?.length ? (
              <ul className="fb-list">
                {data.comments.map((c) => (
                  <li key={c.id}>
                    <div className="fb-comment-head">
                      <strong>{c.name}</strong>
                      <Stars value={c.rating} size={14} />
                      <span className="fb-badge">{c.kind === "saran" ? "Saran" : "Komentar"}</span>
                    </div>
                    <p>{c.comment}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="fb-empty">Belum ada komentar. Tulis yang pertama di samping.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
