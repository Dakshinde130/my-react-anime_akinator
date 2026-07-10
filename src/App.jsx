import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import "./styles/oracle.css";
import { AppChrome } from "./components/AppChrome";
import { BootOverlay, CinematicOverlay, ConfettiLayer, EntryOverlay } from "./components/overlays";
import { GameBackground } from "./components/GameBackground";
import {
  GuessScreen,
  IntroScreen,
  LearnScreen,
  LoseScreen,
  PlayingScreen,
  SettingsScreen,
  WinScreen,
} from "./components/screens";
import { CHARACTERS } from "./data/characters";
import { QUESTIONS } from "./data/questions";
import { FEATURE_KEYS, STORY_KEYS, TRAIT_KEYS, buildLearnedCharacter } from "./data/schema";
import {
  MAX_QUESTIONS,
  MAX_WRONG_GUESSES,
  ANSWER_OPTIONS,
  applyAnswer,
  cloneCandidatePool,
  computeConfidence,
  createCandidatePool,
  getPoolStats,
  keepTopFraction,
  pickBestQuestion,
  rankCandidates,
  rejectCharacter,
} from "./engine/akinator";
import { THEME_PRESETS, getOracleMood, getPhaseBackground, resolveThemeKey, withAlpha } from "./engine/theme";
import { buildRunRecap, computeRankedScore } from "./engine/scoring";
import {
  getDefaultSettings,
  buildMemorySnapshot,
  loadAnalytics,
  loadCustomQuestions,
  loadDailyState,
  loadLearnedCharacters,
  loadLeaderboard,
  loadSettings,
  loadStats,
  parseMemorySnapshot,
  saveAnalytics,
  saveCustomQuestions,
  saveDailyState,
  saveLearnedCharacters,
  saveLeaderboard,
  saveSettings,
  saveStats,
} from "./engine/storage";
import { buildLearnedQuestions, compileCustomQuestions, suggestDiscriminatorTemplates } from "./engine/question_learning";
import { useSoundEffects } from "./hooks/useSoundEffects";

const MAX_TIEBREAKER_QUESTIONS = 4;
const TIEBREAKER_TRIGGER_WINDOW = 4;

export default function AnimeAnikator() {
  const [phase, setPhase] = useState("intro");
  const [generatedKnowledge, setGeneratedKnowledge] = useState({ characters: [], questions: [], loaded: false });
  const [loadingGenerated, setLoadingGenerated] = useState(false);
  const [learnedCharacters, setLearnedCharacters] = useState(() => loadLearnedCharacters());
  const [customQuestionTemplates, setCustomQuestionTemplates] = useState(() => loadCustomQuestions());
  const [settings, setSettings] = useState(() => loadSettings());
  const [stats, setStats] = useState(() => loadStats());
  const [leaderboard, setLeaderboard] = useState(() => loadLeaderboard());
  const [analytics, setAnalytics] = useState(() => loadAnalytics());
  const [dailyState, setDailyState] = useState(() => loadDailyState());
  const [gameMode, setGameMode] = useState("classic");
  const [runStartedAt, setRunStartedAt] = useState(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [memoryTransferText, setMemoryTransferText] = useState("");
  const [learningSuggestions, setLearningSuggestions] = useState([]);
  const [bootLoading, setBootLoading] = useState(true);
  const [enteringGame, setEnteringGame] = useState(false);
  const [entryModeLabel, setEntryModeLabel] = useState("CLASSIC");
  const [transitionOverlay, setTransitionOverlay] = useState({ active: false, label: "" });

  const allCharacters = useMemo(
    () => [...CHARACTERS, ...generatedKnowledge.characters, ...learnedCharacters],
    [generatedKnowledge.characters, learnedCharacters],
  );
  const learnedQuestions = useMemo(() => buildLearnedQuestions(allCharacters, QUESTIONS, 28), [allCharacters]);
  const compiledCustomQuestions = useMemo(() => compileCustomQuestions(customQuestionTemplates), [customQuestionTemplates]);
  const allQuestions = useMemo(
    () => [...QUESTIONS, ...generatedKnowledge.questions, ...learnedQuestions, ...compiledCustomQuestions],
    [generatedKnowledge.questions, learnedQuestions, compiledCustomQuestions],
  );

  const [pool, setPool] = useState(() => createCandidatePool(allCharacters));
  const [asked, setAsked] = useState(new Set());
  const [currentQ, setCurrentQ] = useState(null);
  const [qCount, setQCount] = useState(0);
  const [confidenceSamples, setConfidenceSamples] = useState([]);
  const [guess, setGuess] = useState(null);
  const [history, setHistory] = useState([]);
  const [runRecap, setRunRecap] = useState(null);
  const [oracleNotes, setOracleNotes] = useState([]);
  const [undoStack, setUndoStack] = useState([]);
  const [wrongGuesses, setWrongGuesses] = useState(0);
  const [tieBreakerLeft, setTieBreakerLeft] = useState(0);
  const [topGuesses, setTopGuesses] = useState([]);
  const [thinking, setThinking] = useState(false);
  const [rapidFlow, setRapidFlow] = useState(0);
  const [confetti, setConfetti] = useState([]);
  const [lifelines, setLifelines] = useState({ fifty: false, series: false });
  const [outcomeRecorded, setOutcomeRecorded] = useState(false);
  const [shellFx, setShellFx] = useState("");

  const histRef = useRef(null);
  const bootTimerRef = useRef(null);
  const transitionTimerRef = useRef(null);
  const lastAnswerAtRef = useRef(0);
  const fxTimerRef = useRef(null);

  const { playRevealStinger } = useSoundEffects(settings.soundEnabled);

  useEffect(() => {
    if (histRef.current) {
      histRef.current.scrollTop = histRef.current.scrollHeight;
    }
  }, [history]);

  useEffect(() => {
    bootTimerRef.current = window.setTimeout(() => {
      setBootLoading(false);
    }, 1800);

    return () => {
      if (bootTimerRef.current != null) {
        window.clearTimeout(bootTimerRef.current);
      }
      if (transitionTimerRef.current != null) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  const transitionToPhase = useCallback(
    (nextPhase, label) => {
      if (!["guess", "win", "lose"].includes(nextPhase)) {
        setPhase(nextPhase);
        return;
      }

      playRevealStinger(nextPhase);
      setTransitionOverlay({ active: true, label });

      if (transitionTimerRef.current != null) {
        window.clearTimeout(transitionTimerRef.current);
      }

      transitionTimerRef.current = window.setTimeout(() => {
        setPhase(nextPhase);
        setTransitionOverlay({ active: false, label: "" });
      }, 420);
    },
    [playRevealStinger],
  );

  const ensureGeneratedDataLoaded = useCallback(async () => {
    if (generatedKnowledge.loaded || loadingGenerated) {
      return;
    }

    setLoadingGenerated(true);
    try {
      const loaded = await import("./data/generated_dataset");
      setGeneratedKnowledge({
        characters: loaded.GENERATED_CHARACTERS || [],
        questions: loaded.GENERATED_QUESTIONS || [],
        loaded: true,
      });
    } catch {
      setOracleNotes((prev) => [...prev, "Generated dataset failed to load. Running on core set."]);
    } finally {
      setLoadingGenerated(false);
    }
  }, [generatedKnowledge.loaded, loadingGenerated]);

  const pickAdaptiveQuestion = useCallback(
    (candidatePool, askedSet, questionIndex) =>
      pickBestQuestion(candidatePool, askedSet, allQuestions, {
        analyticsQuestions: analytics.questions,
        broadPhase: questionIndex <= 5,
      }),
    [allQuestions, analytics.questions],
  );

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveLearnedCharacters(learnedCharacters);
  }, [learnedCharacters]);

  useEffect(() => {
    saveCustomQuestions(customQuestionTemplates);
  }, [customQuestionTemplates]);

  useEffect(() => {
    saveStats(stats);
  }, [stats]);

  useEffect(() => {
    saveLeaderboard(leaderboard);
  }, [leaderboard]);

  useEffect(() => {
    saveAnalytics(analytics);
  }, [analytics]);

  useEffect(() => {
    saveDailyState(dailyState);
  }, [dailyState]);

  useEffect(() => {
    if (!(phase === "playing" || phase === "guess") || runStartedAt == null) {
      return undefined;
    }

    const timerId = window.setInterval(() => {
      setElapsedMs(Date.now() - runStartedAt);
    }, 200);

    return () => window.clearInterval(timerId);
  }, [phase, runStartedAt]);

  function resetGameState(initialPool, initialAsked) {
    setPool(initialPool);
    setAsked(initialAsked);
    setQCount(0);
    setHistory([]);
    setRunRecap(null);
    setConfidenceSamples([]);
    setOracleNotes([]);
    setUndoStack([]);
    setWrongGuesses(0);
    setGuess(null);
    setTopGuesses([]);
    setRapidFlow(0);
    setTieBreakerLeft(0);
    setLifelines({ fifty: false, series: false });
    setOutcomeRecorded(false);
    lastAnswerAtRef.current = 0;
  }

  function launchGame(mode) {
    const selectedMode = typeof mode === "string" ? mode : settings.preferredMode || "classic";
    const initialPool = createCandidatePool(allCharacters);
    const initialAsked = new Set();

    setGameMode(selectedMode);
    setLearningSuggestions([]);
    setRunStartedAt(Date.now());
    setElapsedMs(0);
    setSettings((prev) => ({ ...prev, preferredMode: selectedMode === "daily" ? prev.preferredMode : selectedMode }));
    resetGameState(initialPool, initialAsked);
    setConfidenceSamples([computeConfidence(initialPool)]);
    setCurrentQ(pickAdaptiveQuestion(initialPool, initialAsked, 1));
    setPhase("playing");
  }

  async function startGame(mode = settings.preferredMode || "classic") {
    if (bootLoading || enteringGame) {
      return;
    }

    const selectedMode = typeof mode === "string" ? mode : settings.preferredMode || "classic";
    const today = new Date().toISOString().slice(0, 10);

    if (selectedMode === "daily" && dailyState.date === today && dailyState.played) {
      setOracleNotes((prev) => [...prev, "Daily challenge already completed. Come back tomorrow."]);
      setPhase("intro");
      return;
    }

    setEntryModeLabel(String(selectedMode).toUpperCase());
    setEnteringGame(true);
    await Promise.all([
      ensureGeneratedDataLoaded(),
      new Promise((resolve) => window.setTimeout(resolve, 950)),
    ]);

    launchGame(selectedMode);
    setEnteringGame(false);
  }

  function recordOutcome(didWin) {
    if (outcomeRecorded) {
      return;
    }

    setOutcomeRecorded(true);
    setStats((prev) => {
      const games = prev.games + 1;
      const wins = prev.wins + (didWin ? 1 : 0);
      const losses = prev.losses + (didWin ? 0 : 1);
      const streak = didWin ? prev.streak + 1 : 0;
      const bestStreak = Math.max(prev.bestStreak, streak);
      const bestWinQuestions = didWin
        ? prev.bestWinQuestions == null
          ? qCount
          : Math.min(prev.bestWinQuestions, qCount)
        : prev.bestWinQuestions;

      return {
        ...prev,
        games,
        wins,
        losses,
        streak,
        bestStreak,
        bestWinQuestions,
        totalQuestions: prev.totalQuestions + qCount,
        learnedCount: learnedCharacters.length,
        rankedGames: prev.rankedGames + (gameMode === "ranked" ? 1 : 0),
        rankedBestScore:
          gameMode === "ranked"
            ? Math.max(
                prev.rankedBestScore,
                computeRankedScore({ didWin, qCount, wrongGuesses, elapsedMs }),
              )
            : prev.rankedBestScore,
        dailyAttempts: prev.dailyAttempts + (gameMode === "daily" ? 1 : 0),
        dailyWins: prev.dailyWins + (gameMode === "daily" && didWin ? 1 : 0),
        dailyStreak:
          gameMode === "daily"
            ? didWin
              ? prev.dailyStreak + 1
              : 0
            : prev.dailyStreak,
        bestDailyStreak:
          gameMode === "daily" && didWin
            ? Math.max(prev.bestDailyStreak, prev.dailyStreak + 1)
            : prev.bestDailyStreak,
      };
    });

    setAnalytics((prev) => {
      const modeBucket = prev.modeStats[gameMode] || { played: 0, wins: 0 };
      return {
        ...prev,
        modeStats: {
          ...prev.modeStats,
          [gameMode]: {
            played: modeBucket.played + 1,
            wins: modeBucket.wins + (didWin ? 1 : 0),
          },
        },
      };
    });

    if (gameMode === "daily") {
      const today = new Date().toISOString().slice(0, 10);
      setDailyState((prev) => {
        const streak = didWin
          ? prev.date === today
            ? prev.streak
            : prev.streak + 1
          : 0;
        return {
          ...prev,
          date: today,
          played: true,
          win: didWin,
          streak,
          bestStreak: Math.max(prev.bestStreak, streak),
        };
      });
    }

    if (gameMode === "ranked") {
      const score = computeRankedScore({ didWin, qCount, wrongGuesses, elapsedMs });
      const entry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        score,
        win: didWin,
        questions: qCount,
        seconds: Math.round(elapsedMs / 1000),
        timestamp: new Date().toISOString(),
      };

      setLeaderboard((prev) => [entry, ...prev].sort((a, b) => b.score - a.score).slice(0, 20));
    }
  }

  function answer(answerValue) {
    if (!currentQ) {
      return;
    }

    setThinking(true);
    setTimeout(() => {
      const snapshot = {
        pool: cloneCandidatePool(pool),
        asked: new Set(asked),
        qCount,
        currentQ,
        notes: [...oracleNotes],
      };

      const nextAsked = new Set([...asked, currentQ.id]);
      const nextPool = applyAnswer(pool, currentQ, answerValue);
      const nextHistory = [...history, { q: currentQ.q, qid: currentQ.id, a: answerValue }];
      const now = Date.now();
      const prevAnswerAt = lastAnswerAtRef.current;
      const nextFlow = prevAnswerAt > 0 && now - prevAnswerAt <= 2800 ? Math.min(6, rapidFlow + 1) : 1;
      lastAnswerAtRef.current = now;
      const nextCount = qCount + 1;
      const nextConfidence = computeConfidence(nextPool);
      const nextTopGuesses = rankCandidates(nextPool, 3);
      const nextQuestion = pickAdaptiveQuestion(nextPool, nextAsked, nextCount + 1);
      const nearQuestionLimit = nextCount >= MAX_QUESTIONS - TIEBREAKER_TRIGGER_WINDOW;
      const lowConfidence = nextConfidence < settings.confidenceToGuess - 8;
      const startTieBreaker = tieBreakerLeft <= 0 && nearQuestionLimit && lowConfidence && Boolean(nextQuestion);
      const remainingTieBreaker = tieBreakerLeft > 0 ? Math.max(0, tieBreakerLeft - 1) : 0;
      const tieBreakerActiveNext = startTieBreaker || remainingTieBreaker > 0;
      const hardLimit = MAX_QUESTIONS + MAX_TIEBREAKER_QUESTIONS;

      const shouldGuess =
        !tieBreakerActiveNext &&
        nextTopGuesses.length > 0 &&
        ((nextCount >= settings.minQuestionsBeforeGuess && nextConfidence >= settings.confidenceToGuess) ||
          nextCount >= hardLimit ||
          (!nextQuestion && remainingTieBreaker <= 0));

      setUndoStack([...undoStack, snapshot]);
      setAsked(nextAsked);
      setHistory(nextHistory);
      setQCount(nextCount);
      setPool(nextPool);
      setRapidFlow(nextFlow);
      setConfidenceSamples((prev) => [...prev, nextConfidence]);

      const activePool = pool.filter((candidate) => !candidate.rejected && candidate.score > 1e-8);
      const totalActiveScore = activePool.reduce((acc, candidate) => acc + candidate.score, 0);
      const yesActiveScore = activePool.reduce(
        (acc, candidate) =>
          currentQ.fn(candidate.character, true)
            ? acc + candidate.score
            : acc,
        0,
      );
      const splitRatio = totalActiveScore > 0 ? yesActiveScore / totalActiveScore : 0.5;
      const splitQuality = 1 - Math.abs(0.5 - splitRatio) * 2;
      nextHistory[nextHistory.length - 1].splitScore = splitQuality;

      setAnalytics((prev) => {
        const prevQuestion = prev.questions[currentQ.id] || { asked: 0, yes: 0, no: 0, unsure: 0, splitScoreTotal: 0 };
        const nextQuestionStats = {
          asked: prevQuestion.asked + 1,
          yes: prevQuestion.yes + (answerValue === "yes" || answerValue === "probably" ? 1 : 0),
          no: prevQuestion.no + (answerValue === "no" || answerValue === "probablyNot" ? 1 : 0),
          unsure: prevQuestion.unsure + (answerValue === "idk" ? 1 : 0),
          splitScoreTotal: Number(prevQuestion.splitScoreTotal || 0) + splitQuality,
        };

        return {
          ...prev,
          questions: {
            ...prev.questions,
            [currentQ.id]: nextQuestionStats,
          },
        };
      });

      if (startTieBreaker) {
        setTieBreakerLeft(MAX_TIEBREAKER_QUESTIONS);
        setOracleNotes((prev) => [...prev, "Confidence is low. Entering rapid-fire tie-breaker round."]);
      } else if (tieBreakerLeft > 0) {
        setTieBreakerLeft(remainingTieBreaker);
      }

      if (shouldGuess) {
        setTopGuesses(nextTopGuesses);
        setGuess(nextTopGuesses[0]);
        transitionToPhase("guess", "Oracle Locking Target");
      } else {
        setCurrentQ(nextQuestion);
      }

      setThinking(false);
    }, 280);
  }

  function undoLastQuestion() {
    if (undoStack.length === 0 || thinking) {
      return;
    }

    const previous = undoStack[undoStack.length - 1];
    setUndoStack(undoStack.slice(0, -1));
    setPool(previous.pool);
    setAsked(previous.asked);
    setQCount(previous.qCount);
    setCurrentQ(previous.currentQ);
    setOracleNotes(previous.notes);
    setHistory(history.slice(0, -1));
    setPhase("playing");
  }

  function useFiftyHint() {
    if (lifelines.fifty || thinking) {
      return;
    }

    const narrowedPool = keepTopFraction(pool, 0.5);
    setPool(narrowedPool);
    setLifelines((prev) => ({ ...prev, fifty: true }));
    setOracleNotes((prev) => [...prev, "Oracle used 50/50 and removed weaker suspects."]);
  }

  function useSeriesHint() {
    if (lifelines.series || thinking) {
      return;
    }

    const top = rankCandidates(pool, 1)[0];
    if (!top) {
      return;
    }

    setLifelines((prev) => ({ ...prev, series: true }));
    setOracleNotes((prev) => [...prev, `Series pulse: likely from ${top.series}.`]);
  }

  function triggerShellFx(name) {
    setShellFx(name);
    if (fxTimerRef.current != null) {
      window.clearTimeout(fxTimerRef.current);
    }
    fxTimerRef.current = window.setTimeout(() => setShellFx(""), 600);
  }

  function onWrongGuess() {
    if (!guess) {
      return;
    }

    triggerShellFx("fx-hit");

    const nextWrongGuesses = wrongGuesses + 1;
    const nextPool = rejectCharacter(pool, guess.name);
    const nextTopGuesses = rankCandidates(nextPool, 3);
    const nextConfidence = computeConfidence(nextPool);
    const nextQuestion = pickAdaptiveQuestion(nextPool, asked, qCount + 1);

    setWrongGuesses(nextWrongGuesses);
    setRapidFlow(0);
    setPool(nextPool);
    setAnalytics((prev) => ({
      ...prev,
      failuresBySeries: {
        ...prev.failuresBySeries,
        [guess.series]: (prev.failuresBySeries[guess.series] || 0) + 1,
      },
    }));

    if (nextWrongGuesses >= MAX_WRONG_GUESSES || qCount >= MAX_QUESTIONS + MAX_TIEBREAKER_QUESTIONS) {
      setRunRecap(buildRunRecap(history, confidenceSamples, false));
      recordOutcome(false);
      transitionToPhase("lose", "Oracle Lost Trail");
      return;
    }

    if (nextTopGuesses.length > 0 && nextConfidence >= settings.confidenceToGuess + 2) {
      setTopGuesses(nextTopGuesses);
      setGuess(nextTopGuesses[0]);
      transitionToPhase("guess", "Oracle Retargeting");
      return;
    }

    if (!nextQuestion || nextTopGuesses.length === 0) {
      setRunRecap(buildRunRecap(history, confidenceSamples, false));
      recordOutcome(false);
      transitionToPhase("lose", "Oracle Lost Trail");
      return;
    }

    if (qCount >= MAX_QUESTIONS - 2 && nextConfidence < settings.confidenceToGuess - 10) {
      setTieBreakerLeft((prev) => (prev > 0 ? prev : 2));
      setOracleNotes((prev) => [...prev, "Rapid-fire tie-breaker continues."]);
    }

    setCurrentQ(nextQuestion);
    setPhase("playing");
  }

  function onCorrectGuess() {
    setRapidFlow(0);
    triggerShellFx("fx-win");
    setRunRecap(buildRunRecap(history, confidenceSamples, true));
    recordOutcome(true);

    // Generate confetti
    const pieces = Array.from({ length: 40 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 0.2,
      duration: 2 + Math.random() * 1.5,
      color: ["#00d9ff", "#ff6fb1", "#cc66ff", "#00ffdd"][Math.floor(Math.random() * 4)],
      round: Math.random() > 0.5,
    }));
    setConfetti(pieces);
    setTimeout(() => setConfetti([]), 4500);

    transitionToPhase("win", "Prediction Confirmed");
  }

  function onGiveUp() {
    setRapidFlow(0);
    setRunRecap(buildRunRecap(history, confidenceSamples, false));
    recordOutcome(false);
    transitionToPhase("lose", "Oracle Concedes");
  }

  function onSaveLearnedCharacter(payload) {
    const nextCharacter = buildLearnedCharacter(payload);

    const alreadyExists = allCharacters.some(
      (candidate) =>
        candidate.name.toLowerCase() === nextCharacter.name.toLowerCase() &&
        candidate.series.toLowerCase() === nextCharacter.series.toLowerCase(),
    );

    if (alreadyExists) {
      setOracleNotes((prev) => [...prev, "That character already exists in the oracle library."]);
      setPhase("intro");
      return;
    }

    setLearnedCharacters((prev) => [...prev, nextCharacter]);
    const suggestions = suggestDiscriminatorTemplates(nextCharacter, allCharacters, 6);
    if (suggestions.length > 0) {
      setCustomQuestionTemplates((prev) => [...prev, ...suggestions]);
      setLearningSuggestions(suggestions);
      setOracleNotes((prev) => [...prev, `Learned ${suggestions.length} new discriminator questions.`]);
    }
    setStats((prev) => ({ ...prev, learnedCount: prev.learnedCount + 1 }));
    setPhase("intro");
  }

  function onResetSettings() {
    setSettings(getDefaultSettings());
  }

  function onExportMemory() {
    const snapshot = buildMemorySnapshot({
      learnedCharacters,
      customQuestions: customQuestionTemplates,
      settings,
      stats,
      leaderboard,
      analytics,
      daily: dailyState,
    });
    setMemoryTransferText(JSON.stringify(snapshot, null, 2));
  }

  function onImportMemory() {
    const parsed = parseMemorySnapshot(memoryTransferText);
    if (!parsed.ok) {
      setOracleNotes((prev) => [...prev, `Import failed: ${parsed.error}`]);
      return;
    }

    setLearnedCharacters(parsed.value.learnedCharacters);
    setCustomQuestionTemplates(parsed.value.customQuestions || []);
    setSettings(parsed.value.settings);
    setStats(parsed.value.stats);
    setLeaderboard(parsed.value.leaderboard);
    setAnalytics(parsed.value.analytics || loadAnalytics());
    setDailyState(parsed.value.daily || loadDailyState());
    setOracleNotes((prev) => [...prev, "Memory snapshot imported."]);
    setPhase("intro");
  }

  function onClearLeaderboard() {
    setLeaderboard([]);
  }

  const progressPct = Math.min((qCount / MAX_QUESTIONS) * 100, 100);
  const seriesList = useMemo(() => [...new Set(allCharacters.map((c) => c.series))], [allCharacters]);
  const confidence = useMemo(() => computeConfidence(pool), [pool]);
  const { activeCount } = useMemo(() => getPoolStats(pool), [pool]);
  const liveTopGuesses = useMemo(() => rankCandidates(pool, 3), [pool]);
  const avgQuestions = stats.games > 0 ? Math.round(stats.totalQuestions / stats.games) : 0;
  const elapsedSeconds = Math.round(elapsedMs / 1000);
  const dailyAvailable = (() => {
    const today = new Date().toISOString().slice(0, 10);
    return !(dailyState.date === today && dailyState.played);
  })();
  const topQuestionStats = Object.entries(analytics.questions)
    .map(([id, value]) => ({ id, ...value }))
    .sort((a, b) => b.asked - a.asked)
    .slice(0, 5);
  const topFailureSeries = Object.entries(analytics.failuresBySeries)
    .map(([series, count]) => ({ series, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const phaseStep = (() => {
    if (phase === "intro") return 0;
    if (phase === "playing") return tieBreakerLeft > 0 ? 2 : 1;
    if (phase === "guess") return 3;
    if (phase === "win" || phase === "lose") return 4;
    return 0;
  })();

  const safeThemeKey = resolveThemeKey(settings.uiTheme);
  const theme = THEME_PRESETS[safeThemeKey];
  const tieBreakerActive = tieBreakerLeft > 0;

  const phaseBackground = getPhaseBackground(theme, { phase, tieBreakerActive });
  const oracleMood = getOracleMood(theme, {
    phase,
    tieBreakerActive,
    thinking,
    confidence,
    confidenceToGuess: settings.confidenceToGuess,
  });

  // The body background is theme-driven; CSS custom properties are scoped to the
  // app-shell element, so apply it imperatively here to match the old inline style.
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.body.style.background = theme.orange;
    }
  }, [theme.orange]);

  return (
    <div
      className={`app-shell theme-${safeThemeKey}`}
      style={{
        minHeight: "100vh",
        background: theme.orange,
        backgroundImage: `${theme.grid},${phaseBackground}`,
        fontFamily: theme.font,
        "--theme-bg": theme.orange,
        "--theme-ink": theme.black,
        "--theme-ink-soft": withAlpha(theme.black, 0.65),
        "--theme-accent": theme.red,
        "--theme-accent-2": theme.yellow,
        "--theme-paper": theme.white,
        "--shadow-color": withAlpha(theme.black, 0.2),
        "--clay-bg": withAlpha(theme.white, 0.7),
      }}
    >
      <div className="liquid-noise" aria-hidden="true" />
      <div className="liquid-waves" aria-hidden="true" />
      <GameBackground accent={theme.red} accent2={theme.yellow} />

      {bootLoading && <BootOverlay />}

      {enteringGame && <EntryOverlay entryModeLabel={entryModeLabel} loadingGenerated={loadingGenerated} />}

      {transitionOverlay.active && <CinematicOverlay label={transitionOverlay.label} />}

      {confetti.length > 0 && <ConfettiLayer pieces={confetti} />}

      {shellFx && <div className={`screen-flash ${shellFx}`} aria-hidden="true" />}

      <AppChrome
        theme={theme}
        phase={phase}
        soundEnabled={settings.soundEnabled}
        dailyAvailable={dailyAvailable}
        gameMode={gameMode}
        characterCount={allCharacters.length}
        bestStreak={stats.bestStreak}
        oracleMood={oracleMood}
        stats={stats}
        avgQuestions={avgQuestions}
        learnedCount={learnedCharacters.length}
        phaseStep={phaseStep}
        onStartClassic={() => startGame("classic")}
        onStartDaily={() => startGame("daily")}
        onStartRanked={() => startGame("ranked")}
        onToggleSound={() => setSettings((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))}
        onOpenSettings={() => setPhase("settings")}
      >
        <div key={phase} className={`phase-host ${shellFx === "fx-hit" ? "fx-shake" : ""}`}>
          {phase === "intro" && (
            <IntroScreen
              theme={theme}
              startGame={startGame}
              seriesList={seriesList}
              characterCount={allCharacters.length}
              seriesCount={seriesList.length}
              questionCount={allQuestions.length}
              maxQuestions={MAX_QUESTIONS}
              onOpenSettings={() => setPhase("settings")}
              onStartRanked={() => startGame("ranked")}
              onStartDaily={() => startGame("daily")}
              dailyState={dailyState}
              dailyAvailable={dailyAvailable}
              leaderboard={leaderboard}
            />
          )}

          {phase === "settings" && (
            <SettingsScreen
              theme={theme}
              settings={settings}
              setSettings={setSettings}
              onReset={onResetSettings}
              onClose={() => setPhase("intro")}
              memoryTransferText={memoryTransferText}
              setMemoryTransferText={setMemoryTransferText}
              onExportMemory={onExportMemory}
              onImportMemory={onImportMemory}
              leaderboard={leaderboard}
              onClearLeaderboard={onClearLeaderboard}
              topQuestionStats={topQuestionStats}
              topFailureSeries={topFailureSeries}
            />
          )}

          {phase === "playing" && currentQ && (
            <PlayingScreen
              theme={theme}
              qCount={qCount}
              maxQuestions={MAX_QUESTIONS}
              candidatesCount={activeCount}
              confidence={confidence}
              pct={progressPct}
              thinking={thinking}
              currentQ={currentQ}
              answer={answer}
              history={history}
              histRef={histRef}
              answerOptions={ANSWER_OPTIONS}
              onUndo={undoLastQuestion}
              canUndo={undoStack.length > 0}
              onUseFifty={useFiftyHint}
              onUseSeries={useSeriesHint}
              canUseFifty={!lifelines.fifty && settings.enableHints}
              canUseSeries={!lifelines.series && settings.enableHints}
              notes={oracleNotes}
              liveTopGuesses={settings.showLiveTopGuesses ? liveTopGuesses : []}
              onGiveUp={onGiveUp}
              gameMode={gameMode}
              elapsedSeconds={elapsedSeconds}
              tieBreakerLeft={tieBreakerLeft}
              flowStreak={rapidFlow}
            />
          )}

          {phase === "guess" && guess && (
            <GuessScreen
              key={`${guess.name}-${qCount}-${wrongGuesses}`}
              theme={theme}
              guess={guess}
              topGuesses={topGuesses}
              qCount={qCount}
              onCorrect={onCorrectGuess}
              onWrong={onWrongGuess}
              wrongGuesses={wrongGuesses}
              maxWrongGuesses={MAX_WRONG_GUESSES}
            />
          )}

          {phase === "win" && guess && (
            <WinScreen
              theme={theme}
              guess={guess}
              qCount={qCount}
              characterCount={allCharacters.length}
              onPlayAgain={startGame}
              onMainMenu={() => setPhase("intro")}
              gameMode={gameMode}
              elapsedSeconds={elapsedSeconds}
              runRecap={runRecap}
            />
          )}

          {phase === "lose" && (
            <LoseScreen
              theme={theme}
              qCount={qCount}
              maxQuestions={MAX_QUESTIONS}
              characterCount={allCharacters.length}
              wrongGuesses={wrongGuesses}
              maxWrongGuesses={MAX_WRONG_GUESSES}
              onPlayAgain={startGame}
              onMainMenu={() => setPhase("intro")}
              runRecap={runRecap}
              onTeach={() => {
                setLearningSuggestions([]);
                setPhase("learn");
              }}
            />
          )}

          {phase === "learn" && (
            <LearnScreen
              theme={theme}
              onSave={onSaveLearnedCharacter}
              onCancel={() => setPhase("intro")}
              traitKeys={TRAIT_KEYS}
              featureKeys={FEATURE_KEYS}
              storyKeys={STORY_KEYS}
              guess={guess}
              learningSuggestions={learningSuggestions}
            />
          )}
        </div>
      </AppChrome>
    </div>
  );
}
