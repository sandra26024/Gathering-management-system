import { CalendarDays, CalendarCheck, Users, CheckSquare, Store, Wallet } from 'lucide-react';

const CARDS = (kpis) => [
  { label: 'Total Events',    value: kpis.totalEvents ?? 0,                          icon: <CalendarDays size={18} />,  bg: 'var(--green-light)',  color: 'var(--green)' },
  { label: 'Active Events',   value: kpis.activeEvents ?? 0,                         icon: <CalendarCheck size={18} />, bg: 'var(--yellow-light)', color: 'var(--yellow)' },
  { label: 'Completed',       value: kpis.completedEvents ?? 0,                      icon: <CalendarCheck size={18} />, bg: 'var(--blue-light)',   color: 'var(--blue)' },
  { label: 'Total Attendees', value: (kpis.totalParticipants ?? 0).toLocaleString(), icon: <Users size={18} />,         bg: 'var(--pink-light)',   color: 'var(--pink)' },
  { label: 'Budget Used',     value: `${kpis.budgetUsedPercent ?? 0}%`,              icon: <Wallet size={18} />,        bg: 'var(--purple-light)', color: 'var(--purple)' },
  { label: 'Total Budget',    value: `RF ${((kpis.totalBudgetAllocated ?? 0) / 1000000).toFixed(1)}M`, icon: <Store size={18} />, bg: 'var(--teal-light)', color: 'var(--teal)' },
];

export default function KpiCards({ kpis = {} }) {
  return (
    <div className="kpi-grid">
      {CARDS(kpis).map((card) => (
        <div className="kpi-card" key={card.label}>
          <div className="kpi-icon" style={{ background: card.bg, color: card.color }}>{card.icon}</div>
          <div className="kpi-value">{card.value}</div>
          <div className="kpi-label">{card.label}</div>
        </div>
      ))}
    </div>
  );
}
