import React from "react";
import { Routes, Route, Navigate, NavLink } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import Login from "./pages/Login.jsx";
import PublicCapture from "./pages/PublicCapture.jsx";
import LeadsList from "./pages/LeadsList.jsx";
import LeadDetail from "./pages/LeadDetail.jsx";
import Users from "./pages/Users.jsx";

function Protected({ children }) {
  const { token, loading } = useAuth();
  if (loading) return <p style={{ padding: 32 }}>Loading...</p>;
  if (!token) return <Navigate to="/login" replace />;
  return children;
}

function Shell({ children }) {
  const { user, logout } = useAuth();
  return (
    <div className="app-shell">
      <div className="sidebar">
        <h2>LeadFlow CRM</h2>
        <nav>
          <NavLink to="/leads">Leads</NavLink>
          {user?.role === "admin" && <NavLink to="/users">Team</NavLink>}
        </nav>
        <div style={{ marginTop: 32, fontSize: 13 }} className="muted">
          {user?.name} ({user?.role})
        </div>
        <button className="btn secondary" style={{ marginTop: 12 }} onClick={logout}>
          Sign out
        </button>
      </div>
      <div className="main">{children}</div>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<PublicCapture />} />
      <Route path="/login" element={<Login />} />
      <Route
        path="/leads"
        element={
          <Protected>
            <Shell>
              <LeadsList />
            </Shell>
          </Protected>
        }
      />
      <Route
        path="/leads/:id"
        element={
          <Protected>
            <Shell>
              <LeadDetail />
            </Shell>
          </Protected>
        }
      />
      <Route
        path="/users"
        element={
          <Protected>
            <Shell>
              <Users />
            </Shell>
          </Protected>
        }
      />
    </Routes>
  );
}
