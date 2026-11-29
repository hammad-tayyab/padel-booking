/**
 * src/components/CourtBackground.jsx
 * Full-viewport fixed background rendering ONLY the padel court ground surface
 * tilted at a dramatic 3D perspective angle, with subtle stadium floodlight beams
 * and an animated gold pulse along the court net line.
 */

import "./CourtBackground.css";

export default function CourtBackground() {
  return (
    <div className="court-bg" aria-hidden="true">
      {/* Subtle stadium floodlight cones */}
      <div className="floodlight floodlight--left" />
      <div className="floodlight floodlight--right" />

      <div className="court-bg__stage">
        <div className="court-surface">
          <div className="court-lines">
            <div className="court-half court-half--top">
              <div className="service-box" />
              <div className="service-box" />
            </div>

            <div className="court-net-line">
              <div className="court-net-pulse" />
            </div>

            <div className="court-half court-half--bottom">
              <div className="service-box" />
              <div className="service-box" />
            </div>
          </div>
        </div>
      </div>

      <div className="court-bg__vignette" />
    </div>
  );
}
