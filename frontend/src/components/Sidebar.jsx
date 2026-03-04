import React from "react";
import { useApp } from "../context/AppContext";

const ROLE_META = {
  admin: {
    color: "#7c3aed",
    bg: "#ede9fe",
    border: "#c4b5fd",
    desc: "Full system access",
  },
  owner: {
    color: "#0369a1",
    bg: "#e0f2fe",
    border: "#7dd3fc",
    desc: "Manage bookings & reports",
  },
  user: {
    color: "#15803d",
    bg: "#dcfce7",
    border: "#86efac",
    desc: "Create & manage own bookings",
  },
};

// ─── Nav icons ────────────────────────────────────────────
const CalIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);
const GroupIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);
const ChartIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="18" y1="20" x2="18" y2="10" />
    <line x1="12" y1="20" x2="12" y2="4" />
    <line x1="6" y1="20" x2="6" y2="14" />
    <line x1="2" y1="20" x2="22" y2="20" />
  </svg>
);
const UsersIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

export default function Sidebar({ activePage, setActivePage }) {
  const { currentUser, setShowUserSwitcher } = useApp();

  const role = currentUser?.role;
  const meta = ROLE_META[role];

  const initials = (name) =>
    name
      ?.split(" ")
      .map((w) => w[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) ?? "?";

  const navItem = (id, label, Icon, restricted = false) => (
    <button
      key={id}
      className={`sidebar-nav-item ${activePage === id ? "active" : ""}`}
      onClick={() => setActivePage(id)}
      title={restricted ? `Requires ${restricted} role` : ""}
    >
      <Icon /> {label}
    </button>
  );

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <h1>🏢 Meeting Room</h1>
        <span>Booking System</span>
      </div>

      {/* ── Prominent Role Card ── */}
      {currentUser && meta && (
        <div
          style={{
            margin: "12px 12px 4px",
            padding: "12px 14px",
            background: meta.bg,
            border: `1.5px solid ${meta.border}`,
            borderRadius: 8,
          }}
        >
          <div
            style={{
              fontSize: 10,
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: ".07em",
              color: meta.color,
              marginBottom: 2,
            }}
          >
            Current Role
          </div>
          <div
            style={{
              fontSize: 16,
              fontWeight: 800,
              color: meta.color,
              marginBottom: 2,
            }}
          >
            {role.charAt(0).toUpperCase() + role.slice(1)}
          </div>
          <div style={{ fontSize: 11, color: meta.color, opacity: 0.75 }}>
            {meta.desc}
          </div>
        </div>
      )}

      {/* ── Navigation ── */}
      <div className="sidebar-section">
        <div className="sidebar-section-label">Bookings</div>
        {navItem("bookings", "All Bookings", CalIcon)}
        {(role === "owner" || role === "admin") &&
          navItem("grouped", "Grouped by User", GroupIcon)}
        {(role === "owner" || role === "admin") &&
          navItem("summary", "Usage Summary", ChartIcon)}
      </div>

      {role === "admin" && (
        <div className="sidebar-section">
          <div className="sidebar-section-label">Administration</div>
          {navItem("users", "Manage Users", UsersIcon)}
        </div>
      )}

      {/* ── User Switcher Button ── */}
      <div className="sidebar-user">
        <div className="sidebar-user-label">Signed in as</div>
        {currentUser ? (
          <button
            className="user-select-btn"
            onClick={() => setShowUserSwitcher(true)}
          >
            <div
              className="user-avatar"
              style={{ background: meta?.color ?? "#94a3b8" }}
            >
              {initials(currentUser.name)}
            </div>
            <div className="user-info">
              <strong>{currentUser.name}</strong>
              <small
                style={{ textTransform: "capitalize", color: meta?.color }}
              >
                {role}
              </small>
            </div>
            <span
              style={{
                marginLeft: "auto",
                fontSize: 10,
                color: "var(--text-light)",
              }}
            >
              ▼
            </span>
          </button>
        ) : (
          <button
            className="btn btn-primary btn-sm"
            onClick={() => setShowUserSwitcher(true)}
          >
            Select User
          </button>
        )}
      </div>
    </aside>
  );
}
