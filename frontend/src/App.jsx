import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import UserSwitcher from './components/UserSwitcher';
import Toast from './components/Toast';
import BookingsPage from './pages/BookingsPage';
import GroupedBookingsPage from './pages/GroupedBookingsPage';
import SummaryPage from './pages/SummaryPage';
import UsersPage from './pages/UsersPage';

// Role config
const ROLE_META = {
  admin: { color: '#7c3aed', bg: '#ede9fe' },
  owner: { color: '#0369a1', bg: '#e0f2fe' },
  user:  { color: '#15803d', bg: '#dcfce7' },
};

// Access Denied screen
function AccessDenied({ page, role }) {
  const requires = page === 'users' ? 'admin' : 'owner or admin';
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', height: '100%', gap: 12, padding: 40,
    }}>
      <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--text)' }}>Access Denied</h2>
      <p style={{ fontSize: 14, color: 'var(--text-muted)', textAlign: 'center', maxWidth: 360 }}>
        The <strong style={{ textTransform: 'capitalize' }}>{page}</strong> page requires
        the <strong>{requires}</strong> role.
        You are currently signed in as <strong style={{ textTransform: 'capitalize' }}>{role}</strong>.
      </p>
      <div className="alert alert-warning" style={{ maxWidth: 380, margin: 0 }}>
         Switch to a user with the correct role using the sidebar.
      </div>
    </div>
  );
}

// Backend Offline Banner
function OfflineBanner() {
  const { backendError, refreshDirectory } = useApp();
  if (!backendError) return null;
  return (
    <div style={{
      background: '#fef2f2', color: '#991b1b', borderBottom: '1px solid #fecaca',
      padding: '10px 24px', display: 'flex', alignItems: 'center', gap: 12,
      fontSize: 13, fontWeight: 500,
    }}>
      <span>❌</span>
      <span>Cannot reach the backend API at <strong>http://localhost:3001</strong>. Make sure the server is running.</span>
      <button className="btn btn-secondary btn-sm" style={{ marginLeft: 'auto' }} onClick={refreshDirectory}>
        Retry
      </button>
    </div>
  );
}

// Main shell
function AppShell() {
  const { currentUser, showUserSwitcher, backendError, setShowUserSwitcher } = useApp();
  const [activePage, setActivePage] = useState('bookings');

  const role = currentUser?.role;
  const meta = ROLE_META[role];

  // Check if the requested page is allowed for this role
  const pageAllowed = () => {
    if (activePage === 'grouped' || activePage === 'summary') return role === 'owner' || role === 'admin';
    if (activePage === 'users') return role === 'admin';
    return true;
  };

  const renderPage = () => {
    if (!pageAllowed()) return <AccessDenied page={activePage} role={role} />;
    switch (activePage) {
      case 'bookings': return <BookingsPage />;
      case 'grouped':  return <GroupedBookingsPage />;
      case 'summary':  return <SummaryPage />;
      case 'users':    return <UsersPage />;
      default:         return <BookingsPage />;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <OfflineBanner />
      <div className="layout" style={{ flex: 1 }}>
        {currentUser && (
          <Sidebar activePage={activePage} setActivePage={setActivePage} />
        )}
        <main className="main">
          {currentUser ? (
            renderPage()
          ) : (
            /* ── No user selected: full-page prompt ── */
            <div style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              justifyContent: 'center', height: '100vh', gap: 16,
            }}>
              <h1 style={{ fontSize: 22, fontWeight: 700 }}>Meeting Room Booking System</h1>
              <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
                Select a user account to get started
              </p>
              <button className="btn btn-primary" style={{ padding: '10px 24px' }}
                onClick={() => setShowUserSwitcher(true)}>
                👤 Select User
              </button>
              {backendError && (
                <div className="alert alert-error" style={{ maxWidth: 400 }}>
                   Backend offline — make sure the API server is running on port 3001.
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {showUserSwitcher && <UserSwitcher />}
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}



