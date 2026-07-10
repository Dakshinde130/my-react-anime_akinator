export const MAX_QUESTIONS = 30;
export const MAX_WRONG_GUESSES = 3;

const EPSILON = 1e-8;

export const ANSWER_OPTIONS = [
  { value: "yes", label: "YES" },
  { value: "probably", label: "PROBABLY" },
  { value: "idk", label: "DON'T KNOW" },
  { value: "probablyNot", label: "PROBABLY NOT" },
  { value: "no", label: "NO" },
];

const MATCH_WEIGHT = {
  yes: { true: 1.0, false: 0.03 },
  probably: { true: 0.78, false: 0.3 },
  idk: { true: 1.0, false: 1.0 },
  probablyNot: { true: 0.3, false: 0.78 },
  no: { true: 0.03, false: 1.0 },
};

function entropy(probability) {
  if (probability <= 0 || probability >= 1) {
    return 0;
  }
  return -probability * Math.log2(probability) - (1 - probability) * Math.log2(1 - probability);
}

function sumScores(pool) {
  return pool.reduce((acc, candidate) => acc + candidate.score, 0);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function getQuestionQualityScore(questionId, analyticsQuestions = {}) {
  const stats = analyticsQuestions?.[questionId];
  if (!stats || Number(stats.asked || 0) < 5) {
    return 1;
  }

  const asked = Number(stats.asked || 0);
  const yes = Number(stats.yes || 0);
  const no = Number(stats.no || 0);
  const unsure = Number(stats.unsure || 0);
  const informative = yes + no;

  if (informative <= 0) {
    return 0;
  }

  const splitQuality = 1 - Math.abs(yes - no) / informative;
  const uncertainty = unsure / asked;
  return clamp(splitQuality * (1 - uncertainty * 0.85), 0, 1);
}

function isBroadPartitionQuestion(questionId) {
  return (
    questionId.startsWith("gender_") ||
    questionId.startsWith("role_") ||
    questionId.startsWith("group_") ||
    questionId.startsWith("era_") ||
    questionId.startsWith("story_human") ||
    questionId.startsWith("story_demon") ||
    questionId.startsWith("story_robot") ||
    questionId.startsWith("story_magic")
  );
}

export function createCandidatePool(characters) {
  return characters.map((character) => ({
    character,
    score: 1,
    rejected: false,
  }));
}

export function cloneCandidatePool(pool) {
  return pool.map((candidate) => ({ ...candidate }));
}

export function getActivePool(pool) {
  return pool.filter((candidate) => !candidate.rejected && candidate.score > EPSILON);
}

export function rankCandidates(pool, limit = 5) {
  const active = getActivePool(pool)
    .slice()
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  const total = sumScores(getActivePool(pool));
  return active.map((entry) => ({
    ...entry.character,
    probability: total > 0 ? entry.score / total : 0,
  }));
}

export function getPoolStats(pool) {
  const active = getActivePool(pool);
  return {
    activeCount: active.length,
    totalScore: sumScores(active),
  };
}

export function pickBestQuestion(pool, asked, questions, options = {}) {
  const active = getActivePool(pool);
  if (active.length <= 1) {
    return null;
  }

  const { analyticsQuestions = {}, broadPhase = false } = options;

  const totalScore = sumScores(active);
  const openQuestions = questions.filter((question) => !asked.has(question.id));

  let bestQuestion = null;
  let bestScore = -1;

  for (const question of openQuestions) {
    let yesScore = 0;
    for (const candidate of active) {
      if (question.fn(candidate.character, true)) {
        yesScore += candidate.score;
      }
    }

    const noScore = totalScore - yesScore;
    if (yesScore <= EPSILON || noScore <= EPSILON) {
      continue;
    }

    const pYes = yesScore / totalScore;
    const infoGain = entropy(pYes);
    const balance = 1 - Math.abs(0.5 - pYes) * 2;
    const quality = getQuestionQualityScore(question.id, analyticsQuestions);
    if ((analyticsQuestions?.[question.id]?.asked || 0) >= 8 && quality < 0.18) {
      continue;
    }

    const qualityWeight = 0.55 + quality * 0.75;
    const broadBoost = broadPhase && isBroadPartitionQuestion(question.id) ? 0.16 : 0;
    const score = (infoGain * 0.7 + balance * 0.3) * qualityWeight + broadBoost;

    if (score > bestScore) {
      bestScore = score;
      bestQuestion = question;
    }
  }

  return bestQuestion;
}

export function applyAnswer(pool, question, answer) {
  const rule = MATCH_WEIGHT[answer];
  if (!rule) {
    return pool;
  }

  const updated = pool.map((candidate) => {
    if (candidate.rejected) {
      return candidate;
    }

    const expected = question.fn(candidate.character, true);
    const multiplier = expected ? rule.true : rule.false;
    return {
      ...candidate,
      score: Math.max(EPSILON, candidate.score * multiplier),
    };
  });

  const total = sumScores(getActivePool(updated));
  if (total <= EPSILON) {
    return pool;
  }

  return updated;
}

export function rejectCharacter(pool, characterName) {
  return pool.map((candidate) =>
    candidate.character.name === characterName
      ? { ...candidate, rejected: true, score: EPSILON }
      : candidate,
  );
}

export function keepTopFraction(pool, fraction = 0.5) {
  const active = getActivePool(pool).slice().sort((a, b) => b.score - a.score);
  if (active.length <= 2) {
    return pool;
  }

  const keepCount = Math.max(2, Math.ceil(active.length * fraction));
  const keepSet = new Set(active.slice(0, keepCount).map((candidate) => candidate.character.name));

  return pool.map((candidate) =>
    keepSet.has(candidate.character.name)
      ? candidate
      : { ...candidate, rejected: true, score: EPSILON },
  );
}

export function computeConfidence(pool) {
  const ranked = rankCandidates(pool, 2);
  if (ranked.length === 0) {
    return 0;
  }
  if (ranked.length === 1) {
    return 99;
  }

  const top = ranked[0].probability;
  const second = ranked[1].probability;
  const confidence = 55 + Math.round((top - second) * 120);
  return Math.max(10, Math.min(99, confidence));
}
