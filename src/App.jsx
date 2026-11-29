/**
 * src/App.jsx
 * Root component with React Bits-style SplashIntro startup animation,
 * angled padel court background, ClickSpark, and AuthProvider.
 */

import { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import SplashIntro from "./components/animations/SplashIntro";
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
        <SplashIntro />
        <CourtBackground />
        <ClickSpark sparkColor="#FFBA00" sparkCount={10} sparkRadius={26}>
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
