import { useEffect, useState } from "react";

import { Btn, Card, Chip, HR, Tag } from "../ui";
import { getCharacterImage } from "../../engine/character_image";

export function GuessScreen({
  theme,
  guess,
  qCount,
  topGuesses,
  onCorrect,
  onWrong,
  wrongGuesses,
  maxWrongGuesses,
}) {
  const [portraitRevealed, setPortraitRevealed] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setPortraitRevealed(true), 420);
    return () => window.clearTimeout(timer);
  }, []);

  const highlightFacts = [
    `${guess.series}`,
    `Role: ${guess.role}`,
    `Era: ${guess.era}`,
    `Eyes: ${guess.eyes}`,
    `Hair: ${guess.hair}`,
  ];
  const topTotal = topGuesses.reduce((acc, candidate) => acc + Number(candidate.probability || 0), 0) || 1;
  const sameSeriesWeight =
    topGuesses
      .filter((candidate) => candidate.series === guess.series)
      .reduce((acc, candidate) => acc + Number(candidate.probability || 0), 0) / topTotal;
  const sameRoleWeight =
    topGuesses
      .filter((candidate) => candidate.role === guess.role)
      .reduce((acc, candidate) => acc + Number(candidate.probability || 0), 0) / topTotal;
  const certaintyBars = [
    { label: "Identity Certainty", value: Math.round(Math.max(0.08, guess.probability || 0) * 100) },
    { label: "Series Certainty", value: Math.round(Math.max(0.08, sameSeriesWeight) * 100) },
    { label: "Role Certainty", value: Math.round(Math.max(0.08, sameRoleWeight) * 100) },
  ];

  return (
    <div className="fade phase-screen" style={{ width: "100%" }}>
      <div style={{ textAlign: "center", marginBottom: 20 }}>
        <Tag theme={theme}>{"< Oracle has spoken />"}</Tag>
      </div>
      <Card theme={theme}>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 14 }}>
          <div className="reveal-avatar glass-avatar">
            <img
              src={getCharacterImage(guess)}
              alt={guess.name}
              className={portraitRevealed ? "portrait-revealed" : "portrait-silhouette"}
              style={{ width: 128, height: 128, borderRadius: 14 }}
            />
          </div>
        </div>
        {!portraitRevealed && (
          <div style={{ textAlign: "center", marginBottom: 12, fontFamily: theme.font, fontWeight: 800, letterSpacing: 2, fontSize: 11, textTransform: "uppercase", color: "#777" }}>
            Oracle silhouette lock...
          </div>
        )}
        <div
          style={{
            fontFamily: theme.font,
            fontWeight: 700,
            fontSize: 13,
            letterSpacing: 4,
            textTransform: "uppercase",
            color: "#aaa",
            textAlign: "center",
            marginBottom: 6,
          }}
        >
          After {qCount} question{qCount !== 1 ? "s" : ""}, your character is...
        </div>
        <div
          className="reveal-name"
          style={{
            fontFamily: theme.font,
            fontWeight: 900,
            fontSize: "clamp(34px,9vw,60px)",
            color: theme.black,
            textAlign: "center",
            textTransform: "uppercase",
            lineHeight: 1.05,
            letterSpacing: -1,
            marginBottom: 4,
          }}
        >
          {guess.name}
        </div>
        <div
          style={{
            fontFamily: theme.font,
            fontWeight: 800,
            fontSize: 14,
            color: theme.red,
            textAlign: "center",
            letterSpacing: 4,
            textTransform: "uppercase",
            marginBottom: 20,
            borderBottom: "2px solid #f0f0f0",
            paddingBottom: 20,
          }}
        >
          {guess.series}
        </div>
        <div style={{ display: "flex", gap: 8, justifyContent: "center", marginBottom: 24, flexWrap: "wrap" }}>
          <Chip bg={theme.black} color={theme.yellow} theme={theme}>
            {guess.role.toUpperCase()}
          </Chip>
          <Chip bg={theme.orange} color={theme.black} theme={theme}>
            {guess.era.toUpperCase()}
          </Chip>
          <Chip bg={guess.gender === "M" ? "#1a73e8" : "#c2185b"} color={theme.white} theme={theme}>
            {guess.gender === "M" ? "MALE" : "FEMALE"}
          </Chip>
          <Chip bg={theme.white} color={theme.black} theme={theme}>
            {Math.round((guess.probability || 0) * 100)}% MATCH
          </Chip>
        </div>
        <div style={{ display: "flex", gap: 8, justifyContent: "center", marginBottom: 20, flexWrap: "wrap" }}>
          {highlightFacts.map((fact) => (
            <Chip key={fact} bg={theme.white} color={theme.black} theme={theme}>
              {fact}
            </Chip>
          ))}
        </div>

        <div className="glass-panel" style={{ padding: 12, marginBottom: 20, "--ui-bg": theme.white }}>
          {certaintyBars.map((bar) => (
            <div key={bar.label} style={{ marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontFamily: theme.font, fontWeight: 800, fontSize: 12, textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>
                <span>{bar.label}</span>
                <span>{bar.value}%</span>
              </div>
              <div className="guess-bar-track">
                <div className="guess-bar-fill" style={{ width: `${Math.max(8, bar.value)}%` }} />
              </div>
            </div>
          ))}
        </div>
        <div className="stagger" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Btn bg={theme.black} color={theme.yellow} onClick={onCorrect} theme={theme}>
            CORRECT
          </Btn>
          <Btn bg={theme.red} color={theme.white} onClick={onWrong} theme={theme}>
            WRONG
          </Btn>
        </div>
        {topGuesses.length > 1 && (
          <>
            <HR />
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center", marginBottom: 10 }}>
              {topGuesses.slice(1).map((candidate) => (
                <Chip key={candidate.name} bg={theme.white} color={theme.black} theme={theme}>
                  {candidate.name}
                </Chip>
              ))}
            </div>
          </>
        )}
        <div style={{ marginTop: 10, textAlign: "center", fontFamily: theme.font, fontSize: 12, color: "#777", letterSpacing: 1, textTransform: "uppercase" }}>
          Wrong guesses: {wrongGuesses}/{maxWrongGuesses}
        </div>
      </Card>
    </div>
  );
}
