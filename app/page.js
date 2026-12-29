import { getData, getDataVersion } from "../lib/db.js";
import { COMPETITIONS } from "../lib/seed.js";
import Countdown from "./countdown.js";
import FilterAjang from "./filter-ajang.js";
import SearchMatches from "./search.js";
import PersibCharts from "./charts.js";
import FeedbackSection from "./feedback.js";
import LiveRefresh from "./live-refresh.js";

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
  return <img src={`/logo/${name}?v=2`} alt={alt} className={className} loading="lazy" />;
}

// Ikon putih baris info laga berikutnya: kalender, jam, stadion, penanda.
function InfoIcon({ kind }) {
  const paths = {
    kalender: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
    jam: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    stadion: <><ellipse cx="12" cy="13" rx="9" ry="5.5" /><ellipse cx="12" cy="13" rx="4" ry="2" /><path d="M3.5 10.5C5 7.8 8.3 6 12 6s7 1.8 8.5 4.5" /></>,
    penanda: <><path d="M5 21V4" /><path d="M5 4h12l-2.5 4L17 12H5" /></>,
  };
  return (
    <svg className="info-icon" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="1.9"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[kind]}
    </svg>
  );
}

function MatchCard({ match, isNext }) {
  const finished = match.status === "finished";
  const tag = finished ? resultTag(match) : null;
  const homeTeam = match.home_away === "HOME" ? "Persib Bandung" : match.opponent;
  const awayTeam = match.home_away === "HOME" ? match.opponent : "Persib Bandung";
  const homeLogo = match.home_away === "HOME" ? "persib" : match.opponent_logo;
  const awayLogo = match.home_away === "HOME" ? match.opponent_logo : "persib";
  const homeScore = match.home_away === "HOME" ? match.score_persib : match.score_opponent;
  const awayScore = match.home_away === "HOME" ? match.score_opponent : match.score_persib;

  return (
    <article
      className={`match-card ${match.home_away === "HOME" ? "card-home" : "card-away"}${finished ? " finished" : ""}${isNext ? " is-next" : ""}`}
      id={isNext ? "laga-berikutnya-kartu" : undefined}
      data-competition={match.competition}
    >
      <div className="match-date">
        <strong>{match.match_date ? formatDateShort(match.match_date) : "TBD"}</strong>
        {match.match_date ? DAYS[parseDate(match.match_date).getUTCDay()] : "Menunggu jadwal"}
        {isNext ? <span className="next-flag">Berikutnya</span> : null}
      </div>
      <div className="match-main">
        <div className="match-body">
          <div className="match-teams">
            <span className="team-side">
              <Logo name={homeLogo} alt={`Logo ${homeTeam}`} />
              <span className="team-name">{homeTeam}</span>
            </span>
            <span className="team-side">
              <Logo name={awayLogo} alt={`Logo ${awayTeam}`} />
              <span className="team-name">{awayTeam}</span>
            </span>
          </div>
          <span className="match-value">
            {finished && homeScore !== null && awayScore !== null ? (
              <>
                <span className="score">
                  {homeScore}
                  <span className="sep">–</span>
                  {awayScore}
                </span>
                {tag ? <span className={`result-tag ${tag[1]}`}>{tag[0]}</span> : null}
              </>
            ) : match.kickoff ? (
              <>
                <span className="kickoff">{match.kickoff}</span>
                <span className="kickoff-unit">WIB</span>
              </>
            ) : (
              <>
                <span className="kickoff">TBD</span>
                <span className="kickoff-unit">Belum ditentukan</span>
              </>
            )}
          </span>
        </div>
        <div className="match-meta">
          <span className={`badge ${match.home_away === "HOME" ? "badge-home" : "badge-away"}`}>
            {match.home_away}
          </span>
          <span className="badge badge-comp">{COMPETITIONS[match.competition]}</span>
          {match.venue ? <span>{match.venue}</span> : null}
          {match.note ? <span>{match.note}</span> : null}
          {!finished && match.match_date ? (
            <a className="calendar-btn" href={`/kalender?id=${match.id}`}>+ Kalender</a>
          ) : null}
        </div>
        {finished && match.score_persib > 0 ? (
          <details className="scorers">
            <summary>Pencetak gol Persib</summary>
            {match.scorers ? (
              <ul>{match.scorers.split(";").map((g) => <li key={g}>{g.trim()}</li>)}</ul>
            ) : (
              <p>Data pencetak gol laga ini belum tersedia.</p>
            )}
          </details>
        ) : null}
      </div>
    </article>
  );
}

const SHORT_TEAM = {
  "Persib Bandung": "Persib",
  "Persija Jakarta": "Persija",
  "Persita Tangerang": "Persita",
  "Bhayangkara FC": "Bhayangkara",
  "Isenmulang Kalteng FC": "Isenmulang",
  "PSIM Yogyakarta": "PSIM",
  "Persijap Jepara": "Persijap",
  "Persebaya Surabaya": "Persebaya",
  "Garudayaksa FC": "Garudayaksa",
  "Johor Darul Ta'zim": "Johor DT",
  "Lion City Sailors": "Lion City",
  "Cong An Ha Noi": "Cong An",
  "PKR Svay Rieng": "Svay Rieng",
};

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
                      <span className="team-full">{row.team}</span>
                      <span className="team-short">{SHORT_TEAM[row.team] || row.team}</span>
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
  const tab = ["jadwal", "hasil", "klasemen", "statistik", "skuad", "bagan", "saran"].includes(params?.tab)
    ? params.tab
    : params?.tab === "performa"
      ? "statistik"
      : "jadwal";
  const sub = params?.sub === "performa" ? "performa" : "gol";

  let data;
  let dataVersion = null;
  try {
    data = await getData();
    try { dataVersion = await getDataVersion(); } catch {}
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
  // Satu daftar kronologis: kartu yang sama menampilkan jam sebelum
  // laga dan skor di kanan kartu begitu laga selesai diisi.
  const tabMatches = data.matches.filter((m) =>
    tab === "hasil" ? m.status === "finished" : m.status !== "finished",
  );
  const allVisible = [...tabMatches].sort((a, b) => {
      if (!a.match_date && !b.match_date) return a.sort_order - b.sort_order;
      if (!a.match_date) return 1;
      if (!b.match_date) return -1;
      return a.match_date.localeCompare(b.match_date) || a.sort_order - b.sort_order;
    });

  const leagueStandings = data.standings
    .filter((s) => s.competition === "super-league")
    .sort((a, b) => a.position - b.position);
  const shopeeStandings = data.standings
    .filter((s) => s.competition === "shopee-cup")
    .sort((a, b) => a.position - b.position);
  const leagueUpdated = leagueStandings[0]?.updated_at;
  const shopeeUpdated = shopeeStandings[0]?.updated_at;
  const filters = [
    ["semua", "Semua Ajang"],
    ["super-league", "Super League"],
    ["acl-two", "ACL Two"],
    ["shopee-cup", "Shopee Cup"],
  ];

  return (
    <>
      <LiveRefresh initialVersion={dataVersion} />
      <header className="site-header">
        <div className="header-inner">
          <img src="/logo/persib?v=2" alt="Logo Persib Bandung" className="header-crest" />
          <div>
            <h1 className="header-title display">
              Jadwal<span className="accent">sib!</span>
            </h1>
            <p className="header-sub">Musim 2026/2027 · MANAH JEUNG GETIHNA #NYAAHKAPERSIB</p>
          </div>
          <div className="apk-download-wrap">
            <a
              className="apk-download display"
              href="/api/download-apk?src=web"
              download="JADWALSIB!.apk"
            >
              <svg className="apk-download-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v12M6.5 10.5 12 16l5.5-5.5M4 20h16"/></svg>
              <span className="apk-download-text">
                Download APK Android
                <small>0,4 MB</small>
              </span>
            </a>
            <span className="apk-powered">Powered by V-Project</span>
          </div>
        </div>
        <nav className="main-nav" aria-label="Navigasi utama">
          <a href="/?tab=jadwal" className={tab === "jadwal" ? "active" : ""}><svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>Jadwal</a>
          <a href="/?tab=hasil" className={tab === "hasil" ? "active" : ""}><svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>Hasil</a>
          <a href="/?tab=klasemen" className={tab === "klasemen" ? "active" : ""}><svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM7 6H4a2 2 0 0 0 2 4h1M17 6h3a2 2 0 0 1-2 4h-1"/></svg>Klasemen</a>
          <a href="/?tab=statistik" className={tab === "statistik" ? "active" : ""}><svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 17l6-6 4 4 8-8M15 7h6v6"/></svg>Statistik</a>
          <a href="/?tab=skuad" className={tab === "skuad" ? "active" : ""}><svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.4 3.4-5 6.5-5s5.7 1.6 6.5 5M16 5.2a3.5 3.5 0 0 1 0 5.9M17.8 15.3c2 .6 3.3 2.1 3.8 4.7"/></svg>Skuad</a>
          <a href="/?tab=bagan" className={tab === "bagan" ? "active" : ""}><svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM7 6H4a2 2 0 0 0 2 4h1M17 6h3a2 2 0 0 1-2 4h-1"/></svg>Bagan ACL Two</a>
          <a href="/?tab=saran" className={`nav-support${tab === "saran" ? " active" : ""}`}>Saran &amp; Dukung</a>
        </nav>
      </header>

      <main className="container">
        {tab === "jadwal" ? <SearchMatches matches={data.matches} /> : null}
        {tab === "jadwal" && nextMatch ? (
          <section className="section" id="laga-berikutnya">
            <div className="next-match">
              <p className="next-match-label">
                <span className="next-pill">★ Laga Berikutnya</span>
                <span className="next-comp">{COMPETITIONS[nextMatch.competition]} · {nextMatch.home_away}</span>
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
                <span><InfoIcon kind="kalender" />{formatDate(nextMatch.match_date)}</span>
                {nextMatch.kickoff ? <span><InfoIcon kind="jam" />Pukul {nextMatch.kickoff} WIB</span> : null}
                {nextMatch.venue ? <span><InfoIcon kind="stadion" />{nextMatch.venue}</span> : null}
                {nextMatch.note ? <span><InfoIcon kind="penanda" />{nextMatch.note}</span> : null}
              </div>
              {kickoffTarget(nextMatch) ? <Countdown target={kickoffTarget(nextMatch)} /> : null}
              <p><a className="calendar-btn calendar-btn-big" href={`/kalender?id=${nextMatch.id}`}>Tambah ke Kalender <span aria-hidden="true">›</span></a></p>
            </div>
          </section>
        ) : null}

        {tab === "jadwal" || tab === "hasil" ? (
        <section className="section" id="jadwal">
          <div className="section-head">
            <h2 className="section-title display">
              {tab === "hasil" ? "Hasil Pertandingan" : "Jadwal Pertandingan"}
            </h2>
            <div className="section-note">Semua waktu WIB · HOME = kandang, AWAY = tandang</div>
          </div>
          <FilterAjang tab={tab} initial={filter} />

          <p className="score-hint">
            {tab === "hasil"
              ? "Semua laga yang sudah dimainkan, skor tampil di kanan kartu. Laga berikutnya ada di tab Jadwal."
              : "Jam kickoff tampil di kanan kartu; begitu laga selesai, posisi yang sama menampilkan skor dan kartunya pindah ke tab Hasil."}
          </p>
          {allVisible.length ? (
            <>
            <div className="match-list">
              {allVisible.map((match) => (
                <MatchCard
                  key={match.id}
                  match={match}
                  isNext={nextMatch && match.id === nextMatch.id}
                />
              ))}
            </div>
            <p className="empty-note" id="jadwal-kosong" style={{ display: "none" }}>Tidak ada laga pada ajang ini.</p>
            </>
          ) : (
            <p className="empty-note">Tidak ada laga pada ajang ini.</p>
          )}
        </section>
        ) : null}

        {tab === "klasemen" ? (
        <>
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
        </>
        ) : null}

        {tab === "statistik" ? (
          <div className="filter-row" role="tablist" aria-label="Statistik">
            <a href="/?tab=statistik&sub=gol" className={`filter-chip${sub === "gol" ? " active" : ""}`}>Gol &amp; Assist</a>
            <a href="/?tab=statistik&sub=performa" className={`filter-chip${sub === "performa" ? " active" : ""}`}>Performa Tim</a>
          </div>
        ) : null}

        {tab === "statistik" && sub === "gol" ? (() => {
          const bySlug = Object.fromEntries((data.people || []).map((p) => [p.slug, p]));
          const stats = (data.stats || []).map((t) => ({ ...t, person: bySlug[t.slug], total: t.goals_league + t.goals_acl + t.goals_shopee }));
          const scorers = stats.filter((t) => t.total > 0).sort((a, b) => b.total - a.total || b.goals_league - a.goals_league);
          const assists = stats.filter((t) => t.assists_league > 0).sort((a, b) => b.assists_league - a.assists_league);
          const row = (t, i, value, label, detail) => (
            <div key={t.slug} className="stat-row">
              <span className="stat-rank display">{i + 1}</span>
              <img src={`/foto/${t.slug}?v=9`} alt={t.person?.name || t.slug} className="stat-photo" loading="lazy" />
              <span className="stat-name">
                <strong>{t.person?.name || t.slug}</strong>
                <small>{t.person?.position || ""}{t.person?.number ? ` · No. ${t.person.number}` : ""}</small>
                {detail ? <small className="stat-detail">{detail}</small> : null}
              </span>
              <span className="stat-value display">{value}<small>{label}</small></span>
            </div>
          );
          return (
            <>
              <section className="section" id="top-skor">
                <div className="section-head">
                  <h2 className="section-title display">Pencetak Gol Terbanyak</h2>
                  <div className="section-note">Semua ajang · per 20 Desember 2026</div>
                </div>
                <div className="stat-list">
                  {scorers.map((t, i) => row(t, i, t.total, "gol", `Liga ${t.goals_league} · ACL Two ${t.goals_acl} · Shopee Cup ${t.goals_shopee}`))}
                </div>
              </section>
              <section className="section" id="top-assist">
                <div className="section-head">
                  <h2 className="section-title display">Assist Terbanyak</h2>
                  <div className="section-note">Super League · per 20 Desember 2026</div>
                </div>
                <div className="stat-list">
                  {assists.map((t, i) => row(t, i, t.assists_league, "assist", ""))}
                </div>
                <p className="table-footnote">
                  Gol dihitung dari Super League, ACL Two, dan Shopee Cup. Assist hanya Super League,
                  dicocokkan per laga dari data FotMob dan laporan media karena operator liga tidak
                  menerbitkan statistik assist resmi. Sumber diolah infobdg.com dari I.League, AFC, dan persib.co.id.
                </p>
              </section>
            </>
          );
        })() : null}

        {tab === "statistik" && sub === "performa" ? (() => {
          const perf = [...(data.performa || [])].sort((a, b) => a.week - b.week);
          const known = perf.filter((p) => p.position != null);
          const last = known[known.length - 1];
          const best = known.length ? Math.min(...known.map((p) => p.position)) : null;
          const missing = perf.filter((p) => p.position == null).map((p) => p.week);
          return (
            <section className="section" id="performa-persib">
              <div className="section-head">
                <h2 className="section-title display">Performa Persib</h2>
                <div className="section-note">Super League · posisi klasemen per pekan</div>
              </div>
              <p className="score-hint">
                Naik-turun peringkat Persib di klasemen tiap pekan
                {last ? ` — terakhir peringkat ${last.position} pada pekan ${last.week}` : ""}
                {best ? `, terbaik peringkat ${best}` : ""}. Makin ke atas garisnya, makin baik peringkatnya.
              </p>
              <PersibCharts matches={data.matches} performa={perf} />
              {missing.length ? (
                <p className="table-footnote">
                  Posisi pekan {missing.join(", ")} belum ditemukan dari sumber klasemen per pekan,
                  jadi garisnya putus di titik itu dan tidak dikarang.
                </p>
              ) : null}
            </section>
          );
        })() : null}

        {tab === "skuad" ? (() => {
          const groups = [["staf", "Staf Pelatih"], ["kiper", "Penjaga Gawang"], ["bek", "Pemain Belakang"], ["tengah", "Pemain Tengah"], ["depan", "Penyerang"]];
          return groups.map(([role, title]) => {
            const members = (data.people || []).filter((p) => p.role === role);
            return (
            <section className="section squad-section" key={role} id={`skuad-${role}`}>
              <div className="section-head">
                <h2 className="section-title display">{title}</h2>
                <div className="section-note">{members.length} orang</div>
              </div>
              <div className="squad-list">
                {members.map((p) => (
                  <div key={p.slug} className="squad-row">
                    <div className="squad-number display">{p.number || "–"}</div>
                    <img src={`/foto/${p.slug}?v=9`} alt={p.name} className="squad-photo" loading="lazy" />
                    <div className="squad-info">
                      <div className="squad-name">{p.name}</div>
                      <span className="squad-pos">{p.position}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
            );
          });
        })() : null}

        {tab === "bagan" ? (() => {
          const bracket = data.bracket || [];
          const rounds = [["16-besar", "16 Besar"], ["perempat-final", "Perempat Final"], ["semifinal", "Semifinal"]];
          const scoreBox = (v) => (
            <span className={`tie-score${v === null || v === undefined ? " tie-score-empty" : ""}`}>
              {v === null || v === undefined ? "–" : v}
            </span>
          );
          const teamRow = (tie, side) => {
            const team = side === 1 ? tie.team1 : tie.team2;
            const logo = side === 1 ? tie.logo1 : tie.logo2;
            const leg1 = side === 1 ? tie.leg1_team1 : tie.leg1_team2;
            const leg2 = side === 1 ? tie.leg2_team1 : tie.leg2_team2;
            const isWinner = tie.winner && team && tie.winner === team;
            const isPersib = team && team.startsWith("Persib");
            return (
              <div className={`tie-team${isWinner ? " tie-winner" : ""}${isPersib ? " tie-persib" : ""}`}>
                {logo ? <Logo name={logo} alt="" className="tie-logo" /> : <span className="tie-logo tie-logo-empty" />}
                <span className="tie-name">{team || "Pemenang"}</span>
                {scoreBox(leg1)}
                {tie.round === "final" ? null : scoreBox(leg2)}
              </div>
            );
          };
          const tieCard = (tie) => (
            <article key={tie.id} className={`tie-card${tie.id === "timur-16-3" ? " tie-highlight" : ""}${tie.round === "final" ? " tie-final" : ""}`}>
              <div className="tie-head">
                <span>{tie.round === "final" ? "Final" : tie.region === "timur" ? "Wilayah Timur" : "Wilayah Barat"}</span>
                <span className="tie-legs">{tie.round === "final" ? "Skor" : "L1 · L2"}</span>
              </div>
              {teamRow(tie, 1)}
              {teamRow(tie, 2)}
              {tie.note ? <div className="tie-note">{tie.note}</div> : null}
            </article>
          );
          const regionBlock = (region, title) => (
            <section className="section" key={region} id={`bagan-${region}`}>
              <div className="section-head">
                <h2 className="section-title display">{title}</h2>
                <div className="section-note">Dua leg kandang-tandang</div>
              </div>
              <div className="bracket-grid">
                {rounds.map(([round, label]) => (
                  <div className="bracket-col" key={round}>
                    <h3 className="bracket-round display">{label}</h3>
                    <div className="bracket-col-ties">
                      {bracket
                        .filter((t) => t.region === region && t.round === round)
                        .sort((a, b) => a.slot - b.slot)
                        .map(tieCard)}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
          const final = bracket.find((t) => t.round === "final");
          return (
            <>
              <section className="section" id="bagan-acl-two">
                <div className="section-head">
                  <h2 className="section-title display">Bagan ACL Two</h2>
                  <div className="section-note">Babak gugur 2026/2027</div>
                </div>
                <p className="score-hint">
                  Persib menghadapi BG Pathum United pada 11 dan 18 Februari 2027.
                  Skor tiap leg dan pemenang terisi di kolomnya begitu laga selesai.
                </p>
              </section>
              {regionBlock("timur", "Wilayah Timur")}
              {regionBlock("barat", "Wilayah Barat")}
              {final ? (
                <section className="section" id="bagan-final">
                  <div className="section-head">
                    <h2 className="section-title display">Final</h2>
                    <div className="section-note">Satu laga · tuan rumah Wilayah Timur</div>
                  </div>
                  <div className="bracket-final-wrap">{tieCard(final)}</div>
                </section>
              ) : null}
            </>
          );
        })() : null}
        {tab === "saran" ? <FeedbackSection /> : null}
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <span className="display">Jadwal Persib 2026/2027</span>
          <span>
            Jadwal dan klasemen dapat berubah mengikuti pengumuman resmi penyelenggara.
          </span>
        </div>
      </footer>
    </>
  );
}
