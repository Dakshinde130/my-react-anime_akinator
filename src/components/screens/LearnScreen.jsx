import { useMemo, useState } from "react";

import { Btn, Card, HR, Tag } from "../ui";
import { MultiToggle } from "./_shared";

export function LearnScreen({ theme, onSave, onCancel, traitKeys, featureKeys, storyKeys, guess, learningSuggestions }) {
  const [name, setName] = useState("");
  const [series, setSeries] = useState("");
  const [gender, setGender] = useState("M");
  const [role, setRole] = useState("hero");
  const [era, setEra] = useState("modern");
  const [hair, setHair] = useState("");
  const [eyes, setEyes] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [traits, setTraits] = useState(() => traitKeys.reduce((acc, key) => ({ ...acc, [key]: 0 }), {}));
  const [features, setFeatures] = useState(() => featureKeys.reduce((acc, key) => ({ ...acc, [key]: 0 }), {}));
  const [story, setStory] = useState(() => storyKeys.reduce((acc, key) => ({ ...acc, [key]: 0 }), {}));

  const canSave = useMemo(() => name.trim().length > 1 && series.trim().length > 1, [name, series]);

  function handleSubmit() {
    if (!canSave) {
      return;
    }

    onSave({
      name,
      series,
      gender,
      role,
      era,
      hair,
      eyes,
      imageUrl,
      traits,
      features,
      story,
    });
  }

  return (
    <div className="fade phase-screen" style={{ width: "100%" }}>
      <Card theme={theme}>
        <Tag theme={theme}>{"< Teach The Oracle />"}</Tag>
        {guess && (
          <div style={{ marginBottom: 12, fontFamily: theme.font, fontWeight: 800, color: "#666" }}>
            Last failed guess: {guess.name}
          </div>
        )}
        <div style={{ display: "grid", gap: 12, marginBottom: 14 }}>
          <input placeholder="Character Name" value={name} onChange={(e) => setName(e.target.value)} style={{ padding: 10 }} />
          <input placeholder="Series" value={series} onChange={(e) => setSeries(e.target.value)} style={{ padding: 10 }} />

          <div style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 10 }}>
            <select value={gender} onChange={(e) => setGender(e.target.value)} style={{ padding: 10 }}>
              <option value="M">Male</option>
              <option value="F">Female</option>
            </select>
            <select value={role} onChange={(e) => setRole(e.target.value)} style={{ padding: 10 }}>
              <option value="hero">Hero</option>
              <option value="villain">Villain</option>
              <option value="antihero">Antihero</option>
              <option value="neutral">Neutral</option>
            </select>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 10 }}>
            <select value={era} onChange={(e) => setEra(e.target.value)} style={{ padding: 10 }}>
              <option value="modern">Modern</option>
              <option value="classic">Classic</option>
            </select>
            <input placeholder="Hair Color" value={hair} onChange={(e) => setHair(e.target.value)} style={{ padding: 10 }} />
          </div>

          <input placeholder="Eye Color" value={eyes} onChange={(e) => setEyes(e.target.value)} style={{ padding: 10 }} />
          <input placeholder="Image URL (optional)" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} style={{ padding: 10 }} />
        </div>

        <MultiToggle title="Traits" keys={traitKeys} values={traits} setValues={setTraits} theme={theme} />
        <div style={{ height: 10 }} />
        <MultiToggle title="Features" keys={featureKeys} values={features} setValues={setFeatures} theme={theme} />
        <div style={{ height: 10 }} />
        <MultiToggle title="Story" keys={storyKeys} values={story} setValues={setStory} theme={theme} />

        {learningSuggestions.length > 0 && (
          <>
            <HR />
            <div style={{ border: "2px dashed #ccc", padding: 12 }}>
              <div style={{ fontFamily: theme.font, fontWeight: 900, textTransform: "uppercase", marginBottom: 8 }}>
                New Smart Questions Added
              </div>
              {learningSuggestions.map((item) => (
                <div key={item.id} style={{ fontFamily: theme.font, fontWeight: 700, color: "#555", marginBottom: 4 }}>
                  {item.q}
                </div>
              ))}
            </div>
          </>
        )}

        <HR />
        <div style={{ display: "grid", gap: 10 }}>
          <Btn bg={theme.black} color={theme.yellow} onClick={handleSubmit} disabled={!canSave} full theme={theme}>
            SAVE CHARACTER
          </Btn>
          <Btn bg={theme.white} color={theme.black} onClick={onCancel} full theme={theme}>
            CANCEL
          </Btn>
        </div>
      </Card>
    </div>
  );
}
