import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

export function Sidebar({ links, brandSub }) {
  const { user, logout, theme, toggleTheme } = useAuth();
  const navigate = useNavigate();

  return (
    <aside style={s.sidebar}>
      <div style={s.brand}>
        <LensMark size={28} />
        <div>
          <div style={s.shopName}>Al Farooq Optics</div>
          <div style={s.brandSub}>{brandSub}</div>
        </div>
      </div>

      <nav style={s.nav}>
        {links.map(link => (
          <NavLink
            key={link.to}
            to={link.to}
            style={({ isActive }) => ({ ...s.navItem, ...(isActive ? s.navItemActive : {}) })}
          >
            <span style={s.navIcon}>{link.icon}</span>
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div style={s.bottomBlock}>
        <button onClick={toggleTheme} style={s.themeBtn}>
          {theme === 'light' ? '🌙 Dark mode' : '☀️ Light mode'}
        </button>
        <div style={s.userRow}>
          <div style={s.avatar}>{(user?.full_name || '?').charAt(0).toUpperCase()}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={s.userName}>{user?.full_name}</div>
            <div style={s.userRole}>{user?.role === 'owner' ? 'Owner' : 'Worker'}</div>
          </div>
          <button onClick={() => { logout(); navigate('/login'); }} style={s.logoutBtn} title="Sign out">⏻</button>
        </div>
      </div>
    </aside>
  );
}

export function LensMark({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 46 46" fill="none">
      <circle cx="16" cy="23" r="12.5" stroke="var(--brass)" strokeWidth="2.5"/>
      <circle cx="30" cy="23" r="12.5" stroke="var(--brass)" strokeWidth="2.5"/>
      <line x1="27" y1="16" x2="32" y2="11" stroke="var(--brass)" strokeWidth="2.5" strokeLinecap="round"/>
      <line x1="5" y1="22" x2="1" y2="20" stroke="var(--brass)" strokeWidth="2.5" strokeLinecap="round"/>
    </svg>
  );
}

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, gap: 16, flexWrap: 'wrap' }}>
      <div>
        <h1 style={{ fontSize: 24, color: 'var(--ink)' }}>{title}</h1>
        {subtitle && <p style={{ color: 'var(--ink-soft)', marginTop: 4, fontSize: 13.5 }}>{subtitle}</p>}
      </div>
      {actions && <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>{actions}</div>}
    </div>
  );
}

export function Card({ children, style }) {
  return <div style={{ ...cardBase, ...style }}>{children}</div>;
}

export function Badge({ children, tone = 'neutral' }) {
  const tones = {
    neutral: { bg: 'var(--bg-sunken)', fg: 'var(--ink-soft)' },
    good: { bg: 'var(--teal-soft)', fg: 'var(--teal)' },
    bad: { bg: 'var(--danger-soft)', fg: 'var(--danger)' },
    warn: { bg: 'var(--amber-warn-soft)', fg: 'var(--amber-warn)' },
  };
  const t = tones[tone] || tones.neutral;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 9px',
      borderRadius: 999, background: t.bg, color: t.fg, fontSize: 12, fontWeight: 600
    }}>{children}</span>
  );
}

export function Button({ children, variant = 'primary', ...props }) {
  const variants = {
    primary: { background: 'var(--brass)', color: '#11151A', border: 'none' },
    secondary: { background: 'transparent', color: 'var(--ink)', border: '1px solid var(--border-strong)' },
    danger: { background: 'var(--danger)', color: '#fff', border: 'none' },
    ghost: { background: 'transparent', color: 'var(--ink-soft)', border: 'none' },
  };
  return (
    <button
      {...props}
      style={{
        ...variants[variant],
        padding: '9px 16px', borderRadius: 8, fontWeight: 600, fontSize: 13.5,
        display: 'inline-flex', alignItems: 'center', gap: 6,
        opacity: props.disabled ? 0.5 : 1,
        ...props.style
      }}
    >{children}</button>
  );
}

export function Input(props) {
  return <input {...props} style={{
    background: 'var(--bg-elevated)', border: '1px solid var(--border-strong)', borderRadius: 8,
    padding: '9px 12px', color: 'var(--ink)', fontSize: 13.5, outline: 'none', width: '100%',
    ...props.style
  }} />;
}

export function Select(props) {
  return <select {...props} style={{
    background: 'var(--bg-elevated)', border: '1px solid var(--border-strong)', borderRadius: 8,
    padding: '9px 12px', color: 'var(--ink)', fontSize: 13.5, outline: 'none', width: '100%',
    ...props.style
  }}>{props.children}</select>;
}

const cardBase = {
  background: 'var(--bg-elevated)',
  border: '1px solid var(--border)',
  borderRadius: 14,
  boxShadow: 'var(--shadow-card)',
  padding: 20
};

const s = {
  sidebar: {
    width: 240, background: 'var(--bg-elevated)', borderRight: '1px solid var(--border)',
    display: 'flex', flexDirection: 'column', height: '100vh', flexShrink: 0
  },
  brand: { display: 'flex', alignItems: 'center', gap: 10, padding: '22px 20px 18px', borderBottom: '1px solid var(--border)' },
  shopName: { fontFamily: 'var(--font-display)', fontSize: 15.5, fontWeight: 600, color: 'var(--ink)' },
  brandSub: { fontSize: 10.5, color: 'var(--brass)', letterSpacing: '0.08em', marginTop: 1, fontWeight: 600 },
  nav: { flex: 1, padding: '14px 12px', display: 'flex', flexDirection: 'column', gap: 2, overflowY: 'auto' },
  navItem: {
    display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', borderRadius: 8,
    color: 'var(--ink-soft)', fontSize: 13.5, fontWeight: 500
  },
  navItemActive: { background: 'var(--brass-soft)', color: 'var(--brass-dark)', fontWeight: 600 },
  navIcon: { fontSize: 15, width: 18, textAlign: 'center' },
  bottomBlock: { borderTop: '1px solid var(--border)', padding: '14px 16px' },
  themeBtn: {
    width: '100%', background: 'var(--bg-sunken)', border: 'none', borderRadius: 8,
    padding: '8px 10px', fontSize: 12.5, color: 'var(--ink-soft)', marginBottom: 12, textAlign: 'left'
  },
  userRow: { display: 'flex', alignItems: 'center', gap: 9 },
  avatar: {
    width: 32, height: 32, borderRadius: '50%', background: 'var(--brass)', color: '#11151A',
    display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13, flexShrink: 0
  },
  userName: { fontSize: 12.5, fontWeight: 600, color: 'var(--ink)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  userRole: { fontSize: 11, color: 'var(--ink-faint)' },
  logoutBtn: { background: 'none', border: 'none', color: 'var(--ink-faint)', fontSize: 16, padding: 4 }
};
