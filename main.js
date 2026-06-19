import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from '../../components/Shared.jsx';

const links = [
  { to: '/owner/dashboard', label: 'Dashboard', icon: '◧' },
  { to: '/owner/inventory/frames', label: 'Frames', icon: '◎' },
  { to: '/owner/inventory/lenses', label: 'Lenses', icon: '◐' },
  { to: '/owner/inventory/contact-lenses', label: 'Contact Lenses', icon: '○' },
  { to: '/owner/suppliers', label: 'Suppliers', icon: '▤' },
  { to: '/owner/users', label: 'Staff Accounts', icon: '◫' },
  { to: '/owner/reports', label: 'Reports', icon: '▦' },
  { to: '/owner/settings', label: 'Shop Settings', icon: '⚙' },
];

export default function OwnerLayout() {
  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <Sidebar links={links} brandSub="OWNER PORTAL" />
      <main style={{ flex: 1, overflowY: 'auto', padding: 32, background: 'var(--bg)' }}>
        <Outlet />
      </main>
    </div>
  );
}
