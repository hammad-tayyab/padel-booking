/**
 * src/components/CourtBackground.jsx
 * Full-viewport fixed background rendering ONLY the padel court ground surface
 * tilted at a dramatic 3D perspective angle (matte green turf + crisp grey lines).
 */

import "./CourtBackground.css";

export default function CourtBackground() {
  return (
    <div className="court-bg" aria-hidden="true">
      <div className="court-bg__stage">
        <div className="court-surface">
          {/* Outer perimeter boundary */}
          <div className="court-lines">
            {/* Top & bottom half service zones */}
            <div className="court-half court-half--top">
              <div className="service-box" />
              <div className="service-box" />
            </div>

            {/* Center net line (surface shadow + tape line only, no 3D walls) */}
            <div className="court-net-line" />

            <div className="court-half court-half--bottom">
              <div className="service-box" />
              <div className="service-box" />
            </div>
          </div>
        </div>
      </div>

      {/* Soft charcoal-grey vignette so foreground UI always pops */}
      <div className="court-bg__vignette" />
    </div>
  );
}
