import React, { useState } from 'react';
import { format, parseISO } from 'date-fns';
import { useApp } from '../context/AppContext';
import * as api from '../services/api';

const TrashIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/>
    <path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/>
  </svg>
);
const PlusIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);
const EditIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>
);
const RefreshIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="23 4 23 10 17 10"/>
    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
  </svg>
);

// Create User Modal
function CreateUserModal({ onClose, onCreated }) {
  const { showToast } = useApp();
  const [name, setName]   = useState('');
  const [role, setRole]   = useState('user');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.createUser({ name, role });
      showToast('success', `User "${name}" created with role "${role}".`);
      onCreated();
      onClose();
    } catch (err) {
      setError(err?.response?.data?.error || 'Failed to create user.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3> Create New User</h3>
          <button className="btn btn-ghost btn-icon btn-sm" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="alert alert-error">{error}</div>}
            <div className="form-group">
              <label>Full Name</label>
              <input className="form-control" placeholder="e.g. Jane Smith" value={name}
                onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Role</label>
              <select className="form-control" value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="user">User</option>
                <option value="owner">Owner</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating…' : 'Create User'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Change Role Modal
function ChangeRoleModal({ user, onClose, onSaved }) {
  const { showToast, currentUser } = useApp();
  const [role, setRole]     = useState(user.role);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const handleSave = async () => {
    setLoading(true);
    setApiError('');
    try {
      await api.updateUserRole(user.id, role);
      showToast('success', `Role updated to "${role}" for ${user.name}.`);
      onSaved();
      onClose();
    } catch (err) {
      setApiError(err?.response?.data?.error || 'Failed to update role.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3> Change Role — {user.name}</h3>
          <button className="btn btn-ghost btn-icon btn-sm" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          {apiError && <div className="alert alert-error">⛔ {apiError}</div>}
          <div className="form-group">
            <label>New Role</label>
            <select className="form-control" value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="user">User</option>
              <option value="owner">Owner</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={loading || role === user.role}>
            {loading ? 'Saving…' : 'Save Role'}
          </button>
        </div>
      </div>
    </div>
  );
}

// Delete User Confirm Modal
function DeleteUserModal({ user, onClose, onDeleted }) {
  const { showToast } = useApp();
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    setLoading(true);
    try {
      const res = await api.deleteUser(user.id);
      showToast('success', res.message || `User "${user.name}" deleted.`);
      onDeleted();
      onClose();
    } catch (err) {
      showToast('error', err?.response?.data?.error || 'Failed to delete user.');
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Delete User</h3>
          <button className="btn btn-ghost btn-icon btn-sm" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="alert alert-warning" style={{ marginBottom: 12 }}>
            This will also permanently delete all bookings created by this user.
          </div>
          <p className="confirm-text">Delete user <strong>{user.name}</strong>?</p>
          <p className="confirm-sub">Role: {user.role} &nbsp;·&nbsp; ID: {user.id}</p>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-danger" onClick={handleDelete} disabled={loading}>
            {loading ? 'Deleting…' : 'Delete User'}
          </button>
        </div>
      </div>
    </div>
  );
}

// Main Users Management Page
export default function UsersPage() {
  const { users, currentUser, refreshUsers, refreshDirectory } = useApp();

  const handleRefreshAll = async () => {
    await refreshUsers();
    await refreshDirectory();
  };
  const [showCreate, setShowCreate]         = useState(false);
  const [roleTarget, setRoleTarget]         = useState(null);
  const [deleteTarget, setDeleteTarget]     = useState(null);

  return (
    <>
      <div className="topbar">
        <h2> Manage Users</h2>
        <div className="topbar-actions">
          <button className="btn btn-secondary btn-sm" onClick={handleRefreshAll}>
            <RefreshIcon /> Refresh
          </button>
          <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
            <PlusIcon /> New User
          </button>
        </div>
      </div>

      <div className="page-content">
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Total Users</div>
            <div className="stat-value">{users.length}</div>
          </div>
          {['admin', 'owner', 'user'].map((r) => (
            <div className="stat-card" key={r}>
              <div className="stat-label">{r.charAt(0).toUpperCase() + r.slice(1)}s</div>
              <div className="stat-value">{users.filter((u) => u.role === r).length}</div>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="card-header">
            <h3>All Users</h3>
            <span className="badge badge-info">{users.length} users</span>
          </div>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role</th>
                  <th>ID</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <strong>{u.name}</strong>
                      {u.id === currentUser?.id && (
                        <span style={{ marginLeft: 6, fontSize: 10, color: 'var(--primary)', fontWeight: 600 }}>
                          (you)
                        </span>
                      )}
                    </td>
                    <td>
                      <span className={`badge badge-${u.role}`}>{u.role}</span>
                    </td>
                    <td style={{ fontFamily: 'monospace', fontSize: 11, color: 'var(--text-muted)' }}>
                      {u.id}
                    </td>
                    <td style={{ color: 'var(--text-muted)' }}>
                      {u.createdAt ? format(parseISO(u.createdAt), 'MMM d, yyyy') : '—'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => setRoleTarget(u)}
                          title="Change role"
                        >
                          <EditIcon /> Role
                        </button>
                        {u.id !== currentUser?.id && (
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => setDeleteTarget(u)}
                            title="Delete user"
                          >
                            <TrashIcon />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showCreate && (
        <CreateUserModal
          onClose={() => setShowCreate(false)}
          onCreated={() => { refreshUsers(); refreshDirectory(); }}
        />
      )}
      {roleTarget && (
        <ChangeRoleModal
          user={roleTarget}
          onClose={() => setRoleTarget(null)}
          onSaved={() => { refreshUsers(); refreshDirectory(); }}
        />
      )}
      {deleteTarget && (
        <DeleteUserModal
          user={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onDeleted={() => { refreshUsers(); refreshDirectory(); }}
        />
      )}
    </>
  );
}
