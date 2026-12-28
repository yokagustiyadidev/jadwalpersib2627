"use client";
import { useMemo, useState } from "react";

const COMP = { "super-league": "Super League", "acl-two": "ACL Two", "shopee-cup": "Shopee Cup" };
const MONTHS = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];

export default function SearchMatches({ matches }) {
  const [q, setQ] = useState("");
  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (needle.length < 2) return null;
    return matches.filter((m) => {
      const dateText = m.match_date
        ? `${m.match_date} ${Number(m.match_date.slice(8, 10))} ${MONTHS[Number(m.match_date.slice(5, 7)) - 1]} ${m.match_date.slice(0, 4)}`
        : "";
      const hay = `${m.opponent} persib bandung ${COMP[m.competition] || ""} ${m.home_away} ${m.venue || ""} ${dateText}`.toLowerCase();
      return needle.split(/\s+/).every((w) => hay.includes(w));
    }).sort((a, b) => String(a.match_date || "9999").localeCompare(String(b.match_date || "9999")));
  }, [q, matches]);

  return (
    <div className="search-box">
      <label className="search-label" htmlFor="cari-laga">Cari pertandingan</label>
      <input
        id="cari-laga"
        className="search-input"
        type="search"
        placeholder="Ketik lawan, ajang, atau tanggal — mis. Borneo, ACL, Januari"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        autoComplete="off"
      />
      {results ? (
        results.length ? (
          <div className="match-list search-results">
            {results.map((m) => {
              const home = m.home_away === "HOME" ? "Persib Bandung" : m.opponent;
              const away = m.home_away === "HOME" ? m.opponent : "Persib Bandung";
              const hs = m.home_away === "HOME" ? m.score_persib : m.score_opponent;
              const as = m.home_away === "HOME" ? m.score_opponent : m.score_persib;
              return (
                <article key={m.id} className={`match-card ${m.home_away === "HOME" ? "card-home" : "card-away"}`}>
                  <div className="match-date">
                    <strong>{m.match_date ? `${Number(m.match_date.slice(8, 10))} ${MONTHS[Number(m.match_date.slice(5, 7)) - 1].slice(0, 3)} ${m.match_date.slice(0, 4)}` : "TBD"}</strong>
                    {COMP[m.competition]}
                  </div>
                  <div className="match-main">
                    <div className="match-body">
                      <div className="match-teams">
                        <span className="team-side">
                          {m.home_away === "HOME" ? <img src="/logo/persib" alt="" /> : m.opponent_logo ? <img src={`/logo/${m.opponent_logo}`} alt="" /> : null}
                          <span className="team-name">{home}</span>
                        </span>
                        <span className="team-side">
                          {m.home_away === "HOME" ? (m.opponent_logo ? <img src={`/logo/${m.opponent_logo}`} alt="" /> : null) : <img src="/logo/persib" alt="" />}
                          <span className="team-name">{away}</span>
                        </span>
                      </div>
                      <span className="match-value">
                        {m.status === "finished" && hs !== null && as !== null ? (
                          <span className="score">{hs}<span className="sep">–</span>{as}</span>
                        ) : (
                          <><span className="kickoff">{m.kickoff || "TBD"}</span><span className="kickoff-unit">WIB</span></>
                        )}
                      </span>
                    </div>
                    <div className="match-meta">
                      <span className={`badge ${m.home_away === "HOME" ? "badge-home" : "badge-away"}`}>{m.home_away}</span>
                      <span className="badge badge-comp">{COMP[m.competition]}</span>
                      {m.venue ? <span>{m.venue}</span> : null}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <p className="empty-note">Tidak ada pertandingan yang cocok dengan “{q}”.</p>
        )
      ) : null}
    </div>
  );
}
