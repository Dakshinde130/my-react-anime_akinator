// Original Steel-Ball-Run-inspired art (no copyrighted assets):
//  - A chrome sphere sitting in the EYE of a golden (phi) spiral so the spiral
//    emanates from the ball, wrapped in manga focus lines.
//  - SpiralEmblem composes it all in one 300x300 coordinate space so everything
//    is perfectly registered; reused by the loader and the main menu.

const PHI = 1.618033988749895;
const CX = 150;
const CY = 150;

// One logarithmic spiral arm that grows by phi per full turn, starting just
// outside the ball so it visibly unwinds from the sphere.
function arm(a0, turns, phase) {
  const k = Math.log(PHI) / (2 * Math.PI);
  const tMax = turns * 2 * Math.PI;
  const n = 180;
  let d = "";
  for (let i = 0; i <= n; i += 1) {
    const t = (i / n) * tMax;
    const r = a0 * Math.exp(k * t);
    const ang = t + phase;
    const px = CX + r * Math.cos(ang);
    const py = CY + r * Math.sin(ang);
    d += `${i === 0 ? "M" : "L"}${px.toFixed(1)} ${py.toFixed(1)} `;
  }
  return d.trim();
}

const ARM_A = arm(58, 1.95, 0);
const ARM_B = arm(58, 1.95, Math.PI);

const SPEED = [];
for (let i = 0; i < 60; i += 1) {
  const a = (i / 60) * 2 * Math.PI;
  const inner = 62;
  const outer = i % 2 ? 140 : 126;
  SPEED.push({
    x1: CX + inner * Math.cos(a),
    y1: CY + inner * Math.sin(a),
    x2: CX + outer * Math.cos(a),
    y2: CY + outer * Math.sin(a),
  });
}

function SteelBallGroup({ uid }) {
  const body = `bb-${uid}`;
  const hot = `bh-${uid}`;
  const clip = `bc-${uid}`;
  return (
    <g>
      <defs>
        <radialGradient id={body} cx="38%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="14%" stopColor="#f0f3f6" />
          <stop offset="36%" stopColor="#cbd1d9" />
          <stop offset="60%" stopColor="#9097a1" />
          <stop offset="82%" stopColor="#4d535c" />
          <stop offset="100%" stopColor="#1b1e24" />
        </radialGradient>
        <radialGradient id={hot} cx="35%" cy="27%" r="22%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <clipPath id={clip}>
          <circle cx={CX} cy={CY} r="56" />
        </clipPath>
      </defs>

      <g className="sb-streak">
        <path d="M150 84 A66 66 0 0 1 207 116" stroke="rgba(120,128,140,.5)" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M150 216 A66 66 0 0 1 93 184" stroke="rgba(120,128,140,.4)" strokeWidth="3" fill="none" strokeLinecap="round" />
      </g>
      <g className="sb-comet">
        <path d="M150 80 A70 70 0 0 1 214 116" stroke="var(--theme-ink)" strokeWidth="11" fill="none" strokeLinecap="round" />
        <path d="M150 80 A70 70 0 0 1 214 116" stroke="var(--theme-accent-2)" strokeWidth="6" fill="none" strokeLinecap="round" />
      </g>

      <circle cx={CX} cy={CY} r="56" fill={`url(#${body})`} stroke="var(--theme-ink)" strokeWidth="3" />
      <g clipPath={`url(#${clip})`}>
        <ellipse cx={CX} cy="190" rx="48" ry="18" fill="rgba(255,255,255,.08)" />
        <g className="sb-spinband">
          <rect x="120" y="98" width="13" height="104" fill="rgba(255,255,255,.13)" />
        </g>
      </g>
      <ellipse cx="133" cy="129" rx="17" ry="11" fill="#ffffff" opacity="0.8" transform="rotate(-28 133 129)" />
      <circle cx="142" cy="121" r="4.5" fill="#ffffff" />
      <circle cx={CX} cy={CY} r="56" fill={`url(#${hot})`} />
      <circle cx="172" cy="174" r="7" fill="#ffffff" opacity="0.4" />
    </g>
  );
}

export function SpiralEmblem({ uid = "a" }) {
  return (
    <svg className="grburst-svg" viewBox="0 0 300 300" role="img" aria-label="Steel ball in a golden spiral">
      <g className="gr-speed-svg">
        {SPEED.map((l, i) => (
          <line key={i} className="gr-line" x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} />
        ))}
      </g>
      <g className="gr-spiral-rot">
        <path className="gr-arm" d={ARM_A} pathLength="1" />
        <path className="gr-arm b" d={ARM_B} pathLength="1" />
      </g>
      <SteelBallGroup uid={uid} />
    </svg>
  );
}

export function GoldenRatioLoader() {
  return (
    <div className="grloader" aria-hidden="true">
      <SpiralEmblem uid="load" />
      <div className="boot-menace">ゴゴゴ</div>
    </div>
  );
}
