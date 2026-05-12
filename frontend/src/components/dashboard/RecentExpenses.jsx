const RF = (n) => `RF ${Number(n ?? 0).toLocaleString()}`;

const CAT_COLORS = {
  CATERING:      { bg: 'var(--green-light)',  color: 'var(--green)' },
  DECORATION:    { bg: 'var(--pink-light)',   color: 'var(--pink)' },
  VENUE:         { bg: 'var(--blue-light)',   color: 'var(--blue)' },
  TRANSPORT:     { bg: 'var(--yellow-light)', color: 'var(--yellow)' },
  ENTERTAINMENT: { bg: 'var(--purple-light)', color: 'var(--purple)' },
  EQUIPMENT:     { bg: 'var(--teal-light)',   color: 'var(--teal)' },
  MARKETING:     { bg: 'var(--orange-light)', color: 'var(--orange)' },
  SECURITY:      { bg: 'var(--red-light)',    color: 'var(--red)' },
};
const fallback = { bg: 'var(--gray-100)', color: 'var(--gray-600)' };

export default function RecentExpenses({ expenses = [] }) {
  return (
    <div className="card card-pad" style={{ height: '100%' }}>
      <div className="section-header">
        <div>
          <div className="card-title">Recent Expenses</div>
          <div className="card-sub">Last 5 transactions</div>
        </div>
      </div>

      {expenses.length === 0 && (
        <p style={{ color: 'var(--gray-400)', fontSize: 13, textAlign: 'center', padding: '20px 0' }}>
          No expenses recorded yet
        </p>
      )}

      {expenses.map((exp) => {
        const s = CAT_COLORS[exp.category] ?? fallback;
        return (
          <div className="expense-row" key={exp.expenseId}>
            <div>
              <div className="expense-vendor">{exp.vendorName ?? '—'}</div>
              <div className="expense-meta">
                <span style={{ background: s.bg, color: s.color, padding: '1px 7px', borderRadius: 99, fontSize: 10, fontWeight: 700, textTransform: 'uppercase', marginRight: 6 }}>
                  {exp.category}
                </span>
                {exp.expenseDate}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="expense-amount">{RF(exp.amount)}</div>
              <div style={{ fontSize: 10, marginTop: 2 }}>
                <span className={`badge ${exp.status === 'APPROVED' ? 'badge-green' : exp.status === 'REJECTED' ? 'badge-red' : 'badge-yellow'}`} style={{ fontSize: 9 }}>
                  {exp.status}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
