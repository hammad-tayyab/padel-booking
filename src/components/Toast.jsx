/**
 * src/components/Toast.jsx
 * Simple toast notification. Shows at bottom-right for 3 seconds.
 * Props:
 *   message  string   — text to display
 *   type     'success' | 'error'
 *   onClose  () => void
 */

import { useEffect } from "react";
import "./Toast.css";

export default function Toast({ message, type = "success", onClose }) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [message, onClose]);

  if (!message) return null;

  return (
    <div className={`toast toast--${type}`} role="alert" aria-live="assertive">
      <span className="toast__icon">{type === "success" ? "✓" : "✕"}</span>
      <span className="toast__text">{message}</span>
      <button className="toast__close" onClick={onClose} aria-label="Dismiss">×</button>
    </div>
  );
}
