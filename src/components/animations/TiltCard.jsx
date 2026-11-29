/**
 * src/components/animations/TiltCard.jsx
 * 3D perspective tilt card that tracks the mouse position.
 * Gives the login card a premium interactive feel.
 */

import { useRef, useState } from "react";

export default function TiltCard({
  children,
  className = "",
  maxTilt = 8,
  glareOpacity = 0.12,
  scale = 1.02,
  ...props
}) {
  const cardRef = useRef(null);
  const [style, setStyle] = useState({});

  function handleMouseMove(e) {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const tiltX = (0.5 - y) * maxTilt;
    const tiltY = (x - 0.5) * maxTilt;

    setStyle({
      transform: `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale3d(${scale}, ${scale}, ${scale})`,
      "--glare-x": `${x * 100}%`,
      "--glare-y": `${y * 100}%`,
      "--glare-opacity": glareOpacity,
    });
  }

  function handleMouseLeave() {
    setStyle({
      transform: "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)",
      "--glare-opacity": 0,
    });
  }

  return (
    <div
      ref={cardRef}
      className={`tilt-card ${className}`}
      style={{
        ...style,
        transition: "transform 0.35s cubic-bezier(0.03, 0.98, 0.52, 0.99)",
        transformStyle: "preserve-3d",
        position: "relative",
        overflow: "hidden",
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      {...props}
    >
      {/* Glare overlay */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          zIndex: 10,
          background: `radial-gradient(400px circle at var(--glare-x, 50%) var(--glare-y, 50%), rgba(255,255,255,var(--glare-opacity, 0)), transparent 60%)`,
          transition: "opacity 0.3s ease",
          borderRadius: "inherit",
        }}
      />
      {children}
    </div>
  );
}
