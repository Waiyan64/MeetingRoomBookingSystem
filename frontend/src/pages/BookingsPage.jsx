import React, { useState } from "react";
import { format, parseISO, differenceInMinutes } from "date-fns";
import { useApp } from "../context/AppContext";
import * as api from "../services/api";

const TrashIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14H6L5 6" />
    <path d="M10 11v6M14 11v6" />
    <path d="M9 6V4h6v2" />
  </svg>
);
const PlusIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
  >
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);
const RefreshIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <polyline points="23 4 23 10 17 10" />
    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
  </svg>
);

//Role permission descriptions
const ROLE_INFO = {
  admin: {
    color: "#7c3aed",
    bg: "#ede9fe",
    border: "#c4b5fd",
    can: "Delete any booking",
    note: "As Admin you can delete any booking below.",
  },
  owner: {
    color: "#0369a1",
    bg: "#e0f2fe",
    border: "#7dd3fc",
    can: "Delete any booking",
    note: "As Owner you can delete any booking below.",
  },
  user: {
    color: "#15803d",
    bg: "#dcfce7",
    border: "#86efac",
    can: "Delete own bookings only",
    note: "As User you can only delete bookings you created. Others' bookings show no delete button.",
  },
};

//New Booking Form (Modal)
function BookingModal({ onClose, onCreated }) {
  const { showToast } = useApp();
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [errors, setErrors] = useState({}); // field-level errors
  const [apiError, setApiError] = useState("");
  const [conflictInfo, setConflictInfo] = useState(null);
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const errs = {};
    if (!startTime) errs.startTime = "Start time is required.";
    if (!endTime) errs.endTime = "End time is required.";
    if (startTime && endTime && new Date(startTime) >= new Date(endTime)) {
      errs.endTime = "End time must be after start time.";
    }
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");
    setConflictInfo(null);
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);
    try {
      await api.createBooking({
        startTime: new Date(startTime).toISOString(),
        endTime: new Date(endTime).toISOString(),
      });
      showToast("success", "Booking created successfully!");
      onCreated();
      onClose();
    } catch (err) {
      const data = err?.response?.data;
      if (data?.conflict) {
        setConflictInfo(data.conflict);
        setApiError(data.error);
      } else {
        setApiError(
          data?.error || "Failed to create booking. Please try again.",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>New Booking</h3>
          <button className="btn btn-ghost btn-icon btn-sm" onClick={onClose}>
            ✕
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {/* API-level error */}
            {apiError && (
              <div className="alert alert-error">
                <div>
                  <strong>{apiError}</strong>
                  {conflictInfo && (
                    <div style={{ marginTop: 6, fontSize: 12 }}>
                      <strong>Conflicting booking:</strong>
                      <br />
                      {format(
                        parseISO(conflictInfo.startTime),
                        "PPP · h:mm a",
                      )}{" "}
                      → {format(parseISO(conflictInfo.endTime), "h:mm a")}
                    </div>
                  )}
                </div>
              </div>
            )}

            <div
              style={{
                background: "#f8fafc",
                border: "1px solid var(--border)",
                borderRadius: 6,
                padding: "8px 12px",
                marginBottom: 14,
                fontSize: 12,
                color: "var(--text-muted)",
              }}
            >
              Times are in your local timezone. Back-to-back bookings are
              allowed (an end time can equal the next booking's start time).
            </div>

            <div className="form-group">
              <label>
                Start Time <span style={{ color: "#ef4444" }}>*</span>
              </label>
              <input
                type="datetime-local"
                className="form-control"
                style={
                  errors.startTime
                    ? {
                        borderColor: "#ef4444",
                        boxShadow: "0 0 0 3px rgba(239,68,68,.1)",
                      }
                    : {}
                }
                value={startTime}
                onChange={(e) => {
                  setStartTime(e.target.value);
                  setErrors((p) => ({ ...p, startTime: "" }));
                }}
              />
              {errors.startTime && (
                <p style={{ color: "#ef4444", fontSize: 12, marginTop: 4 }}>
                  ⛔ {errors.startTime}
                </p>
              )}
            </div>

            <div className="form-group">
              <label>
                End Time <span style={{ color: "#ef4444" }}>*</span>
              </label>
              <input
                type="datetime-local"
                className="form-control"
                style={
                  errors.endTime
                    ? {
                        borderColor: "#ef4444",
                        boxShadow: "0 0 0 3px rgba(239,68,68,.1)",
                      }
                    : {}
                }
                value={endTime}
                onChange={(e) => {
                  setEndTime(e.target.value);
                  setErrors((p) => ({ ...p, endTime: "" }));
                }}
              />
              {errors.endTime && (
                <p style={{ color: "#ef4444", fontSize: 12, marginTop: 4 }}>
                   {errors.endTime}
                </p>
              )}
            </div>
          </div>
          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span
                    className="spinner"
                    style={{ width: 12, height: 12, borderWidth: 2 }}
                  />{" "}
                  Booking…
                </>
              ) : (
                <>
                  <PlusIcon /> Create Booking
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

//Confirm Delete Modal
function ConfirmModal({ booking, onClose, onConfirmed }) {
  const { showToast } = useApp();
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  const handleDelete = async () => {
    setLoading(true);
    setApiError("");
    try {
      await api.deleteBooking(booking.id);
      showToast("success", "Booking deleted successfully.");
      onConfirmed();
      onClose();
    } catch (err) {
      // Show error inline AND keep dialog open so the user sees it
      setApiError(err?.response?.data?.error || "Failed to delete booking.");
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>🗑️ Delete Booking</h3>
          <button className="btn btn-ghost btn-icon btn-sm" onClick={onClose}>
            ✕
          </button>
        </div>
        <div className="modal-body">
          {apiError && <div className="alert alert-error">⛔ {apiError}</div>}
          <p className="confirm-text">
            Are you sure you want to delete this booking?
          </p>
          <div
            style={{
              background: "var(--bg)",
              border: "1px solid var(--border)",
              borderRadius: 6,
              padding: "10px 14px",
              marginTop: 10,
            }}
          >
            <p style={{ fontWeight: 600, fontSize: 13 }}>
              {format(parseISO(booking.startTime), "EEEE, MMM d, yyyy")}
            </p>
            <p
              style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 2 }}
            >
              {format(parseISO(booking.startTime), "h:mm a")} →{" "}
              {format(parseISO(booking.endTime), "h:mm a")}
            </p>
            <p
              style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}
            >
              Booked by: <strong>{booking.userName}</strong>
            </p>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn btn-danger"
            onClick={handleDelete}
            disabled={loading}
          >
            {loading ? "Deleting…" : "🗑️ Confirm Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}

//Main Bookings Page
export default function BookingsPage() {
  const { bookings, currentUser, refreshBookings } = useApp();
  const [showCreate, setShowCreate] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const role = currentUser?.role;
  const roleInfo = ROLE_INFO[role] ?? {};

  const canDelete = (booking) => {
    if (!currentUser) return false;
    if (role === "admin" || role === "owner") return true;
    return booking.userId === currentUser.id;
  };

  const duration = (s, e) => {
    const mins = differenceInMinutes(parseISO(e), parseISO(s));
    if (mins < 60) return `${mins}m`;
    const h = Math.floor(mins / 60),
      m = mins % 60;
    return m ? `${h}h ${m}m` : `${h}h`;
  };

  return (
    <>
      <div className="topbar">
        <h2> All Bookings</h2>
        <div className="topbar-actions">
          <button
            className="btn btn-secondary btn-sm"
            onClick={refreshBookings}
          >
            <RefreshIcon /> Refresh
          </button>
          <button
            className="btn btn-primary"
            onClick={() => setShowCreate(true)}
          >
            <PlusIcon /> New Booking
          </button>
        </div>
      </div>

      <div className="page-content">
        {/* Stats row */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Total Bookings</div>
            <div className="stat-value">{bookings.length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">My Bookings</div>
            <div className="stat-value">
              {bookings.filter((b) => b.userId === currentUser?.id).length}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Today's Bookings</div>
            <div className="stat-value">
              {
                bookings.filter((b) => {
                  const d = parseISO(b.startTime);
                  return d.toDateString() === new Date().toDateString();
                }).length
              }
            </div>
          </div>
        </div>

        {/*Permissions panel*/}
        {roleInfo.note && (
          <div
            style={{
              background: roleInfo.bg,
              border: `1px solid ${roleInfo.border}`,
              borderRadius: 8,
              padding: "10px 16px",
              marginBottom: 16,
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            <div>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: roleInfo.color,
                  textTransform: "uppercase",
                  letterSpacing: ".05em",
                }}
              >
                {role} — {roleInfo.can}
              </span>
              <p style={{ fontSize: 12, color: roleInfo.color, margin: 0 }}>
                {roleInfo.note}
              </p>
            </div>
          </div>
        )}

        {/*Bookings table*/}
        <div className="card">
          <div className="card-header">
            <h3>Bookings Timeline</h3>
            <span className="badge badge-info">{bookings.length} total</span>
          </div>
          <div className="card-body">
            {bookings.length === 0 ? (
              <div className="empty">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                <p>No bookings yet. Create the first one!</p>
              </div>
            ) : (
              <div className="booking-timeline">
                {bookings.map((b) => {
                  const isMe = b.userId === currentUser?.id;
                  const deletable = canDelete(b);
                  return (
                    <div
                      key={b.id}
                      className={`timeline-item ${isMe ? "mine" : "others"}`}
                    >
                      <div className="timeline-time">
                        <div
                          style={{
                            fontWeight: 700,
                            color: "var(--text)",
                            marginBottom: 2,
                          }}
                        >
                          {format(parseISO(b.startTime), "MMM d")}
                        </div>
                        <div>{format(parseISO(b.startTime), "h:mm a")}</div>
                        <div style={{ color: "var(--text-light)" }}>
                          → {format(parseISO(b.endTime), "h:mm a")}
                        </div>
                        <div
                          style={{
                            marginTop: 2,
                            fontSize: 10,
                            color: "var(--primary)",
                            fontWeight: 600,
                          }}
                        >
                          {duration(b.startTime, b.endTime)}
                        </div>
                      </div>
                      <div className="timeline-body">
                        <strong>
                          {b.userName}{" "}
                          {isMe && (
                            <span
                              style={{
                                color: "var(--success)",
                                fontSize: 11,
                                fontWeight: 600,
                              }}
                            >
                              (you)
                            </span>
                          )}
                        </strong>
                        <small>
                          <span
                            className={`badge badge-${b.userRole}`}
                            style={{ marginRight: 6 }}
                          >
                            {b.userRole}
                          </span>
                          Created{" "}
                          {format(parseISO(b.createdAt), "MMM d, h:mm a")}
                        </small>
                      </div>
                      <div className="timeline-actions">
                        {deletable ? (
                          <button
                            className="btn btn-danger btn-sm btn-icon"
                            title="Delete booking"
                            onClick={() => setDeleteTarget(b)}
                          >
                            <TrashIcon />
                          </button>
                        ) : (
                          /* Show a locked icon to make it clear the action is restricted */
                          <span
                            title="You can only delete your own bookings"
                            style={{
                              padding: "6px 8px",
                              fontSize: 14,
                              opacity: 0.35,
                              cursor: "not-allowed",
                            }}
                          >
                            🔒
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {showCreate && (
        <BookingModal
          onClose={() => setShowCreate(false)}
          onCreated={refreshBookings}
        />
      )}
      {deleteTarget && (
        <ConfirmModal
          booking={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onConfirmed={refreshBookings}
        />
      )}
    </>
  );
}
