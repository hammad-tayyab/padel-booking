/**
 * src/pages/MyBookings.jsx
 * Protected page listing the user's bookings (upcoming + past).
 * Supports Edit (re-opens booking form in a modal) and Cancel.
 */

import { useState, useEffect, useCallback } from "react";
import { getMyBookings, getCourts, getTakenSlots, updateBooking, cancelBooking } from "../api";
import BookingCard from "../components/BookingCard";
import SlotPicker from "../components/SlotPicker";
import ConfirmDialog from "../components/ConfirmDialog";
import Toast from "../components/Toast";
import "./MyBookings.css";

/** Today YYYY-MM-DD in Karachi */
function todayKarachi() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Karachi",
    year: "numeric", month: "2-digit", day: "2-digit",
  }).format(new Date());
}

const TODAY = todayKarachi();

export default function MyBookings() {
  const [bookings,  setBookings]  = useState([]);
  const [courts,    setCourts]    = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [toast,     setToast]     = useState({ message: "", type: "success" });
  const [confirmId, setConfirmId] = useState(null); // id to cancel

  // ── Edit modal state ───────────────────────────────────────────────────────
  const [editId,       setEditId]       = useState(null);
  const [editCourtId,  setEditCourtId]  = useState("");
  const [editDate,     setEditDate]     = useState(TODAY);
  const [editTaken,    setEditTaken]    = useState([]);
  const [editSelected, setEditSelected] = useState(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [saving,       setSaving]       = useState(false);

  function showToast(message, type = "success") {
    setToast({ message, type });
  }

  // ── Load data ──────────────────────────────────────────────────────────────
  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [b, c] = await Promise.all([getMyBookings(), getCourts()]);
      setBookings(b);
      setCourts(c);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  // ── Taken slots for edit modal ─────────────────────────────────────────────
  useEffect(() => {
    if (!editId || !editCourtId || !editDate) return;
    setLoadingSlots(true);
    setEditSelected(null);
    getTakenSlots(Number(editCourtId), editDate)
      .then((taken) => {
        // Exclude the current booking's slot from "taken" so the user can re-pick it
        const currentBooking = bookings.find((b) => b.id === editId);
        const filtered = taken.filter(
          (t) => currentBooking
            ? new Date(t.start_time).toISOString() !== new Date(currentBooking.start_time).toISOString()
            : true
        );
        setEditTaken(filtered);
      })
      .catch((err) => showToast(err.message, "error"))
      .finally(() => setLoadingSlots(false));
  }, [editId, editCourtId, editDate, bookings]);

  // ── Open edit modal ────────────────────────────────────────────────────────
  function openEdit(booking) {
    const karachiDate = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Karachi",
      year: "numeric", month: "2-digit", day: "2-digit",
    }).format(new Date(booking.start_time));

    setEditId(booking.id);
    setEditCourtId(String(booking.court_id));
    setEditDate(karachiDate);
    setEditSelected(new Date(booking.start_time).toISOString());
  }

  function closeEdit() {
    setEditId(null);
    setEditSelected(null);
    setEditTaken([]);
  }

  // ── Save edit ──────────────────────────────────────────────────────────────
  async function handleSaveEdit() {
    if (!editSelected) return;
    setSaving(true);
    try {
      const startTime = editSelected;
      const endTime   = new Date(new Date(editSelected).getTime() + 60 * 60 * 1000).toISOString();
      await updateBooking(editId, { courtId: Number(editCourtId), startTime, endTime });
      showToast("Booking updated! ✅", "success");
      closeEdit();
      await loadAll();
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSaving(false);
    }
  }

  // ── Cancel booking ─────────────────────────────────────────────────────────
  async function handleCancel() {
    if (!confirmId) return;
    try {
      await cancelBooking(confirmId);
      showToast("Booking cancelled.", "success");
      setConfirmId(null);
      await loadAll();
    } catch (err) {
      showToast(err.message, "error");
      setConfirmId(null);
    }
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  const upcoming = bookings.filter((b) => new Date(b.end_time) >= new Date());
  const past     = bookings.filter((b) => new Date(b.end_time) <  new Date());

  if (loading) {
    return (
      <div className="full-center">
        <div className="spinner" aria-label="Loading bookings…" />
      </div>
    );
  }

  return (
    <div className="page-container">
      <h2 className="page-title">My Bookings</h2>

      {/* Upcoming */}
      <section className="bookings-section">
        <h3 className="section-title">Upcoming</h3>
        {upcoming.length === 0 ? (
          <p className="empty-state">No upcoming bookings. <a href="/">Book a court →</a></p>
        ) : (
          <div className="bookings-list">
            {upcoming.map((b) => (
              <BookingCard
                key={b.id}
                booking={b}
                onEdit={()   => openEdit(b)}
                onCancel={() => setConfirmId(b.id)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Past */}
      {past.length > 0 && (
        <section className="bookings-section">
          <h3 className="section-title">Past</h3>
          <div className="bookings-list">
            {past.map((b) => (
              <BookingCard key={b.id} booking={b} />
            ))}
          </div>
        </section>
      )}

      {/* Edit modal */}
      {editId && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="Edit booking">
          <div className="modal-box">
            <div className="modal-header">
              <h3 className="modal-title">Edit Booking</h3>
              <button className="modal-close" onClick={closeEdit} aria-label="Close">×</button>
            </div>

            <div className="form-group">
              <label className="label" htmlFor="edit-court">Court</label>
              <select
                id="edit-court"
                className="input"
                value={editCourtId}
                onChange={(e) => setEditCourtId(e.target.value)}
              >
                {courts.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="label" htmlFor="edit-date">Date</label>
              <input
                id="edit-date"
                type="date"
                className="input"
                value={editDate}
                min={TODAY}
                onChange={(e) => setEditDate(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="label">Time Slot</label>
              <SlotPicker
                date={editDate}
                takenSlots={editTaken}
                selected={editSelected}
                onSelect={setEditSelected}
                loading={loadingSlots}
              />
            </div>

            <div className="modal-actions">
              <button className="btn btn--ghost" onClick={closeEdit} disabled={saving}>
                Cancel
              </button>
              <button
                className="btn btn--primary"
                onClick={handleSaveEdit}
                disabled={!editSelected || saving}
              >
                {saving ? "Saving…" : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel confirm dialog */}
      <ConfirmDialog
        isOpen={!!confirmId}
        title="Cancel Booking"
        message="Are you sure you want to cancel this booking? This action cannot be undone."
        onConfirm={handleCancel}
        onCancel={() => setConfirmId(null)}
      />

      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "" })}
      />
    </div>
  );
}
