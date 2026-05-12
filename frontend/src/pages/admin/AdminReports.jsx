import { useEffect, useState } from 'react';
import { dashboardApi, adminApi, eventsApi, expensesApi } from '../../api/services';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area,
} from 'recharts';

const COLORS = ['#16a34a','#3b82f6','#f97316','#8b5cf6','#14b8a6','#ec4899','#eab308','#ef4444'];
const ROLE_COLORS   = { ADMIN: '#ef4444', ORGANIZER: '#16a34a', VIEWER: '#3b82f6', VENDOR: '#f97316' };
const STATUS_COLORS = { ACTIVE: '#16a34a', LOCKED: '#ef4444', SUSPENDED: '#f97316', INACTIVE: '#9ca3af' };
const RF  = (n) => `RF ${Number(n??0).toLocaleString()}`;
const RFS = (n) => { const v = Number(n??0); return v>=1000000?`${(v/1000000).toFixed(1)}M`:v>=1000?`${(v/1000).toFixed(0)}K`:String(v); };

export default function AdminReports() {
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [overviewRes, usersRes, eventsRes] = await Promise.all([
          dashboardApi.getOverview(),
          adminApi.getUsers(),
          eventsApi.getAll({ size: 100 }),
        ]);
        const overview  = overviewRes.data;
        const users     = usersRes.data;
        const events    = eventsRes.data.content ?? [];

        // fetch all expenses
        const allExpenses = [];
        for (const ev of events) {
          const { data: exData } = await expensesApi.getByEvent(ev.eventId, { size: 500 });
          (exData.content ?? []).forEach(ex => allExpenses.push({ ...ex, eventName: ev.eventName }));
        }

        // users by role pie
        const roleMap = {};
        users.forEach(u => { roleMap[u.role] = (roleMap[u.role] ?? 0) + 1; });
        const rolesPie = Object.entries(roleMap).map(([name, value]) => ({ name, value }));

        // users by status pie
        const statusMap = {};
        users.forEach(u => { statusMap[u.accountStatus] = (statusMap[u.accountStatus] ?? 0) + 1; });
        const statusPie = Object.entries(statusMap).map(([name, value]) => ({ name, value }));

        // budget vs spent bar
        const budgetBar = events.map(e => ({
          name: e.eventName.length > 12 ? e.eventName.slice(0, 12) + '…' : e.eventName,
          Allocated: Number(e.budgetAllocated ?? 0),
          Spent:     Number(e.currentExpenses ?? 0),
        }));

        // monthly spending
        const monthMap = {};
        allExpenses.forEach(ex => {
          if (!ex.expenseDate) return;
          const m = ex.expenseDate.slice(0, 7);
          monthMap[m] = (monthMap[m] ?? 0) + Number(ex.amount ?? 0);
        });
        const monthlyLine = Object.entries(monthMap).sort(([a],[b]) => a.localeCompare(b))
          .map(([month, amount]) => ({ month: month.slice(5) + '/' + month.slice(0, 4), amount }));

        // expenses by category
        const catMap = {};
        allExpenses.forEach(ex => { catMap[ex.category] = (catMap[ex.category] ?? 0) + Number(ex.amount ?? 0); });
        const categoryBar = Object.entries(catMap)
          .sort(([,a],[,b]) => b - a)
          .map(([name, amount]) => ({ name, amount }));

        setData({ rolesPie, statusPie, budgetBar, monthlyLine, categoryBar, kpis: overview.kpis ?? {}, userCount: users.length });
      } catch(e) { console.error(e); }
      finally { setLoading(false); }
    }
    load();
  }, []);

  if (loading) return <div style={{ textAlign: 'center', padding: 40, color: 'var(--gray-400)' }}>Loading analytics…</div>;
  if (!data)   return null;

  return (
    <div>
      <div className="section-header">
        <span className="section-title">System Reports & Analytics</span>
      </div>

      {/* KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Total Users',   value: data.userCount,                                                          color: 'var(--purple)', bg: 'var(--purple-light)' },
          { label: 'Total Events',  value: data.kpis.totalEvents ?? 0,                                             color: 'var(--blue)',   bg: 'var(--blue-light)' },
          { label: 'Total Budget',  value: `RF ${((data.kpis.totalBudgetAllocated??0)/1000000).toFixed(1)}M`,      color: 'var(--teal)',   bg: 'var(--teal-light)' },
          { label: 'Total Spent',   value: `RF ${((data.kpis.totalExpenses??0)/1000000).toFixed(1)}M`,             color: 'var(--orange)', bg: 'var(--orange-light)' },
        ].map(s => (
          <div key={s.label} className="card card-pad" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 12, color: 'var(--gray-400)', marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Row 1 — Users by role + status */}
      <div className="two-col" style={{ marginBottom: 16 }}>
        <div className="card card-pad">
          <div className="card-title" style={{ marginBottom: 4 }}>Users by Role</div>
          <div className="card-sub" style={{ marginBottom: 12 }}>Distribution of user roles in the system</div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={data.rolesPie} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name} (${value})`}>
                {data.rolesPie.map(entry => <Cell key={entry.name} fill={ROLE_COLORS[entry.name] ?? '#9ca3af'} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card card-pad">
          <div className="card-title" style={{ marginBottom: 4 }}>Users by Account Status</div>
          <div className="card-sub" style={{ marginBottom: 12 }}>Active, locked and suspended accounts</div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={data.statusPie} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value" label={({ name, value }) => `${name} (${value})`}>
                {data.statusPie.map(entry => <Cell key={entry.name} fill={STATUS_COLORS[entry.name] ?? '#9ca3af'} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Row 2 — Budget vs Spent + Monthly */}
      <div className="two-col" style={{ marginBottom: 16 }}>
        <div className="card card-pad">
          <div className="card-title" style={{ marginBottom: 4 }}>Budget vs Spent per Event</div>
          <div className="card-sub" style={{ marginBottom: 12 }}>Allocated vs actual spending</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data.budgetBar} margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} />
              <YAxis tickFormatter={RFS} tick={{ fontSize: 10 }} width={45} />
              <Tooltip formatter={v => RF(v)} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="Allocated" fill="#dcfce7" stroke="#16a34a" strokeWidth={1} radius={[4,4,0,0]} />
              <Bar dataKey="Spent"     fill="#16a34a" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card card-pad">
          <div className="card-title" style={{ marginBottom: 4 }}>Monthly Spending Trend</div>
          <div className="card-sub" style={{ marginBottom: 12 }}>Total expenses recorded per month</div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={data.monthlyLine} margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="adminGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#8b5cf6" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="month" tick={{ fontSize: 10 }} />
              <YAxis tickFormatter={RFS} tick={{ fontSize: 10 }} width={45} />
              <Tooltip formatter={v => RF(v)} />
              <Area type="monotone" dataKey="amount" stroke="#8b5cf6" strokeWidth={2} fill="url(#adminGrad)" name="Spent" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Row 3 — Expenses by category */}
      <div className="card card-pad">
        <div className="card-title" style={{ marginBottom: 4 }}>Expenses by Category</div>
        <div className="card-sub" style={{ marginBottom: 12 }}>Total spending per expense category across all events</div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data.categoryBar} layout="vertical" margin={{ top: 0, right: 20, left: 60, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
            <XAxis type="number" tickFormatter={RFS} tick={{ fontSize: 10 }} />
            <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} />
            <Tooltip formatter={v => RF(v)} />
            <Bar dataKey="amount" radius={[0,4,4,0]}>
              {data.categoryBar.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
