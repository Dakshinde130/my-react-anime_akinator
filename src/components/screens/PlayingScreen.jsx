import { Btn, Card, Chip, HR } from "../ui";

export function PlayingScreen({
  theme,
  qCount,
  maxQuestions,
  candidatesCount,
  confidence,
  pct,
  thinking,
  currentQ,
  answer,
  history,
  histRef,
  answerOptions,
  onUndo,
  canUndo,
  onUseFifty,
  onUseSeries,
  canUseFifty,
  canUseSeries,
  notes,
  liveTopGuesses,
  onGiveUp,
  gameMode,
  elapsedSeconds,
  tieBreakerLeft,
  flowStreak,
}) {
  const answerColors = {
    yes: { bg: theme.yellow, color: theme.black },
    probably: { bg: theme.black, color: theme.yellow },
    idk: { bg: theme.white, color: theme.black },
    probablyNot: { bg: theme.black, color: theme.white },
    no: { bg: theme.red, color: theme.white },
  };

  return (
    <div className="fade" style={{ width: "100%" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 14,
          flexWrap: "wrap",
          gap: 8,
        }}
      >
        <div style={{ display: "flex", gap: 8 }}>
          <Chip bg={theme.red} color={theme.white} theme={theme}>
            Q {qCount + 1}/{maxQuestions}
          </Chip>
          <Chip bg={theme.black} color={theme.yellow} theme={theme}>
            Pool: {candidatesCount}
          </Chip>
        </div>
        <span
          style={{
            fontFamily: theme.font,
            fontWeight: 700,
            fontSize: 12,
            color: "var(--theme-ink-soft)",
            letterSpacing: 2,
            textTransform: "uppercase",
          }}
        >
          Confidence: <strong style={{ color: theme.black }}>{confidence}%</strong>
        </span>
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: 10, flexWrap: "wrap" }}>
        <Chip bg={theme.white} color={theme.black} theme={theme}>Mode: {gameMode}</Chip>
        <Chip bg={theme.white} color={theme.black} theme={theme}>Time: {elapsedSeconds}s</Chip>
        {tieBreakerLeft > 0 && <Chip bg={theme.red} color={theme.white} theme={theme}>Rapid Fire: {tieBreakerLeft} left</Chip>}
        {flowStreak >= 2 && <Chip bg={theme.black} color={theme.yellow} theme={theme}>Flow x{flowStreak}</Chip>}
      </div>

      <div className="confidence-rail" aria-hidden="true" style={{ marginBottom: 14 }}>
        <div className="confidence-fill" style={{ width: `${Math.max(8, confidence)}%` }} />
      </div>

      <div
        className="fluid-progress-track"
        style={{
          height: 10,
          marginBottom: 18,
          overflow: "hidden",
          borderRadius: 999,
        }}
      >
        <div className="fluid-progress-bar" style={{ height: "100%", width: `${pct}%` }} />
      </div>

      {liveTopGuesses.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
          {liveTopGuesses.map((candidate) => (
            <div key={candidate.name} className="live-pill">
              <Chip bg={theme.white} color={theme.black} theme={theme}>
              {candidate.name} {Math.round(candidate.probability * 100)}%
              </Chip>
            </div>
          ))}
        </div>
      )}

      <Card theme={theme} style={{ "--flow-mult": flowStreak >= 3 ? 0.8 : 1 }}>
        <div className="oracle-stage">
        <div
          className={`question-orb ${thinking ? "orb-thinking" : "orb-ready"}`}
          style={{
            width: 56,
            height: 56,
            "--ui-bg": thinking ? theme.red : theme.yellow,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 28,
            marginBottom: 18,
            transition: "background .2s",
          }}
        >
          {thinking ? (
            <span style={{ display: "inline-flex", gap: 3, alignItems: "center" }}>
              {[0, 1, 2].map((idx) => (
                <span
                  key={idx}
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background: theme.black,
                    animation: `bob 1s ease-in-out ${idx * 0.1}s infinite`,
                  }}
                />
              ))}
            </span>
          ) : "?"}
        </div>
        </div>

        <div
          key={currentQ.id}
          className="question-core question-slam"
          aria-live="polite"
          style={{
            fontFamily: theme.font,
            fontWeight: 900,
            fontSize: "clamp(20px,4vw,32px)",
            color: thinking ? "var(--theme-ink-soft)" : theme.black,
            lineHeight: 1.15,
            marginBottom: 20,
            textTransform: "uppercase",
            letterSpacing: -0.3,
          }}
        >
          {thinking ? "PROCESSING..." : currentQ.q}
        </div>

        <div className="stagger answer-grid" style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 10, marginBottom: 10 }}>
          {answerOptions.map((option) => {
            const colors = answerColors[option.value] || { bg: theme.black, color: theme.yellow };
            return (
              <Btn
                key={option.value}
                bg={colors.bg}
                color={colors.color}
                onClick={() => answer(option.value)}
                disabled={thinking}
                theme={theme}
              >
                {option.label}
              </Btn>
            );
          })}
        </div>

        <div className="stagger" style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 10 }}>
          <Btn bg={theme.white} color={theme.black} onClick={onUndo} disabled={thinking || !canUndo} theme={theme}>
            UNDO
          </Btn>
          <Btn bg={theme.white} color={theme.black} onClick={onGiveUp} disabled={thinking} theme={theme}>
            GIVE UP
          </Btn>
          <Btn bg={theme.black} color={theme.yellow} onClick={onUseFifty} disabled={thinking || !canUseFifty} theme={theme}>
            50 / 50
          </Btn>
          <Btn bg={theme.black} color={theme.yellow} onClick={onUseSeries} disabled={thinking || !canUseSeries} theme={theme}>
            SERIES HINT
          </Btn>
        </div>

        {notes.length > 0 && (
          <>
            <HR />
            <div style={{ display: "grid", gap: 6 }}>
              {notes.map((note, idx) => (
                <div key={`${note}-${idx}`} style={{ fontFamily: theme.font, fontWeight: 700, color: "#666", fontSize: 13 }}>
                  {note}
                </div>
              ))}
            </div>
          </>
        )}

        {history.length > 0 && (
          <>
            <HR />
            <div
              style={{
                fontFamily: theme.font,
                fontWeight: 700,
                fontSize: 11,
                letterSpacing: 3,
                color: "#aaa",
                textTransform: "uppercase",
                marginBottom: 8,
              }}
            >
              Question History
            </div>
            <div className="hs" style={{ maxHeight: 110, overflowY: "auto" }} ref={histRef}>
              {history.map((h, i) => (
                <div
                  key={`${h.q}-${i}`}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontFamily: theme.font,
                    fontSize: 12,
                    color: "#777",
                    padding: "3px 0",
                    borderBottom: "1px solid #f5f5f5",
                    letterSpacing: 0.5,
                    textTransform: "uppercase",
                  }}
                >
                  <span
                    style={{
                      flex: 1,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                      paddingRight: 8,
                    }}
                  >
                    {String(i + 1).padStart(2, "0")}. {h.q}
                  </span>
                  <span style={{ fontWeight: 900, flexShrink: 0 }}>{String(h.a).toUpperCase()}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
