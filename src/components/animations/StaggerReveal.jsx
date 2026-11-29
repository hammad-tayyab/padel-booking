/**
 * src/components/animations/StaggerReveal.jsx
 * Stagger-reveals its children one-by-one with a slide-up + fade-in.
 */

import { useEffect, useState } from "react";

export default function StaggerReveal({
  children,
  stagger = 65,
  baseDelay = 0,
  className = "",
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const items = Array.isArray(children) ? children : [children];

  return (
    <div className={className}>
      {items.map((child, i) => (
        <div
          key={i}
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(22px)",
            transition: `opacity 0.5s cubic-bezier(0.22, 1, 0.36, 1) ${baseDelay + i * stagger}ms,
                         transform 0.5s cubic-bezier(0.22, 1, 0.36, 1) ${baseDelay + i * stagger}ms`,
          }}
        >
          {child}
        </div>
      ))}
    </div>
  );
}
