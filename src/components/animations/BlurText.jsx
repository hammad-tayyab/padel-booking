/**
 * src/components/animations/BlurText.jsx
 * React Bits-style staggered word blur-to-sharp entrance animation.
 */

import { useEffect, useState } from "react";

export default function BlurText({ text, delay = 55, className = "" }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const words = text.split(" ");

  return (
    <span className={className} style={{ display: "inline-flex", flexWrap: "wrap", gap: "0.28em" }}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          style={{
            display: "inline-block",
            filter: visible ? "blur(0px)" : "blur(10px)",
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(10px)",
            transition: `filter 0.55s cubic-bezier(0.22, 1, 0.36, 1) ${idx * delay}ms,
                         opacity 0.55s ease ${idx * delay}ms,
                         transform 0.55s cubic-bezier(0.22, 1, 0.36, 1) ${idx * delay}ms`,
          }}
        >
          {word}
        </span>
      ))}
    </span>
  );
}
