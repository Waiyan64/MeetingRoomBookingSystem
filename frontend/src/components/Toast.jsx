import React from 'react';
import { useApp } from '../context/AppContext';

export default function Toast() {
  const { toast } = useApp();
  if (!toast) return null;

  const icons = {
    error:   '❌',
    success: '✅',
    warning: '⚠️',
    info:    'ℹ️',
  };

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 24,
        right: 24,
        zIndex: 200,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        maxWidth: 380,
      }}
    >
      <div className={`alert alert-${toast.type}`} style={{ boxShadow: 'var(--shadow-lg)', margin: 0 }}>
        <span>{icons[toast.type] ?? 'ℹ️'}</span>
        <span>{toast.message}</span>
      </div>
    </div>
  );
}
