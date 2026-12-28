import { getData } from "../lib/db.js";
import { COMPETITIONS } from "../lib/seed.js";
import Countdown from "./countdown.js";

export const dynamic = "force-dynamic";

const MONTHS = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];
const DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

function parseDate(value) {
  if (!value) return null;
  const [y, m, d] = value.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}
function formatDate(value) {
  const date = parseDate(value);
  if (!date) return "Tanggal belum ditentukan";
  return `${DAYS[date.getUTCDay()]}, ${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}
function formatDateShort(value) {
  const date = parseDate(value);
  if (!date) return "Belum ditentukan";
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()].slice(0, 3)} ${date.getUTCFullYear()}`;
}
function kickoffTarget(match) {
  if (!match.match_date || !match.kickoff) return null;
  const [hh, mm] = match.kickoff.split(".");
  return `${match.match_date}T${hh}:${mm}:00+07:00`;
}
function resultTag(match) {
  if (match.score_persib === null || match.score_opponent === null) return null;
  if (match.score_persib > match.score_opponent) return ["Menang", "result-win"];
  if (match.score_persib < match.score_opponent) return ["Kalah", "result-loss"];
  return ["Seri", "result-draw"];
}

function Logo({ name, alt, className }) {
  if (!name) return null;
  return <img src={`/logo/${name}`} alt={alt} className={className} loading="lazy" />;
}

function MatchCard({ match }) {
  const finished = match.status === "finished";
  const tag = finished ? resultTag(match) : null;
  const homeTeam = match.home_away === "HOME" ? "Persib Bandung" : match.opponent;
  const awayTeam = match.home_away === "HOME" ? match.opponent : "Persib Bandung";
  const homeLogo = match.home_away === "HOME" ? "persib" : match.opponent_logo;
  const awayLogo = match.home_away === "HOME" ? match.opponent_logo : "persib";
  const homeScore = match.home_away === "HOME" ? match.score_persib : match.score_opponent;
  const awayScore = match.home_away === "HOME" ? match.score_opponent : match.score_persib;

  return (
    <article className={`match-card${finished ? " finished" : ""}`}>
      <div className="match-date">
        <strong>{match.match_date ? formatDateShort(match.match_date) : "TBD"}</strong>
        {match.match_date ? DAYS[parseDate(match.match_date).getUTCDay()] : "Menunggu jadwal"}
      </div>
      <div className="match-main">
        <div className="match-teams">
          <Logo name={homeLogo} alt={`Logo ${homeTeam}`} />
          <span>{homeTeam}</span>
          <span className="vs">vs</span>
          <Logo name={awayLogo} alt={`Logo ${awayTeam}`} />
          <span>{awayTeam}</span>
        </div>
        <div className="match-meta">
          <span className={`badge ${match.home_away === "HOME" ? "badge-home" : "badge-away"}`}>
            {match.home_away}
          </span>
          <span className="badge badge-comp">{COMPETITIONS[match.competition]}</span>
          {match.venue ? <span>{match.venue}</span> : null}
          {match.note ? <span>{match.note}</span> : null}
        </div>
      </div>
      <div className="match-result">
        {finished && homeScore !== null && awayScore !== null ? (
          <>
            <div className="score">
              {homeScore}
              <span className="sep">–</span>
              {awayScore}
            </div>
            {tag ? <div className={`result-tag ${tag[1]}`}>{tag[0]}</div> : null}
          </>
        ) : match.kickoff ? (
          <div className="kickoff">
            {match.kickoff}
            <small>WIB</small>
          </div>
        ) : (
          <div className="kickoff">
            TBD
            <small>Belum ditentukan</small>
          </div>
        )}
      </div>
    </article>
  );
}

function StandingsTable({ rows, footnote }) {
  return (
    <>
      <div className="table-wrap">
        <table className="standings">
          <thead>
            <tr>
              <th scope="col">Pos</th>
              <th scope="col" className="team-col">Tim</th>
              <th scope="col">Main</th>
              <th scope="col">M</th>
              <th scope="col">S</th>
              <th scope="col">K</th>
              <th scope="col">GM</th>
              <th scope="col">GK</th>
              <th scope="col">SG</th>
              <th scope="col">Poin</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const gd = row.gf - row.ga;
              return (
                <tr key={row.id} className={row.team.startsWith("Persib") ? "persib-row" : ""}>
                  <td>
                    <span className={`pos${row.position <= 4 ? " pos-top" : ""}`}>{row.position}</span>
                  </td>
                  <td className="team-col">
                    <span className="team-cell">
                      <Logo name={row.logo} alt="" />
                      {row.team}
                    </span>
                  </td>
                  <td>{row.played}</td>
                  <td>{row.won}</td>
                  <td>{row.drawn}</td>
                  <td>{row.lost}</td>
                  <td>{row.gf}</td>
                  <td>{row.ga}</td>
                  <td>{gd > 0 ? `+${gd}` : gd}</td>
                  <td className="points-cell">{row.points}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {footnote ? <p className="table-footnote">{footnote}</p> : null}
    </>
  );
}

export default async function HomePage({ searchParams }) {
  const params = await searchParams;
  const filter = ["super-league", "acl-two", "shopee-cup"].includes(params?.ajang)
    ? params.ajang
    : "semua";

  let data;
  try {
    data = await getData();
  } catch (error) {
    return (
      <main className="container">
        <p className="notice notice-error">
          Data belum bisa dimuat. {String(error?.message || error)}
        </p>
      </main>
    );
  }

  const now = Date.now();
  const upcoming = data.matches
    .filter((m) => m.status !== "finished")
    .sort((a, b) => {
      if (!a.match_date && !b.match_date) return a.sort_order - b.sort_order;
      if (!a.match_date) return 1;
      if (!b.match_date) return -1;
      return a.match_date.localeCompare(b.match_date) || a.sort_order - b.sort_order;
    });
  const nextMatch =
    upcoming.find((m) => {
      const target = kickoffTarget(m);
      return target && new Date(target).getTime() > now;
    }) || upcoming.find((m) => m.match_date) || null;

  const visible = (list) =>
    filter === "semua" ? list : list.filter((m) => m.competition === filter);
  const upcomingVisible = visible(upcoming);
  const finishedVisible = visible(
    data.matches
      .filter((m) => m.status === "finished")
      .sort((a, b) => (b.match_date || "").localeCompare(a.match_date || "")),
  );

  const leagueStandings = data.standings
    .filter((s) => s.competition === "super-league")
    .sort((a, b) => a.position - b.position);
  const shopeeStandings = data.standings
    .filter((s) => s.competition === "shopee-cup")
    .sort((a, b) => a.position - b.position);
  const leagueUpdated = leagueStandings[0]?.updated_at;
  const shopeeUpdated = shopeeStandings[0]?.updated_at;
  const persibLeague = leagueStandings.find((s) => s.team.startsWith("Persib"));

  const filters = [
    ["semua", "Semua Ajang"],
    ["super-league", "Super League"],
    ["acl-two", "ACL Two"],
    ["shopee-cup", "Shopee Cup"],
  ];

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <img src="/logo/persib" alt="Logo Persib Bandung" className="header-crest" />
          <div>
            <h1 className="header-title display">
              Jadwal <span className="accent">Persib</span>
            </h1>
            <p className="header-sub">Musim 2026/2027</p>
          </div>
          {persibLeague ? (
            <div className="header-meta">
              <strong>
                Peringkat {persibLeague.position} · {persibLeague.points} poin
              </strong>
              Super League, {persibLeague.played} laga
            </div>
          ) : null}
        </div>
        <nav className="main-nav" aria-label="Navigasi utama">
          <a href="#laga-berikutnya">Laga Berikutnya</a>
          <a href="#jadwal">Jadwal &amp; Hasil</a>
          <a href="#klasemen-liga">Klasemen Liga</a>
          <a href="#klasemen-shopee">Grup B Shopee Cup</a>
        </nav>
      </header>

      <main className="container">
        {nextMatch ? (
          <section className="section" id="laga-berikutnya">
            <div className="next-match">
              <p className="next-match-label">
                Laga Berikutnya · {COMPETITIONS[nextMatch.competition]} · {nextMatch.home_away}
              </p>
              <div className="next-match-teams">
                <div className="next-team">
                  <Logo
                    name={nextMatch.home_away === "HOME" ? "persib" : nextMatch.opponent_logo}
                    alt=""
                  />
                  <div className="next-team-name display">
                    {nextMatch.home_away === "HOME" ? "Persib Bandung" : nextMatch.opponent}
                  </div>
                </div>
                <div className="next-vs display">VS</div>
                <div className="next-team">
                  <Logo
                    name={nextMatch.home_away === "HOME" ? nextMatch.opponent_logo : "persib"}
                    alt=""
                  />
                  <div className="next-team-name display">
                    {nextMatch.home_away === "HOME" ? nextMatch.opponent : "Persib Bandung"}
                  </div>
                </div>
              </div>
              <div className="next-match-info">
                <strong>{formatDate(nextMatch.match_date)}</strong>
                {nextMatch.kickoff ? <> · Pukul {nextMatch.kickoff} WIB</> : null}
                {nextMatch.venue ? <> · {nextMatch.venue}</> : null}
                {nextMatch.note ? <> · {nextMatch.note}</> : null}
              </div>
              {kickoffTarget(nextMatch) ? <Countdown target={kickoffTarget(nextMatch)} /> : null}
            </div>
          </section>
        ) : null}

        <section className="section" id="jadwal">
          <div className="section-head">
            <h2 className="section-title display">Jadwal &amp; Hasil</h2>
            <div className="section-note">Semua waktu WIB · HOME = kandang, AWAY = tandang</div>
          </div>
          <div className="filter-row" role="navigation" aria-label="Filter ajang">
            {filters.map(([value, label]) => (
              <a
                key={value}
                href={value === "semua" ? "/#jadwal" : `/?ajang=${value}#jadwal`}
                className={`filter-chip${filter === value ? " active" : ""}`}
              >
                {label}
              </a>
            ))}
          </div>

          <h3 className="display" style={{ color: "var(--navy-900)", margin: "6px 0 12px" }}>
            Laga Mendatang
          </h3>
          {upcomingVisible.length ? (
            <div className="match-list">
              {upcomingVisible.map((match) => (
                <MatchCard key={match.id} match={match} />
              ))}
            </div>
          ) : (
            <p className="empty-note">Tidak ada laga mendatang pada ajang ini.</p>
          )}

          <h3 className="display" style={{ color: "var(--navy-900)", margin: "28px 0 12px" }}>
            Hasil Terakhir
          </h3>
          {finishedVisible.length ? (
            <div className="match-list">
              {finishedVisible.map((match) => (
                <MatchCard key={match.id} match={match} />
              ))}
            </div>
          ) : (
            <p className="empty-note">Belum ada hasil tercatat pada ajang ini.</p>
          )}
        </section>

        <section className="section" id="klasemen-liga">
          <div className="section-head">
            <h2 className="section-title display">Klasemen Super League</h2>
            <div className="section-note">
              {leagueUpdated ? `Per ${formatDate(leagueUpdated)}` : ""}
            </div>
          </div>
          <StandingsTable
            rows={leagueStandings}
            footnote="Klasemen per 28 Desember 2026 pagi, sebelum laga hari itu (Arema FC vs Persita dan Borneo FC vs Madura United). Java United dan Isenmulang Kalteng FC tercatat pengurangan 2 poin pada tabel resmi; poin di atas sudah poin resmi. M = menang, S = seri, K = kalah, GM = gol memasukkan, GK = gol kemasukan, SG = selisih gol."
          />
        </section>

        <section className="section" id="klasemen-shopee">
          <div className="section-head">
            <h2 className="section-title display">Klasemen Grup B Shopee Cup</h2>
            <div className="section-note">
              {shopeeUpdated ? `Per ${formatDate(shopeeUpdated)}` : ""}
            </div>
          </div>
          <StandingsTable
            rows={shopeeStandings}
            footnote="Setelah matchday 4, 17 Desember 2026. Empat tim teratas grup melaju ke perempat final."
          />
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <span className="display">Jadwal Persib 2026/2027</span>
          <span>
            Jadwal dan klasemen dapat berubah mengikuti pengumuman resmi penyelenggara.
          </span>
          <a href="/admin">Panel Admin</a>
        </div>
      </footer>
    </>
  );
}
