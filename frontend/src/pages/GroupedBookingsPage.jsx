import React, { useState, useEffect } from 'react';
import { format, parseISO } from 'date-fns';
import { useApp } from '../context/AppContext';
import * as api from '../services/api';

const RefreshIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="23 4 23 10 17 10"/>
    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
  </svg>
);

export default function GroupedBookingsPage() {
  const { showToast } = useApp();
  const [grouped, setGrouped] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.getGroupedBookings();
      setGrouped(data);
    } catch (err) {
      showToast('error', err?.response?.data?.error || 'Failed to load grouped bookings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const duration = (s, e) => {
    const mins = Math.round((new Date(e) - new Date(s)) / 60000);
    if (mins < 60) return `${mins}m`;
    const h = Math.floor(mins / 60), m = mins % 60;
    return m ? `${h}h ${m}m` : `${h}h`;
  };

  return (
    <>
      <div className="topbar">
        <h2>👥 Bookings Grouped by User</h2>
        <button className="btn btn-secondary btn-sm" onClick={load}>
          <RefreshIcon /> Refresh
        </button>
      </div>

      <div className="page-content">
        {loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : grouped.length === 0 ? (
          <div className="empty" style={{ marginTop: 48 }}>No booking data available.</div>
        ) : (
          grouped.map((group) => (
            <div key={group.userId ?? '__deleted__'} className="grouped-section">
              <div className="grouped-header">
                <span className={`badge badge-${group.userRole}`}>{group.userRole ?? 'N/A'}</span>
                <span>{group.userName}</span>
                <span style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--text-muted)' }}>
                  {group.bookings.length} booking{group.bookings.length !== 1 ? 's' : ''}
                </span>
              </div>

              {group.bookings.length === 0 ? (
                <p style={{ fontSize: 12, color: 'var(--text-light)', paddingLeft: 14 }}>
                  No bookings for this user.
                </p>
              ) : (
                <div className="card">
                  <div className="table-wrapper">
                    <table>
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Start</th>
                          <th>End</th>
                          <th>Duration</th>
                          <th>Created</th>
                        </tr>
                      </thead>
                      <tbody>
                        {group.bookings.map((b) => (
                          <tr key={b.id}>
                            <td><strong>{format(parseISO(b.startTime), 'MMM d, yyyy')}</strong></td>
                            <td>{format(parseISO(b.startTime), 'h:mm a')}</td>
                            <td>{format(parseISO(b.endTime), 'h:mm a')}</td>
                            <td>
                              <span className="badge badge-info">{duration(b.startTime, b.endTime)}</span>
                            </td>
                            <td style={{ color: 'var(--text-muted)' }}>
                              {format(parseISO(b.createdAt), 'MMM d, h:mm a')}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </>
  );
}
