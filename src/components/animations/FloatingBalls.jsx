/**
 * src/components/animations/FloatingBalls.jsx
 * Decorative floating padel balls with gentle physics,
 * random sizes, opacity pulsing, and slow drift paths.
 */

import { useEffect, useRef } from "react";

export default function FloatingBalls({ count = 6 }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animId;
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const balls = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 4 + Math.random() * 10,
      vx: (Math.random() - 0.5) * 0.6,
      vy: (Math.random() - 0.5) * 0.4,
      phase: Math.random() * Math.PI * 2,
      speed: 0.3 + Math.random() * 0.5,
    }));

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }
    window.addEventListener("resize", resize);

    let t = 0;
    function draw() {
      t += 0.008;
      ctx.clearRect(0, 0, w, h);

      for (const b of balls) {
        b.x += Math.sin(t * b.speed + b.phase) * 0.6 + b.vx;
        b.y += Math.cos(t * b.speed * 0.7 + b.phase) * 0.5 + b.vy;

        // Wrap edges
        if (b.x < -20) b.x = w + 20;
        if (b.x > w + 20) b.x = -20;
        if (b.y < -20) b.y = h + 20;
        if (b.y > h + 20) b.y = -20;

        const alpha = 0.18 + Math.sin(t * 2 + b.phase) * 0.1;

        // Outer glow
        const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r * 3);
        grad.addColorStop(0, `rgba(255, 186, 0, ${alpha * 0.5})`);
        grad.addColorStop(1, "transparent");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r * 3, 0, Math.PI * 2);
        ctx.fill();

        // Solid ball
        ctx.fillStyle = `rgba(255, 186, 0, ${alpha})`;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();

        // Curved seam line (like a real padel ball)
        ctx.strokeStyle = `rgba(12, 59, 46, ${alpha * 1.4})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r * 0.6, -0.4, Math.PI + 0.4);
        ctx.stroke();
      }

      animId = requestAnimationFrame(draw);
    }

    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, [count]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1,
        pointerEvents: "none",
        opacity: 0.75,
      }}
    />
  );
}
