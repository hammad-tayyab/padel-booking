/**
 * src/components/AiAssistant.jsx
 * Natural-language booking assistant.
 * Calls aiBook() edge function; pre-fills the form but NEVER auto-books.
 *
 * Props:
 *   courts      Array<{ id, name }>
 *   onSuggest   ({ courtId, date, startISO, endISO, courtName }) => void
 *   onError     (message: string) => void
 */

import { useState } from "react";
import { aiBook } from "../api";
import "./AiAssistant.css";

export default function AiAssistant({ courts, onSuggest, onError }) {
  const [prompt,  setPrompt]  = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const text = prompt.trim();
    if (!text) return;
    if (text.length > 300) {
      onError("Prompt must be 300 characters or fewer.");
      return;
    }

    setLoading(true);
    try {
      const suggestion = await aiBook(text);

      // Convert start_time ISO → YYYY-MM-DD in Karachi timezone for the date picker
      const startDate = new Date(suggestion.start_time);
      const karachiDate = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Karachi",
        year:  "numeric",
        month: "2-digit",
        day:   "2-digit",
      }).format(startDate); // gives YYYY-MM-DD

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

  return (
    <div className="ai-assistant">
      <div className="ai-assistant__header">
        <span className="ai-assistant__icon">🤖</span>
        <div>
          <h3 className="ai-assistant__title">AI Assistant</h3>
          <p className="ai-assistant__subtitle">
            Describe when you want to play — the AI will suggest a slot for you to review and confirm.
          </p>
        </div>
      </div>

      <form className="ai-assistant__form" onSubmit={handleSubmit}>
        <input
          type="text"
          className="input"
          placeholder='e.g. "tomorrow at 7pm, any court" or "Saturday 10am Court 2"'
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
          {loading ? "Thinking…" : "Ask AI"}
        </button>
      </form>

      {prompt.length > 250 && (
        <p className="ai-assistant__count">{300 - prompt.length} chars remaining</p>
      )}
    </div>
  );
}
