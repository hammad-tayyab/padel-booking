/**
 * src/pages/Courts.jsx
 * Pro Stadium Command Center booking screen.
 */

import { useState, useEffect, useCallback } from "react";
import { getCourts, getTakenSlots, createBooking } from "../api";
import FloatingBalls from "../components/animations/FloatingBalls";
import TextScramble from "../components/animations/TextScramble";
import BlurText from "../components/animations/BlurText";
import SpotlightCard from "../components/animations/SpotlightCard";
import GlowBorder from "../components/animations/GlowBorder";
import StaggerReveal from "../components/animations/StaggerReveal";
import Magnetic from "../components/animations/Magnetic";
import SlotPicker from "../components/SlotPicker";
import AiAssistant from "../components/AiAssistant";
import Toast from "../components/Toast";
import "./Courts.css";

function todayKarachi() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Karachi",
    year: "numeric", month: "2-digit", day: "2-digit",
  }).format(new Date());
}

const TODAY = todayKarachi();
const COURT_TAGS = ["PANORAMIC GLASS", "FLOODLIT ARENA", "PRO MONDO TURF"];

export default function Courts() {
  const [courts,       setCourts]       = useState([]);
  const [courtId,      setCourtId]      = useState("");
  const [date,         setDate]         = useState(TODAY);
  const [takenSlots,   setTakenSlots]   = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [loadingCourts, setLoadingCourts] = useState(true);
  const [loadingSlots,  setLoadingSlots]  = useState(false);
  const [submitting,    setSubmitting]    = useState(false);
  const [toast,  setToast]  = useState({ message: "", type: "success" });
  const [aiNote, setAiNote] = useState("");

  useEffect(() => {
    getCourts()
      .then((data) => {
        setCourts(data);
        if (data.length) setCourtId(String(data[0].id));
      })
      .catch((err) => showToast(err.message, "error"))
      .finally(() => setLoadingCourts(false));
  }, []);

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

  function handleAiSuggest({ courtId: cid, courtName, date: d, startISO }) {
    setCourtId(String(cid));
    setDate(d);
    setSelectedSlot(startISO);
    setAiNote(`AI SUGGESTED ${courtName} AT ${formatTime(startISO)}. REVIEW PASS & CONFIRM.`);
  }

  function formatTime(iso) {
    return new Intl.DateTimeFormat("en-PK", {
      timeZone: "Asia/Karachi",
      hour: "2-digit", minute: "2-digit", hour12: true,
    }).format(new Date(iso));
  }

  async function handleConfirm() {
    if (!selectedSlot) return;
    setSubmitting(true);
    try {
      const startTime = selectedSlot;
      const endTime   = new Date(new Date(selectedSlot).getTime() + 60 * 60 * 1000).toISOString();
      await createBooking({ courtId: Number(courtId), startTime, endTime });
      showToast("BOOKING CONFIRMED! SEE YOU ON COURT.", "success");
      setSelectedSlot(null);
      setAiNote("");
      await refreshSlots(courtId, date);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSubmitting(false);
    }
  }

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
        <p className="empty-state">NO COURTS AVAILABLE. PLEASE CONTACT AN ADMINISTRATOR.</p>
      </div>
    );
  }

  const selectedCourt = courts.find((c) => String(c.id) === courtId);

  return (
    <div className="page-container">
      <FloatingBalls count={6} />

      <header className="page-header">
        <span className="page-kicker">
          <TextScramble text="GIKI SPORTS COMPLEX · PKT (UTC+5)" speed={20} />
        </span>
        <h2 className="page-title">
          <BlurText text="BOOK A PADEL COURT" delay={65} />
        </h2>
      </header>

      <StaggerReveal stagger={90} className="courts-stack">
        <AiAssistant
          courts={courts}
          onSuggest={handleAiSuggest}
          onError={(msg) => showToast(msg, "error")}
        />

        {aiNote && (
          <div className="ai-note" role="status">
            ✨ {aiNote}
          </div>
        )}

        <SpotlightCard className="booking-form" spotlightColor="rgba(255, 186, 0, 0.14)">
          {/* Pro Stadium Court Cards */}
          <div className="form-group">
            <label className="label">01 · SELECT ARENA</label>
            <div className="court-cards" role="radiogroup" aria-label="Select court">
              {courts.map((c, idx) => {
                const active = String(c.id) === courtId;
                return (
                  <button
                    key={c.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`court-card ${active ? "court-card--active" : ""}`}
                    onClick={() => { setCourtId(String(c.id)); setAiNote(""); }}
                  >
                    <div className="court-card__top">
                      <span className="court-card__num">0{idx + 1}</span>
                      <span className="court-card__dot" />
                    </div>
                    <span className="court-card__name">{c.name}</span>
                    <span className="court-card__tag">{COURT_TAGS[idx % COURT_TAGS.length]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="form-group">
            <label className="label" htmlFor="date">02 · SELECT MATCH DATE</label>
            <input
              id="date"
              type="date"
              className="input"
              value={date}
              min={TODAY}
              onChange={(e) => { setDate(e.target.value); setAiNote(""); }}
            />
          </div>

          <div className="form-group">
            <div className="slot-label-row">
              <label className="label">03 · PICK 1-HOUR SLOT</label>
              <span className="slot-legend">
                <span className="legend-dot legend-dot--free" /> FREE
                <span className="legend-dot legend-dot--selected" /> SELECTED
                <span className="legend-dot legend-dot--taken" /> TAKEN
              </span>
            </div>
            <SlotPicker
              date={date}
              takenSlots={takenSlots}
              selected={selectedSlot}
              onSelect={(iso) => { setSelectedSlot(iso); setAiNote(""); }}
              loading={loadingSlots}
            />
          </div>

          {/* Match Pass Ticket Preview + Confirm CTA */}
          <div className="booking-form__footer">
            {selectedSlot && selectedCourt && (
              <GlowBorder color="#FFBA00">
                <div className="match-pass">
                  <div className="match-pass__row">
                    <div>
                      <span className="match-pass__label">ARENA</span>
                      <strong className="match-pass__val">{selectedCourt.name}</strong>
                    </div>
                    <div>
                      <span className="match-pass__label">DATE</span>
                      <strong className="match-pass__val">{date}</strong>
                    </div>
                    <div>
                      <span className="match-pass__label">TIME (PKT)</span>
                      <strong className="match-pass__val match-pass__val--gold">
                        {formatTime(selectedSlot)}
                      </strong>
                    </div>
                    <div>
                      <span className="match-pass__label">DURATION</span>
                      <strong className="match-pass__val">60 MIN</strong>
                    </div>
                  </div>
                </div>
              </GlowBorder>
            )}

            <Magnetic strength={0.15} className="magnetic-full">
              <button
                className="btn btn--primary btn--full"
                disabled={!selectedSlot || submitting}
                onClick={handleConfirm}
              >
                {submitting ? "LOCKING SLOT…" : "CONFIRM MATCH BOOKING →"}
              </button>
            </Magnetic>
          </div>
        </SpotlightCard>
      </StaggerReveal>

      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: "" })} />
    </div>
  );
}
