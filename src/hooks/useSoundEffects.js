import { useCallback, useEffect, useRef } from "react";

// Encapsulates the WebAudio-based UI sound effects. When sound is enabled it lazily
// creates an AudioContext, attaches a capture-phase click listener that plays a UI
// click on any enabled button, and exposes a reveal stinger for phase transitions.
export function useSoundEffects(soundEnabled) {
  const audioContextRef = useRef(null);
  const lastClickAtRef = useRef(0);

  const getAudioContext = useCallback(() => {
    if (!soundEnabled || typeof window === "undefined") {
      return null;
    }

    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) {
      return null;
    }

    if (!audioContextRef.current) {
      audioContextRef.current = new Ctx();
    }

    if (audioContextRef.current.state === "suspended") {
      audioContextRef.current.resume().catch(() => {});
    }

    return audioContextRef.current;
  }, [soundEnabled]);

  const playTone = useCallback((ctx, frequency, startOffset, duration, gain, type = "triangle") => {
    const osc = ctx.createOscillator();
    const node = ctx.createGain();
    const startAt = ctx.currentTime + startOffset;

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, startAt);
    node.gain.setValueAtTime(0.0001, startAt);
    node.gain.exponentialRampToValueAtTime(gain, startAt + 0.01);
    node.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

    osc.connect(node);
    node.connect(ctx.destination);
    osc.start(startAt);
    osc.stop(startAt + duration + 0.01);
  }, []);

  const playUiClick = useCallback(() => {
    const ctx = getAudioContext();
    if (!ctx) {
      return;
    }
    playTone(ctx, 440, 0, 0.05, 0.045, "square");
    playTone(ctx, 600, 0.03, 0.04, 0.035, "square");
  }, [getAudioContext, playTone]);

  const playRevealStinger = useCallback((kind) => {
    const ctx = getAudioContext();
    if (!ctx) {
      return;
    }

    if (kind === "win") {
      playTone(ctx, 392, 0, 0.12, 0.06);
      playTone(ctx, 523, 0.1, 0.14, 0.06);
      playTone(ctx, 659, 0.2, 0.18, 0.07);
      return;
    }

    if (kind === "lose") {
      playTone(ctx, 280, 0, 0.16, 0.06, "sawtooth");
      playTone(ctx, 220, 0.12, 0.18, 0.055, "sawtooth");
      return;
    }

    playTone(ctx, 330, 0, 0.08, 0.05);
    playTone(ctx, 494, 0.07, 0.1, 0.05);
  }, [getAudioContext, playTone]);

  useEffect(() => {
    if (!soundEnabled) {
      return undefined;
    }

    const handleGlobalButtonClick = (event) => {
      const target = event.target;
      if (!target || typeof target.closest !== "function") {
        return;
      }

      const button = target.closest("button");
      if (!button || button.disabled) {
        return;
      }

      const now = Date.now();
      if (now - lastClickAtRef.current < 70) {
        return;
      }

      lastClickAtRef.current = now;
      playUiClick();
    };

    document.addEventListener("click", handleGlobalButtonClick, true);
    return () => document.removeEventListener("click", handleGlobalButtonClick, true);
  }, [soundEnabled, playUiClick]);

  return { playRevealStinger };
}
