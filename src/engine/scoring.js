// Run scoring and post-game recap helpers. Pure functions: given the history of a
// run they derive the ranked score and the "session recap" shown on win/lose.

// Ranked score formula, shared by the live stat tracker and the leaderboard entry
// so the two can never drift apart.
export function computeRankedScore({ didWin, qCount, wrongGuesses, elapsedMs }) {
  return Math.max(
    0,
    (didWin ? 3000 : 1100) - qCount * 44 - wrongGuesses * 180 - Math.round(elapsedMs / 1000) * 2,
  );
}

// Summarises a finished run: play style, total questions, confidence lift, the
// most discriminating questions, and the spread of answer types used.
export function buildRunRecap(runHistory = [], confidenceSamples = [], didWin = false) {
  const total = runHistory.length;
  const answerCounts = runHistory.reduce(
    (acc, entry) => ({ ...acc, [entry.a]: (acc[entry.a] || 0) + 1 }),
    {},
  );
  const fastestStyle = (answerCounts.yes || 0) + (answerCounts.no || 0);
  const uncertainStyle = (answerCounts.idk || 0) + (answerCounts.probably || 0) + (answerCounts.probablyNot || 0);
  const style = fastestStyle >= uncertainStyle ? "Decisive" : "Cautious";

  const topSplits = [...runHistory]
    .filter((entry) => typeof entry.splitScore === "number")
    .sort((a, b) => (b.splitScore || 0) - (a.splitScore || 0))
    .slice(0, 3)
    .map((entry) => ({ q: entry.q, score: Math.round((entry.splitScore || 0) * 100) }));

  const bestConfidence = confidenceSamples.length > 0 ? Math.max(...confidenceSamples) : 0;
  const startConfidence = confidenceSamples.length > 0 ? confidenceSamples[0] : 0;
  const confidenceLift = Math.max(0, bestConfidence - startConfidence);

  return {
    didWin,
    style,
    totalQuestions: total,
    confidenceLift,
    topSplits,
    answerMix: {
      yes: answerCounts.yes || 0,
      no: answerCounts.no || 0,
      idk: answerCounts.idk || 0,
      probably: answerCounts.probably || 0,
      probablyNot: answerCounts.probablyNot || 0,
    },
  };
}
