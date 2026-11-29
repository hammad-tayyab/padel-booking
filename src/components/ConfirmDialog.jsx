/**
 * src/components/ConfirmDialog.jsx
 * Modal dialog asking for confirmation before a destructive action.
 * Props:
 *   isOpen   boolean
 *   title    string
 *   message  string
 *   onConfirm() => void
 *   onCancel()  => void
 */

import "./ConfirmDialog.css";

export default function ConfirmDialog({ isOpen, title, message, onConfirm, onCancel }) {
  if (!isOpen) return null;

  return (
    <div className="dialog-overlay" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
      <div className="dialog-box">
        <h3 id="dialog-title" className="dialog-title">{title}</h3>
        <p className="dialog-message">{message}</p>
        <div className="dialog-actions">
          <button className="btn btn--ghost" onClick={onCancel}>Cancel</button>
          <button className="btn btn--danger" onClick={onConfirm}>Confirm</button>
        </div>
      </div>
    </div>
  );
}
