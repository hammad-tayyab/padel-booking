/**
 * src/components/animations/ClickSpark.jsx
 * React Bits-style radial spark burst on click.
 */

import { useRef, useEffect, useCallback } from "react";

export default function ClickSpark({
  children,
  sparkColor = "#eab308",
  sparkCount = 8,
  sparkRadius = 22,
  duration = 380,
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const sparksRef = useRef([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    function syncSize() {
      canvas.width = container.offsetWidth;
      canvas.height = container.offsetHeight;
    }

    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(container);

    let animId;
    const ctx = canvas.getContext("2d");

    function render(now) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      sparksRef.current = sparksRef.current.filter((s) => {
        const elapsed = now - s.start;
        if (elapsed >= duration) return false;
        const p = elapsed / duration;
        const ease = 1 - Math.pow(1 - p, 3);
        const dist = ease * sparkRadius;
        const len = (1 - p) * 7;

        ctx.strokeStyle = sparkColor;
        ctx.globalAlpha = 1 - p;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(s.x + Math.cos(s.angle) * dist, s.y + Math.sin(s.angle) * dist);
        ctx.lineTo(
          s.x + Math.cos(s.angle) * (dist + len),
          s.y + Math.sin(s.angle) * (dist + len)
        );
        ctx.stroke();
        return true;
      });
      animId = requestAnimationFrame(render);
    }

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
    };
  }, [sparkColor, sparkRadius, duration]);

  const handleClick = useCallback(
    (e) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const now = performance.now();
      for (let i = 0; i < sparkCount; i++) {
        sparksRef.current.push({
          x,
          y,
          angle: (2 * Math.PI * i) / sparkCount,
          start: now,
        });
      }
    },
    [sparkCount]
  );

  return (
    <div
      ref={containerRef}
      onClick={handleClick}
      style={{ position: "relative", width: "100%", height: "100%" }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          zIndex: 50,
        }}
      />
      {children}
    </div>
  );
}
