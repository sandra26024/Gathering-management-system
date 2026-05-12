import { useEffect, useState } from 'react';
import { eventsApi } from '../api/services';

const STATUS_BADGE = {
  ACTIVE:    'badge-green',
  PLANNING:  'badge-orange',
  COMPLETED: 'badge-blue',
  CANCELLED: 'badge-red',
};

export default function LocationsPage() {
  const [events, setEvents]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    eventsApi.getAll({ size: 100 })
      .then(r => setEvents(r.data.content ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Group events by venue
  const venueMap = events.reduce((acc, e) => {
    const venue = e.venue || 'Unknown Venue';
    if (!acc[venue]) acc[venue] = [];
    acc[venue].push(e);
    return acc;
  }, {});

  const venues = Object.entries(venueMap);

  return (
    <div>
      <div className="section-header">
        <span className="section-title">Locations & Venues</span>
        <span style={{ fontSize: 13, color: 'var(--gray-400)' }}>{venues.length} venue{venues.length !== 1 ? 's' : ''} used</span>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 40, color: 'var(--gray-400)' }}>Loading…</div>
      ) : venues.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 40, color: 'var(--gray-400)' }}>No venues found.</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
          {venues.map(([venue, evList]) => (
            <div key={venue} className="card card-pad">
              {/* Venue header */}
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 16 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--green-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>
                  📍
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--gray-800)' }}>{venue}</div>
                  <div style={{ fontSize: 12, color: 'var(--gray-400)', marginTop: 2 }}>
                    {evList.length} event{evList.length !== 1 ? 's' : ''} hosted
                  </div>
                </div>
              </div>

              {/* Stats row */}
              <div style={{ display: 'flex', gap: 16, marginBottom: 16, padding: '10px 0', borderTop: '1px solid var(--gray-100)', borderBottom: '1px solid var(--gray-100)' }}>
                <div style={{ textAlign: 'center', flex: 1 }}>
                  <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--green)' }}>
                    {evList.reduce((s, e) => s + (e.participantCount ?? 0), 0).toLocaleString()}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--gray-400)' }}>Attendees</div>
                </div>
                <div style={{ textAlign: 'center', flex: 1 }}>
                  <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--blue)' }}>
                    RF {(evList.reduce((s, e) => s + Number(e.budgetAllocated ?? 0), 0) / 1000000).toFixed(1)}M
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--gray-400)' }}>Total Budget</div>
                </div>
              </div>

              {/* Events at this venue */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {evList.map(e => (
                  <div key={e.eventId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{e.eventName}</div>
                      <div style={{ fontSize: 11, color: 'var(--gray-400)' }}>{e.eventDate?.slice(0, 10)}</div>
                    </div>
                    <span className={`badge ${STATUS_BADGE[e.status] ?? 'badge-blue'}`}>{e.status}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
