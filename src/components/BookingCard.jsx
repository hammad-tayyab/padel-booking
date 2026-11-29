/**
 * src/components/BookingCard.jsx
 * Shows a single booking inside a SpotlightCard with Edit and Cancel buttons.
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
  return `${date} · ${sTime} – ${eTime}`;
}

export default function BookingCard({ booking, onEdit, onCancel }) {
  const isPast = new Date(booking.end_time) < new Date();
  const courtName = booking.courts?.name ?? `Court ${booking.court_id}`;

  return (
    <SpotlightCard
      className={`booking-card ${isPast ? "booking-card--past" : "booking-card--upcoming"}`}
      spotlightColor={isPast ? "rgba(156, 168, 162, 0.08)" : "rgba(234, 179, 8, 0.14)"}
    >
      <div className="booking-card__header">
        <span className="booking-card__court">{courtName}</span>
        <span className={`booking-card__badge ${isPast ? "badge--past" : "badge--upcoming"}`}>
          {isPast ? "Completed" : "Upcoming"}
        </span>
      </div>

      <p className="booking-card__time">
        {formatSlot(booking.start_time, booking.end_time)}
      </p>

      {!isPast && (
        <div className="booking-card__actions">
          <button className="btn btn--ghost btn--sm" onClick={onEdit}>Edit</button>
          <button className="btn btn--danger btn--sm" onClick={onCancel}>Cancel</button>
        </div>
      )}
    </SpotlightCard>
  );
}
