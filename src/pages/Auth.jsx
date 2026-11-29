/**
 * src/pages/Auth.jsx
 * Login / Sign-up page (toggled).
 * Redirects to "/" when already logged in.
 */

import { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { signIn, signUp } from "../api";
import { useAuth } from "../context/AuthContext";
import Toast from "../components/Toast";
import "./Auth.css";

export default function Auth() {
  const { session, loading } = useAuth();
  const navigate             = useNavigate();

  const [mode,     setMode]     = useState("login");   // "login" | "signup"
  const [fullName, setFullName] = useState("");
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [errors,   setErrors]   = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [toast,    setToast]    = useState({ message: "", type: "success" });

  // If already logged in, redirect away
  if (!loading && session) return <Navigate to="/" replace />;

  // ── Validation ─────────────────────────────────────────────────────────────
  function validate() {
    const e = {};
    if (mode === "signup" && !fullName.trim()) e.fullName = "Full name is required.";
    if (!email.trim())                          e.email    = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = "Enter a valid email.";
    if (!password)                              e.password = "Password is required.";
    else if (password.length < 6)              e.password = "Password must be at least 6 characters.";
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setSubmitting(true);

    try {
      if (mode === "signup") {
        await signUp(email, password, fullName.trim());
        setToast({ message: "Account created! You can now log in.", type: "success" });
        setMode("login");
        setFullName(""); setEmail(""); setPassword("");
      } else {
        await signIn(email, password);
        navigate("/");
      }
    } catch (err) {
      setToast({ message: err.message, type: "error" });
    } finally {
      setSubmitting(false);
    }
  }

  function switchMode() {
    setMode((m) => m === "login" ? "signup" : "login");
    setErrors({});
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        {/* Brand */}
        <div className="auth-brand">
          <span className="auth-logo">🎾</span>
          <h1 className="auth-title">GIKI Padel</h1>
          <p className="auth-subtitle">Microsoft Club · Code2Launch</p>
        </div>

        {/* Tab toggle */}
        <div className="auth-tabs" role="tablist">
          <button
            role="tab"
            aria-selected={mode === "login"}
            className={`auth-tab ${mode === "login" ? "auth-tab--active" : ""}`}
            onClick={() => setMode("login")}
            type="button"
          >
            Log In
          </button>
          <button
            role="tab"
            aria-selected={mode === "signup"}
            className={`auth-tab ${mode === "signup" ? "auth-tab--active" : ""}`}
            onClick={() => setMode("signup")}
            type="button"
          >
            Sign Up
          </button>
        </div>

        {/* Form */}
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {mode === "signup" && (
            <div className="form-group">
              <label htmlFor="fullName" className="label">Full Name</label>
              <input
                id="fullName"
                type="text"
                className={`input ${errors.fullName ? "input--error" : ""}`}
                placeholder="Ali Hassan"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                autoComplete="name"
                disabled={submitting}
              />
              {errors.fullName && <span className="field-error">{errors.fullName}</span>}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="email" className="label">Email</label>
            <input
              id="email"
              type="email"
              className={`input ${errors.email ? "input--error" : ""}`}
              placeholder="you@giki.edu.pk"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete={mode === "login" ? "email" : "email"}
              disabled={submitting}
            />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="password" className="label">Password</label>
            <input
              id="password"
              type="password"
              className={`input ${errors.password ? "input--error" : ""}`}
              placeholder={mode === "signup" ? "At least 6 characters" : "••••••••"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              disabled={submitting}
            />
            {errors.password && <span className="field-error">{errors.password}</span>}
          </div>

          <button
            type="submit"
            className="btn btn--primary btn--full"
            disabled={submitting}
          >
            {submitting
              ? (mode === "signup" ? "Creating account…" : "Logging in…")
              : (mode === "signup" ? "Create Account" : "Log In")}
          </button>
        </form>

        {/* Switch mode */}
        <p className="auth-switch">
          {mode === "login" ? "Don't have an account?" : "Already have an account?"}
          {" "}
          <button type="button" className="link-btn" onClick={switchMode}>
            {mode === "login" ? "Sign Up" : "Log In"}
          </button>
        </p>
      </div>

      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "success" })}
      />
    </div>
  );
}
