/**
 * src/components/Navbar.jsx
 * Top navigation bar: app name, page links, logged-in user name, logout.
 */

import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { signOut } from "../api";
import "./Navbar.css";

export default function Navbar({ onToast }) {
  const { session } = useAuth();
  const navigate    = useNavigate();

  async function handleLogout() {
    try {
      await signOut();
      navigate("/auth");
    } catch (err) {
      onToast?.(err.message, "error");
    }
  }

  // Extract display name: prefer full_name from metadata, fall back to email prefix
  const displayName = session?.user?.user_metadata?.full_name
    || session?.user?.email?.split("@")[0]
    || "";

  return (
    <nav className="navbar">
      <Link to="/" className="navbar__brand">
        <span className="navbar__logo">🎾</span>
        <span className="navbar__title">GIKI Padel</span>
      </Link>

      {session && (
        <div className="navbar__links">
          <NavLink
            to="/"
            end
            className={({ isActive }) => "navbar__link" + (isActive ? " navbar__link--active" : "")}
          >
            Courts
          </NavLink>
          <NavLink
            to="/bookings"
            className={({ isActive }) => "navbar__link" + (isActive ? " navbar__link--active" : "")}
          >
            My Bookings
          </NavLink>
        </div>
      )}

      {session && (
        <div className="navbar__user">
          <span className="navbar__name" title={session.user.email}>👤 {displayName}</span>
          <button className="btn btn--ghost btn--sm" onClick={handleLogout}>Logout</button>
        </div>
      )}
    </nav>
  );
}
