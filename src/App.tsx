/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Layout } from "./components/layout/Layout";
import { Dashboard } from "./pages/Dashboard";
import { Clients } from "./pages/Clients";
import { AddClient } from "./pages/AddClient";
import { ClientDetail } from "./pages/ClientDetail";
import { Sessions } from "./pages/Sessions";
import { Classes } from "./pages/Classes";
import { Reports } from "./pages/Reports";
import { FollowUp } from "./pages/FollowUp";
import { ReminderSettings } from "./pages/ReminderSettings";
import { Profile } from "./pages/Profile";
import { Login } from "./pages/Login";
import { ClientCalendar } from "./pages/ClientCalendar";
import { useStore } from "./store/useStore";
import { supabase, hasSupabaseKeys } from "./lib/supabase";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useStore((state) => state.isAuthenticated);
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
}

export default function App() {
  const login = useStore((state) => state.login);
  const logout = useStore((state) => state.logout);

  useEffect(() => {
    if (!hasSupabaseKeys) return;

    // Check active session on mount
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        login(session.user);
      }
    }).catch((err) => {
      console.warn("Failed to get session (Supabase might be unconfigured):", err);
    });

    // Listen for auth changes (login, logout, token refresh)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        login(session.user);
      } else {
        logout();
      }
    });

    return () => subscription.unsubscribe();
  }, [login, logout]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }>
          <Route index element={<Dashboard />} />
          <Route path="clients" element={<Clients />} />
          <Route path="registration" element={<AddClient />} />
          <Route path="clients/calendar" element={<ClientCalendar />} />
          <Route path="clients/:id" element={<ClientDetail />} />
          <Route path="sessions" element={<Sessions />} />
          <Route path="classes" element={<Classes />} />
          <Route path="reports" element={<Reports />} />
          <Route path="follow-up" element={<FollowUp />} />
          <Route path="reminders" element={<ReminderSettings />} />
          <Route path="profile" element={<Profile />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
