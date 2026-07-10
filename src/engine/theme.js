// Theme presets and colour helpers — JoJo "Steel Ball Run" cinematic comic style.
// Deep warm aged-paper surfaces, rich brass-gold + crimson accents, dark ink.
// Slot meaning: orange = page paper, white = panel paper, black = ink (dark),
// red = primary accent, yellow = secondary accent, grid = subtle paper wash.

const FONT = "'Spectral','Iowan Old Style','Georgia',serif";
const INK = "#16100a";

function preset(bg, panel, accent, accent2) {
  return {
    font: FONT,
    orange: bg,
    white: panel,
    black: INK,
    red: accent,
    yellow: accent2,
    grid: "radial-gradient(circle at 50% -10%, rgba(22,16,10,.08), transparent 55%)",
  };
}

export const THEME_PRESETS = {
  // Steel Ball Run — rich brass gold + deep crimson on warm paper (default).
  obsidian: preset("#e1cfa1", "#f2e5c2", "#a81f23", "#c4951c"),
  // Sundown — burnt orange + crimson, dusty desert paper.
  midnightTide: preset("#e4d09c", "#f1e2bd", "#bd3a26", "#d9791f"),
  // Cavalier — patina teal + gold on cool parchment.
  velvetNoir: preset("#dcdcbf", "#ecedce", "#2c8a80", "#c4951c"),
  // Funny Valentine — navy + crimson + gold, patriotic.
  noirCandy: preset("#e2d5ad", "#f0e5c2", "#1f3c88", "#a81f23"),
};

export const DEFAULT_THEME_KEY = "obsidian";

export function resolveThemeKey(uiTheme) {
  return THEME_PRESETS[uiTheme] ? uiTheme : DEFAULT_THEME_KEY;
}

export function hexToRgb(hex) {
  if (!hex) return null;
  let value = hex.replace("#", "").trim();
  if (value.length === 3) {
    value = value
      .split("")
      .map((char) => `${char}${char}`)
      .join("");
  }
  if (value.length !== 6) return null;
  const number = Number.parseInt(value, 16);
  return {
    r: (number >> 16) & 255,
    g: (number >> 8) & 255,
    b: number & 255,
  };
}

export function withAlpha(hex, alpha) {
  const rgb = hexToRgb(hex);
  if (!rgb) return hex;
  return `rgba(${rgb.r},${rgb.g},${rgb.b},${alpha})`;
}

// Subtle per-phase paper wash — kept light so ink stays readable on paper.
export function getPhaseBackground(theme, { phase, tieBreakerActive }) {
  const gold = withAlpha(theme.yellow, 0.16);
  const crimson = withAlpha(theme.red, 0.14);

  if (phase === "win") {
    return `radial-gradient(circle at 50% 34%, ${gold}, transparent 60%)`;
  }
  if (phase === "lose") {
    return `radial-gradient(circle at 50% 40%, ${crimson}, transparent 60%)`;
  }
  if (phase === "guess") {
    return `radial-gradient(circle at 50% 30%, ${gold}, transparent 58%)`;
  }
  if (tieBreakerActive) {
    return `radial-gradient(circle at 50% 40%, ${crimson}, transparent 58%)`;
  }
  return `radial-gradient(circle at 50% 8%, ${gold}, transparent 55%)`;
}

// Oracle status badge — Steel Ball Run / western flavour.
export function getOracleMood(theme, { phase, tieBreakerActive, thinking, confidence, confidenceToGuess }) {
  if (phase === "guess") {
    return { face: "◉", label: "Locked on", color: theme.red };
  }
  if (phase === "win") {
    return { face: "★", label: "Determination", color: theme.yellow };
  }
  if (phase === "lose") {
    return { face: "✖", label: "Outpaced", color: withAlpha(theme.black, 0.7) };
  }
  if (tieBreakerActive) {
    return { face: "≫", label: "Final stretch", color: theme.red };
  }
  if (thinking) {
    return { face: "◍", label: "Calculating the spin", color: theme.red };
  }
  if (confidence >= confidenceToGuess) {
    return { face: "◎", label: "Closing in", color: theme.yellow };
  }
  return { face: "○", label: "Surveying", color: theme.black };
}
