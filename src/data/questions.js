function boolQuestion(id, q, predicate) {
  return {
    id,
    q,
    fn: (character, answerYes) => {
      const match = Boolean(predicate(character));
      return answerYes ? match : !match;
    },
  };
}

function textIncludes(value, keywords) {
  const normalized = String(value || "").toLowerCase();
  return keywords.some((keyword) => normalized.includes(keyword));
}

function isSeriesLike(character, keywords) {
  return textIncludes(character?.series, keywords);
}

function hasHair(character, colors) {
  return textIncludes(character?.hair, colors);
}

export const QUESTIONS = [
  // Identity and role
  boolQuestion("gender_male", "Is your character male?", (c) => c.gender === "M"),
  boolQuestion("gender_female", "Is your character female?", (c) => c.gender === "F"),
  boolQuestion("role_hero", "Is your character primarily a hero/protagonist?", (c) => c.role === "hero"),
  boolQuestion("role_villain", "Is your character mainly a villain?", (c) => c.role === "villain"),
  boolQuestion("role_antihero", "Is your character morally gray (antihero)?", (c) => c.role === "antihero"),
  boolQuestion("role_neutral", "Is your character mostly neutral rather than hero/villain?", (c) => c.role === "neutral"),

  // Personality
  boolQuestion("trait_smart", "Is your character highly intelligent or strategic?", (c) => Number(c?.traits?.smart || 0) === 1),
  boolQuestion("trait_calm", "Is your character calm and composed?", (c) => Number(c?.traits?.calm || 0) === 1),
  boolQuestion("trait_loud", "Is your character loud or hot-headed?", (c) => Number(c?.traits?.loud || 0) === 1),
  boolQuestion("trait_dark", "Does your character have a dark or tragic side?", (c) => Number(c?.traits?.dark || 0) === 1),
  boolQuestion("trait_funny", "Is your character often comedic or goofy?", (c) => Number(c?.traits?.funny || 0) === 1),
  boolQuestion("trait_kind", "Is your character notably kind-hearted?", (c) => Number(c?.traits?.kind || 0) === 1),
  boolQuestion("trait_evil", "Is your character genuinely evil?", (c) => Number(c?.traits?.evil || 0) === 1),
  boolQuestion("trait_mysterious", "Is your character secretive or mysterious?", (c) => Number(c?.traits?.mysterious || 0) === 1),
  boolQuestion("trait_lazy", "Is your character known for being lazy?", (c) => Number(c?.traits?.lazy || 0) === 1),
  boolQuestion("trait_serious", "Is your character generally serious?", (c) => Number(c?.traits?.serious || 0) === 1),

  // Visual and equipment
  boolQuestion("feat_sword", "Does your character use a sword?", (c) => Number(c?.features?.sword || 0) === 1),
  boolQuestion("feat_mask", "Does your character wear a mask/face covering?", (c) => Number(c?.features?.mask || 0) === 1),
  boolQuestion("feat_glasses", "Does your character wear glasses?", (c) => Number(c?.features?.glasses || 0) === 1),
  boolQuestion("feat_scar", "Does your character have a visible scar?", (c) => Number(c?.features?.scar || 0) === 1),
  boolQuestion("feat_tattoo", "Does your character have tattoos or body markings?", (c) => Number(c?.features?.tattoo || 0) === 1),
  boolQuestion("feat_uniform", "Is your character usually shown in a uniform?", (c) => Number(c?.features?.uniform || 0) === 1),
  boolQuestion("feat_hat", "Does your character frequently wear a hat/headgear?", (c) => Number(c?.features?.hat || 0) === 1),
  boolQuestion("feat_long_hair", "Does your character have long hair?", (c) => Number(c?.features?.longHair || 0) === 1),
  boolQuestion("feat_bald", "Is your character bald (or almost no visible hair)?", (c) => Number(c?.features?.bald || 0) === 1),
  boolQuestion("feat_beard", "Does your character have a beard?", (c) => Number(c?.features?.beard || 0) === 1),
  boolQuestion("feat_animal", "Is your character animal-like or linked to animals?", (c) => Number(c?.features?.animal || 0) === 1),
  boolQuestion("feat_tail", "Does your character have a tail?", (c) => Number(c?.features?.tail || 0) === 1),
  boolQuestion("feat_wings", "Does your character have wings?", (c) => Number(c?.features?.wings || 0) === 1),
  boolQuestion("feat_whiskers", "Does your character have whisker-like facial marks?", (c) => Number(c?.features?.whiskers || 0) === 1),

  // Story and archetype
  boolQuestion("story_dead", "Has your character died at some point in canon?", (c) => Number(c?.story?.dead || 0) === 1),
  boolQuestion("story_rival", "Does your character have a major rival?", (c) => Number(c?.story?.rival || 0) === 1),
  boolQuestion("story_sensei", "Is your character a mentor/teacher figure?", (c) => Number(c?.story?.sensei || 0) === 1),
  boolQuestion("story_child", "Is your character usually portrayed as a child/young teen?", (c) => Number(c?.story?.child || 0) === 1),
  boolQuestion("story_human", "Is your character fully human?", (c) => Number(c?.story?.human || 0) === 1),
  boolQuestion("story_demon", "Is your character demonic or demonic-powered?", (c) => Number(c?.story?.demon || 0) === 1),
  boolQuestion("story_robot", "Is your character robotic/cyborg or strongly mech-linked?", (c) => Number(c?.story?.robot || 0) === 1),
  boolQuestion("story_magic", "Does your character use supernatural or magical powers?", (c) => Number(c?.story?.magic || 0) === 1),

  // Time/setting and broad franchise clusters
  boolQuestion("era_classic", "Is your character mainly from an older/classic era anime?", (c) => c.era === "classic"),
  boolQuestion("group_shonen_action", "Is your character from a mainstream battle shonen universe?", (c) =>
    isSeriesLike(c, ["naruto", "one piece", "dragon ball", "bleach", "jujutsu", "my hero", "demon slayer", "hunter x hunter", "black clover"])),
  boolQuestion("group_seinen_dark", "Is your character from a darker or mature-toned anime?", (c) =>
    isSeriesLike(c, ["attack on titan", "tokyo ghoul", "death note", "vinland", "berserk", "psycho", "monster"])),
  boolQuestion("group_school_focus", "Is school life a major part of your character's story?", (c) =>
    Number(c?.features?.uniform || 0) === 1 || isSeriesLike(c, ["academy", "classroom", "high school", "school"])),
  boolQuestion("group_sports", "Is your character from a sports-focused anime?", (c) =>
    isSeriesLike(c, ["haikyuu", "blue lock", "kuroko", "ace", "ippo"])),
  boolQuestion("group_isekai", "Is your character from an isekai/fantasy world-transfer story?", (c) =>
    isSeriesLike(c, ["re:zero", "overlord", "slime", "shield hero", "konosuba", "mushoku", "isekai"])),
  boolQuestion("group_scifi_mecha", "Is your character from sci-fi/mecha-heavy fiction?", (c) =>
    Number(c?.story?.robot || 0) === 1 || isSeriesLike(c, ["gundam", "code geass", "evangelion", "mecha", "cyberpunk", "steins"])),
  boolQuestion("group_magic_heavy", "Is magic or supernatural combat central to your character's series?", (c) =>
    Number(c?.story?.magic || 0) === 1 || Number(c?.story?.demon || 0) === 1 || isSeriesLike(c, ["fate", "black clover", "jujutsu", "demon", "sorcer", "magic"])),
  boolQuestion("group_human_grounded", "Is your character from a mostly grounded human setting (little fantasy tech)?", (c) =>
    Number(c?.story?.human || 0) === 1 && Number(c?.story?.magic || 0) === 0 && Number(c?.story?.robot || 0) === 0),
  boolQuestion("group_team_combat", "Does your character frequently fight as part of a squad/team?", (c) =>
    Number(c?.features?.uniform || 0) === 1 || isSeriesLike(c, ["corps", "squad", "academy", "team", "guild"])),

  // Hair and eye profile (highly discriminative visual layer)
  boolQuestion("hair_black", "Does your character have black hair?", (c) => hasHair(c, ["black"])),
  boolQuestion("hair_blonde", "Does your character have blonde/yellow hair?", (c) => hasHair(c, ["blonde", "yellow", "gold"])),
  boolQuestion("hair_white", "Does your character have white/silver hair?", (c) => hasHair(c, ["white", "silver"])),
  boolQuestion("hair_red", "Does your character have red/orange hair?", (c) => hasHair(c, ["red", "orange"])),
  boolQuestion("hair_unusual", "Does your character have an unusual hair color (blue/green/pink/purple)?", (c) =>
    hasHair(c, ["blue", "green", "pink", "purple"])),
  boolQuestion("eyes_red", "Does your character have red eyes?", (c) => textIncludes(c?.eyes, ["red"])),
];
