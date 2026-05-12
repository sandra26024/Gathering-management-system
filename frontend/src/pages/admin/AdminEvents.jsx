import { useEffect, useState } from 'react';
import { eventsApi } from '../../api/services';

const STATUS_BADGE = { PLANNING: 'badge-blue', ACTIVE: 'badge-green', COMPLETED: 'badge-orange', CANCELLED: 'badge-red' };

export default function AdminEvents() {
  const [events, setEvents]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const [filter, setFilter]   = useState('ALL');

  useEffect(() => {
    eventsApi.getAll({ size: 200 })
      .then(r => setEvents(r.data.content ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = events.filter(e => {
    const matchSearch = e.eventName.toLowerCase().includes(search.toLowerCase()) || (e.venue ?? '').toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'ALL' || e.status === filter;
    return matchSearch && matchFilter;
  });

  const totalBudget = events.reduce((s, e) => s + Number(e.budgetAllocated ?? 0), 0);
  const totalSpent  = events.reduce((s, e) => s + Number(e.currentExpenses ?? 0), 0);

  return (
    <div>
      <div className="section-header">
        <span className="section-title">All Events</span>
        <div style={{ display: 'flex', gap: 10 }}>
          <input className="form-input" style={{ width: 220 }} placeholder="Search events…" value={search} onChange={e => setSearch(e.target.value)} />
          <select className="form-input" style={{ width: 140 }} value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="ALL">All Statuses</option>
            <option value="PLANNING">Planning</option>
            <option value="ACTIVE">Active</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 20 }}>
        {[
          { label: 'Total Events', value: events.length, color: 'var(--blue)', bg: 'var(--blue-light)' },
          { label: 'Active', value: events.filter(e => e.status === 'ACTIVE').length, color: 'var(--green)', bg: 'var(--green-light)' },
          { label: 'Total Budget', value: `RF ${(totalBudget/1000000).toFixed(1)}M`, color: 'var(--teal)', bg: 'var(--teal-light)' },
          { label: 'Total Spent', value: `RF ${(totalSpent/1000000).toFixed(1)}M`, color: 'var(--orange)', bg: 'var(--orange-light)' },
        ].map(s => (
          <div key={s.label} className="card card-pad" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 12, color: 'var(--gray-400)', marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {loading ? <div style={{ textAlign: 'center', padding: 40, color: 'var(--gray-400)' }}>Loading…</div> : (
        <div className="card">
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--gray-200)' }}>
                {['Event Name', 'Category', 'Date', 'Venue', 'Budget', 'Spent', '% Used', 'Status'].map(h => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: 'var(--gray-400)', textTransform: 'uppercase' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: 40, color: 'var(--gray-400)' }}>No events found.</td></tr>
              )}
              {filtered.map(e => {
                const pct = e.budgetAllocated > 0 ? Math.round((e.currentExpenses / e.budgetAllocated) * 100) : 0;
                return (
                  <tr key={e.eventId} style={{ borderBottom: '1px solid var(--gray-100)' }}>
                    <td style={{ padding: '12px 16px', fontWeight: 600 }}>{e.eventName}</td>
                    <td style={{ padding: '12px 16px', fontSize: 12, color: 'var(--gray-400)' }}>{e.category}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13 }}>{e.eventDate?.slice(0, 10)}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--gray-600)' }}>{e.venue ?? '—'}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13, fontWeight: 600 }}>RF {Number(e.budgetAllocated).toLocaleString()}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13 }}>RF {Number(e.currentExpenses).toLocaleString()}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div className="progress-bar" style={{ width: 60 }}>
                          <div className={`progress-fill ${pct >= 90 ? 'red' : pct >= 70 ? 'yellow' : 'green'}`} style={{ width: `${Math.min(pct, 100)}%` }} />
                        </div>
                        <span style={{ fontSize: 11, fontWeight: 700 }}>{pct}%</span>
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px' }}><span className={`badge ${STATUS_BADGE[e.status] ?? 'badge-blue'}`}>{e.status}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
