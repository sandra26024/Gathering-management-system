const Stub = ({ title }) => (
  <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--gray-400)' }}>
    <div style={{ fontSize: 40, marginBottom: 12 }}>🚧</div>
    <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--gray-600)' }}>{title}</div>
    <div style={{ fontSize: 13, marginTop: 6 }}>This module is coming soon.</div>
  </div>
);

export const EventsPage    = () => <Stub title="Events" />;
export const BudgetPage    = () => <Stub title="Budget" />;
export const ExpensesPage  = () => <Stub title="Expenses" />;
export const VendorsPage   = () => <Stub title="Vendors" />;
export const AttendeesPage = () => <Stub title="Attendees" />;
export const TasksPage     = () => <Stub title="Tasks" />;
export const LocationsPage = () => <Stub title="Locations" />;
export const ReportsPage   = () => <Stub title="Reports" />;
