import { Btn, Chip } from "../ui";
import { SpiralEmblem } from "../GoldenRatioLoader";

export function IntroScreen({
  theme,
  startGame,
  seriesList,
  characterCount,
  seriesCount,
  questionCount,
  maxQuestions,
  onOpenSettings,
  onStartRanked,
  onStartDaily,
  dailyState,
  dailyAvailable,
  leaderboard,
}) {
  const modeCards = [
    {
      id: "classic",
      num: "01",
      title: "Steel Run",
      subtitle: "Classic",
      desc: "The full transcontinental run through the oracle's question stream.",
      cta: "Take the start ▸",
      onClick: startGame,
      bg: theme.white,
      color: theme.black,
      accent: theme.red,
    },
    {
      id: "daily",
      num: "02",
      title: "Daily Stage",
      subtitle: dailyAvailable ? "One attempt" : "Complete",
      desc: dailyAvailable
        ? "A single sanctioned stage each day. Defend your streak."
        : "Today's stage is run. Return at dawn.",
      cta: dailyAvailable ? "Ride out ▸" : "Finished",
      onClick: onStartDaily,
      bg: dailyAvailable ? theme.red : "#9a8f7a",
      color: theme.white,
      accent: theme.yellow,
    },
    {
      id: "ranked",
      num: "03",
      title: "Saint's Corpse",
      subtitle: "Ranked",
      desc: "High-stakes speed and precision. Climb the standings.",
      cta: "Compete ▸",
      onClick: onStartRanked,
      bg: theme.black,
      color: theme.yellow,
      accent: theme.red,
    },
  ];

  return (
    <div className="fade intro-screen" style={{ width: "100%", textAlign: "center" }}>
      <div className="menu-emblem">
        <SpiralEmblem uid="menu" />
      </div>

      <div style={{ marginBottom: 14 }}>
        <span className="menu-banner">Steel Ball Run Edition</span>
      </div>

      <div className="intro-title" style={{ fontSize: "clamp(40px,9vw,76px)", marginBottom: 12 }}>
        <div className="intro-line">Anime Anikator</div>
      </div>

      <p className="menu-tagline intro-sub" style={{ marginTop: 6, marginBottom: 20 }}>
        Think of a character. The oracle reads the spin and hunts it down in {maxQuestions} questions.
      </p>

      <div
        className="stagger"
        style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap", marginBottom: 28 }}
      >
        {[`${characterCount} Riders`, `${seriesCount} Worlds`, `${questionCount} Questions`, "5 Calls", "Adaptive Oracle"].map((s) => (
          <Chip key={s} theme={theme}>
            {s}
          </Chip>
        ))}
      </div>

      <div className="mode-temple-grid stagger" style={{ display: "grid", gap: 12, marginBottom: 26 }}>
        {modeCards.map((mode) => (
          <button
            key={mode.id}
            onClick={mode.onClick}
            className="mode-temple-card race-card"
            style={{
              "--ui-bg": mode.bg,
              "--ui-fg": mode.color,
              padding: "16px 18px",
              textAlign: "left",
              cursor: "pointer",
            }}
          >
            <div className="race-num">{mode.num}</div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 6 }}>
              <div style={{ fontFamily: "var(--font-display)", fontSize: 24, lineHeight: 1 }}>{mode.title}</div>
              <span style={{ fontFamily: "var(--font-display)", fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: mode.accent, border: `2px solid ${mode.accent}`, padding: "2px 7px" }}>
                {mode.subtitle}
              </span>
            </div>
            <div style={{ fontFamily: "'Spectral',serif", fontSize: 13.5, lineHeight: 1.5, opacity: 0.92, marginBottom: 10 }}>
              {mode.desc}
            </div>
            <div style={{ fontFamily: "var(--font-display)", letterSpacing: 1, textTransform: "uppercase", fontSize: 13, color: mode.accent }}>
              {mode.cta}
            </div>
          </button>
        ))}
      </div>

      <div className="stagger" style={{ display: "grid", gap: 10, marginBottom: 28 }}>
        <Btn onClick={onOpenSettings} bg={theme.white} color={theme.black} full theme={theme}>
          SETTINGS
        </Btn>
      </div>

      {leaderboard.length > 0 && (
        <div className="glass-panel" style={{ padding: 14, marginBottom: 24, textAlign: "left", "--ui-bg": theme.white }}>
          <div className="menu-section-title" style={{ marginBottom: 10 }}>Standings</div>
          {leaderboard.slice(0, 5).map((entry, index) => (
            <div key={entry.id} style={{ display: "flex", justifyContent: "space-between", fontFamily: "var(--font-display)", fontSize: 14, padding: "3px 0", color: theme.black }}>
              <span style={{ color: theme.red }}>#{index + 1}</span>
              <span>{entry.score} pts</span>
              <span>{entry.win ? "WIN" : "LOSS"}</span>
              <span>{entry.seconds}s</span>
            </div>
          ))}
        </div>
      )}

      <div style={{ marginBottom: 20, fontFamily: "var(--font-display)", letterSpacing: 1, color: theme.black }}>
        DAILY STREAK {dailyState.streak} &nbsp;·&nbsp; BEST {dailyState.bestStreak}
      </div>

      <div style={{ textAlign: "left" }}>
        <div className="menu-section-title" style={{ marginBottom: 12 }}>Roster</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 7, justifyContent: "flex-start" }}>
          {seriesList.map((s) => (
            <span key={s} className="roster-tag">
              {s}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
