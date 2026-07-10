import fs from "node:fs";
import path from "node:path";

const DEFAULT_CHARACTERS_CSV = path.resolve("..", "akinator_python", "data", "characters.csv");
const DEFAULT_QUESTIONS_CSV = path.resolve("..", "akinator_python", "data", "questions.csv");
const DEFAULT_OUTPUT = path.resolve("src", "data", "generated_dataset.js");

const MAX_ORIGIN_QUESTIONS = 120;
const MIN_FEATURE_SUPPORT = 3;

const LOW_QUALITY_SERIES_PATTERN = /(recap|special|ova|movie|pilot|anthology|gaiden|picture drama|extra|part\s*\d+|season\s*\d+|episode|spinoff|spin off|4 koma|omake|pv|novelize|digest|prototype|drama cd|oneshot)/i;
const TRAILER_PATTERN = /(preview|teaser|cm|commercial)/i;
const MAX_PER_CANONICAL_SERIES = 2;

const TRAIT_KEYS = ["loud", "smart", "calm", "dark", "funny", "kind", "evil", "mysterious", "lazy"];
const FEATURE_KEYS = ["sword", "glasses", "mask", "longHair", "bald", "scar", "tattoo", "uniform", "hat", "animal", "wings", "tail", "whiskers", "beard"];
const STORY_KEYS = ["dead", "rival", "sensei", "child", "human", "demon", "robot", "magic"];

function parseCsvLine(line) {
  const out = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];

    if (char === '"') {
      const next = line[i + 1];
      if (inQuotes && next === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === "," && !inQuotes) {
      out.push(current);
      current = "";
      continue;
    }

    current += char;
  }

  out.push(current);
  return out;
}

function loadCsvRows(filePath) {
  const raw = fs.readFileSync(filePath, "utf8").replace(/^\uFEFF/, "");
  const lines = raw.split(/\r?\n/).filter((line) => line.trim().length > 0);
  if (lines.length < 2) {
    return { headers: [], rows: [] };
  }

  const headers = parseCsvLine(lines[0]);
  const rows = lines.slice(1).map((line) => {
    const values = parseCsvLine(line);
    const row = {};
    for (let i = 0; i < headers.length; i += 1) {
      row[headers[i]] = values[i] ?? "";
    }
    return row;
  });

  return { headers, rows };
}

function toTitleCase(value) {
  return String(value || "")
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function cleanName(value) {
  const text = String(value || "").trim().replace(/^"|"$/g, "");
  if (!text.includes(",")) {
    return text;
  }

  const parts = text
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length === 2) {
    return `${parts[1]} ${parts[0]}`;
  }

  return text;
}

function normalizeFeatureToSeries(feature) {
  return toTitleCase(
    String(feature || "")
      .replace(/^is_from_/, "")
      .replace(/_/g, " "),
  );
}

function canonicalSeriesName(seriesName) {
  return String(seriesName || "")
    .toLowerCase()
    .replace(/\([^)]*\)/g, "")
    .replace(/[:\-].*$/, "")
    .replace(/\b(season|part|volume|vol|chapter|arc)\b.*$/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isSeriesQuestionUseful(seriesName) {
  const normalized = String(seriesName || "").trim();
  if (!normalized || normalized.length < 3) {
    return false;
  }

  if (LOW_QUALITY_SERIES_PATTERN.test(normalized) || TRAILER_PATTERN.test(normalized)) {
    return false;
  }

  const canonical = canonicalSeriesName(normalized);
  return canonical.length >= 3;
}

function sanitizeId(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 60);
}

function emptyFlags(keys) {
  const result = {};
  for (const key of keys) {
    result[key] = 0;
  }
  return result;
}

function buildQuestionsMap(questionRows) {
  const map = new Map();
  for (const row of questionRows) {
    const feature = String(row.feature || "").trim();
    if (!feature) {
      continue;
    }
    map.set(feature, String(row.question || "").trim());
  }
  return map;
}

function buildPopularThresholds(characters) {
  const sorted = characters
    .map((character) => Number(character.popularity || 0))
    .sort((a, b) => b - a);

  if (sorted.length === 0) {
    return { p10: 0, p25: 0, p50: 0 };
  }

  const at = (ratio) => sorted[Math.max(0, Math.min(sorted.length - 1, Math.floor(sorted.length * ratio)))];
  return {
    p10: at(0.1),
    p25: at(0.25),
    p50: at(0.5),
  };
}

function dedupeByName(characters) {
  const best = new Map();
  for (const character of characters) {
    const key = String(character.name || "").toLowerCase();
    const current = best.get(key);
    if (!current || Number(character.popularity || 0) > Number(current.popularity || 0)) {
      best.set(key, character);
    }
  }

  return [...best.values()].sort((a, b) => Number(b.popularity || 0) - Number(a.popularity || 0));
}

function createGeneratedData({ charactersCsvPath, questionsCsvPath }) {
  const { headers, rows } = loadCsvRows(charactersCsvPath);
  const { rows: questionRows } = loadCsvRows(questionsCsvPath);
  const questionMap = buildQuestionsMap(questionRows);

  const originFeatures = headers.filter((column) => column.startsWith("is_from_"));
  const featureCounts = new Map();
  const featurePopularity = new Map();

  for (const feature of originFeatures) {
    let count = 0;
    let popularitySum = 0;

    for (const row of rows) {
      if (String(row[feature]).toLowerCase() === "yes") {
        count += 1;
        popularitySum += Number.parseInt(String(row.favorites || "0"), 10) || 0;
      }
    }

    if (count >= MIN_FEATURE_SUPPORT) {
      featureCounts.set(feature, count);
      featurePopularity.set(feature, popularitySum);
    }
  }

  const rankedFeatures = [...featureCounts.keys()]
    .map((feature) => {
      const seriesName = normalizeFeatureToSeries(feature);
      const support = featureCounts.get(feature) || 0;
      const pop = featurePopularity.get(feature) || 0;
      const score = support * 4 + Math.log10(pop + 1) * 10;

      return {
        feature,
        seriesName,
        support,
        score,
        canonical: canonicalSeriesName(seriesName),
      };
    })
    .filter((entry) => isSeriesQuestionUseful(entry.seriesName))
    .sort((a, b) => b.score - a.score);

  const selectedFeatures = [];
  const canonicalCount = new Map();

  for (const entry of rankedFeatures) {
    if (selectedFeatures.length >= MAX_ORIGIN_QUESTIONS) {
      break;
    }

    const seen = canonicalCount.get(entry.canonical) || 0;
    if (seen >= MAX_PER_CANONICAL_SERIES) {
      continue;
    }

    canonicalCount.set(entry.canonical, seen + 1);
    selectedFeatures.push(entry.feature);
  }

  const generatedCharacters = [];

  for (const row of rows) {
    const name = cleanName(row.name);
    if (!name) {
      continue;
    }

    const originFlags = {};
    for (const feature of selectedFeatures) {
      if (String(row[feature]).toLowerCase() === "yes") {
        originFlags[feature] = 1;
      }
    }

    const primaryFeature = selectedFeatures.find((feature) => originFlags[feature] === 1);
    const series = primaryFeature ? normalizeFeatureToSeries(primaryFeature) : "Unknown";

    generatedCharacters.push({
      name,
      series,
      gender: "U",
      hair: "unknown",
      eyes: "unknown",
      role: "neutral",
      era: "modern",
      popularity: Number.parseInt(String(row.favorites || "0"), 10) || 0,
      traits: emptyFlags(TRAIT_KEYS),
      features: emptyFlags(FEATURE_KEYS),
      story: { ...emptyFlags(STORY_KEYS), human: 1 },
      originFlags,
    });
  }

  const uniqueCharacters = dedupeByName(generatedCharacters);
  const thresholds = buildPopularThresholds(uniqueCharacters);

  const generatedQuestions = selectedFeatures.map((feature, index) => {
    const seriesName = normalizeFeatureToSeries(feature);
    const rawQuestion = questionMap.get(feature);
    const hasReasonableRaw = rawQuestion && !LOW_QUALITY_SERIES_PATTERN.test(rawQuestion) && rawQuestion.length < 120;
    const fallbackQuestion = `Is your character mainly known from ${seriesName}?`;

    return {
      id: `py_series_${sanitizeId(feature)}_${String(index).padStart(3, "0")}`,
      feature,
      q: hasReasonableRaw ? rawQuestion : fallbackQuestion,
      support: featureCounts.get(feature) || 0,
    };
  });

  generatedQuestions.push(
    {
      id: "py_popular_top_10",
      kind: "popularity",
      q: "Is your character extremely popular in anime fandom rankings?",
      threshold: thresholds.p10,
    },
    {
      id: "py_popular_top_25",
      kind: "popularity",
      q: "Is your character among the more well-known anime characters?",
      threshold: thresholds.p25,
    },
    {
      id: "py_popular_top_50",
      kind: "popularity",
      q: "Is your character relatively popular overall?",
      threshold: thresholds.p50,
    },
  );

  return {
    characters: uniqueCharacters,
    questions: generatedQuestions,
    meta: {
      sourceCharacters: rows.length,
      importedCharacters: uniqueCharacters.length,
      selectedOriginQuestions: selectedFeatures.length,
      generatedQuestionCount: generatedQuestions.length,
      timestamp: new Date().toISOString(),
    },
  };
}

function writeGeneratedModule({ outputPath, data }) {
  const content = `// Auto-generated from akinator_python CSV data. Do not edit manually.\n\nconst ORIGIN_QUESTION_META = ${JSON.stringify(data.questions.filter((item) => item.kind !== "popularity"), null, 2)};\nconst POPULARITY_QUESTION_META = ${JSON.stringify(data.questions.filter((item) => item.kind === "popularity"), null, 2)};\n\nexport const GENERATED_CHARACTERS = ${JSON.stringify(data.characters, null, 2)};\n\nexport const GENERATED_QUESTIONS = [\n  ...ORIGIN_QUESTION_META.map((item) => ({\n    id: item.id,\n    q: item.q,\n    fn: (character, answerYes) => {\n      const match = Boolean(character?.originFlags?.[item.feature]);\n      return answerYes ? match : !match;\n    },\n  })),\n  ...POPULARITY_QUESTION_META.map((item) => ({\n    id: item.id,\n    q: item.q,\n    fn: (character, answerYes) => {\n      const popularity = Number(character?.popularity || 0);\n      const match = popularity >= Number(item.threshold || 0);\n      return answerYes ? match : !match;\n    },\n  })),\n];\n\nexport const GENERATED_DATA_META = ${JSON.stringify(data.meta, null, 2)};\n`;

  fs.writeFileSync(outputPath, content, "utf8");
}

function main() {
  const charactersCsvPath = process.argv[2] ? path.resolve(process.argv[2]) : DEFAULT_CHARACTERS_CSV;
  const questionsCsvPath = process.argv[3] ? path.resolve(process.argv[3]) : DEFAULT_QUESTIONS_CSV;
  const outputPath = process.argv[4] ? path.resolve(process.argv[4]) : DEFAULT_OUTPUT;

  if (!fs.existsSync(charactersCsvPath)) {
    throw new Error(`Characters CSV not found: ${charactersCsvPath}`);
  }
  if (!fs.existsSync(questionsCsvPath)) {
    throw new Error(`Questions CSV not found: ${questionsCsvPath}`);
  }

  const data = createGeneratedData({ charactersCsvPath, questionsCsvPath });
  writeGeneratedModule({ outputPath, data });

  console.log(`Generated ${outputPath}`);
  console.log(`Characters: ${data.meta.importedCharacters}`);
  console.log(`Questions: ${data.meta.generatedQuestionCount}`);
}

main();
