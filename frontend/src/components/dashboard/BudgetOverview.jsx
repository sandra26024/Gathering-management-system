const RF = (n) => `RF ${Number(n ?? 0).toLocaleString()}`;

function pctColor(pct) {
  if (pct >= 95) return 'red';
  if (pct >= 80) return 'yellow';
  return 'green';
}

export default function BudgetOverview({ events = [], totalSpent = 0, totalAllocated = 0 }) {
  return (
    <div className="card card-pad" style={{ height: '100%' }}>
      <div className="section-header">
        <div>
          <div className="card-title">Budget Overview</div>
          <div className="card-sub">Across all active events</div>
        </div>
      </div>

      <div className="budget-totals">
        <div className="budget-total-item">
          <div className="budget-total-label">Total Spent</div>
          <div className="budget-total-value spent">{RF(totalSpent)}</div>
        </div>
        <div className="budget-total-item">
          <div className="budget-total-label">Total Allocated</div>
          <div className="budget-total-value">{RF(totalAllocated)}</div>
        </div>
      </div>

      <div className="divider" style={{ margin: '12px 0' }} />

      {events.length === 0 && (
        <p style={{ color: 'var(--gray-400)', fontSize: 13, textAlign: 'center', padding: '20px 0' }}>
          No events yet
        </p>
      )}

      {events.map((ev) => {
        const pct = Math.min(Math.round(ev.budgetUtilization ?? 0), 100);
        const color = pctColor(pct);
        return (
          <div className="budget-event-row" key={ev.eventId}>
            <div className="budget-event-header">
              <span className="budget-event-name">{ev.eventName}</span>
              <span className="budget-event-pct" style={{ color: color === 'red' ? 'var(--red)' : color === 'yellow' ? 'var(--yellow)' : 'var(--green)' }}>
                {pct}%
              </span>
            </div>
            <div className="progress-bar">
              <div className={`progress-fill ${color}`} style={{ width: `${pct}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
