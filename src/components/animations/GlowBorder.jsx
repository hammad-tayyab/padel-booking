/**
 * src/components/animations/GlowBorder.jsx
 * Animated rotating conic-gradient border that creates
 * a sweeping gold glow around its children.
 */

import "./GlowBorder.css";

export default function GlowBorder({ children, className = "", color = "#FFBA00" }) {
  return (
    <div className={`glow-border-wrap ${className}`} style={{ "--glow-color": color }}>
      <div className="glow-border-inner">{children}</div>
    </div>
  );
}
