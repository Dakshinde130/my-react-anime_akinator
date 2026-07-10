// Full-screen overlays: the boot/entry loading cards (sharing one comic-panel body
// with the golden-ratio spiral + spinning steel ball), the cinematic SFX label,
// and the win confetti layer.

import { GoldenRatioLoader } from "./GoldenRatioLoader";

function LoadingCard({ overlayClass, title, sub }) {
  return (
    <div className={overlayClass}>
      <div className="boot-card">
        <div className="boot-sheen" aria-hidden="true" />
        <GoldenRatioLoader />
        <div className="boot-title">{title}</div>
        <div className="boot-sub">
          {sub} <span className="loading-dots"><span /><span /><span /></span>
        </div>
        <div className="boot-loader">
          <div className="loader-track" />
        </div>
      </div>
    </div>
  );
}

export function BootOverlay() {
  return <LoadingCard overlayClass="boot-overlay" title="Anime Anikator" sub="Calculating the spin" />;
}

export function EntryOverlay({ entryModeLabel, loadingGenerated }) {
  return (
    <LoadingCard
      overlayClass="entry-overlay"
      title={`Entering ${entryModeLabel}`}
      sub={loadingGenerated ? "Surveying the whole field" : "The race is starting"}
    />
  );
}

export function CinematicOverlay({ label }) {
  return (
    <div className="cinematic-overlay" role="presentation" aria-hidden="true">
      <div className="cinematic-label">{label}</div>
    </div>
  );
}

export function ConfettiLayer({ pieces }) {
  return (
    <div className="confetti-container" aria-hidden="true">
      {pieces.map((piece) => (
        <div
          key={piece.id}
          className="confetti fall"
          style={{
            left: `${piece.left}%`,
            top: "-20px",
            background: piece.color,
            animation: `confetti-fall ${piece.duration}s ease-in forwards`,
            animationDelay: `${piece.delay}s`,
            borderRadius: piece.round ? "50%" : "2px",
          }}
        />
      ))}
    </div>
  );
}
