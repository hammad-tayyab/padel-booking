/**
 * src/App.jsx
 * Root component: sets up routing and wraps everything in AuthProvider.
 */

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";
import Auth from "./pages/Auth";
import Courts from "./pages/Courts";
import MyBookings from "./pages/MyBookings";
import { useState } from "react";
import Toast from "./components/Toast";

export default function App() {
  // Top-level toast for navbar logout errors
  const [toast, setToast] = useState({ message: "", type: "success" });

  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar onToast={(msg, type) => setToast({ message: msg, type })} />
        <main>
          <Routes>
            {/* Public */}
            <Route path="/auth" element={<Auth />} />

            {/* Protected */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Courts />
                </ProtectedRoute>
              }
            />
            <Route
              path="/bookings"
              element={
                <ProtectedRoute>
                  <MyBookings />
                </ProtectedRoute>
              }
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast({ message: "" })}
        />
      </BrowserRouter>
    </AuthProvider>
  );
}
