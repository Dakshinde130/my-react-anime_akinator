import { Btn, Card, Chip, HR, Orb } from "../ui";

export function LoseScreen({
  theme,
  qCount,
  maxQuestions,
  characterCount,
  wrongGuesses,
  maxWrongGuesses,
  onPlayAgain,
  onMainMenu,
  runRecap,
  onTeach,
}) {
  return (
    <div className="fade phase-screen" style={{ width: "100%" }}>
      <Card theme={theme}>
        <Orb emoji="X" bg={theme.red} size={90} anim="none" theme={theme} />
        <div
          style={{
            fontFamily: theme.font,
            fontWeight: 900,
            textAlign: "center",
            fontSize: "clamp(40px,11vw,72px)",
            lineHeight: 0.95,
            marginBottom: 16,
            textTransform: "uppercase",
            letterSpacing: -1,
          }}
        >
          YOU OUTSMARTED ME
        </div>
        <div
          className="glass-panel"
          style={{
            padding: "14px 20px",
            marginBottom: 24,
            fontFamily: theme.font,
            fontSize: 12,
            color: "#666",
            letterSpacing: 1,
            textTransform: "uppercase",
            lineHeight: 1.8,
            "--ui-bg": theme.white,
          }}
        >
          QUERIES USED: {qCount} / {maxQuestions}
          <br />
          CHARACTERS SEARCHED: {characterCount}
          <br />
          WRONG GUESSES: {wrongGuesses} / {maxWrongGuesses}
        </div>
        <div style={{ display: "grid", gap: 10 }}>
          {runRecap && (
            <div className="glass-panel" style={{ padding: 12, marginBottom: 4, "--ui-bg": theme.white }}>
              <div style={{ fontFamily: theme.font, fontWeight: 900, fontSize: 12, letterSpacing: 2, textTransform: "uppercase", marginBottom: 8 }}>
                Session Recap
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 6, marginBottom: 10 }}>
                <Chip bg={theme.white} color={theme.black} theme={theme}>Style: {runRecap.style}</Chip>
                <Chip bg={theme.white} color={theme.black} theme={theme}>Lift: +{runRecap.confidenceLift}%</Chip>
              </div>
              {runRecap.topSplits.length > 0 && runRecap.topSplits.slice(0, 2).map((item, idx) => (
                <div key={`${item.q}-${idx}`} style={{ fontFamily: theme.font, fontWeight: 700, fontSize: 12, color: "#555", marginBottom: 4 }}>
                  #{idx + 1} {item.score}% split: {item.q}
                </div>
              ))}
            </div>
          )}
          <Btn bg={theme.black} color={theme.yellow} onClick={onPlayAgain} full theme={theme}>
            TRY AGAIN
          </Btn>
          <Btn bg={theme.red} color={theme.white} onClick={onTeach} full theme={theme}>
            TEACH THE ORACLE
          </Btn>
          <Btn bg={theme.white} color={theme.black} onClick={onMainMenu} full theme={theme}>
            MAIN MENU
          </Btn>
        </div>
      </Card>
    </div>
  );
}
