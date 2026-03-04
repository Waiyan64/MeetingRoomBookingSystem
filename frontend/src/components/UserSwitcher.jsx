import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';

const ROLE_META = {
  admin: {
    color: '#7c3aed', bg: '#ede9fe', border: '#c4b5fd',
    label: 'Admin',
    perms: ['Create & delete users', 'Change user roles', 'View all users', 'Delete any booking', 'View all bookings'],
  },
  owner: {
    color: '#0369a1', bg: '#e0f2fe', border: '#7dd3fc',
    label: 'Owner',
    perms: ['Delete any booking', 'View bookings grouped by user', 'View usage summary', 'Create bookings', 'View all bookings'],
  },
  user: {
    color: '#15803d', bg: '#dcfce7', border: '#86efac',
    label: 'User',
    perms: ['Create bookings', 'View all bookings', 'Delete own bookings only'],
    cannot: ['Delete others\' bookings', 'Manage users', 'View grouped reports'],
  },
};

const initials = (name) =>
  name?.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2) ?? '?';

export default function UserSwitcher() {
  const { currentUser, selectUser, setShowUserSwitcher, directory, refreshDirectory } = useApp();
  const [loadingDir, setLoadingDir] = useState(false);
  const [hoveredRole, setHoveredRole] = useState(null);

  // Refresh the directory each time the switcher opens so newly created users appear
  useEffect(() => {
    setLoadingDir(true);
    refreshDirectory().finally(() => setLoadingDir(false));
  }, [refreshDirectory]);

  const roleOrder = { admin: 0, owner: 1, user: 2 };
  const sorted = [...directory].sort((a, b) => (roleOrder[a.role] ?? 9) - (roleOrder[b.role] ?? 9));

  const previewRole = hoveredRole || currentUser?.role;
  const meta = ROLE_META[previewRole];

  return (
    <div className="modal-overlay" onClick={() => currentUser && setShowUserSwitcher(false)}>
      <div
        className="modal"
        style={{ maxWidth: 580 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h3 style={{ marginBottom: 2 }}>👤 Select a User to Act As</h3>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0 }}>
              Simulates login — each user has a different role with different permissions
            </p>
          </div>
          {currentUser && (
            <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setShowUserSwitcher(false)}>✕</button>
          )}
        </div>

        <div className="modal-body" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, alignItems: 'start' }}>
          {/* Left: User List */}
          <div>
            <p style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em', color: 'var(--text-light)', marginBottom: 10 }}>
              {loadingDir ? 'Refreshing…' : `${sorted.length} user${sorted.length !== 1 ? 's' : ''} available`}
            </p>
            <div className="user-list">
              {sorted.map((u) => {
                const m = ROLE_META[u.role];
                const isActive = currentUser?.id === u.id;
                return (
                  <button
                    key={u.id}
                    className={`user-option ${isActive ? 'selected' : ''}`}
                    onClick={() => selectUser(u)}
                    onMouseEnter={() => setHoveredRole(u.role)}
                    onMouseLeave={() => setHoveredRole(null)}
                    style={isActive ? { borderColor: m?.color, background: m?.bg } : {}}
                  >
                    <div className="user-avatar" style={{ background: m?.color ?? '#94a3b8' }}>
                      {initials(u.name)}
                    </div>
                    <div className="user-option-info">
                      <strong>{u.name}</strong>
                      <small>
                        <span style={{
                          display: 'inline-block', padding: '1px 7px', borderRadius: 20,
                          background: m?.bg, color: m?.color, fontWeight: 700, fontSize: 10,
                          textTransform: 'capitalize', border: `1px solid ${m?.border}`,
                        }}>
                          {u.role}
                        </span>
                      </small>
                    </div>
                    {isActive && (
                      <span style={{ marginLeft: 'auto', color: m?.color, fontWeight: 700, fontSize: 12 }}>✓ Active</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Role Permissions Preview */}
          <div>
            {meta ? (
              <div style={{ background: meta.bg, border: `1px solid ${meta.border}`, borderRadius: 10, padding: 16 }}>
                <p style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.08em', color: meta.color, marginBottom: 4 }}>
                  Role Preview
                </p>
                <p style={{ fontSize: 18, fontWeight: 800, color: meta.color, marginBottom: 12 }}>{meta.label}</p>

                <p style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', color: meta.color, marginBottom: 6, opacity: .7 }}>
                  Can do
                </p>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 12 }}>
                  {meta.perms.map((p) => (
                    <li key={p} style={{ fontSize: 12, color: meta.color, display: 'flex', gap: 8 }}>
                      <span style={{ flexShrink: 0 }}>✓</span>{p}
                    </li>
                  ))}
                </ul>

                {meta.cannot && (
                  <>
                    <p style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', color: '#ef4444', marginBottom: 6, opacity: .8 }}>
                      Cannot do
                    </p>
                    <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {meta.cannot.map((p) => (
                        <li key={p} style={{ fontSize: 12, color: '#ef4444', display: 'flex', gap: 8, opacity: .8 }}>
                          <span style={{ flexShrink: 0 }}>✗</span>{p}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 120, color: 'var(--text-light)', fontSize: 12 }}>
                Hover a user to preview permissions
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
