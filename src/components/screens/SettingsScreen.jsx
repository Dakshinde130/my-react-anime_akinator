import { Btn, Card, HR, Tag } from "../ui";

export function SettingsScreen({
  theme,
  settings,
  setSettings,
  onReset,
  onClose,
  memoryTransferText,
  setMemoryTransferText,
  onExportMemory,
  onImportMemory,
  leaderboard,
  onClearLeaderboard,
  topQuestionStats,
  topFailureSeries,
}) {
  const themeOptions = ["obsidian", "midnightTide", "velvetNoir", "noirCandy"];
  const safeTheme = themeOptions.includes(settings.uiTheme) ? settings.uiTheme : "obsidian";
  return (
    <div className="fade phase-screen" style={{ width: "100%" }}>
      <Card theme={theme}>
        <Tag theme={theme}>{"< Settings />"}</Tag>
        <div style={{ display: "grid", gap: 16 }}>
          <label style={{ display: "grid", gap: 6 }}>
            <span style={{ fontFamily: theme.font, fontWeight: 800, fontSize: 14, letterSpacing: 1 }}>MIN QUESTIONS BEFORE GUESS</span>
            <input
              type="range"
              min={2}
              max={10}
              value={settings.minQuestionsBeforeGuess}
              onChange={(e) => setSettings((prev) => ({ ...prev, minQuestionsBeforeGuess: Number(e.target.value) }))}
            />
            <span style={{ fontFamily: theme.font, fontWeight: 700 }}>{settings.minQuestionsBeforeGuess}</span>
          </label>

          <label style={{ display: "grid", gap: 6 }}>
            <span style={{ fontFamily: theme.font, fontWeight: 800, fontSize: 14, letterSpacing: 1 }}>CONFIDENCE REQUIRED TO GUESS</span>
            <input
              type="range"
              min={60}
              max={92}
              value={settings.confidenceToGuess}
              onChange={(e) => setSettings((prev) => ({ ...prev, confidenceToGuess: Number(e.target.value) }))}
            />
            <span style={{ fontFamily: theme.font, fontWeight: 700 }}>{settings.confidenceToGuess}%</span>
          </label>

          <label style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: theme.font, fontWeight: 800 }}>
            <input
              type="checkbox"
              checked={settings.showLiveTopGuesses}
              onChange={(e) => setSettings((prev) => ({ ...prev, showLiveTopGuesses: e.target.checked }))}
            />
            SHOW LIVE TOP GUESSES DURING QUESTIONS
          </label>

          <label style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: theme.font, fontWeight: 800 }}>
            <input
              type="checkbox"
              checked={settings.enableHints}
              onChange={(e) => setSettings((prev) => ({ ...prev, enableHints: e.target.checked }))}
            />
            ENABLE HINT LIFELINES
          </label>

          <label style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: theme.font, fontWeight: 800 }}>
            <input
              type="checkbox"
              checked={settings.soundEnabled}
              onChange={(e) => setSettings((prev) => ({ ...prev, soundEnabled: e.target.checked }))}
            />
            ENABLE UI SOUND (CLICKS + REVEAL STINGERS)
          </label>

          <label style={{ display: "grid", gap: 6 }}>
            <span style={{ fontFamily: theme.font, fontWeight: 800, fontSize: 14, letterSpacing: 1 }}>PREFERRED MODE</span>
            <select
              value={settings.preferredMode}
              onChange={(e) => setSettings((prev) => ({ ...prev, preferredMode: e.target.value }))}
              style={{ padding: 10 }}
            >
              <option value="classic">Classic</option>
              <option value="ranked">Ranked</option>
            </select>
          </label>

          <label style={{ display: "grid", gap: 6 }}>
            <span style={{ fontFamily: theme.font, fontWeight: 800, fontSize: 14, letterSpacing: 1 }}>UI THEME</span>
            <select value={safeTheme} onChange={(e) => setSettings((prev) => ({ ...prev, uiTheme: e.target.value }))} style={{ padding: 10 }}>
              <option value="obsidian">Neon Grid</option>
              <option value="midnightTide">Cyber Matrix</option>
              <option value="velvetNoir">Vaporwave</option>
              <option value="noirCandy">Inferno</option>
            </select>
          </label>
        </div>

        <HR />
        <div style={{ display: "grid", gap: 8 }}>
          <div style={{ fontFamily: theme.font, fontWeight: 900, letterSpacing: 2, textTransform: "uppercase" }}>Memory Transfer</div>
          <textarea
            value={memoryTransferText}
            onChange={(e) => setMemoryTransferText(e.target.value)}
            placeholder="Exported JSON appears here. Paste JSON here and import to restore memory."
            rows={7}
            style={{ width: "100%", resize: "vertical", padding: 10, fontFamily: "monospace" }}
          />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <Btn bg={theme.black} color={theme.yellow} onClick={onExportMemory} theme={theme}>
              EXPORT JSON
            </Btn>
            <Btn bg={theme.red} color={theme.white} onClick={onImportMemory} theme={theme}>
              IMPORT JSON
            </Btn>
          </div>
        </div>

        {leaderboard.length > 0 && (
          <>
            <HR />
            <div style={{ display: "grid", gap: 8 }}>
              <div style={{ fontFamily: theme.font, fontWeight: 900, letterSpacing: 2, textTransform: "uppercase" }}>Leaderboard Control</div>
              <Btn bg={theme.white} color={theme.black} onClick={onClearLeaderboard} full theme={theme}>
                CLEAR LEADERBOARD
              </Btn>
            </div>
          </>
        )}

        <HR />
        <div style={{ display: "grid", gap: 12 }}>
          <div style={{ fontFamily: theme.font, fontWeight: 900, letterSpacing: 2, textTransform: "uppercase" }}>Analytics Dashboard</div>
          <div className="glass-panel" style={{ padding: 10, "--ui-bg": theme.white }}>
            <div style={{ fontFamily: theme.font, fontWeight: 800, marginBottom: 6 }}>Most Asked Questions</div>
            {topQuestionStats.length === 0 && <div style={{ color: "#888", fontFamily: theme.font }}>No analytics yet.</div>}
            {topQuestionStats.map((item) => (
              <div key={item.id} style={{ display: "flex", justifyContent: "space-between", fontFamily: theme.font, fontWeight: 700 }}>
                <span>{item.id}</span>
                <span>{item.asked}</span>
              </div>
            ))}
          </div>
          <div className="glass-panel" style={{ padding: 10, "--ui-bg": theme.white }}>
            <div style={{ fontFamily: theme.font, fontWeight: 800, marginBottom: 6 }}>Hardest Series (Wrong Guesses)</div>
            {topFailureSeries.length === 0 && <div style={{ color: "#888", fontFamily: theme.font }}>No failures tracked yet.</div>}
            {topFailureSeries.map((item) => (
              <div key={item.series} style={{ display: "flex", justifyContent: "space-between", fontFamily: theme.font, fontWeight: 700 }}>
                <span>{item.series}</span>
                <span>{item.count}</span>
              </div>
            ))}
          </div>
        </div>

        <HR />
        <div style={{ display: "grid", gap: 10 }}>
          <Btn bg={theme.black} color={theme.yellow} onClick={onClose} full theme={theme}>
            SAVE AND CLOSE
          </Btn>
          <Btn bg={theme.white} color={theme.black} onClick={onReset} full theme={theme}>
            RESET DEFAULTS
          </Btn>
        </div>
      </Card>
    </div>
  );
}
