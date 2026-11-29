/**
 * src/pages/MyBookings.jsx
 * Protected page listing the user's bookings with Player Stats bar (CountUp),
 * StaggerReveal Match Tickets, Edit modal, and Cancel confirmation.
 */

import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { getMyBookings, getCourts, getTakenSlots, updateBooking, cancelBooking } from "../api";
import FloatingBalls from "../components/animations/FloatingBalls";
import TextScramble from "../components/animations/TextScramble";
import BlurText from "../components/animations/BlurText";
import CountUp from "../components/animations/CountUp";
import StaggerReveal from "../components/animations/StaggerReveal";
import BookingCard from "../components/BookingCard";
import SlotPicker from "../components/SlotPicker";
import ConfirmDialog from "../components/ConfirmDialog";
import Toast from "../components/Toast";
import "./MyBookings.css";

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
  const [confirmId, setConfirmId] = useState(null);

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

  useEffect(() => {
    if (!editId || !editCourtId || !editDate) return;
    setLoadingSlots(true);
    setEditSelected(null);
    getTakenSlots(Number(editCourtId), editDate)
      .then((taken) => {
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

  async function handleSaveEdit() {
    if (!editSelected) return;
    setSaving(true);
    try {
      const startTime = editSelected;
      const endTime   = new Date(new Date(editSelected).getTime() + 60 * 60 * 1000).toISOString();
      await updateBooking(editId, { courtId: Number(editCourtId), startTime, endTime });
      showToast("BOOKING UPDATED!", "success");
      closeEdit();
      await loadAll();
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleCancel() {
    if (!confirmId) return;
    try {
      await cancelBooking(confirmId);
      showToast("BOOKING CANCELLED.", "success");
      setConfirmId(null);
      await loadAll();
    } catch (err) {
      showToast(err.message, "error");
      setConfirmId(null);
    }
  }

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
      <FloatingBalls count={5} />

      <header className="page-header">
        <span className="page-kicker">
          <TextScramble text="PLAYER SCHEDULE · PKT (UTC+5)" speed={20} />
        </span>
        <h2 className="page-title">
          <BlurText text="MY BOOKINGS" delay={65} />
        </h2>
      </header>

      {/* Player Stats Bar */}
      <div className="stats-bar">
        <div className="stat-box">
          <span className="stat-box__label">TOTAL MATCHES</span>
          <strong className="stat-box__val">
            <CountUp to={bookings.length} duration={700} />
          </strong>
        </div>
        <div className="stat-box stat-box--gold">
          <span className="stat-box__label">UPCOMING</span>
          <strong className="stat-box__val">
            <CountUp to={upcoming.length} duration={700} />
          </strong>
        </div>
        <div className="stat-box">
          <span className="stat-box__label">HOURS PLAYED</span>
          <strong className="stat-box__val">
            <CountUp to={past.length} duration={700} suffix="H" />
          </strong>
        </div>
      </div>

      <section className="bookings-section">
        <h3 className="section-title">UPCOMING ({upcoming.length})</h3>
        {upcoming.length === 0 ? (
          <p className="empty-state">
            NO UPCOMING MATCHES SCHEDULED. <Link to="/">BOOK A COURT →</Link>
          </p>
        ) : (
          <StaggerReveal stagger={75} className="bookings-list">
            {upcoming.map((b) => (
              <BookingCard
                key={b.id}
                booking={b}
                onEdit={()   => openEdit(b)}
                onCancel={() => setConfirmId(b.id)}
              />
            ))}
          </StaggerReveal>
        )}
      </section>

      {past.length > 0 && (
        <section className="bookings-section">
          <h3 className="section-title">PAST ({past.length})</h3>
          <StaggerReveal stagger={60} baseDelay={150} className="bookings-list">
            {past.map((b) => (
              <BookingCard key={b.id} booking={b} />
            ))}
          </StaggerReveal>
        </section>
      )}

      {editId && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="Edit booking">
          <div className="modal-box">
            <div className="modal-header">
              <h3 className="modal-title">EDIT BOOKING</h3>
              <button className="modal-close" onClick={closeEdit} aria-label="Close">×</button>
            </div>

            <div className="form-group">
              <label className="label" htmlFor="edit-court">COURT</label>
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
              <label className="label" htmlFor="edit-date">DATE</label>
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
              <label className="label">TIME SLOT</label>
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
                CANCEL
              </button>
              <button
                className="btn btn--primary"
                onClick={handleSaveEdit}
                disabled={!editSelected || saving}
              >
                {saving ? "SAVING…" : "SAVE CHANGES"}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={!!confirmId}
        title="CANCEL BOOKING"
        message="ARE YOU SURE YOU WANT TO CANCEL THIS BOOKING? THIS ACTION CANNOT BE UNDONE."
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
