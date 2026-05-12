import { useEffect, useState } from 'react';
import { eventsApi, participantsApi } from '../api/services';

const RSVP = ['PENDING','CONFIRMED','DECLINED','WAITLISTED'];
const empty = { name:'', email:'', phone:'', rsvpStatus:'PENDING', contributionAmount:'', notes:'' };

function Modal({ title, onClose, children }) {
  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,.4)', zIndex:200, display:'flex', alignItems:'center', justifyContent:'center' }}>
      <div className="card card-pad" style={{ width:480, maxHeight:'90vh', overflowY:'auto' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
          <span style={{ fontWeight:700, fontSize:16 }}>{title}</span>
          <button onClick={onClose} style={{ fontSize:20, color:'var(--gray-400)' }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function rsvpBadge(s) {
  const map = { PENDING:'badge-yellow', CONFIRMED:'badge-green', DECLINED:'badge-red', WAITLISTED:'badge-blue' };
  return <span className={`badge ${map[s] ?? 'badge-yellow'}`}>{s}</span>;
}

export default function AttendeesPage() {
  const [events, setEvents]     = useState([]);
  const [selEvent, setSelEvent] = useState('');
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading]   = useState(false);
  const [modal, setModal]       = useState(false);
  const [form, setForm]         = useState(empty);
  const [error, setError]       = useState('');
  const [saving, setSaving]     = useState(false);

  useEffect(() => {
    eventsApi.getAll({ size:100 }).then(r => {
      const list = r.data.content ?? [];
      setEvents(list);
      if (list.length > 0) setSelEvent(list[0].eventId);
    }).catch(() => {});
  }, []);

  const loadParticipants = (eid) => {
    if (!eid) return;
    setLoading(true);
    participantsApi.getByEvent(eid, { size:200 })
      .then(r => setParticipants(r.data.content ?? []))
      .catch(() => setParticipants([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadParticipants(selEvent); }, [selEvent]);

  const handleChange = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async () => {
    setSaving(true); setError('');
    try {
      await participantsApi.create({ ...form, eventId: selEvent, contributionAmount: form.contributionAmount ? parseFloat(form.contributionAmount) : null });
      setModal(false); loadParticipants(selEvent);
    } catch (err) { setError(err.response?.data?.message ?? 'Failed to save'); }
    finally { setSaving(false); }
  };

  const handleRsvp = async (id, status) => {
    await participantsApi.updateRsvp(id, status);
    setParticipants(ps => ps.map(p => p.participantId === id ? { ...p, rsvpStatus: status } : p));
  };

  const handleCheckIn = async (id) => {
    await participantsApi.checkIn(id);
    setParticipants(ps => ps.map(p => p.participantId === id ? { ...p, checkinStatus: true } : p));
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this attendee?')) return;
    await participantsApi.delete(id);
    setParticipants(ps => ps.filter(p => p.participantId !== id));
  };

  const confirmed = participants.filter(p => p.rsvpStatus === 'CONFIRMED').length;
  const checkedIn = participants.filter(p => p.checkinStatus).length;

  return (
    <div>
      <div className="section-header">
        <span className="section-title">Attendees</span>
        <div style={{ display:'flex', gap:10 }}>
          <select className="form-input" style={{ width:220 }} value={selEvent} onChange={e => setSelEvent(e.target.value)}>
            {events.map(e => <option key={e.eventId} value={e.eventId}>{e.eventName}</option>)}
          </select>
          <button className="btn btn-primary" style={{ width:'auto', padding:'8px 18px' }} onClick={() => { setForm(empty); setError(''); setModal(true); }} disabled={!selEvent}>
            + Add Attendee
          </button>
        </div>
      </div>

      {selEvent && (
        <div style={{ display:'flex', gap:16, marginBottom:20 }}>
          {[
            { label:'Total', value: participants.length, color:'var(--blue)' },
            { label:'Confirmed', value: confirmed, color:'var(--green)' },
            { label:'Checked In', value: checkedIn, color:'var(--teal)' },
          ].map(s => (
            <div key={s.label} className="card card-pad" style={{ flex:1, textAlign:'center' }}>
              <div style={{ fontSize:28, fontWeight:800, color: s.color }}>{s.value}</div>
              <div style={{ fontSize:12, color:'var(--gray-400)', marginTop:4 }}>{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {loading ? <div style={{ textAlign:'center', padding:40, color:'var(--gray-400)' }}>Loading…</div> : (
        <div className="card">
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead>
              <tr style={{ borderBottom:'1px solid var(--gray-200)' }}>
                {['Name','Email','Phone','RSVP','Check-in',''].map(h => (
                  <th key={h} style={{ padding:'12px 16px', textAlign:'left', fontSize:12, fontWeight:700, color:'var(--gray-400)', textTransform:'uppercase' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {participants.length === 0 && (
                <tr><td colSpan={6} style={{ textAlign:'center', padding:40, color:'var(--gray-400)' }}>No attendees yet.</td></tr>
              )}
              {participants.map(p => (
                <tr key={p.participantId} style={{ borderBottom:'1px solid var(--gray-100)' }}>
                  <td style={{ padding:'12px 16px', fontWeight:600 }}>{p.name}</td>
                  <td style={{ padding:'12px 16px', fontSize:13, color:'var(--gray-600)' }}>{p.email ?? '—'}</td>
                  <td style={{ padding:'12px 16px', fontSize:13, color:'var(--gray-600)' }}>{p.phone ?? '—'}</td>
                  <td style={{ padding:'12px 16px' }}>
                    <select
                      value={p.rsvpStatus}
                      onChange={e => handleRsvp(p.participantId, e.target.value)}
                      style={{ fontSize:12, padding:'3px 6px', borderRadius:6, border:'1px solid var(--gray-200)' }}
                    >
                      {RSVP.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </td>
                  <td style={{ padding:'12px 16px' }}>
                    {p.checkinStatus
                      ? <span className="badge badge-green">✓ Checked In</span>
                      : <button className="btn" style={{ fontSize:11, color:'var(--teal)', padding:'4px 8px', border:'1px solid var(--teal)', borderRadius:6 }} onClick={() => handleCheckIn(p.participantId)}>Check In</button>
                    }
                  </td>
                  <td style={{ padding:'12px 16px' }}>
                    <button className="btn" style={{ fontSize:11, color:'var(--red)' }} onClick={() => handleDelete(p.participantId)}>Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <Modal title="Add Attendee" onClose={() => setModal(false)}>
          {[
            { label:'Full Name', key:'name', type:'text', required:true },
            { label:'Email', key:'email', type:'email' },
            { label:'Phone', key:'phone', type:'tel' },
            { label:'Contribution (RWF)', key:'contributionAmount', type:'number' },
            { label:'Notes', key:'notes', type:'text' },
          ].map(f => (
            <div className="form-group" key={f.key}>
              <label className="form-label">{f.label}</label>
              <input className="form-input" type={f.type} value={form[f.key]} onChange={e => handleChange(f.key, e.target.value)} />
            </div>
          ))}
          <div className="form-group">
            <label className="form-label">RSVP Status</label>
            <select className="form-input" value={form.rsvpStatus} onChange={e => handleChange('rsvpStatus', e.target.value)}>
              {RSVP.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          {error && <div className="error-msg">{error}</div>}
          <button className="btn btn-primary" onClick={handleSave} disabled={saving} style={{ marginTop:8 }}>
            {saving ? 'Saving…' : 'Add Attendee'}
          </button>
        </Modal>
      )}
    </div>
  );
}
