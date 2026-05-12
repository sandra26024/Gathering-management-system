import { useState, useEffect } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell,
  LineChart, Line,
  AreaChart, Area,
} from 'recharts';
import { eventsApi, expensesApi, participantsApi, dashboardApi } from '../api/services';

// ── helpers ───────────────────────────────────────────────────────────────────
const RF     = (n) => `RF ${Number(n ?? 0).toLocaleString()}`;
const RFS    = (n) => { const v = Number(n ?? 0); return v >= 1000000 ? `${(v/1000000).toFixed(1)}M` : v >= 1000 ? `${(v/1000).toFixed(0)}K` : String(v); };
const today  = () => new Date().toLocaleDateString('en-RW', { day: 'numeric', month: 'long', year: 'numeric' });
const fmt    = (d) => d ? new Date(d).toLocaleDateString('en-RW') : '—';

const CAT_COLORS  = ['#16a34a','#3b82f6','#f97316','#8b5cf6','#14b8a6','#ec4899','#eab308','#ef4444'];
const RSVP_COLORS = { CONFIRMED:'#16a34a', PENDING:'#eab308', DECLINED:'#ef4444', WAITLISTED:'#3b82f6' };

function pdfHeader(doc, title, subtitle) {
  doc.setFillColor(22, 163, 74); doc.rect(0, 0, 210, 28, 'F');
  doc.setTextColor(255,255,255);
  doc.setFontSize(16); doc.setFont('helvetica','bold'); doc.text('GMS Rwanda — ' + title, 14, 12);
  doc.setFontSize(9);  doc.setFont('helvetica','normal'); doc.text(subtitle, 14, 20);
  doc.text('Generated: ' + today(), 196, 20, { align:'right' });
  doc.setTextColor(0,0,0);
}
function downloadCSV(rows, filename) {
  const csv = rows.map(r => r.map(c => `"${String(c??'').replace(/"/g,'""')}"`).join(',')).join('\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv],{type:'text/csv'}));
  a.download = filename; a.click();
}
function downloadXLSX(sheets, filename) {
  const wb = XLSX.utils.book_new();
  sheets.forEach(({name, data}) => {
    const ws = XLSX.utils.aoa_to_sheet(data);
    ws['!cols'] = data[0]?.map((_,i) => ({ wch: Math.max(...data.map(r => String(r[i]??'').length), 10) }));
    XLSX.utils.book_append_sheet(wb, ws, name.slice(0,31));
  });
  XLSX.writeFile(wb, filename);
}

// ── report generators ─────────────────────────────────────────────────────────
async function genBudgetPDF() {
  const { data } = await eventsApi.getAll({ size:100 });
  const events = data.content ?? [];
  if (!events.length) { alert('No events found.'); return; }
  const doc = new jsPDF();
  pdfHeader(doc, 'Budget vs Actual Report', 'Per-event allocation vs spending breakdown');
  autoTable(doc, {
    startY: 34,
    head: [['Event Name','Status','Allocated','Spent','Remaining','% Used']],
    body: events.map(e => [e.eventName, e.status, RF(e.budgetAllocated), RF(e.currentExpenses), RF(e.remainingBudget), `${e.budgetAllocated>0?Math.round((e.currentExpenses/e.budgetAllocated)*100):0}%`]),
    headStyles: { fillColor:[22,163,74], textColor:255, fontStyle:'bold' },
    alternateRowStyles: { fillColor:[240,253,244] }, styles: { fontSize:9 },
  });
  const ta = events.reduce((s,e)=>s+Number(e.budgetAllocated),0);
  const ts = events.reduce((s,e)=>s+Number(e.currentExpenses),0);
  doc.setFontSize(10); doc.setFont('helvetica','bold');
  doc.text(`Total Allocated: ${RF(ta)}   |   Total Spent: ${RF(ts)}   |   Remaining: ${RF(ta-ts)}`, 14, doc.lastAutoTable.finalY+8);
  doc.save('budget-report.pdf');
}
async function genAttendeeXLSX() {
  const { data: evData } = await eventsApi.getAll({ size:100 });
  const events = evData.content ?? [];
  if (!events.length) { alert('No events found.'); return; }
  const sheets = [];
  for (const ev of events) {
    const { data: pData } = await participantsApi.getByEvent(ev.eventId, { size:500 });
    const ps = pData.content ?? [];
    const rows = [['Name','Email','Phone','RSVP Status','Checked In','Contribution (RWF)'],
      ...ps.map(p => [p.name, p.email??'—', p.phone??'—', p.rsvpStatus, p.checkinStatus?'Yes':'No', Number(p.contributionAmount??0)])];
    if (ps.length) rows.push(['','','','','TOTAL', ps.reduce((s,p)=>s+Number(p.contributionAmount??0),0)]);
    sheets.push({ name: ev.eventName.slice(0,31), data: rows });
  }
  downloadXLSX(sheets, 'attendee-contributions.xlsx');
}
async function genRRACSV() {
  const { data: evData } = await eventsApi.getAll({ size:100 });
  const events = evData.content ?? [];
  if (!events.length) { alert('No events found.'); return; }
  const rows = [['Date','Event Name','Vendor Name','Category','Description','Amount (RWF)','VAT 18% (RWF)','Total incl. VAT','Status']];
  for (const ev of events) {
    const { data: exData } = await expensesApi.getByEvent(ev.eventId, { size:500 });
    (exData.content??[]).filter(e=>e.status==='APPROVED').forEach(ex => {
      const amt = Number(ex.amount??0); const vat = Math.round(amt*0.18);
      rows.push([ex.expenseDate, ev.eventName, ex.vendorName??'—', ex.category, ex.description??'—', amt, vat, amt+vat, ex.status]);
    });
  }
  if (rows.length===1) { alert('No approved expenses found.'); return; }
  downloadCSV(rows, 'rra-compliance.csv');
}
async function genVendorXLSX() {
  const { data: evData } = await eventsApi.getAll({ size:100 });
  const events = evData.content ?? [];
  if (!events.length) { alert('No events found.'); return; }
  const allExpenses = [];
  for (const ev of events) {
    const { data: exData } = await expensesApi.getByEvent(ev.eventId, { size:500 });
    (exData.content??[]).forEach(ex => allExpenses.push({...ex, eventName: ev.eventName}));
  }
  const vendorMap = {};
  allExpenses.forEach(ex => { const k = ex.vendorName??'Unknown'; if (!vendorMap[k]) vendorMap[k]=[]; vendorMap[k].push(ex); });
  const rows = [['Vendor Name','Event','Category','Amount (RWF)','Status','Date']];
  Object.entries(vendorMap).forEach(([v, exps]) => {
    exps.forEach(ex => rows.push([v, ex.eventName, ex.category, Number(ex.amount), ex.status, ex.expenseDate]));
    rows.push(['','','SUBTOTAL', exps.reduce((s,e)=>s+Number(e.amount),0),'','']);
  });
  rows.push(['GRAND TOTAL','','', allExpenses.reduce((s,e)=>s+Number(e.amount),0),'','']);
  downloadXLSX([{ name:'Vendor Payments', data:rows }], 'vendor-payments.xlsx');
}
async function genDailyPDF() {
  const { data: overview } = await dashboardApi.getOverview();
  const kpis = overview?.kpis??{}; const events = overview?.recentEvents??[];
  const doc = new jsPDF();
  pdfHeader(doc, 'Daily Activity Summary', `Snapshot for ${today()}`);
  const stats = [['Total Events',kpis.totalEvents??0],['Active Events',kpis.activeEvents??0],['Completed',kpis.completedEvents??0],['Total Attendees',kpis.totalParticipants??0],['Total Budget',RF(kpis.totalBudgetAllocated)],['Total Spent',RF(kpis.totalExpenses)],['Remaining',RF(kpis.totalBudgetRemaining)]];
  let x=14, y=36;
  stats.forEach(([label,val],i) => {
    doc.setFillColor(240,253,244); doc.roundedRect(x,y,56,18,3,3,'F');
    doc.setFont('helvetica','bold'); doc.setFontSize(11); doc.text(String(val),x+28,y+8,{align:'center'});
    doc.setFont('helvetica','normal'); doc.setFontSize(8); doc.text(label,x+28,y+14,{align:'center'});
    x+=60; if((i+1)%3===0){x=14;y+=24;}
  });
  y+=28; doc.setFontSize(12); doc.setFont('helvetica','bold'); doc.text('Recent Events',14,y);
  autoTable(doc, { startY:y+6, head:[['Event Name','Status','Date','Budget','Spent','% Used','Attendees']],
    body: events.map(e=>[e.eventName,e.status,fmt(e.eventDate),RF(e.budgetAllocated),RF(e.currentExpenses),`${Math.round(e.budgetUtilization??0)}%`,e.participantCount??0]),
    headStyles:{fillColor:[22,163,74],textColor:255,fontStyle:'bold'}, alternateRowStyles:{fillColor:[240,253,244]}, styles:{fontSize:8} });
  doc.save('daily-summary.pdf');
}

const REPORTS = [
  { icon:'📊', color:'var(--green)',  bg:'var(--green-light)',  title:'Budget vs Actual Report',    desc:'Per-event comparison of allocated budget vs actual spending.',           includes:['Event name & status','Budget allocated','Amount spent','Remaining budget','% used'],                              format:'PDF',   formatColor:'var(--red)',       formatBg:'var(--red-light)',   action:genBudgetPDF },
  { icon:'👥', color:'var(--blue)',   bg:'var(--blue-light)',   title:'Attendee Contributions',     desc:'All confirmed attendees and their contribution amounts per event.',      includes:['Attendee name, email & phone','RSVP & check-in status','Contribution amount (RWF)','One sheet per event'],    format:'EXCEL', formatColor:'var(--green-dark)',formatBg:'var(--green-light)',action:genAttendeeXLSX },
  { icon:'🏛️', color:'var(--orange)', bg:'var(--orange-light)', title:'RRA Compliance Export',      desc:'Tax-authority compliant expense ledger for Rwanda Revenue Authority.',   includes:['Approved expenses only','Vendor name & category','Amount + 18% VAT estimate','Total incl. VAT per row'],    format:'CSV',   formatColor:'var(--gray-600)',  formatBg:'var(--gray-100)',   action:genRRACSV },
  { icon:'🏪', color:'var(--purple)', bg:'var(--purple-light)', title:'Vendor Payments Summary',    desc:'All payments grouped by vendor across every event.',                    includes:['Vendor name & type','Event & category','Amount per payment','Subtotal per vendor','Grand total'],             format:'EXCEL', formatColor:'var(--green-dark)',formatBg:'var(--green-light)',action:genVendorXLSX },
  { icon:'📅', color:'var(--teal)',   bg:'var(--teal-light)',   title:'Daily Activity Summary',     desc:"Snapshot of today's events, budget status and attendee counts.",        includes:['KPI summary (events, budget, attendees)','Recent events table','Budget utilization per event','Participant counts'], format:'PDF', formatColor:'var(--red)', formatBg:'var(--red-light)', action:genDailyPDF },
];

// ── Analytics section ─────────────────────────────────────────────────────────
function AnalyticsSection() {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const { data: overview } = await dashboardApi.getOverview();
        const events = overview?.recentEvents ?? [];

        // fetch all expenses across events
        const allExpenses = [];
        for (const ev of events) {
          const { data: exData } = await expensesApi.getByEvent(ev.eventId, { size:500 });
          (exData.content??[]).forEach(ex => allExpenses.push({...ex, eventName: ev.eventName}));
        }

        // fetch all participants across events
        const allParticipants = [];
        for (const ev of events) {
          const { data: pData } = await participantsApi.getByEvent(ev.eventId, { size:500 });
          (pData.content??[]).forEach(p => allParticipants.push(p));
        }

        // 1. Budget vs Spent bar
        const budgetBar = events.map(e => ({
          name: e.eventName.length > 12 ? e.eventName.slice(0,12)+'…' : e.eventName,
          Allocated: Number(e.budgetAllocated??0),
          Spent:     Number(e.currentExpenses??0),
        }));

        // 2. Expenses by category pie
        const catMap = {};
        allExpenses.forEach(ex => { catMap[ex.category] = (catMap[ex.category]??0) + Number(ex.amount??0); });
        const categoryPie = Object.entries(catMap).map(([name, value]) => ({ name, value }));

        // 3. Monthly spending line
        const monthMap = {};
        allExpenses.forEach(ex => {
          if (!ex.expenseDate) return;
          const month = ex.expenseDate.slice(0,7); // YYYY-MM
          monthMap[month] = (monthMap[month]??0) + Number(ex.amount??0);
        });
        const monthlyLine = Object.entries(monthMap).sort(([a],[b])=>a.localeCompare(b))
          .map(([month, amount]) => ({ month: month.slice(5)+'/'+month.slice(0,4), amount }));

        // 4. RSVP breakdown
        const rsvpMap = {};
        allParticipants.forEach(p => { rsvpMap[p.rsvpStatus] = (rsvpMap[p.rsvpStatus]??0)+1; });
        const rsvpPie = Object.entries(rsvpMap).map(([name, value]) => ({ name, value }));

        setData({ budgetBar, categoryPie, monthlyLine, rsvpPie });
      } catch(e) { console.error(e); }
      finally { setLoading(false); }
    }
    load();
  }, []);

  if (loading) return <div style={{ textAlign:'center', padding:40, color:'var(--gray-400)' }}>Loading analytics…</div>;
  if (!data)   return null;

  return (
    <div style={{ marginBottom: 32 }}>
      <div style={{ fontWeight:700, fontSize:16, color:'var(--gray-800)', marginBottom:16 }}>Analytics Overview</div>

      {/* Row 1 */}
      <div className="two-col" style={{ marginBottom:16 }}>

        {/* Budget vs Spent */}
        <div className="card card-pad">
          <div className="card-title" style={{ marginBottom:4 }}>Budget vs Spent per Event</div>
          <div className="card-sub" style={{ marginBottom:12 }}>Allocated budget compared to actual spending</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data.budgetBar} margin={{ top:0, right:10, left:0, bottom:0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="name" tick={{ fontSize:10 }} />
              <YAxis tickFormatter={RFS} tick={{ fontSize:10 }} width={45} />
              <Tooltip formatter={(v) => RF(v)} />
              <Legend wrapperStyle={{ fontSize:11 }} />
              <Bar dataKey="Allocated" fill="#dcfce7" stroke="#16a34a" strokeWidth={1} radius={[4,4,0,0]} />
              <Bar dataKey="Spent"     fill="#16a34a" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Monthly Spending */}
        <div className="card card-pad">
          <div className="card-title" style={{ marginBottom:4 }}>Monthly Spending Trend</div>
          <div className="card-sub" style={{ marginBottom:12 }}>Total expenses recorded per month</div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={data.monthlyLine} margin={{ top:0, right:10, left:0, bottom:0 }}>
              <defs>
                <linearGradient id="spendGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#16a34a" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#16a34a" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="month" tick={{ fontSize:10 }} />
              <YAxis tickFormatter={RFS} tick={{ fontSize:10 }} width={45} />
              <Tooltip formatter={(v) => RF(v)} />
              <Area type="monotone" dataKey="amount" stroke="#16a34a" strokeWidth={2} fill="url(#spendGrad)" name="Spent" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Row 2 */}
      <div className="two-col">

        {/* Expenses by Category */}
        <div className="card card-pad">
          <div className="card-title" style={{ marginBottom:4 }}>Expenses by Category</div>
          <div className="card-sub" style={{ marginBottom:12 }}>Spending breakdown across all categories</div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={data.categoryPie} cx="50%" cy="50%" outerRadius={85} dataKey="value" label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`} labelLine={false}>
                {data.categoryPie.map((_, i) => <Cell key={i} fill={CAT_COLORS[i % CAT_COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={(v) => RF(v)} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* RSVP Breakdown */}
        <div className="card card-pad">
          <div className="card-title" style={{ marginBottom:4 }}>Attendee RSVP Breakdown</div>
          <div className="card-sub" style={{ marginBottom:12 }}>Confirmed, pending and declined across all events</div>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={data.rsvpPie} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                {data.rsvpPie.map((entry) => <Cell key={entry.name} fill={RSVP_COLORS[entry.name] ?? '#9ca3af'} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display:'flex', flexWrap:'wrap', gap:'6px 16px', justifyContent:'center', marginTop:8 }}>
            {data.rsvpPie.map(d => (
              <div key={d.name} style={{ display:'flex', alignItems:'center', gap:5, fontSize:12 }}>
                <div style={{ width:10, height:10, borderRadius:'50%', background: RSVP_COLORS[d.name]??'#9ca3af' }} />
                <span style={{ color:'var(--gray-600)' }}>{d.name} ({d.value})</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── main component ────────────────────────────────────────────────────────────
export default function ReportsPage() {
  const [loading, setLoading] = useState({});

  const handleDownload = async (index, action) => {
    setLoading(l => ({ ...l, [index]: true }));
    try { await action(); }
    catch (err) { alert('Failed to generate report. Please try again.'); console.error(err); }
    finally { setLoading(l => ({ ...l, [index]: false })); }
  };

  return (
    <div>
      <div className="section-header">
        <div>
          <span className="section-title">Reports & Analytics</span>
          <div style={{ fontSize:13, color:'var(--gray-400)', marginTop:2 }}>Visual insights and downloadable reports for your events</div>
        </div>
      </div>

      {/* Analytics charts */}
      <AnalyticsSection />

      {/* Divider */}
      <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:20 }}>
        <div style={{ flex:1, height:1, background:'var(--gray-200)' }} />
        <span style={{ fontSize:13, fontWeight:700, color:'var(--gray-400)', whiteSpace:'nowrap' }}>⬇ Download Reports</span>
        <div style={{ flex:1, height:1, background:'var(--gray-200)' }} />
      </div>

      {/* Download cards */}
      <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
        {REPORTS.map((r, i) => (
          <div key={r.title} className="card card-pad" style={{ display:'flex', alignItems:'flex-start', gap:20 }}>
            <div style={{ width:52, height:52, borderRadius:14, background:r.bg, display:'flex', alignItems:'center', justifyContent:'center', fontSize:26, flexShrink:0 }}>
              {r.icon}
            </div>
            <div style={{ flex:1 }}>
              <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:4 }}>
                <span style={{ fontWeight:700, fontSize:15, color:'var(--gray-800)' }}>{r.title}</span>
                <span style={{ background:r.formatBg, color:r.formatColor, fontSize:10, fontWeight:800, padding:'2px 8px', borderRadius:99, letterSpacing:'.06em' }}>{r.format}</span>
              </div>
              <p style={{ fontSize:13, color:'var(--gray-600)', marginBottom:10 }}>{r.desc}</p>
              <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
                {r.includes.map(item => (
                  <span key={item} style={{ fontSize:11, background:'var(--gray-100)', color:'var(--gray-600)', padding:'3px 10px', borderRadius:99 }}>✓ {item}</span>
                ))}
              </div>
            </div>
            <button
              onClick={() => handleDownload(i, r.action)}
              disabled={loading[i]}
              style={{ flexShrink:0, padding:'10px 20px', borderRadius:8, background:loading[i]?'var(--gray-200)':r.bg, color:loading[i]?'var(--gray-400)':r.color, fontWeight:700, fontSize:13, border:`1.5px solid ${r.color}`, cursor:loading[i]?'not-allowed':'pointer', display:'flex', alignItems:'center', gap:8, whiteSpace:'nowrap', transition:'opacity .15s' }}
            >
              {loading[i]
                ? <><span style={{ display:'inline-block', width:14, height:14, border:'2px solid currentColor', borderTopColor:'transparent', borderRadius:'50%', animation:'spin .7s linear infinite' }} />Generating…</>
                : <>⬇ Download {r.format}</>}
            </button>
          </div>
        ))}
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
