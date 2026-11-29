/**
 * src/components/Navbar.jsx
 * Top navigation bar for authenticated pages.
 * Hidden on /auth for a clean full-bleed split login experience.
 */

import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { signOut } from "../api";
import Magnetic from "./animations/Magnetic";
import "./Navbar.css";

export default function Navbar({ onToast }) {
  const { session } = useAuth();
  const navigate    = useNavigate();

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
        <span className="navbar__name" title={session.user.email}>
          <span className="navbar__live-dot" aria-hidden="true" />
          {displayName}
        </span>
        <Magnetic strength={0.2}>
          <button className="btn btn--ghost btn--sm" onClick={handleLogout}>LOGOUT</button>
        </Magnetic>
      </div>
    </nav>
  );
}
