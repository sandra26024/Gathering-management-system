import { useEffect, useState } from 'react';
import { eventsApi } from '../api/services';

function ProgressBar({ pct }) {
  const cls = pct >= 90 ? 'red' : pct >= 70 ? 'yellow' : 'green';
  return (
    <div className="progress-bar" style={{ marginTop:6 }}>
      <div className={`progress-fill ${cls}`} style={{ width:`${Math.min(pct,100)}%` }} />
    </div>
  );
}

export default function BudgetPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    eventsApi.getAll({ size:100 })
      .then(r => setEvents(r.data.content ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const totalAllocated = events.reduce((s, e) => s + Number(e.budgetAllocated), 0);
  const totalSpent     = events.reduce((s, e) => s + Number(e.currentExpenses), 0);
  const totalRemaining = totalAllocated - totalSpent;

  return (
    <div>
      <div className="section-header">
        <span className="section-title">Budget Overview</span>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:16, marginBottom:24 }}>
        {[
          { label:'Total Allocated', value: totalAllocated, color:'var(--blue)' },
          { label:'Total Spent',     value: totalSpent,     color:'var(--green-dark)' },
          { label:'Remaining',       value: totalRemaining, color: totalRemaining < 0 ? 'var(--red)' : 'var(--teal)' },
        ].map(s => (
          <div key={s.label} className="card card-pad" style={{ textAlign:'center' }}>
            <div style={{ fontSize:11, color:'var(--gray-400)', textTransform:'uppercase', letterSpacing:'.06em', marginBottom:6 }}>{s.label}</div>
            <div style={{ fontSize:26, fontWeight:800, color: s.color }}>{s.value.toLocaleString()} <span style={{ fontSize:14, fontWeight:500 }}>RWF</span></div>
          </div>
        ))}
      </div>

      {loading ? <div style={{ textAlign:'center', padding:40, color:'var(--gray-400)' }}>Loading…</div> : (
        <div className="card card-pad">
          {events.length === 0 && <div style={{ textAlign:'center', padding:40, color:'var(--gray-400)' }}>No events found.</div>}
          {events.map(e => {
            const allocated = Number(e.budgetAllocated);
            const spent     = Number(e.currentExpenses);
            const remaining = allocated - spent;
            const pct       = allocated > 0 ? Math.round((spent / allocated) * 100) : 0;
            return (
              <div key={e.eventId} style={{ marginBottom:24, paddingBottom:24, borderBottom:'1px solid var(--gray-100)' }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:4 }}>
                  <div>
                    <span style={{ fontWeight:700, fontSize:14 }}>{e.eventName}</span>
                    <span style={{ fontSize:11, color:'var(--gray-400)', marginLeft:8 }}>{e.status}</span>
                  </div>
                  <span style={{ fontWeight:800, fontSize:14, color: pct >= 90 ? 'var(--red)' : 'var(--gray-800)' }}>{pct}%</span>
                </div>
                <ProgressBar pct={pct} />
                <div style={{ display:'flex', gap:24, marginTop:10, fontSize:12 }}>
                  <span style={{ color:'var(--gray-400)' }}>Allocated: <strong style={{ color:'var(--gray-800)' }}>{allocated.toLocaleString()} RWF</strong></span>
                  <span style={{ color:'var(--gray-400)' }}>Spent: <strong style={{ color:'var(--green-dark)' }}>{spent.toLocaleString()} RWF</strong></span>
                  <span style={{ color:'var(--gray-400)' }}>Remaining: <strong style={{ color: remaining < 0 ? 'var(--red)' : 'var(--teal)' }}>{remaining.toLocaleString()} RWF</strong></span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
