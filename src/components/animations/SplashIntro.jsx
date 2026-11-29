/**
 * src/components/animations/SplashIntro.jsx
 * React Bits-inspired kinetic startup animation:
 * - Split-letter brand reveal ("GIKI PADEL")
 * - Expanding gold court net line
 * - Live CountUp telemetry (00% -> 100%)
 * - Smooth upward split-curtain exit revealing the app
 */

import { useEffect, useState } from "react";
import CountUp from "./CountUp";
import "./SplashIntro.css";

const LETTERS = "GIKI PADEL".split("");

export default function SplashIntro({ onComplete }) {
  const [phase, setPhase] = useState("enter"); // "enter" -> "exit" -> "done"

  useEffect(() => {
    const exitTimer = setTimeout(() => setPhase("exit"), 1550);
    const doneTimer = setTimeout(() => {
      setPhase("done");
      onComplete?.();
    }, 2250);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, [onComplete]);

  if (phase === "done") return null;

  return (
    <div
      className={`splash-intro ${phase === "exit" ? "splash-intro--exit" : ""}`}
      onClick={() => {
        setPhase("exit");
        setTimeout(() => {
          setPhase("done");
          onComplete?.();
        }, 500);
      }}
      role="presentation"
    >
      {/* Top & bottom split curtains */}
      <div className="splash-curtain splash-curtain--top" />
      <div className="splash-curtain splash-curtain--bottom" />

      <div className="splash-content">
        <div className="splash-emblem">
          <span className="splash-ring" />
          <span className="splash-ball" />
        </div>

        <h1 className="splash-wordmark" aria-label="GIKI PADEL">
          {LETTERS.map((ch, idx) => (
            <span
              key={idx}
              className="splash-char"
              style={{ animationDelay: `${idx * 45}ms` }}
            >
              {ch === " " ? "\u00A0" : ch}
            </span>
          ))}
        </h1>

        <div className="splash-line-wrap">
          <div className="splash-line-fill" />
        </div>

        <div className="splash-meta">
          <span>MICROSOFT CLUB · CODE2LAUNCH</span>
          <span className="splash-pct">
            <CountUp from={0} to={100} duration={1350} suffix="%" />
          </span>
        </div>
      </div>
    </div>
  );
}
