import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import * as api from '../services/api';

const RefreshIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="23 4 23 10 17 10"/>
    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
  </svg>
);

// Simple horizontal bar component
function Bar({ value, max, color = 'var(--primary)' }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div style={{ background: 'var(--border)', borderRadius: 4, height: 8, width: '100%' }}>
      <div
        style={{
          background: color,
          width: `${pct}%`,
          height: '100%',
          borderRadius: 4,
          transition: 'width .4s ease',
          minWidth: value > 0 ? 4 : 0,
        }}
      />
    </div>
  );
}

export default function SummaryPage() {
  const { showToast } = useApp();
  const [summary, setSummary] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.getBookingSummary();
      setSummary(data);
    } catch (err) {
      showToast('error', err?.response?.data?.error || 'Failed to load summary.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const totalBookings = summary.reduce((s, u) => s + u.totalBookings, 0);
  const totalHours    = summary.reduce((s, u) => s + u.totalHours,    0);
  const maxBookings   = Math.max(...summary.map((u) => u.totalBookings), 1);
  const maxHours      = Math.max(...summary.map((u) => u.totalHours),    1);

  const roleColors = { admin: '#7c3aed', owner: '#0891b2', user: '#16a34a' };

  return (
    <>
      <div className="topbar">
        <h2>Usage Summary</h2>
        <button className="btn btn-secondary btn-sm" onClick={load}>
          <RefreshIcon /> Refresh
        </button>
      </div>

      <div className="page-content">
        {/* Top stats */}
        <div className="stats-grid" style={{ marginBottom: 24 }}>
          <div className="stat-card">
            <div className="stat-label">Total Bookings</div>
            <div className="stat-value">{totalBookings}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Hours Booked</div>
            <div className="stat-value">{totalHours.toFixed(1)}<span style={{ fontSize: 16, fontWeight: 400 }}>h</span></div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Users with Bookings</div>
            <div className="stat-value">{summary.filter((u) => u.totalBookings > 0).length}</div>
          </div>
        </div>

        {loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : (
          <div className="card">
            <div className="card-header">
              <h3>Bookings per User</h3>
            </div>
            <div className="card-body">
              {summary.length === 0 ? (
                <div className="empty">No data yet.</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  {[...summary]
                    .sort((a, b) => b.totalBookings - a.totalBookings)
                    .map((u) => (
                    <div key={u.userId ?? u.userName}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div
                            style={{
                              width: 32, height: 32, borderRadius: '50%',
                              background: roleColors[u.userRole] ?? '#94a3b8',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              color: '#fff', fontSize: 11, fontWeight: 700,
                            }}
                          >
                            {u.userName.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <strong style={{ fontSize: 13 }}>{u.userName}</strong>
                            <div>
                              <span className={`badge badge-${u.userRole}`} style={{ fontSize: 10 }}>
                                {u.userRole ?? 'N/A'}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: 15, fontWeight: 700 }}>{u.totalBookings}</div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                            {u.totalHours.toFixed(1)}h booked
                          </div>
                        </div>
                      </div>
                      <Bar value={u.totalBookings} max={maxBookings} color={roleColors[u.userRole] ?? 'var(--primary)'} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
