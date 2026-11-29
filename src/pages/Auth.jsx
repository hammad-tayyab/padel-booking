/**
 * src/pages/Auth.jsx
 * Split asymmetric login/signup screen with:
 * - Antigravity particle field + FloatingBalls
 * - TextScramble kicker + BlurText hero title
 * - TiltCard + GlowBorder around the dark green login box
 * - Magnetic submit button
 */

import { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { signIn, signUp } from "../api";
import { useAuth } from "../context/AuthContext";
import Antigravity from "../components/animations/Antigravity";
import FloatingBalls from "../components/animations/FloatingBalls";
import BlurText from "../components/animations/BlurText";
import TextScramble from "../components/animations/TextScramble";
import TiltCard from "../components/animations/TiltCard";
import GlowBorder from "../components/animations/GlowBorder";
import Magnetic from "../components/animations/Magnetic";
import Toast from "../components/Toast";
import "./Auth.css";

export default function Auth() {
  const { session, loading } = useAuth();
  const navigate             = useNavigate();

  const [mode,       setMode]       = useState("login");
  const [fullName,   setFullName]   = useState("");
  const [email,      setEmail]      = useState("");
  const [password,   setPassword]   = useState("");
  const [errors,     setErrors]     = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [toast,      setToast]      = useState({ message: "", type: "success" });

  if (!loading && session) return <Navigate to="/" replace />;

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
    setMode((m) => (m === "login" ? "signup" : "login"));
    setErrors({});
  }

  return (
    <div className="auth-shell">
      <Antigravity
        count={120}
        magnetRadius={170}
        ringRadius={95}
        particleSize={2.4}
        color="#FFBA00"
        secondaryColor="#6D9773"
      />
      <FloatingBalls count={7} />

      <header className="auth-topbar">
        <div className="auth-brand-mark">
          <span className="brand-ring" aria-hidden="true" />
          <span className="brand-name">GIKI PADEL</span>
        </div>
      </header>

      <div className="auth-grid">
        <section className="auth-hero">
          <div className="auth-kicker">
            <TextScramble text="MICROSOFT CLUB · CODE2LAUNCH" speed={25} />
          </div>
          <h1 className="auth-hero__title">
            <BlurText
              key={mode}
              text={mode === "login" ? "LOGIN INTO YOUR ACCOUNT" : "CREATE YOUR PLAYER ACCOUNT"}
              delay={60}
            />
          </h1>
          <p className="auth-hero__sub">
            {mode === "login"
              ? "LET US GET YOU ON THE COURT!"
              : "JOIN GIKI PADEL AND RESERVE YOUR 1-HOUR COURT SLOT."}
          </p>
        </section>

        <TiltCard maxTilt={5} glareOpacity={0.08} scale={1.01}>
          <GlowBorder color="#FFBA00">
            <section className="auth-card-light" aria-label="Authentication form">
              <form className="auth-form-light" onSubmit={handleSubmit} noValidate>
                {mode === "signup" && (
                  <div className="light-field">
                    <label htmlFor="fullName" className="light-label">FULL NAME</label>
                    <input
                      id="fullName"
                      type="text"
                      className={`light-input ${errors.fullName ? "light-input--error" : ""}`}
                      placeholder="HAMMAD TAYYAB"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      autoComplete="name"
                      disabled={submitting}
                    />
                    {errors.fullName && <span className="light-error">{errors.fullName}</span>}
                  </div>
                )}

                <div className="light-field">
                  <label htmlFor="email" className="light-label">EMAIL</label>
                  <input
                    id="email"
                    type="email"
                    className={`light-input ${errors.email ? "light-input--error" : ""}`}
                    placeholder="NAME@GIKI.EDU.PK"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    disabled={submitting}
                  />
                  {errors.email && <span className="light-error">{errors.email}</span>}
                </div>

                <div className="light-field">
                  <label htmlFor="password" className="light-label">PASSWORD</label>
                  <input
                    id="password"
                    type="password"
                    className={`light-input ${errors.password ? "light-input--error" : ""}`}
                    placeholder={mode === "signup" ? "AT LEAST 6 CHARACTERS" : "YOUR PASSWORD"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    disabled={submitting}
                  />
                  {errors.password && <span className="light-error">{errors.password}</span>}
                </div>

                <div className="auth-card-footer">
                  <p className="auth-switch-light">
                    {mode === "login" ? "DON'T HAVE AN ACCOUNT?" : "ALREADY HAVE AN ACCOUNT?"}{" "}
                    <button type="button" className="light-link-btn" onClick={switchMode}>
                      {mode === "login" ? "SIGN UP" : "LOGIN"}
                    </button>
                  </p>

                  <Magnetic strength={0.25}>
                    <button
                      type="submit"
                      className="btn-auth-submit"
                      disabled={submitting}
                    >
                      {submitting
                        ? (mode === "signup" ? "CREATING…" : "LOGGING IN…")
                        : (mode === "signup" ? "SIGN UP" : "LOGIN")}
                    </button>
                  </Magnetic>
                </div>
              </form>
            </section>
          </GlowBorder>
        </TiltCard>
      </div>

      <footer className="auth-footer">
        © 2026 GIKI PADEL · MICROSOFT CLUB CODE2LAUNCH
      </footer>

      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "success" })}
      />
    </div>
  );
}
