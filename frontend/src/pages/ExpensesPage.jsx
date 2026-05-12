import { useEffect, useState } from 'react';
import { eventsApi, expensesApi } from '../api/services';

const CATEGORIES = ['CATERING','VENUE','TRANSPORT','DECORATION','ENTERTAINMENT','MARKETING','EQUIPMENT','SECURITY','STAFF','OTHER'];
const empty = { eventId:'', category:'', vendorName:'', description:'', amount:'', expenseDate:'', notes:'' };

function Modal({ title, onClose, children }) {
  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,.4)', zIndex:200, display:'flex', alignItems:'center', justifyContent:'center' }}>
      <div className="card card-pad" style={{ width:500, maxHeight:'90vh', overflowY:'auto' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
          <span style={{ fontWeight:700, fontSize:16 }}>{title}</span>
          <button onClick={onClose} style={{ fontSize:20, color:'var(--gray-400)' }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function statusBadge(s) {
  const map = { PENDING:'badge-yellow', APPROVED:'badge-green', REJECTED:'badge-red' };
  return <span className={`badge ${map[s] ?? 'badge-yellow'}`}>{s}</span>;
}

export default function ExpensesPage() {
  const [events, setEvents]     = useState([]);
  const [selEvent, setSelEvent] = useState('');
  const [expenses, setExpenses] = useState([]);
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

  useEffect(() => {
    if (!selEvent) return;
    setLoading(true);
    expensesApi.getByEvent(selEvent, { size:100 })
      .then(r => setExpenses(r.data.content ?? []))
      .catch(() => setExpenses([]))
      .finally(() => setLoading(false));
  }, [selEvent]);

  const handleChange = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async () => {
    setSaving(true); setError('');
    try {
      await expensesApi.create({ ...form, eventId: selEvent, amount: parseFloat(form.amount) });
      setModal(false);
      expensesApi.getByEvent(selEvent, { size:100 }).then(r => setExpenses(r.data.content ?? []));
    } catch (err) { setError(err.response?.data?.message ?? 'Failed to save'); }
    finally { setSaving(false); }
  };

  const handleApprove = async (id) => {
    await expensesApi.approve(id);
    setExpenses(ex => ex.map(e => e.expenseId === id ? { ...e, status:'APPROVED' } : e));
  };
  const handleReject = async (id) => {
    await expensesApi.reject(id);
    setExpenses(ex => ex.map(e => e.expenseId === id ? { ...e, status:'REJECTED' } : e));
  };
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this expense?')) return;
    await expensesApi.delete(id);
    setExpenses(ex => ex.filter(e => e.expenseId !== id));
  };

  return (
    <div>
      <div className="section-header">
        <span className="section-title">Expenses</span>
        <div style={{ display:'flex', gap:10 }}>
          <select className="form-input" style={{ width:220 }} value={selEvent} onChange={e => setSelEvent(e.target.value)}>
            {events.map(e => <option key={e.eventId} value={e.eventId}>{e.eventName}</option>)}
          </select>
          <button className="btn btn-primary" style={{ width:'auto', padding:'8px 18px' }} onClick={() => { setForm({ ...empty, eventId: selEvent }); setError(''); setModal(true); }} disabled={!selEvent}>
            + Add Expense
          </button>
        </div>
      </div>

      {loading ? <div style={{ textAlign:'center', padding:40, color:'var(--gray-400)' }}>Loading…</div> : (
        <div className="card">
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead>
              <tr style={{ borderBottom:'1px solid var(--gray-200)' }}>
                {['Vendor / Description','Category','Date','Amount','Status',''].map(h => (
                  <th key={h} style={{ padding:'12px 16px', textAlign:'left', fontSize:12, fontWeight:700, color:'var(--gray-400)', textTransform:'uppercase' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {expenses.length === 0 && (
                <tr><td colSpan={6} style={{ textAlign:'center', padding:40, color:'var(--gray-400)' }}>No expenses for this event.</td></tr>
              )}
              {expenses.map(e => (
                <tr key={e.expenseId} style={{ borderBottom:'1px solid var(--gray-100)' }}>
                  <td style={{ padding:'12px 16px' }}>
                    <div style={{ fontWeight:600 }}>{e.vendorName ?? '—'}</div>
                    <div style={{ fontSize:11, color:'var(--gray-400)' }}>{e.description}</div>
                  </td>
                  <td style={{ padding:'12px 16px', fontSize:13 }}>{e.category}</td>
                  <td style={{ padding:'12px 16px', fontSize:13, color:'var(--gray-600)' }}>{e.expenseDate}</td>
                  <td style={{ padding:'12px 16px', fontSize:13, fontWeight:700 }}>{Number(e.amount).toLocaleString()} RWF</td>
                  <td style={{ padding:'12px 16px' }}>{statusBadge(e.status)}</td>
                  <td style={{ padding:'12px 16px', display:'flex', gap:4 }}>
                    {e.status === 'PENDING' && <>
                      <button className="btn" style={{ fontSize:11, color:'var(--green)', padding:'4px 8px' }} onClick={() => handleApprove(e.expenseId)}>Approve</button>
                      <button className="btn" style={{ fontSize:11, color:'var(--orange)', padding:'4px 8px' }} onClick={() => handleReject(e.expenseId)}>Reject</button>
                    </>}
                    <button className="btn" style={{ fontSize:11, color:'var(--red)', padding:'4px 8px' }} onClick={() => handleDelete(e.expenseId)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <Modal title="Add Expense" onClose={() => setModal(false)}>
          <div className="form-group">
            <label className="form-label">Category</label>
            <select className="form-input" value={form.category} onChange={e => handleChange('category', e.target.value)}>
              <option value="">Select…</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          {[
            { label:'Vendor Name', key:'vendorName', type:'text' },
            { label:'Description', key:'description', type:'text' },
            { label:'Amount (RWF)', key:'amount', type:'number' },
            { label:'Date', key:'expenseDate', type:'date' },
            { label:'Notes', key:'notes', type:'text' },
          ].map(f => (
            <div className="form-group" key={f.key}>
              <label className="form-label">{f.label}</label>
              <input className="form-input" type={f.type} value={form[f.key]} onChange={e => handleChange(f.key, e.target.value)} />
            </div>
          ))}
          {error && <div className="error-msg">{error}</div>}
          <button className="btn btn-primary" onClick={handleSave} disabled={saving} style={{ marginTop:8 }}>
            {saving ? 'Saving…' : 'Add Expense'}
          </button>
        </Modal>
      )}
    </div>
  );
}
