/**
 * src/pages/Courts.jsx
 * Main booking page (protected).
 * Shows courts, date picker, slot picker, and AI assistant.
 * Confirm button creates the booking.
 */

import { useState, useEffect, useCallback } from "react";
import { getCourts, getTakenSlots, createBooking } from "../api";
import SlotPicker from "../components/SlotPicker";
import AiAssistant from "../components/AiAssistant";
import Toast from "../components/Toast";
import "./Courts.css";

/** Today's date in YYYY-MM-DD in Asia/Karachi */
function todayKarachi() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Karachi",
    year:  "numeric",
    month: "2-digit",
    day:   "2-digit",
  }).format(new Date());
}

/** Min date attr — today in YYYY-MM-DD (Karachi) */
const TODAY = todayKarachi();

export default function Courts() {
  const [courts,       setCourts]       = useState([]);
  const [courtId,      setCourtId]      = useState("");
  const [date,         setDate]         = useState(TODAY);
  const [takenSlots,   setTakenSlots]   = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null); // ISO start_time string
  const [loadingCourts, setLoadingCourts] = useState(true);
  const [loadingSlots,  setLoadingSlots]  = useState(false);
  const [submitting,    setSubmitting]    = useState(false);
  const [toast,  setToast]  = useState({ message: "", type: "success" });
  const [aiNote, setAiNote] = useState("");  // Green note when AI pre-fills

  // ── Load courts on mount ───────────────────────────────────────────────────
  useEffect(() => {
    getCourts()
      .then((data) => {
        setCourts(data);
        if (data.length) setCourtId(String(data[0].id));
      })
      .catch((err) => showToast(err.message, "error"))
      .finally(() => setLoadingCourts(false));
  }, []);

  // ── Load taken slots whenever court or date changes ────────────────────────
  const refreshSlots = useCallback(async (cid, d) => {
    if (!cid || !d) return;
    setLoadingSlots(true);
    setSelectedSlot(null);
    try {
      const taken = await getTakenSlots(Number(cid), d);
      setTakenSlots(taken);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setLoadingSlots(false);
    }
  }, []);

  useEffect(() => {
    refreshSlots(courtId, date);
  }, [courtId, date, refreshSlots]);

  function showToast(message, type = "success") {
    setToast({ message, type });
  }

  // ── Handle AI suggestion ───────────────────────────────────────────────────
  function handleAiSuggest({ courtId: cid, courtName, date: d, startISO }) {
    setCourtId(String(cid));
    setDate(d);
    setSelectedSlot(startISO);
    setAiNote(`✨ AI suggested ${courtName} at ${formatTime(startISO)}. Review and click Confirm to book.`);
  }

  function formatTime(iso) {
    return new Intl.DateTimeFormat("en-PK", {
      timeZone: "Asia/Karachi",
      hour:   "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(new Date(iso));
  }

  // ── Confirm booking ────────────────────────────────────────────────────────
  async function handleConfirm() {
    if (!selectedSlot) return;
    setSubmitting(true);
    try {
      const startTime = selectedSlot;
      const endTime   = new Date(new Date(selectedSlot).getTime() + 60 * 60 * 1000).toISOString();
      await createBooking({ courtId: Number(courtId), startTime, endTime });
      showToast("Booking confirmed! 🎾", "success");
      setSelectedSlot(null);
      setAiNote("");
      await refreshSlots(courtId, date);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSubmitting(false);
    }
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  if (loadingCourts) {
    return (
      <div className="full-center">
        <div className="spinner" aria-label="Loading courts…" />
      </div>
    );
  }

  if (!courts.length) {
    return (
      <div className="page-container">
        <p className="empty-state">No courts available. Please contact an administrator.</p>
      </div>
    );
  }

  const selectedCourt = courts.find((c) => String(c.id) === courtId);

  return (
    <div className="page-container">
      <h2 className="page-title">Book a Court</h2>

      {/* AI Assistant */}
      <AiAssistant
        courts={courts}
        onSuggest={handleAiSuggest}
        onError={(msg) => showToast(msg, "error")}
      />

      {aiNote && (
        <div className="ai-note" role="status">
          {aiNote}
        </div>
      )}

      {/* Booking Form */}
      <div className="booking-form card">
        {/* Court selector */}
        <div className="form-group">
          <label className="label" htmlFor="court">Court</label>
          <select
            id="court"
            className="input"
            value={courtId}
            onChange={(e) => { setCourtId(e.target.value); setAiNote(""); }}
          >
            {courts.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        {/* Date picker */}
        <div className="form-group">
          <label className="label" htmlFor="date">Date</label>
          <input
            id="date"
            type="date"
            className="input"
            value={date}
            min={TODAY}
            onChange={(e) => { setDate(e.target.value); setAiNote(""); }}
          />
        </div>

        {/* Slot picker */}
        <div className="form-group">
          <label className="label">Time Slot</label>
          <SlotPicker
            date={date}
            takenSlots={takenSlots}
            selected={selectedSlot}
            onSelect={(iso) => { setSelectedSlot(iso); setAiNote(""); }}
            loading={loadingSlots}
          />
        </div>

        {/* Confirm button */}
        <div className="booking-form__footer">
          {selectedSlot && selectedCourt && (
            <p className="booking-summary">
              <strong>{selectedCourt.name}</strong> on <strong>{date}</strong> at{" "}
              <strong>{formatTime(selectedSlot)}</strong> (1 hour)
            </p>
          )}
          <button
            className="btn btn--primary btn--full"
            disabled={!selectedSlot || submitting}
            onClick={handleConfirm}
          >
            {submitting ? "Booking…" : "Confirm Booking"}
          </button>
        </div>
      </div>

      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: "" })} />
    </div>
  );
}
