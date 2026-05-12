import { useEffect, useState } from 'react';
import { eventsApi, tasksApi } from '../api/services';

const PRIORITIES = ['LOW','MEDIUM','HIGH','URGENT'];
const STATUSES   = ['TODO','IN_PROGRESS','DONE','CANCELLED'];
const empty = { title:'', description:'', dueDate:'', priority:'MEDIUM', estimatedHours:'' };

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

function priorityBadge(p) {
  const map = { LOW:'badge-blue', MEDIUM:'badge-yellow', HIGH:'badge-orange', URGENT:'badge-red' };
  return <span className={`badge ${map[p] ?? 'badge-yellow'}`}>{p}</span>;
}

const statusColor = { TODO:'var(--gray-400)', IN_PROGRESS:'var(--blue)', DONE:'var(--green)', CANCELLED:'var(--red)' };

export default function TasksPage() {
  const [events, setEvents]     = useState([]);
  const [selEvent, setSelEvent] = useState('');
  const [tasks, setTasks]       = useState([]);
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

  const loadTasks = (eid) => {
    if (!eid) return;
    setLoading(true);
    tasksApi.getByEvent(eid, { size:200 })
      .then(r => setTasks(r.data.content ?? []))
      .catch(() => setTasks([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadTasks(selEvent); }, [selEvent]);

  const handleChange = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async () => {
    setSaving(true); setError('');
    try {
      await tasksApi.create({ ...form, eventId: selEvent, estimatedHours: form.estimatedHours ? parseFloat(form.estimatedHours) : null });
      setModal(false); loadTasks(selEvent);
    } catch (err) { setError(err.response?.data?.message ?? 'Failed to save'); }
    finally { setSaving(false); }
  };

  const handleStatus = async (id, status) => {
    await tasksApi.updateStatus(id, status);
    setTasks(ts => ts.map(t => t.taskId === id ? { ...t, status } : t));
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    await tasksApi.delete(id);
    setTasks(ts => ts.filter(t => t.taskId !== id));
  };

  const grouped = STATUSES.reduce((acc, s) => ({ ...acc, [s]: tasks.filter(t => t.status === s) }), {});

  return (
    <div>
      <div className="section-header">
        <span className="section-title">Tasks</span>
        <div style={{ display:'flex', gap:10 }}>
          <select className="form-input" style={{ width:220 }} value={selEvent} onChange={e => setSelEvent(e.target.value)}>
            {events.map(e => <option key={e.eventId} value={e.eventId}>{e.eventName}</option>)}
          </select>
          <button className="btn btn-primary" style={{ width:'auto', padding:'8px 18px' }} onClick={() => { setForm(empty); setError(''); setModal(true); }} disabled={!selEvent}>
            + Add Task
          </button>
        </div>
      </div>

      {loading ? <div style={{ textAlign:'center', padding:40, color:'var(--gray-400)' }}>Loading…</div> : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:16 }}>
          {STATUSES.map(s => (
            <div key={s}>
              <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:12 }}>
                <div style={{ width:10, height:10, borderRadius:'50%', background: statusColor[s] }} />
                <span style={{ fontWeight:700, fontSize:13, color:'var(--gray-600)' }}>{s.replace('_',' ')}</span>
                <span style={{ marginLeft:'auto', fontSize:12, color:'var(--gray-400)', fontWeight:600 }}>{grouped[s].length}</span>
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                {grouped[s].map(t => (
                  <div key={t.taskId} className="card card-pad" style={{ padding:14 }}>
                    <div style={{ fontWeight:600, fontSize:13, marginBottom:6 }}>{t.title}</div>
                    {t.description && <div style={{ fontSize:11, color:'var(--gray-400)', marginBottom:8 }}>{t.description}</div>}
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
                      {priorityBadge(t.priority)}
                      {t.dueDate && <span style={{ fontSize:11, color:'var(--gray-400)' }}>📅 {t.dueDate}</span>}
                    </div>
                    <select
                      value={t.status}
                      onChange={e => handleStatus(t.taskId, e.target.value)}
                      style={{ fontSize:11, padding:'3px 6px', borderRadius:6, border:'1px solid var(--gray-200)', width:'100%', marginBottom:6 }}
                    >
                      {STATUSES.map(st => <option key={st} value={st}>{st.replace('_',' ')}</option>)}
                    </select>
                    <button className="btn" style={{ fontSize:11, color:'var(--red)', padding:0 }} onClick={() => handleDelete(t.taskId)}>Delete</button>
                  </div>
                ))}
                {grouped[s].length === 0 && <div style={{ fontSize:12, color:'var(--gray-400)', textAlign:'center', padding:'20px 0' }}>Empty</div>}
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <Modal title="Add Task" onClose={() => setModal(false)}>
          {[
            { label:'Title', key:'title', type:'text' },
            { label:'Description', key:'description', type:'text' },
            { label:'Due Date', key:'dueDate', type:'date' },
            { label:'Estimated Hours', key:'estimatedHours', type:'number' },
          ].map(f => (
            <div className="form-group" key={f.key}>
              <label className="form-label">{f.label}</label>
              <input className="form-input" type={f.type} value={form[f.key]} onChange={e => handleChange(f.key, e.target.value)} />
            </div>
          ))}
          <div className="form-group">
            <label className="form-label">Priority</label>
            <select className="form-input" value={form.priority} onChange={e => handleChange('priority', e.target.value)}>
              {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          {error && <div className="error-msg">{error}</div>}
          <button className="btn btn-primary" onClick={handleSave} disabled={saving} style={{ marginTop:8 }}>
            {saving ? 'Saving…' : 'Add Task'}
          </button>
        </Modal>
      )}
    </div>
  );
}
