// Shared character schema: the trait/feature/story dimensions every character
// record uses, plus the human-readable labels used when generating questions.
// Centralised here so the engine, UI, and learning code stay in sync.

export const TRAIT_KEYS = ["loud", "smart", "calm", "dark", "funny", "kind", "evil", "mysterious", "lazy"];
export const FEATURE_KEYS = ["sword", "glasses", "mask", "longHair", "bald", "scar", "tattoo", "uniform", "hat", "animal", "wings", "tail", "whiskers", "beard"];
export const STORY_KEYS = ["dead", "rival", "sensei", "child", "human", "demon", "robot", "magic"];

export const TRAIT_LABELS = {
  loud: "loud or hot-headed",
  smart: "strategic and intelligent",
  calm: "calm under pressure",
  dark: "dark or tragic tone",
  funny: "comedic behavior",
  kind: "kind-hearted nature",
  evil: "genuinely evil intent",
  mysterious: "mysterious personality",
  lazy: "lazy attitude",
};

export const FEATURE_LABELS = {
  sword: "use a sword",
  glasses: "wear glasses",
  mask: "wear a mask",
  longHair: "have long hair",
  bald: "be bald",
  scar: "have a visible scar",
  tattoo: "have tattoos or body markings",
  uniform: "normally wear a uniform",
  hat: "often wear a hat",
  animal: "be animal-like or animal-linked",
  wings: "have wings",
  tail: "have a tail",
  whiskers: "have whisker-like facial marks",
  beard: "have a beard",
};

export const STORY_LABELS = {
  dead: "die at some point in canon",
  rival: "have a major rival",
  sensei: "be a mentor or teacher",
  child: "be mostly a child/young teen",
  human: "be fully human",
  demon: "be demonic or demon-powered",
  robot: "be robotic/cyborg or mech-linked",
  magic: "use supernatural or magical powers",
};

// Returns a map of every key set to 0 (used as a baseline for learned characters).
export function buildEmptyMap(keys) {
  return keys.reduce((acc, key) => ({ ...acc, [key]: 0 }), {});
}

// Normalises the raw "teach the oracle" form payload into a full character record
// matching the schema used by the built-in dataset.
export function buildLearnedCharacter(payload) {
  return {
    name: payload.name.trim(),
    series: payload.series.trim(),
    gender: payload.gender,
    hair: payload.hair.trim().toLowerCase() || "unknown",
    eyes: payload.eyes.trim().toLowerCase() || "unknown",
    role: payload.role,
    imageUrl: payload.imageUrl?.trim() || "",
    traits: { ...buildEmptyMap(TRAIT_KEYS), ...payload.traits },
    features: { ...buildEmptyMap(FEATURE_KEYS), ...payload.features },
    story: { ...buildEmptyMap(STORY_KEYS), ...payload.story },
    era: payload.era,
  };
}
