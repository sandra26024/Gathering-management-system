import { useEffect, useState } from 'react';
import { adminApi } from '../../api/services';
import { useAuth } from '../../context/AuthContext';

const ROLES    = ['ORGANIZER', 'ADMIN', 'VIEWER', 'VENDOR'];
const STATUSES = ['ACTIVE', 'LOCKED', 'SUSPENDED', 'INACTIVE'];
const ROLE_BADGE   = { ADMIN: 'badge-red', ORGANIZER: 'badge-green', VIEWER: 'badge-blue', VENDOR: 'badge-orange' };
const STATUS_BADGE = { ACTIVE: 'badge-green', LOCKED: 'badge-red', SUSPENDED: 'badge-orange', INACTIVE: 'badge-yellow' };

export default function AdminUsers() {
  const { user: me } = useAuth();
  const [users, setUsers]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');

  const load = () => adminApi.getUsers().then(r => setUsers(r.data)).catch(() => {}).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const handleRole = async (id, role) => {
    await adminApi.updateRole(id, role);
    setUsers(us => us.map(u => u.organizerId === id ? { ...u, role } : u));
  };

  const handleStatus = async (id, status) => {
    await adminApi.updateStatus(id, status);
    setUsers(us => us.map(u => u.organizerId === id ? { ...u, accountStatus: status } : u));
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user permanently?')) return;
    await adminApi.deleteUser(id);
    setUsers(us => us.filter(u => u.organizerId !== id));
  };

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="section-header">
        <span className="section-title">User Management</span>
        <input
          className="form-input"
          style={{ width: 260 }}
          placeholder="Search by name or email…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Summary pills */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
        {[
          { label: 'Total', value: users.length, color: 'var(--purple)', bg: 'var(--purple-light)' },
          { label: 'Active', value: users.filter(u => u.accountStatus === 'ACTIVE').length, color: 'var(--green)', bg: 'var(--green-light)' },
          { label: 'Locked', value: users.filter(u => u.accountStatus === 'LOCKED').length, color: 'var(--red)', bg: 'var(--red-light)' },
          { label: 'Admins', value: users.filter(u => u.role === 'ADMIN').length, color: 'var(--red)', bg: 'var(--red-light)' },
          { label: 'Organizers', value: users.filter(u => u.role === 'ORGANIZER').length, color: 'var(--green)', bg: 'var(--green-light)' },
        ].map(s => (
          <div key={s.label} style={{ background: s.bg, color: s.color, padding: '6px 16px', borderRadius: 99, fontSize: 13, fontWeight: 700 }}>
            {s.label}: {s.value}
          </div>
        ))}
      </div>

      {loading ? <div style={{ textAlign: 'center', padding: 40, color: 'var(--gray-400)' }}>Loading…</div> : (
        <div className="card">
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--gray-200)' }}>
                {['Name', 'Email', 'Phone', 'Role', 'Status', 'Failed Attempts', 'Joined', 'Actions'].map(h => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: 'var(--gray-400)', textTransform: 'uppercase' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: 40, color: 'var(--gray-400)' }}>No users found.</td></tr>
              )}
              {filtered.map(u => (
                <tr key={u.organizerId} style={{ borderBottom: '1px solid var(--gray-100)', background: u.accountStatus === 'LOCKED' ? 'var(--red-light)' : 'transparent' }}>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ fontWeight: 600 }}>{u.name}</div>
                    {u.organizerId === me?.organizerId && <div style={{ fontSize: 10, color: 'var(--purple)', fontWeight: 700 }}>YOU</div>}
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--gray-600)' }}>{u.email}</td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--gray-600)' }}>{u.phone || '—'}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <select
                      value={u.role}
                      onChange={e => handleRole(u.organizerId, e.target.value)}
                      disabled={u.organizerId === me?.organizerId}
                      style={{ fontSize: 12, padding: '3px 6px', borderRadius: 6, border: '1px solid var(--gray-200)' }}
                    >
                      {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <select
                      value={u.accountStatus}
                      onChange={e => handleStatus(u.organizerId, e.target.value)}
                      disabled={u.organizerId === me?.organizerId}
                      style={{ fontSize: 12, padding: '3px 6px', borderRadius: 6, border: '1px solid var(--gray-200)' }}
                    >
                      {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                    <span style={{ fontWeight: 700, color: u.failedAttempts >= 3 ? 'var(--red)' : 'var(--gray-600)' }}>{u.failedAttempts}</span>
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: 'var(--gray-400)' }}>{u.createdDate?.slice(0, 10)}</td>
                  <td style={{ padding: '12px 16px' }}>
                    {u.organizerId !== me?.organizerId && (
                      <button className="btn" style={{ fontSize: 11, color: 'var(--red)', padding: '4px 8px' }} onClick={() => handleDelete(u.organizerId)}>
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
