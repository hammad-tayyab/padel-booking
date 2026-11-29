/**
 * src/components/Navbar.jsx
 * Floating HUD navigation bar for authenticated pages.
 * Includes live Asia/Karachi clock, Magnetic brand/actions, and active gold pill.
 */

import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { signOut } from "../api";
import Magnetic from "./animations/Magnetic";
import "./Navbar.css";

function getKarachiClock() {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Karachi",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(new Date());
}

export default function Navbar({ onToast }) {
  const { session } = useAuth();
  const navigate    = useNavigate();
  const [clock, setClock] = useState(getKarachiClock);

  useEffect(() => {
    const id = setInterval(() => setClock(getKarachiClock()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!session) return null;

  async function handleLogout() {
    try {
      await signOut();
      navigate("/auth");
    } catch (err) {
      onToast?.(err.message, "error");
    }
  }

  const displayName = session?.user?.user_metadata?.full_name
    || session?.user?.email?.split("@")[0]
    || "";

  return (
    <div className="navbar-wrap">
      <nav className="navbar">
        <Magnetic strength={0.2}>
          <Link to="/" className="navbar__brand">
            <span className="navbar__ring" aria-hidden="true" />
            <span className="navbar__title">GIKI PADEL</span>
          </Link>
        </Magnetic>

        <div className="navbar__links">
          <NavLink
            to="/"
            end
            className={({ isActive }) => "navbar__link" + (isActive ? " navbar__link--active" : "")}
          >
            COURTS
          </NavLink>
          <NavLink
            to="/bookings"
            className={({ isActive }) => "navbar__link" + (isActive ? " navbar__link--active" : "")}
          >
            MY BOOKINGS
          </NavLink>
        </div>

        <div className="navbar__user">
          <span className="navbar__clock" title="Asia/Karachi Time">
            {clock} PKT
          </span>
          <span className="navbar__name" title={session.user.email}>
            <span className="navbar__live-dot" aria-hidden="true" />
            {displayName}
          </span>
          <Magnetic strength={0.2}>
            <button className="btn btn--ghost btn--sm" onClick={handleLogout}>LOGOUT</button>
          </Magnetic>
        </div>
      </nav>
    </div>
  );
}
