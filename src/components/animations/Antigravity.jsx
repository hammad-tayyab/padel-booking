/**
 * src/components/animations/Antigravity.jsx
 * React Bits-inspired Antigravity particle field.
 * Capsules & padel-ball particles float in zero-gravity and smoothly
 * swirl/repel around the pointer, with gentle idle auto-motion.
 */

import { useEffect, useRef } from "react";

export default function Antigravity({
  count = 110,
  magnetRadius = 150,
  ringRadius = 90,
  particleSize = 2.4,
  color = "#eab308",
  secondaryColor = "#6b7872",
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const pointer = { x: width / 2, y: height / 2, active: false };
    let t = 0;

    // Initialize particles across viewport
    const particles = Array.from({ length: count }, (_, i) => {
      const x = Math.random() * width;
      const y = Math.random() * height;
      return {
        x,
        y,
        originX: x,
        originY: y,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        size: particleSize * (0.65 + Math.random() * 0.85),
        angle: Math.random() * Math.PI * 2,
        phase: Math.random() * Math.PI * 2,
        isAccent: i % 3 === 0,
        isCapsule: i % 2 === 0,
      };
    });

    function onResize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }

    function onMouseMove(e) {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    }

    function onMouseLeave() {
      pointer.active = false;
    }

    window.addEventListener("resize", onResize);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseleave", onMouseLeave);

    function draw() {
      t += 0.012;
      ctx.clearRect(0, 0, width, height);

      // Gentle idle orbital target when user isn't moving mouse
      const targetX = pointer.active
        ? pointer.x
        : width / 2 + Math.cos(t * 0.7) * Math.min(width * 0.22, 180);
      const targetY = pointer.active
        ? pointer.y
        : height / 2 + Math.sin(t * 0.5) * Math.min(height * 0.16, 120);

      for (const p of particles) {
        // Zero-gravity organic drift
        p.originX += Math.sin(t + p.phase) * 0.25;
        p.originY += Math.cos(t * 0.85 + p.phase) * 0.25;

        // Wrap around edges cleanly
        if (p.originX < -20) p.originX = width + 20;
        if (p.originX > width + 20) p.originX = -20;
        if (p.originY < -20) p.originY = height + 20;
        if (p.originY > height + 20) p.originY = -20;

        const dx = p.x - targetX;
        const dy = p.y - targetY;
        const dist = Math.hypot(dx, dy) || 1;

        if (dist < magnetRadius) {
          // Antigravity ring + swirl force
          const force = (magnetRadius - dist) / magnetRadius;
          const angleToPointer = Math.atan2(dy, dx);
          const desiredDist = ringRadius + Math.sin(t * 2 + p.phase) * 14;
          const radialPush = (desiredDist - dist) * 0.06 * force;
          const swirl = force * 0.9;

          p.vx += Math.cos(angleToPointer) * radialPush - Math.sin(angleToPointer) * swirl * 0.35;
          p.vy += Math.sin(angleToPointer) * radialPush + Math.cos(angleToPointer) * swirl * 0.35;
          p.angle = angleToPointer + Math.PI / 2;
        } else {
          // Spring gently back toward floating origin
          p.vx += (p.originX - p.x) * 0.018;
          p.vy += (p.originY - p.y) * 0.018;
        }

        // Damping
        p.vx *= 0.9;
        p.vy *= 0.9;
        p.x += p.vx;
        p.y += p.vy;

        const nearCursor = dist < magnetRadius;
        const alpha = p.isAccent
          ? nearCursor ? 0.92 : 0.45
          : nearCursor ? 0.65 : 0.25;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.isAccent ? color : secondaryColor;

        if (p.isCapsule) {
          const len = p.size * (nearCursor ? 3.2 : 2.2);
          const rad = p.size * 0.65;
          ctx.beginPath();
          ctx.roundRect(-len / 2, -rad, len, rad * 2, rad);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      animId = requestAnimationFrame(draw);
    }

    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseleave", onMouseLeave);
    };
  }, [count, magnetRadius, ringRadius, particleSize, color, secondaryColor]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1,
        pointerEvents: "none",
      }}
    />
  );
}
