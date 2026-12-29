"use client";

import { useState } from "react";

const COMPETITION_LABEL = {
  "super-league": "Super League",
  "acl-two": "ACL Two",
  "shopee-cup": "Shopee Cup",
};

export default function AdminPage() {
  const [pin, setPin] = useState("");
  const [data, setData] = useState(null);
  const [downloads, setDownloads] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [drafts, setDrafts] = useState({});
  const [newMatch, setNewMatch] = useState({
    competition: "super-league",
    match_date: "",
    kickoff: "",
    home_away: "HOME",
    opponent: "",
    venue: "",
    note: "",
  });

  async function callApi(body) {
    const response = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-pin": pin },
      body: JSON.stringify(body),
    });
    const json = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(json.error || `Gagal (${response.status}).`);
    return json;
  }

  async function login(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await callApi({ action: "list" });
      setData(result);
      const stats = await callApi({ action: "downloadStats" }).catch(() => null);
      setDownloads(stats?.downloads || null);
      setNotice(
        result.source === "database"
          ? "Terhubung ke database."
          : "Mode tanpa database: perubahan hanya tersimpan sementara di memori server.",
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function refresh() {
    const result = await callApi({ action: "list" });
    setData(result);
    const stats = await callApi({ action: "downloadStats" }).catch(() => null);
    setDownloads(stats?.downloads || null);
    setDrafts({});
  }

  function draftFor(kind, row) {
    return { ...row, ...(drafts[`${kind}-${row.id}`] || {}) };
  }
  function setDraft(kind, id, key, value) {
    setDrafts((prev) => ({
      ...prev,
      [`${kind}-${id}`]: { ...(prev[`${kind}-${id}`] || {}), [key]: value },
    }));
  }

  async function saveMatch(match) {
    const draft = draftFor("match", match);
    setBusy(true);
    setError("");
    try {
      await callApi({
        action: "updateMatch",
        id: match.id,
        score_persib: draft.score_persib === "" ? null : draft.score_persib,
        score_opponent: draft.score_opponent === "" ? null : draft.score_opponent,
        status: draft.status,
        match_date: draft.match_date || null,
        kickoff: draft.kickoff || null,
        venue: draft.venue || null,
        note: draft.note || null,
        opponent: draft.opponent,
      });
      setNotice(`Laga vs ${match.opponent} tersimpan.`);
      await refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function saveStanding(row) {
    const draft = draftFor("standing", row);
    setBusy(true);
    setError("");
    try {
      await callApi({
        action: "updateStanding",
        id: row.id,
        position: Number(draft.position),
        team: draft.team,
        played: Number(draft.played),
        won: Number(draft.won),
        drawn: Number(draft.drawn),
        lost: Number(draft.lost),
        gf: Number(draft.gf),
        ga: Number(draft.ga),
        points: Number(draft.points),
        updated_at: draft.updated_at || null,
      });
      setNotice(`Klasemen ${row.team} tersimpan.`);
      await refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function addMatch(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await callApi({ action: "addMatch", ...newMatch });
      setNotice(`Laga vs ${newMatch.opponent} ditambahkan.`);
      setNewMatch({ ...newMatch, match_date: "", kickoff: "", opponent: "", venue: "", note: "" });
      await refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <img src="/logo/persib" alt="Logo Persib Bandung" className="header-crest" />
          <div>
            <h1 className="header-title display">
              Panel <span className="accent">Admin</span>
            </h1>
            <p className="header-sub">Jadwal Persib 2026/2027</p>
          </div>
        </div>
        <nav className="main-nav" aria-label="Navigasi admin">
          <a href="/">Kembali ke Jadwal</a>
        </nav>
      </header>

      <main className="admin-wrap">
        {error ? <p className="notice notice-error">{error}</p> : null}
        {notice && data ? <p className="notice notice-ok">{notice}</p> : null}

        {!data ? (
          <form className="admin-card" onSubmit={login} style={{ maxWidth: 420 }}>
            <h2 className="display">Masuk dengan PIN</h2>
            <label className="field">
              PIN Admin
              <input
                type="password"
                inputMode="numeric"
                autoComplete="current-password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                required
              />
            </label>
            <button className="btn" type="submit" disabled={busy} style={{ marginTop: 16 }}>
              {busy ? "Memeriksa…" : "Masuk"}
            </button>
          </form>
        ) : (
          <>
            <section className="admin-card">
              <h2 className="display">Unduhan APK</h2>
              {downloads ? (
                <>
                  <p style={{ margin: "0 0 10px" }}>
                    Total <strong>{downloads.total}</strong> unduhan · Hari ini{" "}
                    <strong>{downloads.today}</strong> · Dari web{" "}
                    <strong>{downloads.bySource?.web || 0}</strong> · Update dari aplikasi{" "}
                    <strong>{downloads.bySource?.["app-update"] || 0}</strong>
                    {downloads.bySource?.direct ? (
                      <> · Langsung <strong>{downloads.bySource.direct}</strong></>
                    ) : null}
                  </p>
                  <p style={{ margin: "0 0 12px", color: "#9db9d8" }}>
                    Unduhan terakhir:{" "}
                    {downloads.lastAt
                      ? new Date(downloads.lastAt).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" }) + " WIB"
                      : "belum ada"}
                    . Pencatatan mulai 29 Desember 2026; unduhan sebelumnya tidak terhitung.
                  </p>
                  <div className="admin-scroll">
                    <table className="admin-table">
                      <thead>
                        <tr><th>Tanggal</th><th>Unduhan</th></tr>
                      </thead>
                      <tbody>
                        {(downloads.last7Days || []).map((row) => (
                          <tr key={row.date}>
                            <td>{row.date}</td>
                            <td>{row.count}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              ) : (
                <p style={{ margin: 0, color: "#9db9d8" }}>Statistik unduhan belum bisa dimuat.</p>
              )}
            </section>

            <section className="admin-card">
              <h2 className="display">Skor &amp; Status Laga</h2>
              <div className="admin-scroll">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>ID</th><th>Ajang</th><th>Tanggal</th><th>Kickoff</th>
                      <th>HOME/AWAY</th><th>Lawan</th><th>Skor Persib</th>
                      <th>Skor Lawan</th><th>Status</th><th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.matches.map((match) => {
                      const draft = draftFor("match", match);
                      return (
                        <tr key={match.id}>
                          <td>{match.id}</td>
                          <td>{COMPETITION_LABEL[match.competition]}</td>
                          <td>
                            <input
                              type="date"
                              value={draft.match_date || ""}
                              onChange={(e) => setDraft("match", match.id, "match_date", e.target.value)}
                            />
                          </td>
                          <td>
                            <input
                              type="text"
                              placeholder="19.00"
                              style={{ width: 64 }}
                              value={draft.kickoff || ""}
                              onChange={(e) => setDraft("match", match.id, "kickoff", e.target.value)}
                            />
                          </td>
                          <td>{match.home_away}</td>
                          <td>
                            <input
                              type="text"
                              value={draft.opponent || ""}
                              onChange={(e) => setDraft("match", match.id, "opponent", e.target.value)}
                            />
                          </td>
                          <td>
                            <input
                              type="number" min="0" max="99"
                              value={draft.score_persib ?? ""}
                              onChange={(e) => setDraft("match", match.id, "score_persib", e.target.value)}
                            />
                          </td>
                          <td>
                            <input
                              type="number" min="0" max="99"
                              value={draft.score_opponent ?? ""}
                              onChange={(e) => setDraft("match", match.id, "score_opponent", e.target.value)}
                            />
                          </td>
                          <td>
                            <select
                              value={draft.status}
                              onChange={(e) => setDraft("match", match.id, "status", e.target.value)}
                            >
                              <option value="scheduled">Mendatang</option>
                              <option value="finished">Selesai</option>
                            </select>
                          </td>
                          <td>
                            <button className="btn btn-small" disabled={busy} onClick={() => saveMatch(match)}>
                              Simpan
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="admin-card">
              <h2 className="display">Tambah Laga</h2>
              <form onSubmit={addMatch}>
                <div className="form-grid">
                  <label className="field">
                    Ajang
                    <select
                      value={newMatch.competition}
                      onChange={(e) => setNewMatch({ ...newMatch, competition: e.target.value })}
                    >
                      <option value="super-league">Super League</option>
                      <option value="acl-two">ACL Two</option>
                      <option value="shopee-cup">Shopee Cup</option>
                    </select>
                  </label>
                  <label className="field">
                    Tanggal
                    <input type="date" value={newMatch.match_date}
                      onChange={(e) => setNewMatch({ ...newMatch, match_date: e.target.value })} />
                  </label>
                  <label className="field">
                    Kickoff (WIB, mis. 19.00)
                    <input type="text" placeholder="19.00" value={newMatch.kickoff}
                      onChange={(e) => setNewMatch({ ...newMatch, kickoff: e.target.value })} />
                  </label>
                  <label className="field">
                    HOME / AWAY
                    <select value={newMatch.home_away}
                      onChange={(e) => setNewMatch({ ...newMatch, home_away: e.target.value })}>
                      <option value="HOME">HOME</option>
                      <option value="AWAY">AWAY</option>
                    </select>
                  </label>
                  <label className="field">
                    Lawan
                    <input type="text" required value={newMatch.opponent}
                      onChange={(e) => setNewMatch({ ...newMatch, opponent: e.target.value })} />
                  </label>
                  <label className="field">
                    Stadion
                    <input type="text" value={newMatch.venue}
                      onChange={(e) => setNewMatch({ ...newMatch, venue: e.target.value })} />
                  </label>
                  <label className="field">
                    Catatan
                    <input type="text" value={newMatch.note}
                      onChange={(e) => setNewMatch({ ...newMatch, note: e.target.value })} />
                  </label>
                </div>
                <button className="btn" type="submit" disabled={busy} style={{ marginTop: 16 }}>
                  Tambah Laga
                </button>
              </form>
            </section>

            {["super-league", "shopee-cup"].map((competition) => (
              <section className="admin-card" key={competition}>
                <h2 className="display">
                  Klasemen {competition === "super-league" ? "Super League" : "Grup B Shopee Cup"}
                </h2>
                <div className="admin-scroll">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Pos</th><th>Tim</th><th>Main</th><th>M</th><th>S</th>
                        <th>K</th><th>GM</th><th>GK</th><th>Poin</th>
                        <th>Per Tanggal</th><th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.standings
                        .filter((s) => s.competition === competition)
                        .sort((a, b) => a.position - b.position)
                        .map((row) => {
                          const draft = draftFor("standing", row);
                          const num = (key) => (
                            <input
                              type="number" min="0"
                              value={draft[key] ?? ""}
                              onChange={(e) => setDraft("standing", row.id, key, e.target.value)}
                            />
                          );
                          return (
                            <tr key={row.id}>
                              <td>{num("position")}</td>
                              <td>
                                <input type="text" value={draft.team || ""}
                                  onChange={(e) => setDraft("standing", row.id, "team", e.target.value)} />
                              </td>
                              <td>{num("played")}</td>
                              <td>{num("won")}</td>
                              <td>{num("drawn")}</td>
                              <td>{num("lost")}</td>
                              <td>{num("gf")}</td>
                              <td>{num("ga")}</td>
                              <td>{num("points")}</td>
                              <td>
                                <input type="date" value={draft.updated_at || ""}
                                  onChange={(e) => setDraft("standing", row.id, "updated_at", e.target.value)} />
                              </td>
                              <td>
                                <button className="btn btn-small" disabled={busy} onClick={() => saveStanding(row)}>
                                  Simpan
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </section>
            ))}
          </>
        )}
      </main>
    </>
  );
}
