import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as api from '../services/api';

const AppContext = createContext(null);

// Fallback seed
const SEED_USERS = [
  { id: 'user-admin-1', name: 'Alice Admin', role: 'admin' },
  { id: 'user-owner-1', name: 'Bob Owner',   role: 'owner' },
  { id: 'user-user-1',  name: 'Carol User',  role: 'user'  },
  { id: 'user-user-2',  name: 'Dave User',   role: 'user'  },
];

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser]           = useState(null);
  const [directory, setDirectory]               = useState(SEED_USERS); // all users (for switcher)
  const [users, setUsers]                       = useState([]);          // admin full list
  const [bookings, setBookings]                 = useState([]);
  const [loading, setLoading]                   = useState(false);
  const [backendError, setBackendError]         = useState(false);
  const [toast, setToast]                       = useState(null);
  const [showUserSwitcher, setShowUserSwitcher] = useState(false);

  // helpers
  const showToast = useCallback((type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 5000);
  }, []);

  //fetch all users (public endpoint, no auth needed)
  const refreshDirectory = useCallback(async () => {
    try {
      const data = await api.getUserDirectory();
      setDirectory(data);
      setBackendError(false);
      // Keep currentUser's role in sync (e.g. admin changed users' role)
      setCurrentUser((prev) => {
        if (!prev) return prev;
        const updated = data.find((u) => u.id === prev.id);
        if (updated && updated.role !== prev.role) {
          localStorage.setItem('currentUserId', updated.id);
          return updated;
        }
        return prev;
      });
    } catch (err) {
      setBackendError(true);
    }
  }, []);

  // Fetch directory on mount — no auth required
  useEffect(() => { refreshDirectory(); }, [refreshDirectory]);

  // Restore last selected user from localStorage once directory is loaded
  useEffect(() => {
    const savedId = localStorage.getItem('currentUserId');
    if (savedId) {
      const found = directory.find((u) => u.id === savedId);
      if (found) {
        setCurrentUser(found);
      } else if (directory.length > 0 && directory !== SEED_USERS) {
        // Saved user was deleted — clear and prompt selection
        localStorage.removeItem('currentUserId');
        setShowUserSwitcher(true);
      }
    } else if (!showUserSwitcher) {
      setShowUserSwitcher(true);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [directory]);

  //Select user (simulated login)
  const selectUser = useCallback((user) => {
    setCurrentUser(user);
    localStorage.setItem('currentUserId', user.id);
    setShowUserSwitcher(false);
  }, []);

  //Admin: full user list (id, name, role, createdAt)
  const refreshUsers = useCallback(async () => {
    if (!currentUser || currentUser.role !== 'admin') return;
    try {
      const data = await api.getUsers();
      setUsers(data);
      // Sync directory too so switcher sees new users
      setDirectory(data.map(({ id, name, role }) => ({ id, name, role })));
    } catch {/* non-admin: ignore */}
  }, [currentUser]);

  //Bookings
  const refreshBookings = useCallback(async () => {
    if (!currentUser) return;
    try {
      const data = await api.getBookings();
      setBookings(data);
    } catch (err) {
      showToast('error', err?.response?.data?.error || 'Failed to load bookings.');
    }
  }, [currentUser, showToast]);

  useEffect(() => {
    if (currentUser) {
      refreshBookings();
      if (currentUser.role === 'admin') refreshUsers();
    }
  }, [currentUser, refreshBookings, refreshUsers]);

  const value = {
    currentUser,
    directory,      // all users — for UserSwitcher (any role)
    users, setUsers, // full list — for admin UsersPage
    bookings, setBookings,
    loading, setLoading,
    backendError,
    toast,
    showToast,
    showUserSwitcher, setShowUserSwitcher,
    selectUser,
    refreshDirectory,
    refreshUsers,
    refreshBookings,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
