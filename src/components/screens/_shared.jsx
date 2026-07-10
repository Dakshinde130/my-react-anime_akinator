// Shared MultiToggle control used by the "Teach the Oracle" form.

import { titleCase } from "./text";

// A labelled grid of checkboxes that toggles 0/1 flags on an object (used by the
// "Teach the Oracle" form for traits, features, and story keys).
export function MultiToggle({ title, keys, values, setValues, theme }) {
  return (
    <div className="glass-panel" style={{ padding: 12, "--ui-bg": theme.white }}>
      <div style={{ fontFamily: theme.font, fontWeight: 900, marginBottom: 8, textTransform: "uppercase", letterSpacing: 1 }}>
        {title}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 8 }}>
        {keys.map((key) => (
          <label key={key} style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: theme.font, fontWeight: 700, fontSize: 13 }}>
            <input
              type="checkbox"
              checked={values[key] === 1}
              onChange={(e) => setValues((prev) => ({ ...prev, [key]: e.target.checked ? 1 : 0 }))}
            />
            {titleCase(key)}
          </label>
        ))}
      </div>
    </div>
  );
}
