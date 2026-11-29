/**
 * src/components/AiAssistant.jsx
 * AI Court Concierge with quick-tap demo chips + SpotlightCard.
 */

import { useState } from "react";
import { aiBook } from "../api";
import SpotlightCard from "./animations/SpotlightCard";
import "./AiAssistant.css";

const QUICK_PROMPTS = [
  "TOMORROW 7 PM ANY COURT",
  "TONIGHT 9 PM COURT 1",
  "SATURDAY 10 AM COURT 2",
];

export default function AiAssistant({ courts, onSuggest, onError }) {
  const [prompt,  setPrompt]  = useState("");
  const [loading, setLoading] = useState(false);

  async function runQuery(text) {
    const clean = text.trim();
    if (!clean) return;
    if (clean.length > 300) {
      onError("PROMPT MUST BE 300 CHARACTERS OR FEWER.");
      return;
    }

    setLoading(true);
    try {
      const suggestion = await aiBook(clean);
      const startDate = new Date(suggestion.start_time);
      const karachiDate = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Karachi",
        year: "numeric", month: "2-digit", day: "2-digit",
      }).format(startDate);

      onSuggest({
        courtId:   suggestion.court_id,
        courtName: suggestion.court_name,
        date:      karachiDate,
        startISO:  new Date(suggestion.start_time).toISOString(),
        endISO:    new Date(suggestion.end_time).toISOString(),
      });
      setPrompt("");
    } catch (err) {
      onError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    runQuery(prompt);
  }

  return (
    <SpotlightCard className="ai-assistant" spotlightColor="rgba(255, 186, 0, 0.2)">
      <div className="ai-assistant__header">
        <div className="ai-radar" aria-hidden="true">
          <span className="ai-radar__ring" />
          <span className="ai-radar__core">⚡</span>
        </div>
        <div>
          <h3 className="ai-assistant__title">AI COURT CONCIERGE</h3>
          <p className="ai-assistant__subtitle">
            TYPE OR TAP A PRESET — AI SUGGESTS THE SLOT FOR YOU TO REVIEW & CONFIRM.
          </p>
        </div>
      </div>

      <div className="ai-chips">
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            type="button"
            className="ai-chip"
            disabled={loading}
            onClick={() => { setPrompt(q); runQuery(q); }}
          >
            {q}
          </button>
        ))}
      </div>

      <form className="ai-assistant__form" onSubmit={handleSubmit}>
        <input
          type="text"
          className="input"
          placeholder='E.G. "TOMORROW AT 7PM, ANY COURT"'
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          maxLength={300}
          disabled={loading}
          aria-label="AI booking prompt"
        />
        <button
          type="submit"
          className="btn btn--primary"
          disabled={loading || !prompt.trim()}
        >
          {loading ? "THINKING…" : "ASK AI"}
        </button>
      </form>
    </SpotlightCard>
  );
}
