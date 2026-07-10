import { Btn, Card, Chip, HR } from "../ui";
import { getCharacterImage } from "../../engine/character_image";

export function WinScreen({ theme, guess, qCount, characterCount, onPlayAgain, onMainMenu, gameMode, elapsedSeconds, runRecap }) {
  return (
    <div className="fade phase-screen" style={{ width: "100%" }}>
      <Card theme={theme}>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 14 }}>
          <div className="glass-avatar">
            <img
              src={getCharacterImage(guess)}
              alt={guess.name}
              style={{ width: 102, height: 102, borderRadius: 16 }}
            />
          </div>
        </div>
        <div
          style={{
            fontFamily: theme.font,
            fontWeight: 900,
            textAlign: "center",
            fontSize: "clamp(40px,11vw,72px)",
            lineHeight: 0.95,
            marginBottom: 12,
            textTransform: "uppercase",
            letterSpacing: -1,
          }}
        >
          ORACLE LOCKED IN
        </div>
        <div
          style={{
            fontFamily: theme.font,
            fontWeight: 900,
            fontSize: "clamp(24px,6vw,40px)",
            color: theme.black,
            textAlign: "center",
            textTransform: "uppercase",
            lineHeight: 1.05,
            letterSpacing: -0.5,
            marginBottom: 4,
          }}
        >
          {guess.name}
        </div>
        <div
          style={{
            fontFamily: theme.font,
            fontWeight: 700,
            fontSize: 13,
            color: theme.red,
            textAlign: "center",
            letterSpacing: 4,
            textTransform: "uppercase",
            marginBottom: 24,
          }}
        >
          {guess.series}
        </div>
        <HR />
        <div className="score-grid glass-panel" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", marginBottom: 24, "--ui-bg": theme.white }}>
          {[["QUESTIONS", qCount], ["POOL", characterCount], ["SCORE", Math.max(0, 1200 - qCount * 28)]].map(
            ([l, v], i) => (
              <div key={l} style={{ padding: "16px 8px", textAlign: "center", borderRight: i < 2 ? "1px solid rgba(0,0,0,.08)" : undefined }}>
                <div
                  style={{
                    fontFamily: theme.font,
                    fontWeight: 700,
                    fontSize: 10,
                    letterSpacing: 2,
                    color: "#aaa",
                    textTransform: "uppercase",
                    marginBottom: 4,
                  }}
                >
                  {l}
                </div>
                <div style={{ fontFamily: theme.font, fontWeight: 900, fontSize: 32, color: theme.black }}>{v}</div>
              </div>
            ),
          )}
        </div>
        <div style={{ textAlign: "center", marginBottom: 12, fontFamily: theme.font, fontWeight: 800, textTransform: "uppercase", color: "#666" }}>
          Mode: {gameMode} | Time: {elapsedSeconds}s
        </div>
        {runRecap && (
          <div className="glass-panel" style={{ padding: 12, marginBottom: 16, "--ui-bg": theme.white }}>
            <div style={{ fontFamily: theme.font, fontWeight: 900, fontSize: 12, letterSpacing: 2, textTransform: "uppercase", marginBottom: 8 }}>
              Session Recap
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 6, marginBottom: 10 }}>
              <Chip bg={theme.white} color={theme.black} theme={theme}>Style: {runRecap.style}</Chip>
              <Chip bg={theme.white} color={theme.black} theme={theme}>Lift: +{runRecap.confidenceLift}%</Chip>
              <Chip bg={theme.white} color={theme.black} theme={theme}>Q: {runRecap.totalQuestions}</Chip>
            </div>
            {runRecap.topSplits.length > 0 && runRecap.topSplits.map((item, idx) => (
              <div key={`${item.q}-${idx}`} style={{ fontFamily: theme.font, fontWeight: 700, fontSize: 12, color: "#555", marginBottom: 4 }}>
                #{idx + 1} {item.score}% split: {item.q}
              </div>
            ))}
          </div>
        )}
        <Btn bg={theme.black} color={theme.yellow} onClick={onPlayAgain} full mb={10} theme={theme}>
          PLAY AGAIN
        </Btn>
        <Btn bg={theme.white} color={theme.black} onClick={onMainMenu} full theme={theme}>
          MAIN MENU
        </Btn>
      </Card>
    </div>
  );
}
