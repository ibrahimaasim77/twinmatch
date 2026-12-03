"use client";

import { useEffect, useRef, useState } from "react";

// Fades + lifts content in with a slight 3D tilt the first time it scrolls into view.
export function Reveal({ children, delay = 0, className = "" }: {
  children: React.ReactNode; delay?: number; className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setShown(true); io.disconnect(); }
    }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${shown ? "is-in" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

// Thin story-style progress bar pinned to the bottom, filled by scroll position.
export function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, Math.max(0.04, p))})`;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, []);
  return (
    <div className="progress" aria-hidden>
      <div ref={bar} className="progress-fill" />
    </div>
  );
}

// Round "Next ↓" button that scrolls to the next story panel.
export function NextButton({ to }: { to: string }) {
  return (
    <button
      onClick={() => document.getElementById(to)?.scrollIntoView({ behavior: "smooth" })}
      className="next-btn"
      aria-label="Next"
    >
      <span className="text-xs">Next</span>
      <span className="next-circle">↓</span>
    </button>
  );
}

// Glowing concentric arcs (top or bottom of a panel).
export function Ripples({ side }: { side: "top" | "bottom" }) {
  return <div className={`ripples ripples-${side}`} aria-hidden />;
}
