import { CalendarDays, Users, MapPin } from 'lucide-react';

const STATUS_BADGE = {
  ACTIVE:    'badge badge-green',
  PLANNING:  'badge badge-orange',
  COMPLETED: 'badge badge-blue',
  CANCELLED: 'badge badge-red',
};

function formatDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-RW', { day: 'numeric', month: 'short', year: 'numeric' });
}

function pctColor(pct) {
  if (pct >= 95) return 'var(--red)';
  if (pct >= 75) return 'var(--yellow)';
  return 'var(--green)';
}

export default function EventCards({ events = [] }) {
  return (
    <>
      <div className="section-header">
        <div className="section-title">Recent Events</div>
      </div>
      <div className="events-grid">
        {events.length === 0 && (
          <p style={{ color: 'var(--gray-400)', fontSize: 13, gridColumn: '1/-1', textAlign: 'center', padding: '20px 0' }}>
            No events found
          </p>
        )}
        {events.map((ev) => {
          const pct = Math.min(Math.round(ev.budgetUtilization ?? 0), 100);
          return (
            <div className="event-card" key={ev.eventId}>
              <div className="event-card-header">
                <div>
                  <div className="event-card-name">{ev.eventName}</div>
                  <div className="event-card-type">{ev.category ?? 'Event'}</div>
                </div>
                <span className={STATUS_BADGE[ev.status] ?? 'badge badge-blue'}>{ev.status}</span>
              </div>

              {/* Budget bar */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--gray-400)', marginBottom: 4 }}>
                  <span>Budget used</span>
                  <span style={{ fontWeight: 700, color: pctColor(pct) }}>{pct}%</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${pct}%`, background: pctColor(pct) }} />
                </div>
              </div>

              <div className="event-card-footer">
                <span className="event-card-date"><CalendarDays size={12} />{formatDate(ev.eventDate)}</span>
                <span className="event-card-attendees"><Users size={12} />{(ev.participantCount ?? 0).toLocaleString()} attendees</span>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
