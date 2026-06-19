import React, { useEffect, useState } from 'react';
import { PageHeader, Card, Button, Input, Select, Badge } from '../../components/Shared.jsx';
import { useAuth } from '../../auth/AuthContext.jsx';

const empty = { id: null, username: '', password: '', full_name: '', role: 'worker' };

export default function UsersManagement() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');

  const load = () => window.api.listUsers().then(setUsers);
  useEffect(() => { load(); }, []);

  const save = async () => {
    setError('');
    try {
      if (form.id) {
        await window.api.updateUser(form.id, form, user);
      } else {
        await window.api.createUser(form, user);
      }
      setForm(null);
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  const toggle = async (id) => { await window.api.deactivateUser(id, user); load(); };

  return (
    <div>
      <PageHeader title="Staff Accounts" subtitle="Create and manage Worker logins"
        actions={<Button variant="primary" onClick={() => setForm(empty)}>+ Add Staff Account</Button>} />

      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead><tr><th>Name</th><th>Username</th><th>Role</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id}>
                <td style={{ fontWeight: 600 }}>{u.full_name}</td>
                <td className="mono">{u.username}</td>
                <td><Badge tone={u.role === 'owner' ? 'warn' : 'neutral'}>{u.role === 'owner' ? 'Owner' : 'Worker'}</Badge></td>
                <td><Badge tone={u.is_active ? 'good' : 'bad'}>{u.is_active ? 'Active' : 'Deactivated'}</Badge></td>
                <td>
                  <Button variant="ghost" onClick={() => setForm({ ...u, password: '' })}>Edit</Button>
                  {u.role !== 'owner' && (
                    <Button variant="ghost" onClick={() => toggle(u.id)} style={{ color: u.is_active ? 'var(--danger)' : 'var(--teal)' }}>
                      {u.is_active ? 'Deactivate' : 'Reactivate'}
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {form && (
        <div style={overlay}>
          <div style={modal}>
            <h3 style={{ marginBottom: 18 }}>{form.id ? 'Edit Account' : 'Add Staff Account'}</h3>
            <div style={{ display: 'grid', gap: 14 }}>
              <Field label="Full Name *"><Input value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} /></Field>
              <Field label="Username *"><Input value={form.username} disabled={!!form.id} onChange={e => setForm({ ...form, username: e.target.value })} /></Field>
              <Field label={form.id ? 'New Password (leave blank to keep current)' : 'Password *'}>
                <Input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
              </Field>
              {!form.id && (
                <Field label="Role">
                  <Select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                    <option value="worker">Worker</option>
                    <option value="owner">Owner</option>
                  </Select>
                </Field>
              )}
            </div>
            {error && <div style={{ color: 'var(--danger)', fontSize: 13, marginTop: 10 }}>{error}</div>}
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
              <Button variant="ghost" onClick={() => setForm(null)}>Cancel</Button>
              <Button variant="primary" onClick={save} disabled={!form.full_name || !form.username || (!form.id && !form.password)}>Save Account</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, children }) {
  return <div><label style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-soft)', display: 'block', marginBottom: 5 }}>{label}</label>{children}</div>;
}

const overlay = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 };
const modal = { background: 'var(--bg-elevated)', borderRadius: 14, padding: 28, width: 440, border: '1px solid var(--border)', boxShadow: 'var(--shadow-pop)' };
