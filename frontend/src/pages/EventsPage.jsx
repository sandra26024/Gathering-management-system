import { useEffect, useState } from 'react';
import { eventsApi } from '../api/services';

const CATEGORIES = ['WEDDING','CONFERENCE','CONCERT','SPORTS','CULTURAL','RELIGIOUS','CORPORATE','OTHER'];
const STATUSES   = ['PLANNING','ACTIVE','COMPLETED','CANCELLED'];
const empty = { eventName:'', description:'', eventDate:'', eventEndDate:'', venue:'', category:'', budgetAllocated:'', visibility:'PRIVATE' };

function Modal({ title, onClose, children }) {
  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,.4)', zIndex:200, display:'flex', alignItems:'center', justifyContent:'center' }}>
      <div className="card card-pad" style={{ width:520, maxHeight:'90vh', overflowY:'auto' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
          <span style={{ fontWeight:700, fontSize:16 }}>{title}</span>
          <button onClick={onClose} style={{ fontSize:20, color:'var(--gray-400)', cursor:'pointer' }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function statusBadge(s) {
  const map = { PLANNING:'badge-blue', ACTIVE:'badge-green', COMPLETED:'badge-orange', CANCELLED:'badge-red' };
  return <span className={`badge ${map[s] ?? 'badge-blue'}`}>{s}</span>;
}

export default function EventsPage() {
  const [events, setEvents]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal]     = useState(null); // null | 'create' | event obj
  const [form, setForm]       = useState(empty);
  const [error, setError]     = useState('');
  const [saving, setSaving]   = useState(false);
  const [deleting, setDeleting] = useState(null);

  const load = async () => {
    try { const { data } = await eventsApi.getAll({ size: 50 }); setEvents(data.content ?? []); }
    catch { setEvents([]); } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setForm(empty); setError(''); setModal('create'); };
  const openEdit   = (e) => {
    setForm({
      eventName: e.eventName, description: e.description ?? '',
      eventDate: e.eventDate?.slice(0,16) ?? '', eventEndDate: e.eventEndDate?.slice(0,16) ?? '',
      venue: e.venue ?? '', category: e.category ?? '', budgetAllocated: e.budgetAllocated ?? '',
      visibility: e.visibility ?? 'PRIVATE',
    });
    setError(''); setModal(e);
  };

  const handleChange = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async () => {
    setSaving(true); setError('');
    try {
      const payload = { ...form, budgetAllocated: parseFloat(form.budgetAllocated) || 0 };
      if (modal === 'create') await eventsApi.create(payload);
      else await eventsApi.update(modal.eventId, payload);
      setModal(null); load();
    } catch (err) { setError(err.response?.data?.message ?? 'Failed to save'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this event?')) return;
    setDeleting(id);
    try { await eventsApi.delete(id); load(); }
    catch { alert('Failed to delete'); } finally { setDeleting(null); }
  };

  return (
    <div>
      <div className="section-header">
        <span className="section-title">Events</span>
        <button className="btn btn-primary" style={{ width:'auto', padding:'8px 18px' }} onClick={openCreate}>+ New Event</button>
      </div>

      {loading ? <div style={{ textAlign:'center', padding:40, color:'var(--gray-400)' }}>Loading…</div> : (
        <div className="card">
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead>
              <tr style={{ borderBottom:'1px solid var(--gray-200)' }}>
                {['Event Name','Date','Venue','Budget','Expenses','Status',''].map(h => (
                  <th key={h} style={{ padding:'12px 16px', textAlign:'left', fontSize:12, fontWeight:700, color:'var(--gray-400)', textTransform:'uppercase' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {events.length === 0 && (
                <tr><td colSpan={7} style={{ textAlign:'center', padding:40, color:'var(--gray-400)' }}>No events yet. Create your first one!</td></tr>
              )}
              {events.map(e => (
                <tr key={e.eventId} style={{ borderBottom:'1px solid var(--gray-100)' }}>
                  <td style={{ padding:'12px 16px' }}>
                    <div style={{ fontWeight:600 }}>{e.eventName}</div>
                    <div style={{ fontSize:11, color:'var(--gray-400)' }}>{e.category}</div>
                  </td>
                  <td style={{ padding:'12px 16px', fontSize:13, color:'var(--gray-600)' }}>{e.eventDate?.slice(0,10)}</td>
                  <td style={{ padding:'12px 16px', fontSize:13, color:'var(--gray-600)' }}>{e.venue ?? '—'}</td>
                  <td style={{ padding:'12px 16px', fontSize:13, fontWeight:600 }}>{Number(e.budgetAllocated).toLocaleString()} RWF</td>
                  <td style={{ padding:'12px 16px', fontSize:13, color:'var(--gray-600)' }}>{Number(e.currentExpenses).toLocaleString()} RWF</td>
                  <td style={{ padding:'12px 16px' }}>{statusBadge(e.status)}</td>
                  <td style={{ padding:'12px 16px' }}>
                    <button className="btn btn-ghost" style={{ fontSize:12, marginRight:4 }} onClick={() => openEdit(e)}>Edit</button>
                    <button className="btn" style={{ fontSize:12, color:'var(--red)' }} onClick={() => handleDelete(e.eventId)} disabled={deleting === e.eventId}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <Modal title={modal === 'create' ? 'New Event' : 'Edit Event'} onClose={() => setModal(null)}>
          {[
            { label:'Event Name', key:'eventName', type:'text' },
            { label:'Start Date & Time', key:'eventDate', type:'datetime-local' },
            { label:'End Date & Time', key:'eventEndDate', type:'datetime-local' },
            { label:'Venue', key:'venue', type:'text' },
            { label:'Budget (RWF)', key:'budgetAllocated', type:'number' },
          ].map(f => (
            <div className="form-group" key={f.key}>
              <label className="form-label">{f.label}</label>
              <input className="form-input" type={f.type} value={form[f.key]} onChange={e => handleChange(f.key, e.target.value)} />
            </div>
          ))}
          <div className="form-group">
            <label className="form-label">Category</label>
            <select className="form-input" value={form.category} onChange={e => handleChange('category', e.target.value)}>
              <option value="">Select…</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Visibility</label>
            <select className="form-input" value={form.visibility} onChange={e => handleChange('visibility', e.target.value)}>
              <option value="PRIVATE">Private</option>
              <option value="PUBLIC">Public</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-input" rows={3} value={form.description} onChange={e => handleChange('description', e.target.value)} />
          </div>
          {error && <div className="error-msg">{error}</div>}
          <button className="btn btn-primary" onClick={handleSave} disabled={saving} style={{ marginTop:8 }}>
            {saving ? 'Saving…' : 'Save Event'}
          </button>
        </Modal>
      )}
    </div>
  );
}
