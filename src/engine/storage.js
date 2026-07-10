const KEYS = {
  learnedCharacters: "animeAnikator.learnedCharacters.v1",
  customQuestions: "animeAnikator.customQuestions.v1",
  settings: "animeAnikator.settings.v1",
  stats: "animeAnikator.stats.v1",
  leaderboard: "animeAnikator.leaderboard.v1",
  analytics: "animeAnikator.analytics.v1",
  daily: "animeAnikator.daily.v1",
};

const DEFAULT_SETTINGS = {
  minQuestionsBeforeGuess: 4,
  confidenceToGuess: 72,
  showLiveTopGuesses: true,
  enableHints: true,
  soundEnabled: true,
  uiTheme: "obsidian",
  preferredMode: "classic",
};

const DEFAULT_STATS = {
  games: 0,
  wins: 0,
  losses: 0,
  totalQuestions: 0,
  bestWinQuestions: null,
  streak: 0,
  bestStreak: 0,
  learnedCount: 0,
  rankedGames: 0,
  rankedBestScore: 0,
  dailyWins: 0,
  dailyAttempts: 0,
  dailyStreak: 0,
  bestDailyStreak: 0,
};

const DEFAULT_LEADERBOARD = [];
const DEFAULT_ANALYTICS = {
  questions: {},
  failuresBySeries: {},
  modeStats: {
    classic: { played: 0, wins: 0 },
    ranked: { played: 0, wins: 0 },
    daily: { played: 0, wins: 0 },
  },
};
const DEFAULT_DAILY = {
  date: "",
  played: false,
  win: false,
  streak: 0,
  bestStreak: 0,
};

function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return fallback;
    }
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore write failures in private mode or quota issues.
  }
}

export function loadLearnedCharacters() {
  return readJson(KEYS.learnedCharacters, []);
}

export function saveLearnedCharacters(characters) {
  writeJson(KEYS.learnedCharacters, characters);
}

export function loadCustomQuestions() {
  return readJson(KEYS.customQuestions, []);
}

export function saveCustomQuestions(customQuestions) {
  writeJson(KEYS.customQuestions, customQuestions);
}

export function loadSettings() {
  return { ...DEFAULT_SETTINGS, ...readJson(KEYS.settings, {}) };
}

export function saveSettings(settings) {
  writeJson(KEYS.settings, settings);
}

export function loadStats() {
  return { ...DEFAULT_STATS, ...readJson(KEYS.stats, {}) };
}

export function saveStats(stats) {
  writeJson(KEYS.stats, stats);
}

export function getDefaultSettings() {
  return DEFAULT_SETTINGS;
}

export function getDefaultStats() {
  return DEFAULT_STATS;
}

export function loadLeaderboard() {
  return readJson(KEYS.leaderboard, DEFAULT_LEADERBOARD);
}

export function saveLeaderboard(entries) {
  writeJson(KEYS.leaderboard, entries);
}

export function loadAnalytics() {
  const parsed = readJson(KEYS.analytics, DEFAULT_ANALYTICS);
  return {
    ...DEFAULT_ANALYTICS,
    ...parsed,
    modeStats: {
      ...DEFAULT_ANALYTICS.modeStats,
      ...(parsed.modeStats || {}),
    },
  };
}

export function saveAnalytics(analytics) {
  writeJson(KEYS.analytics, analytics);
}

export function loadDailyState() {
  return { ...DEFAULT_DAILY, ...readJson(KEYS.daily, {}) };
}

export function saveDailyState(dailyState) {
  writeJson(KEYS.daily, dailyState);
}

export function buildMemorySnapshot({ learnedCharacters, customQuestions, settings, stats, leaderboard, analytics, daily }) {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    learnedCharacters,
    customQuestions,
    settings,
    stats,
    leaderboard,
    analytics,
    daily,
  };
}

export function parseMemorySnapshot(rawText) {
  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: "Invalid JSON." };
  }

  if (!parsed || typeof parsed !== "object") {
    return { ok: false, error: "Snapshot must be an object." };
  }

  const next = {
    learnedCharacters: Array.isArray(parsed.learnedCharacters) ? parsed.learnedCharacters : [],
    customQuestions: Array.isArray(parsed.customQuestions) ? parsed.customQuestions : [],
    settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
    stats: { ...DEFAULT_STATS, ...(parsed.stats || {}) },
    leaderboard: Array.isArray(parsed.leaderboard) ? parsed.leaderboard : [],
    analytics: { ...DEFAULT_ANALYTICS, ...(parsed.analytics || {}) },
    daily: { ...DEFAULT_DAILY, ...(parsed.daily || {}) },
  };

  return { ok: true, value: next };
}
