/**
 * src/components/BookingCard.jsx
 * Match Ticket style booking card wrapped in SpotlightCard.
 */

import SpotlightCard from "./animations/SpotlightCard";
import "./BookingCard.css";

function fmt(iso, opts) {
  return new Intl.DateTimeFormat("en-PK", {
    timeZone: "Asia/Karachi",
    ...opts,
  }).format(new Date(iso));
}

function formatSlot(start, end) {
  const date  = fmt(start, { weekday: "short", year: "numeric", month: "short", day: "numeric" });
  const sTime = fmt(start, { hour: "2-digit", minute: "2-digit", hour12: true });
  const eTime = fmt(end,   { hour: "2-digit", minute: "2-digit", hour12: true });
  return { date, window: `${sTime} – ${eTime}` };
}

export default function BookingCard({ booking, onEdit, onCancel }) {
  const isPast = new Date(booking.end_time) < new Date();
  const courtName = booking.courts?.name ?? `COURT ${booking.court_id}`;
  const { date, window } = formatSlot(booking.start_time, booking.end_time);

  return (
    <SpotlightCard
      className={`booking-card ${isPast ? "booking-card--past" : "booking-card--upcoming"}`}
      spotlightColor={isPast ? "rgba(109, 151, 115, 0.08)" : "rgba(255, 186, 0, 0.16)"}
    >
      <div className="booking-card__header">
        <div>
          <span className="booking-card__kicker">GIKI MATCH PASS</span>
          <h4 className="booking-card__court">{courtName}</h4>
        </div>
        <span className={`booking-card__badge ${isPast ? "badge--past" : "badge--upcoming"}`}>
          {isPast ? "COMPLETED" : "● UPCOMING"}
        </span>
      </div>

      <div className="booking-card__divider" aria-hidden="true" />

      <div className="booking-card__meta">
        <div>
          <span className="booking-card__label">DATE</span>
          <span className="booking-card__val">{date}</span>
        </div>
        <div>
          <span className="booking-card__label">TIME (PKT)</span>
          <span className="booking-card__val booking-card__val--gold">{window}</span>
        </div>
      </div>

      {!isPast && (
        <div className="booking-card__actions">
          <button className="btn btn--ghost btn--sm" onClick={onEdit}>EDIT</button>
          <button className="btn btn--danger btn--sm" onClick={onCancel}>CANCEL</button>
        </div>
      )}
    </SpotlightCard>
  );
}
