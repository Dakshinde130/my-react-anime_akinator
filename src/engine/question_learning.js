import {
  TRAIT_KEYS,
  FEATURE_KEYS,
  STORY_KEYS,
  TRAIT_LABELS,
  FEATURE_LABELS,
  STORY_LABELS,
} from "../data/schema";

function sanitizeId(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .slice(0, 18);
}

function countBy(list, mapper) {
  const map = new Map();
  for (const item of list) {
    const key = mapper(item);
    map.set(key, (map.get(key) || 0) + 1);
  }
  return map;
}

function buildBooleanQuestion(id, q, extractor) {
  return {
    id,
    q,
    fn: (character, answerYes) => {
      const expected = extractor(character);
      return answerYes ? expected : !expected;
    },
  };
}

function hasGoodSplit(characters, extractor) {
  let yesCount = 0;
  for (const character of characters) {
    if (extractor(character)) {
      yesCount += 1;
    }
  }

  if (characters.length < 8) {
    return yesCount > 0 && yesCount < characters.length;
  }

  const ratio = yesCount / characters.length;
  return ratio >= 0.15 && ratio <= 0.85;
}

function getNestedValue(character, path) {
  return path.split(".").reduce((acc, segment) => (acc == null ? undefined : acc[segment]), character);
}

function compilePredicate(template) {
  if (template.op === "eq") {
    return (character, answerYes) => {
      const match = String(getNestedValue(character, template.path)) === String(template.value);
      return answerYes ? match : !match;
    };
  }

  if (template.op === "includes") {
    return (character, answerYes) => {
      const raw = String(getNestedValue(character, template.path) || "").toLowerCase();
      const match = raw.includes(String(template.value || "").toLowerCase());
      return answerYes ? match : !match;
    };
  }

  return (character, answerYes) => {
    const match = Boolean(getNestedValue(character, template.path));
    return answerYes ? match : !match;
  };
}

export function compileCustomQuestions(customTemplates = []) {
  return customTemplates.map((template) => ({
    id: template.id,
    q: template.q,
    fn: compilePredicate(template),
  }));
}

function findNearestCharacter(newCharacter, existingCharacters) {
  let best = null;
  let bestScore = -1;

  for (const character of existingCharacters) {
    let score = 0;
    if (character.series === newCharacter.series) score += 3;
    if (character.role === newCharacter.role) score += 2;
    if (character.gender === newCharacter.gender) score += 1;
    if (String(character.hair || "").includes(String(newCharacter.hair || ""))) score += 1;
    if (String(character.eyes || "").includes(String(newCharacter.eyes || ""))) score += 1;

    for (const key of TRAIT_KEYS) {
      if (Number(character?.traits?.[key] || 0) === Number(newCharacter?.traits?.[key] || 0)) score += 1;
    }

    if (score > bestScore) {
      bestScore = score;
      best = character;
    }
  }

  return best;
}

export function suggestDiscriminatorTemplates(newCharacter, existingCharacters, maxSuggestions = 6) {
  const nearest = findNearestCharacter(newCharacter, existingCharacters);
  if (!nearest) {
    return [];
  }

  const suggestions = [];
  const uid = `${sanitizeId(newCharacter.name)}${Date.now().toString(36).slice(-4)}`;

  if (newCharacter.series !== nearest.series) {
    suggestions.push({
      id: `learn_series_${uid}`,
      q: `Is your character from ${newCharacter.series}?`,
      op: "eq",
      path: "series",
      value: newCharacter.series,
      reason: `Separates from ${nearest.name} by series.`,
    });
  }

  if (newCharacter.role !== nearest.role) {
    suggestions.push({
      id: `learn_role_${uid}`,
      q: `Is your character mainly ${newCharacter.role}?`,
      op: "eq",
      path: "role",
      value: newCharacter.role,
      reason: `Separates from ${nearest.name} by role.`,
    });
  }

  if (newCharacter.hair && newCharacter.hair !== nearest.hair) {
    suggestions.push({
      id: `learn_hair_${uid}`,
      q: `Does your character have ${newCharacter.hair} hair?`,
      op: "includes",
      path: "hair",
      value: newCharacter.hair,
      reason: `Separates from ${nearest.name} by hair.`,
    });
  }

  for (const key of TRAIT_KEYS) {
    if (Number(newCharacter?.traits?.[key] || 0) !== Number(nearest?.traits?.[key] || 0)) {
      suggestions.push({
        id: `learn_trait_${key}_${uid}`,
        q: `Does your character strongly match trait ${key}?`,
        op: "eq",
        path: `traits.${key}`,
        value: Number(newCharacter?.traits?.[key] || 0),
        reason: `Separates from ${nearest.name} by trait ${key}.`,
      });
    }
    if (suggestions.length >= maxSuggestions) {
      break;
    }
  }

  return suggestions.slice(0, maxSuggestions);
}

export function buildLearnedQuestions(characters, baseQuestions, maxCount = 20) {
  const usedIds = new Set(baseQuestions.map((question) => question.id));
  const out = [];

  const seriesFreq = [...countBy(characters, (character) => character.series).entries()]
    .filter(([, count]) => count >= 3)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);

  for (const [series] of seriesFreq) {
    const id = `dyn_series_${sanitizeId(series)}`;
    if (usedIds.has(id)) {
      continue;
    }
    usedIds.add(id);
    out.push(
      buildBooleanQuestion(
        id,
        `Is your character from ${series}?`,
        (character) => character.series === series,
      ),
    );
  }

  const roleFreq = [...countBy(characters, (character) => character.role).entries()]
    .filter(([, count]) => count >= 3)
    .sort((a, b) => b[1] - a[1]);

  for (const [role] of roleFreq) {
    if (!["hero", "villain", "antihero", "neutral"].includes(role)) {
      continue;
    }
    const id = `dyn_role_${sanitizeId(role)}`;
    if (usedIds.has(id)) {
      continue;
    }
    usedIds.add(id);
    out.push(
      buildBooleanQuestion(
        id,
        role === "neutral"
          ? "Is your character neutral or morally ambiguous?"
          : `Is your character primarily ${role}?`,
        (character) => character.role === role,
      ),
    );
  }

  for (const key of TRAIT_KEYS) {
    const id = `dyn_trait_${key}`;
    if (!usedIds.has(id)) {
      const extractor = (character) => Number(character?.traits?.[key] || 0) === 1;
      if (!hasGoodSplit(characters, extractor)) {
        continue;
      }

      usedIds.add(id);
      out.push(
        buildBooleanQuestion(
          id,
          `Is your character known for ${TRAIT_LABELS[key] || key}?`,
          extractor,
        ),
      );
    }
  }

  for (const key of FEATURE_KEYS) {
    const id = `dyn_feat_${key}`;
    if (!usedIds.has(id)) {
      const extractor = (character) => Number(character?.features?.[key] || 0) === 1;
      if (!hasGoodSplit(characters, extractor)) {
        continue;
      }

      usedIds.add(id);
      out.push(
        buildBooleanQuestion(
          id,
          `Does your character ${FEATURE_LABELS[key] || key}?`,
          extractor,
        ),
      );
    }
  }

  for (const key of STORY_KEYS) {
    const id = `dyn_story_${key}`;
    if (!usedIds.has(id)) {
      const extractor = (character) => Number(character?.story?.[key] || 0) === 1;
      if (!hasGoodSplit(characters, extractor)) {
        continue;
      }

      usedIds.add(id);
      out.push(
        buildBooleanQuestion(
          id,
          `Does your character ${STORY_LABELS[key] || key}?`,
          extractor,
        ),
      );
    }
  }

  return out.slice(0, maxCount);
}
