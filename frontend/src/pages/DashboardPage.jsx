import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { dashboardApi, expensesApi } from '../api/services';
import KpiCards from '../components/dashboard/KpiCards';
import BudgetOverview from '../components/dashboard/BudgetOverview';
import RecentExpenses from '../components/dashboard/RecentExpenses';
import EventCards from '../components/dashboard/EventCards';
import DashboardCharts from '../components/dashboard/DashboardCharts';

export default function DashboardPage() {
  const { user } = useAuth();
  const [overview, setOverview]             = useState(null);
  const [recentExpenses, setRecentExpenses] = useState([]);
  const [loading, setLoading]               = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const { data } = await dashboardApi.getOverview();
        setOverview(data);
        const eventIds = (data.recentEvents ?? []).map(e => e.eventId);
        if (eventIds.length > 0) {
          const res = await expensesApi.getByEvent(eventIds[0], { size: 5 });
          setRecentExpenses(res.data.content ?? []);
        }
      } catch {
        // keep empty state
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const kpis              = overview?.kpis ?? {};
  const recentEvents      = overview?.recentEvents ?? [];
  const eventsByStatus    = overview?.eventsByStatus ?? {};
  const totalSpent        = Number(kpis.totalExpenses ?? 0);
  const totalAllocated    = Number(kpis.totalBudgetAllocated ?? 0);
  const budgetUsedPercent = totalAllocated > 0 ? Math.round((totalSpent / totalAllocated) * 100) : 0;
  const enrichedKpis      = { ...kpis, budgetUsedPercent };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', color: 'var(--gray-400)' }}>
        Loading dashboard…
      </div>
    );
  }

  return (
    <>
      {/* Greeting Banner */}
      <div className="greeting-banner">
        <div>
          <div className="greeting-title">Muraho, {user?.name?.split(' ')[0]} 👋</div>
          <div className="greeting-sub">Here&apos;s what&apos;s happening with your gatherings today.</div>
        </div>
        <div className="greeting-stats">
          <div className="greeting-stat">
            <div className="greeting-stat-value">{budgetUsedPercent}%</div>
            <div className="greeting-stat-label">Budget Used</div>
          </div>
          <div className="greeting-stat">
            <div className="greeting-stat-value">{(kpis.totalParticipants ?? 0).toLocaleString()}</div>
            <div className="greeting-stat-label">Attendees</div>
          </div>
          <div className="greeting-stat">
            <div className="greeting-stat-value">{kpis.totalEvents ?? 0}</div>
            <div className="greeting-stat-label">Events</div>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <KpiCards kpis={enrichedKpis} />

      {/* 2 Charts — donut + bar */}
      <DashboardCharts events={recentEvents} eventsByStatus={eventsByStatus} />

      {/* Budget overview + Recent expenses */}
      <div className="two-col">
        <BudgetOverview events={recentEvents} totalSpent={totalSpent} totalAllocated={totalAllocated} />
        <RecentExpenses expenses={recentExpenses} />
      </div>

      {/* Event cards */}
      <EventCards events={recentEvents} />
    </>
  );
}
