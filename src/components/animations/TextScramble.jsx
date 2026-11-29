/**
 * src/components/animations/TextScramble.jsx
 * Scrambled text reveal — characters cycle through random glyphs
 * before settling into the final text. Very techy / cool.
 */

import { useEffect, useState, useRef } from "react";

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%&*";

export default function TextScramble({ text, delay = 0, speed = 35, className = "" }) {
  const [display, setDisplay] = useState("");
  const frameRef = useRef(null);

  useEffect(() => {
    let pos = 0;
    const target = text.toUpperCase();
    let isMounted = true;

    const startTimeout = setTimeout(() => {
      function step() {
        if (!isMounted) return;
        pos++;
        const resolved = target.slice(0, pos);
        const scrambled = Array.from({ length: Math.min(4, target.length - pos) }, () =>
          CHARS[Math.floor(Math.random() * CHARS.length)]
        ).join("");

        setDisplay(resolved + scrambled);

        if (pos < target.length) {
          frameRef.current = setTimeout(step, speed);
        } else {
          setDisplay(target);
        }
      }
      step();
    }, delay);

    return () => {
      isMounted = false;
      clearTimeout(startTimeout);
      clearTimeout(frameRef.current);
    };
  }, [text, delay, speed]);

  return <span className={className}>{display || "\u00A0"}</span>;
}
