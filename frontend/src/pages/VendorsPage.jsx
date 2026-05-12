import { useEffect, useState } from 'react';
import { vendorsApi } from '../api/services';

const TYPES = ['CATERING','VENUE','TRANSPORT','DECORATION','ENTERTAINMENT','PHOTOGRAPHY','SECURITY','EQUIPMENT','OTHER'];
const empty = { vendorName:'', vendorType:'', contactPerson:'', email:'', phone:'', location:'', notes:'' };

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

export default function VendorsPage() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal]     = useState(null);
  const [form, setForm]       = useState(empty);
  const [error, setError]     = useState('');
  const [saving, setSaving]   = useState(false);

  const load = () => vendorsApi.getAll({ size:100 }).then(r => setVendors(r.data.content ?? [])).catch(() => {}).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const openCreate = () => { setForm(empty); setError(''); setModal('create'); };
  const openEdit   = (v) => { setForm({ vendorName:v.vendorName, vendorType:v.vendorType??'', contactPerson:v.contactPerson??'', email:v.email??'', phone:v.phone??'', location:v.location??'', notes:v.notes??'' }); setError(''); setModal(v); };
  const handleChange = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async () => {
    setSaving(true); setError('');
    try {
      if (modal === 'create') await vendorsApi.create(form);
      else await vendorsApi.update(modal.vendorId, form);
      setModal(null); load();
    } catch (err) { setError(err.response?.data?.message ?? 'Failed to save'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this vendor?')) return;
    await vendorsApi.delete(id); load();
  };

  return (
    <div>
      <div className="section-header">
        <span className="section-title">Vendors</span>
        <button className="btn btn-primary" style={{ width:'auto', padding:'8px 18px' }} onClick={openCreate}>+ Add Vendor</button>
      </div>

      {loading ? <div style={{ textAlign:'center', padding:40, color:'var(--gray-400)' }}>Loading…</div> : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(280px, 1fr))', gap:16 }}>
          {vendors.length === 0 && <div style={{ color:'var(--gray-400)', padding:40 }}>No vendors yet.</div>}
          {vendors.map(v => (
            <div key={v.vendorId} className="card card-pad" style={{ display:'flex', flexDirection:'column', gap:8 }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
                <div>
                  <div style={{ fontWeight:700, fontSize:14 }}>{v.vendorName}</div>
                  <div style={{ fontSize:11, color:'var(--gray-400)', marginTop:2 }}>{v.vendorType ?? '—'}</div>
                </div>
                {v.rating > 0 && <span style={{ fontSize:12, fontWeight:700, color:'var(--yellow)' }}>★ {v.rating}</span>}
              </div>
              {v.contactPerson && <div style={{ fontSize:12, color:'var(--gray-600)' }}>👤 {v.contactPerson}</div>}
              {v.phone         && <div style={{ fontSize:12, color:'var(--gray-600)' }}>📞 {v.phone}</div>}
              {v.email         && <div style={{ fontSize:12, color:'var(--gray-600)' }}>✉️ {v.email}</div>}
              {v.location      && <div style={{ fontSize:12, color:'var(--gray-600)' }}>📍 {v.location}</div>}
              <div style={{ display:'flex', gap:8, marginTop:4 }}>
                <button className="btn btn-ghost" style={{ fontSize:12, padding:'4px 10px', border:'1px solid var(--gray-200)', borderRadius:6 }} onClick={() => openEdit(v)}>Edit</button>
                <button className="btn" style={{ fontSize:12, color:'var(--red)', padding:'4px 10px' }} onClick={() => handleDelete(v.vendorId)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <Modal title={modal === 'create' ? 'Add Vendor' : 'Edit Vendor'} onClose={() => setModal(null)}>
          <div className="form-group">
            <label className="form-label">Vendor Type</label>
            <select className="form-input" value={form.vendorType} onChange={e => handleChange('vendorType', e.target.value)}>
              <option value="">Select…</option>
              {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          {[
            { label:'Vendor Name', key:'vendorName' },
            { label:'Contact Person', key:'contactPerson' },
            { label:'Email', key:'email' },
            { label:'Phone', key:'phone' },
            { label:'Location', key:'location' },
            { label:'Notes', key:'notes' },
          ].map(f => (
            <div className="form-group" key={f.key}>
              <label className="form-label">{f.label}</label>
              <input className="form-input" type="text" value={form[f.key]} onChange={e => handleChange(f.key, e.target.value)} />
            </div>
          ))}
          {error && <div className="error-msg">{error}</div>}
          <button className="btn btn-primary" onClick={handleSave} disabled={saving} style={{ marginTop:8 }}>
            {saving ? 'Saving…' : 'Save Vendor'}
          </button>
        </Modal>
      )}
    </div>
  );
}
