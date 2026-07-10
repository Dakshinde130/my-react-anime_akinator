// Small text helpers shared across screen components.

export function titleCase(value) {
  return value
    .replace(/([A-Z])/g, " $1")
    .trim()
    .replace(/^./, (char) => char.toUpperCase());
}
