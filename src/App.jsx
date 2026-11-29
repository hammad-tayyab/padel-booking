/**
 * src/App.jsx
 * Root component: sets up routing, global angled padel court surface,
 * click-spark feedback, and wraps everything in AuthProvider.
 */

import { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import CourtBackground from "./components/CourtBackground";
import ClickSpark from "./components/animations/ClickSpark";
import Navbar from "./components/Navbar";
import Auth from "./pages/Auth";
import Courts from "./pages/Courts";
import MyBookings from "./pages/MyBookings";
import Toast from "./components/Toast";

export default function App() {
  const [toast, setToast] = useState({ message: "", type: "success" });

  return (
    <AuthProvider>
      <BrowserRouter>
        <CourtBackground />
        <ClickSpark sparkColor="#eab308" sparkCount={8} sparkRadius={22}>
          <div className="app-shell">
            <Navbar onToast={(msg, type) => setToast({ message: msg, type })} />
            <main>
              <Routes>
                <Route path="/auth" element={<Auth />} />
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
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
          </div>
        </ClickSpark>

        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast({ message: "" })}
        />
      </BrowserRouter>
    </AuthProvider>
  );
}
