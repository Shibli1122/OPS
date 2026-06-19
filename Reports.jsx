import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from '../../components/Shared.jsx';

const links = [
  { to: '/worker/pos', label: 'New Sale (POS)', icon: '◧' },
  { to: '/worker/stock-check', label: 'Stock Check', icon: '◎' },
  { to: '/worker/history', label: 'Sale History', icon: '▤' },
];

export default function WorkerLayout() {
  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <Sidebar links={links} brandSub="WORKER PORTAL" />
      <main style={{ flex: 1, overflowY: 'auto', padding: 32, background: 'var(--bg)' }}>
        <Outlet />
      </main>
    </div>
  );
}
