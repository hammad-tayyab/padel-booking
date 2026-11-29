/**
 * src/components/ProtectedRoute.jsx
 * Redirects unauthenticated users to /auth.
 * Shows nothing while session is still loading.
 */

import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <div className="full-center">
        <div className="spinner" aria-label="Loading…" />
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/auth" replace />;
  }

  return children;
}
