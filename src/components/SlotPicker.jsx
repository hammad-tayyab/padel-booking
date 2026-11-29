/**
 * src/components/SlotPicker.jsx
 * Renders 1-hour slots from 08:00 to 21:00 (last start hour).
 * Taken slots and past slots are shown as disabled.
 *
 * Props:
 *   date        string         YYYY-MM-DD (Karachi local date)
 *   takenSlots  Array<{start_time, end_time}>
 *   selected    string | null  ISO start_time of selected slot
 *   onSelect    (startISO: string) => void
 *   loading     boolean
 */

import "./SlotPicker.css";

const KARACHI_OFFSET = 5 * 60; // minutes

/** Format a Date to "HH:MM" in Asia/Karachi */
function toKarachiTime(date) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Karachi",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

/** Build all 1-hour slot start times for a given YYYY-MM-DD in Karachi */
function buildSlots(day) {
  const slots = [];
  for (let h = 8; h <= 21; h++) {
    // Construct the slot start in Karachi time
    const [yyyy, mm, dd] = day.split("-").map(Number);
    // Create a Date representing this hour in Asia/Karachi (+05:00)
    const utcMs = Date.UTC(yyyy, mm - 1, dd, h - 5, 0, 0, 0); // h-5 to convert PKT→UTC
    slots.push(new Date(utcMs));
  }
  return slots;
}

export default function SlotPicker({ date, takenSlots = [], selected, onSelect, loading }) {
  if (!date) {
    return <p className="slot-picker__hint">Select a date to see available slots.</p>;
  }

  if (loading) {
    return <div className="slot-picker__loading">Loading slots…</div>;
  }

  const now    = new Date();
  const slots  = buildSlots(date);

  // Build a Set of taken start-time strings (ISO) for O(1) lookup
  const takenSet = new Set(takenSlots.map((s) => new Date(s.start_time).toISOString()));

  return (
    <div className="slot-picker" role="group" aria-label="Time slots">
      {slots.map((slotStart) => {
        const slotEnd    = new Date(slotStart.getTime() + 60 * 60 * 1000);
        const isoStart   = slotStart.toISOString();
        const isPast     = slotStart <= now;
        const isTaken    = takenSet.has(isoStart);
        const isDisabled = isPast || isTaken;
        const isSelected = selected === isoStart;

        const label = `${toKarachiTime(slotStart)}–${toKarachiTime(slotEnd)}`;
        const statusClass = isSelected
          ? "slot--selected"
          : isTaken
            ? "slot--taken"
            : isPast
              ? "slot--past"
              : "slot--free";

        return (
          <button
            key={isoStart}
            type="button"
            className={`slot ${statusClass}`}
            disabled={isDisabled}
            aria-pressed={isSelected}
            aria-label={`${label}${isTaken ? " (booked)" : isPast ? " (past)" : ""}`}
            onClick={() => onSelect(isoStart)}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
