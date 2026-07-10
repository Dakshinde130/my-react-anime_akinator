// Persistent app chrome: the top navigation bar, the summary stats strip, and the
// round-progress phase lane. Purely presentational — all state/actions come in via
// props so App.jsx owns no markup for these.

import { withAlpha } from "../engine/theme";

const PHASE_LANE_LABELS = ["Explore", "Narrow", "Tie-Break", "Lock", "Reveal"];

export function AppChrome({
  theme,
  phase,
  soundEnabled,
  dailyAvailable,
  gameMode,
  characterCount,
  bestStreak,
  oracleMood,
  stats,
  avgQuestions,
  learnedCount,
  phaseStep,
  onStartClassic,
  onStartDaily,
  onStartRanked,
  onToggleSound,
  onOpenSettings,
  children,
}) {
  const navButtons = [
    { l: phase !== "intro" ? "RE-ENTER FLOW" : "START FLOW", bg: theme.yellow, fn: onStartClassic },
    { l: "DAILY DRIFT", bg: dailyAvailable ? theme.orange : "#ddd", c: theme.black, fn: onStartDaily },
    { l: "RANKED PULSE", bg: gameMode === "ranked" ? theme.red : theme.white, c: gameMode === "ranked" ? theme.white : theme.black, fn: onStartRanked },
    { l: soundEnabled ? "SFX ON" : "SFX OFF", bg: theme.white, fn: onToggleSound },
    { l: "SETTINGS", bg: theme.white, fn: onOpenSettings },
    { l: `${characterCount} CHARACTERS`, bg: theme.black, c: theme.white },
    { l: `${bestStreak} STREAK`, bg: theme.red, c: theme.white },
  ];

  const winRate = stats.games ? Math.round((stats.wins / stats.games) * 100) : 0;
  const statItems = [
    ["Oracle", oracleMood.label],
    ["Games", stats.games],
    ["Win Rate", `${winRate}%`],
    ["Avg Q", avgQuestions],
    ["Learned", learnedCount],
  ];

  return (
    <>
      <nav
        className="top-nav"
        style={{
          padding: "0 28px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: 64,
          position: "sticky",
          top: 0,
          zIndex: 100,
          gap: 12,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div className="brand-mark">AO</div>
          <div className="brand-title">
            <div className="brand-top">Anikator Oracle</div>
            <div className="brand-sub">Liquid Glass Edition</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "flex-end" }}>
          {navButtons.map(({ l, bg, c, fn }) => (
            <button
              className="top-action-btn"
              key={l}
              onClick={fn}
              style={{
                "--ui-bg": bg,
                "--ui-fg": c || theme.black,
                "--ui-border": theme.black,
                "--ui-shadow": theme.black,
                padding: "7px 14px",
                fontFamily: theme.font,
                fontWeight: 800,
                fontSize: 12,
                letterSpacing: 1,
                textTransform: "uppercase",
                cursor: fn ? "pointer" : "default",
              }}
            >
              {l}
            </button>
          ))}
        </div>
      </nav>

      <main
        style={{
          maxWidth: 760,
          margin: "0 auto",
          padding: "44px 20px 80px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 16,
        }}
      >
        <div
          className="stats-strip fade"
          style={{
            width: "100%",
            "--ui-bg": withAlpha(theme.white, 0.72),
            "--ui-border": theme.black,
            padding: "10px 14px",
            display: "grid",
            gridTemplateColumns: "repeat(5,minmax(0,1fr))",
            gap: 8,
            textAlign: "center",
          }}
        >
          {statItems.map(([label, value]) => (
            <div key={label} className="stats-item">
              <div style={{ fontSize: 10, letterSpacing: 2, color: "var(--theme-ink-soft)", textTransform: "uppercase" }}>{label}</div>
              <div style={{ fontSize: 20, fontWeight: 900, color: label === "Oracle" ? oracleMood.color : "var(--theme-ink)" }}>
                {label === "Oracle" ? `${oracleMood.face} ${value}` : value}
              </div>
            </div>
          ))}
        </div>

        <div className="phase-lane fade" aria-label="round-progress">
          {PHASE_LANE_LABELS.map((label, idx) => (
            <div key={label} className={`phase-node ${idx <= phaseStep ? "active" : ""}`}>
              {label}
            </div>
          ))}
        </div>

        {children}
      </main>
    </>
  );
}
