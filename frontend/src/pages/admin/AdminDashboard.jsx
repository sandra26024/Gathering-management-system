import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { adminApi, dashboardApi } from '../../api/services';

function StatCard({ icon, label, value, color, bg }) {
  return (
    <div className="card card-pad" style={{ textAlign: 'center' }}>
      <div style={{ width: 48, height: 48, borderRadius: 14, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, margin: '0 auto 10px' }}>{icon}</div>
      <div style={{ fontSize: 28, fontWeight: 800, color }}>{value}</div>
      <div style={{ fontSize: 12, color: 'var(--gray-400)', marginTop: 4 }}>{label}</div>
    </div>
  );
}

const ROLE_BADGE   = { ADMIN: 'badge-red', ORGANIZER: 'badge-green', VIEWER: 'badge-blue', VENDOR: 'badge-orange' };
const STATUS_BADGE = { ACTIVE: 'badge-green', LOCKED: 'badge-red', SUSPENDED: 'badge-orange', INACTIVE: 'badge-yellow' };

export default function AdminDashboard() {
  const { user } = useAuth();
  const [users, setUsers]     = useState([]);
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([adminApi.getUsers(), dashboardApi.getOverview()])
      .then(([uRes, oRes]) => { setUsers(uRes.data); setOverview(oRes.data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const kpis        = overview?.kpis ?? {};
  const activeUsers = users.filter(u => u.accountStatus === 'ACTIVE').length;
  const lockedUsers = users.filter(u => u.accountStatus === 'LOCKED').length;
  const adminCount  = users.filter(u => u.role === 'ADMIN').length;
  const orgCount    = users.filter(u => u.role === 'ORGANIZER').length;

  if (loading) return <div style={{ textAlign: 'center', padding: 40, color: 'var(--gray-400)' }}>Loading…</div>;

  return (
    <div>
      {/* Banner */}
      <div className="greeting-banner">
        <div>
          <div className="greeting-title">Muraho, {user?.name?.split(' ')[0]} 👋</div>
          <div className="greeting-sub">Admin Control Panel — Full system overview</div>
        </div>
        <div className="greeting-stats">
          <div className="greeting-stat"><div className="greeting-stat-value">{users.length}</div><div className="greeting-stat-label">Total Users</div></div>
          <div className="greeting-stat"><div className="greeting-stat-value">{kpis.totalEvents ?? 0}</div><div className="greeting-stat-label">Events</div></div>
          <div className="greeting-stat"><div className="greeting-stat-value">{kpis.totalParticipants ?? 0}</div><div className="greeting-stat-label">Attendees</div></div>
        </div>
      </div>

      {/* Stats grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
        <StatCard icon="👥" label="Total Users"     value={users.length}                                                   color="var(--purple)"  bg="var(--purple-light)" />
        <StatCard icon="✅" label="Active Users"    value={activeUsers}                                                    color="var(--green)"   bg="var(--green-light)" />
        <StatCard icon="🔒" label="Locked Accounts" value={lockedUsers}                                                   color="var(--red)"     bg="var(--red-light)" />
        <StatCard icon="📅" label="Total Events"    value={kpis.totalEvents ?? 0}                                         color="var(--blue)"    bg="var(--blue-light)" />
        <StatCard icon="💰" label="Total Budget"    value={`RF ${((kpis.totalBudgetAllocated ?? 0)/1000000).toFixed(1)}M`} color="var(--teal)"   bg="var(--teal-light)" />
        <StatCard icon="💸" label="Total Spent"     value={`RF ${((kpis.totalExpenses ?? 0)/1000000).toFixed(1)}M`}       color="var(--orange)"  bg="var(--orange-light)" />
        <StatCard icon="🛡️" label="Admins"          value={adminCount}                                                    color="var(--red)"     bg="var(--red-light)" />
        <StatCard icon="🗂️" label="Organizers"      value={orgCount}                                                      color="var(--green)"   bg="var(--green-light)" />
      </div>

      {/* Recent users */}
      <div className="card">
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--gray-100)', fontWeight: 700, fontSize: 15 }}>All Users</div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--gray-200)' }}>
              {['Name', 'Email', 'Role', 'Status', 'Joined'].map(h => (
                <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: 'var(--gray-400)', textTransform: 'uppercase' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.organizerId} style={{ borderBottom: '1px solid var(--gray-100)' }}>
                <td style={{ padding: '10px 16px', fontWeight: 600 }}>{u.name}</td>
                <td style={{ padding: '10px 16px', fontSize: 13, color: 'var(--gray-600)' }}>{u.email}</td>
                <td style={{ padding: '10px 16px' }}><span className={`badge ${ROLE_BADGE[u.role] ?? 'badge-blue'}`}>{u.role}</span></td>
                <td style={{ padding: '10px 16px' }}><span className={`badge ${STATUS_BADGE[u.accountStatus] ?? 'badge-yellow'}`}>{u.accountStatus}</span></td>
                <td style={{ padding: '10px 16px', fontSize: 12, color: 'var(--gray-400)' }}>{u.createdDate?.slice(0, 10)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
