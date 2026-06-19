import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    const result = await login(username.trim(), password);
    setBusy(false);
    if (result.success) {
      navigate(result.user.role === 'owner' ? '/owner/dashboard' : '/worker/pos');
    } else {
      setError(result.message);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.gridOverlay} />
      <div style={styles.card}>
        <div style={styles.brandRow}>
          <LensMark />
          <div>
            <div style={styles.eyebrow}>OPTICAL SHOP &middot; INVENTORY &amp; POS</div>
            <h1 style={styles.title}>Al Farooq Optics</h1>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <label style={styles.label}>Username</label>
          <input
            autoFocus
            style={styles.input}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="owner or worker username"
          />

          <label style={styles.label}>Password</label>
          <input
            type="password"
            style={styles.input}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />

          {error && <div style={styles.error}>{error}</div>}

          <button type="submit" disabled={busy} style={styles.button}>
            {busy ? 'Checking prescription…' : 'Sign In'}
          </button>
        </form>

        <div style={styles.footnote}>
          First time? Default owner login is <span className="mono">owner / admin123</span> — change it immediately under Settings.
        </div>
      </div>
    </div>
  );
}

function LensMark() {
  return (
    <svg width="46" height="46" viewBox="0 0 46 46" fill="none">
      <circle cx="16" cy="23" r="12.5" stroke="#B8854A" strokeWidth="2.5"/>
      <circle cx="30" cy="23" r="12.5" stroke="#B8854A" strokeWidth="2.5"/>
      <line x1="27" y1="16" x2="32" y2="11" stroke="#B8854A" strokeWidth="2.5" strokeLinecap="round"/>
      <line x1="5" y1="22" x2="1" y2="20" stroke="#B8854A" strokeWidth="2.5" strokeLinecap="round"/>
    </svg>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#11151A',
    position: 'relative',
    overflow: 'hidden',
    fontFamily: "'Inter', sans-serif"
  },
  gridOverlay: {
    position: 'absolute', inset: 0,
    backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(216,163,95,0.12) 1px, transparent 0)',
    backgroundSize: '28px 28px',
    pointerEvents: 'none'
  },
  card: {
    position: 'relative',
    width: 420,
    background: '#181D24',
    border: '1px solid #262C34',
    borderRadius: 16,
    padding: '36px 36px 28px',
    boxShadow: '0 20px 60px rgba(0,0,0,0.5)'
  },
  brandRow: { display: 'flex', alignItems: 'center', gap: 14, marginBottom: 30 },
  eyebrow: { fontSize: 10.5, letterSpacing: '0.12em', color: '#D9A35F', fontWeight: 600, marginBottom: 4 },
  title: { fontFamily: "'Fraunces', Georgia, serif", fontSize: 26, color: '#ECEAE4', margin: 0, fontWeight: 600 },
  form: { display: 'flex', flexDirection: 'column', gap: 6 },
  label: { fontSize: 12, color: '#A8AFB9', marginTop: 12, marginBottom: 2, fontWeight: 500 },
  input: {
    background: '#11151A', border: '1px solid #343C46', borderRadius: 8,
    padding: '11px 13px', color: '#ECEAE4', fontSize: 14.5, outline: 'none'
  },
  button: {
    marginTop: 22, background: '#D9A35F', color: '#11151A', border: 'none',
    borderRadius: 8, padding: '12px 16px', fontWeight: 600, fontSize: 14.5,
    transition: 'opacity 0.15s'
  },
  error: {
    marginTop: 10, background: '#3A1F1B', color: '#E0786A', borderRadius: 8,
    padding: '9px 12px', fontSize: 13
  },
  footnote: { marginTop: 22, fontSize: 11.5, color: '#6E7682', lineHeight: 1.5, textAlign: 'center' }
};
