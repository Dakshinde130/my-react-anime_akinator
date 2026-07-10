import { useEffect, useRef } from "react";

// Full-screen canvas of drifting particles tinted by the active theme.
// Decorative only. Optimised for low cost: small particle count, a capped
// ~30fps frame rate (half the GPU work of an uncapped rAF loop), paused while
// the tab is hidden, and a single static frame when reduced-motion is set.
export function GameBackground({ accent = "#ff2bd6", accent2 = "#19e7ff", count = 16 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const reduce =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let raf = 0;
    let last = 0;
    const minFrameMs = 1000 / 30; // cap at ~30fps

    let particles = [];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function seed() {
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.8 + Math.random() * 2.4,
        vx: (Math.random() - 0.5) * 0.22,
        vy: -0.12 - Math.random() * 0.5,
        a: 0.08 + Math.random() * 0.28,
        c: Math.random() > 0.5 ? accent : accent2,
      }));
    }

    function renderFrame() {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -12) {
          p.y = height + 12;
          p.x = Math.random() * width;
        }
        if (p.x < -12) p.x = width + 12;
        else if (p.x > width + 12) p.x = -12;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.c;
        ctx.globalAlpha = p.a;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function loop(now) {
      if (typeof document !== "undefined" && document.hidden) {
        raf = 0;
        return;
      }
      raf = window.requestAnimationFrame(loop);
      if (now - last < minFrameMs) return;
      last = now;
      renderFrame();
    }

    function handleResize() {
      resize();
      seed();
    }

    function handleVisibility() {
      if (!document.hidden && !raf && !reduce) {
        last = 0;
        raf = window.requestAnimationFrame(loop);
      }
    }

    resize();
    seed();
    if (reduce) {
      renderFrame();
    } else {
      raf = window.requestAnimationFrame(loop);
    }
    window.addEventListener("resize", handleResize);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibility);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [accent, accent2, count]);

  return <canvas ref={canvasRef} className="game-bg" aria-hidden="true" />;
}
