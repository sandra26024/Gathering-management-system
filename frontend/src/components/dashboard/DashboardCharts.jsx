import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend,
} from 'recharts';

const STATUS_COLORS = {
  PLANNING:  '#3b82f6',
  ACTIVE:    '#16a34a',
  COMPLETED: '#f97316',
  CANCELLED: '#ef4444',
};

const RF_SHORT = (n) => {
  const v = Number(n ?? 0);
  return v >= 1000000 ? `${(v / 1000000).toFixed(1)}M` : v >= 1000 ? `${(v / 1000).toFixed(0)}K` : String(v);
};

export default function DashboardCharts({ events = [], eventsByStatus = {} }) {
  // donut data
  const donutData = Object.entries(eventsByStatus)
    .filter(([, v]) => v > 0)
    .map(([name, value]) => ({ name, value }));

  // bar data
  const barData = events.slice(0, 6).map(e => ({
    name: e.eventName.length > 14 ? e.eventName.slice(0, 14) + '…' : e.eventName,
    Allocated: Number(e.budgetAllocated ?? 0),
    Spent:     Number(e.currentExpenses ?? 0),
  }));

  if (!donutData.length && !barData.length) return null;

  return (
    <div className="two-col" style={{ marginBottom: 24 }}>

      {/* Events by Status — Donut */}
      <div className="card card-pad">
        <div className="card-title" style={{ marginBottom: 4 }}>Events by Status</div>
        <div className="card-sub" style={{ marginBottom: 16 }}>Distribution across all events</div>
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie data={donutData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
              {donutData.map((entry) => (
                <Cell key={entry.name} fill={STATUS_COLORS[entry.name] ?? '#9ca3af'} />
              ))}
            </Pie>
            <Tooltip formatter={(v, n) => [v, n]} />
          </PieChart>
        </ResponsiveContainer>
        {/* legend */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 16px', justifyContent: 'center', marginTop: 8 }}>
          {donutData.map(d => (
            <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12 }}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: STATUS_COLORS[d.name] ?? '#9ca3af' }} />
              <span style={{ color: 'var(--gray-600)' }}>{d.name} ({d.value})</span>
            </div>
          ))}
        </div>
      </div>

      {/* Budget vs Spent — Bar */}
      <div className="card card-pad">
        <div className="card-title" style={{ marginBottom: 4 }}>Budget vs Spent</div>
        <div className="card-sub" style={{ marginBottom: 16 }}>Per event comparison</div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={barData} margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
            <XAxis dataKey="name" tick={{ fontSize: 10 }} />
            <YAxis tickFormatter={RF_SHORT} tick={{ fontSize: 10 }} width={45} />
            <Tooltip formatter={(v) => RF_SHORT(v)} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Bar dataKey="Allocated" fill="#dcfce7" stroke="#16a34a" strokeWidth={1} radius={[4, 4, 0, 0]} />
            <Bar dataKey="Spent"     fill="#16a34a" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

    </div>
  );
}
