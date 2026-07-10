export function Tag({ children, theme }) {
  return (
    <div
      className="ui-tag"
      style={{
        display: "inline-block",
        "--ui-bg": theme.white,
        "--ui-border": theme.black,
        "--ui-fg": theme.black,
        padding: "8px 24px",
        fontFamily: theme.font,
        fontWeight: 700,
        fontSize: 13,
        letterSpacing: 3,
        textTransform: "uppercase",
        marginBottom: 24,
      }}
    >
      {children}
    </div>
  );
}

export function Chip({ children, theme, bg, color }) {
  return (
    <div
      className="ui-chip"
      style={{
        "--ui-bg": bg || theme.black,
        "--ui-fg": color || theme.yellow,
        "--ui-border": theme.black,
        padding: "7px 18px",
        fontFamily: theme.font,
        fontWeight: 800,
        fontSize: 12,
        letterSpacing: 2,
        textTransform: "uppercase",
      }}
    >
      {children}
    </div>
  );
}

export function Btn({ children, theme, bg, color, onClick, disabled, full, mb = 0 }) {
  return (
    <button
      className="ui-btn"
      onClick={onClick}
      disabled={disabled}
      style={{
        "--ui-bg": bg || theme.yellow,
        "--ui-fg": color || theme.black,
        "--ui-border": theme.black,
        "--ui-shadow": theme.black,
        padding: "15px 12px",
        fontFamily: theme.font,
        fontWeight: 900,
        fontSize: 21,
        letterSpacing: 2,
        textTransform: "uppercase",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.6 : 1,
        width: full ? "100%" : "auto",
        marginBottom: mb,
        display: "block",
        transition: "transform .2s cubic-bezier(.2,.9,.2,1),box-shadow .2s cubic-bezier(.2,.9,.2,1),filter .2s ease",
      }}
    >
      {children}
    </button>
  );
}

export function Card({ children, theme, style = {} }) {
  return (
    <div
      className="ui-card"
      style={{
        "--ui-bg": theme.white,
        "--ui-border": theme.black,
        "--ui-shadow": theme.black,
        padding: "32px 28px",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function Orb({ emoji, theme, bg, size = 80, anim = "bob 2s ease-in-out infinite" }) {
  return (
    <div
      className="ui-orb"
      style={{
        width: size,
        height: size,
        "--ui-bg": bg || theme.yellow,
        "--ui-border": theme.black,
        "--ui-shadow": theme.black,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: size * 0.5,
        margin: "0 auto 24px",
        animation: anim,
      }}
    >
      {emoji}
    </div>
  );
}

export function HR() {
  return <div style={{ borderTop: "2px solid #efefef", margin: "20px 0" }} />;
}
