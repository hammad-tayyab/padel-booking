/**
 * src/components/animations/CountUp.jsx
 * React Bits-style animated number counter.
 */

import { useEffect, useState } from "react";

export default function CountUp({ to = 100, from = 0, duration = 1100, suffix = "" }) {
  const [val, setVal] = useState(from);

  useEffect(() => {
    let rafId;
    const start = performance.now();

    function tick(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out expo
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setVal(Math.round(from + (to - from) * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    }

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [from, to, duration]);

  return (
    <>
      {String(val).padStart(String(to).length > 1 ? 2 : 1, "0")}
      {suffix}
    </>
  );
}
