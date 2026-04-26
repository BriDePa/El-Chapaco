import { useEffect, useState } from 'react';
import api from '../api/client';

const fmtBs = (n) =>
  new Intl.NumberFormat('es-BO', { style:'currency', currency:'BOB', minimumFractionDigits:0 }).format(n ?? 0);

export default function Reportes() {
  const [projects,  setProjects]  = useState([]);
  const [projectId, setProjectId] = useState('');
  const [dateFrom,  setDateFrom]  = useState('');
  const [dateTo,    setDateTo]    = useState('');
  const [loading,   setLoading]   = useState(false);
  const [preview,   setPreview]   = useState(null);
  const [loadPrev,  setLoadPrev]  = useState(false);

  useEffect(() => { api.get('/projects').then(({ data }) => setProjects(data)); }, []);

  useEffect(() => {
    if (!projectId) { setPreview(null); return; }
    setLoadPrev(true);
    const params = { project_id: projectId };
    if (dateFrom) params.date_from = dateFrom;
    if (dateTo)   params.date_to   = dateTo;
    Promise.all([
      api.get('/expenses', { params }),
      api.get('/incomes',  { params }),
      api.get('/reports/expenses-by-category', { params }),
    ]).then(([exp, inc, cats]) => {
      const totalExp = exp.data.reduce((s, e) => s + parseFloat(e.amount), 0);
      const totalInc = inc.data.reduce((s, i) => s + parseFloat(i.amount), 0);
      const proj = projects.find(p => String(p.id) === String(projectId));
      setPreview({ expenses: totalExp, incomes: totalInc, balance: totalInc - totalExp,
        expCount: exp.data.length, incCount: inc.data.length,
        categories: cats.data.slice(0, 5), project: proj });
    }).catch(console.error).finally(() => setLoadPrev(false));
  }, [projectId, dateFrom, dateTo, projects]);

  const handleGenerate = async () => {
    if (!projectId) return;
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (dateFrom) params.set('date_from', dateFrom);
      if (dateTo)   params.set('date_to',   dateTo);
      const response = await fetch(`/api/reports/pdf/${projectId}?${params}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('chapaco_token')}` }
      });
      if (!response.ok) { const e = await response.json(); throw new Error(e.error || 'Error'); }
      const blob = await response.blob();
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href     = url;
      const name = projects.find(p => String(p.id) === String(projectId))?.name?.replace(/\s+/g,'-') ?? projectId;
      a.download = `Reporte-${name}-${new Date().toISOString().split('T')[0]}.pdf`;
      a.click(); URL.revokeObjectURL(url);
    } catch (err) { alert('Error al generar PDF: ' + err.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="space-y-7 max-w-4xl">
      <div className="animate-fade-up">
        <p className="text-xs font-semibold text-g-600 uppercase tracking-widest mb-1">Exportar</p>
        <h1 className="font-display text-4xl font-bold text-ink">Reportes PDF</h1>
        <p className="section-sub">Genera reportes financieros profesionales por obra</p>
      </div>

      <div className="card animate-fade-up" style={{ animationDelay:'0.05s' }}>
        <div className="card-header">
          <div>
            <p className="font-semibold text-ink text-sm">Configurar reporte</p>
            <p className="text-xs text-ink-subtle">Seleccione la obra y el período</p>
          </div>
          <span className="badge-green">PDF Profesional</span>
        </div>
        <div className="card-body space-y-5">
          <div>
            <label className="label">Obra *</label>
            <select className="input" value={projectId} onChange={e => setProjectId(e.target.value)}>
              <option value="">Seleccione una obra...</option>
              {projects.map(p => (
                <option key={p.id} value={p.id}>{p.name}{p.status==='archived'?' (Archivada)':''}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Desde (opcional)</label>
              <input type="date" className="input" value={dateFrom} onChange={e => setDateFrom(e.target.value)}/>
            </div>
            <div>
              <label className="label">Hasta (opcional)</label>
              <input type="date" className="input" value={dateTo} onChange={e => setDateTo(e.target.value)}/>
            </div>
          </div>

          <div className="bg-surface-soft border border-surface-border rounded-xl p-4 text-xs text-ink-subtle">
            <p className="font-semibold text-ink-muted uppercase tracking-wide mb-2">El reporte incluirá:</p>
            <div className="grid grid-cols-2 gap-1.5">
              {['✓ Portada con datos de la obra','✓ KPIs: Presupuesto, Gastos, Ingresos, Saldo',
                '✓ Barra de ejecución presupuestaria','✓ Gráfico de gastos por categoría',
                '✓ Tabla detallada de gastos','✓ Tabla detallada de ingresos',
                '✓ Saldo final del período','✓ Alerta si supera 60% del presupuesto'].map(f => (
                <span key={f}>{f}</span>
              ))}
            </div>
          </div>

          <button onClick={handleGenerate} disabled={!projectId || loading}
            className="btn-primary w-full py-3 text-base justify-center shadow-lg shadow-g-500/25">
            {loading ? (
              <><svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
              </svg>Generando PDF...</>
            ) : <>
              <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                <path fillRule="evenodd" d="M6 2a2 2 0 00-2 2v12a2 2 0 002 2h8a2 2 0 002-2V7.414A2 2 0 0015.414 6L12 2.586A2 2 0 0010.586 2H6zm5 6a1 1 0 10-2 0v3.586l-1.293-1.293a1 1 0 10-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 11.586V8z"/>
              </svg>
              Descargar Reporte PDF
            </>}
          </button>
        </div>
      </div>

      {/* Preview */}
      {loadPrev && <div className="card animate-fade-up"><div className="card-body"><div className="shimmer h-32 rounded-xl"/></div></div>}
      {preview && !loadPrev && (
        <div className="card animate-fade-up" style={{ animationDelay:'0.08s' }}>
          <div className="card-header">
            <div>
              <p className="font-semibold text-ink text-sm">Vista previa — {preview.project?.name}</p>
              <p className="text-xs text-ink-subtle">Resumen del período seleccionado</p>
            </div>
          </div>
          <div className="card-body space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label:'Gastos',   value:fmtBs(preview.expenses), sub:`${preview.expCount} reg.`, color:'text-red-600',  bg:'bg-red-50',  border:'border-red-200' },
                { label:'Ingresos', value:fmtBs(preview.incomes),  sub:`${preview.incCount} reg.`, color:'text-blue-600', bg:'bg-blue-50', border:'border-blue-200' },
                { label:'Saldo',    value:fmtBs(preview.balance),
                  sub: preview.balance>=0?'Superávit':'Déficit',
                  color: preview.balance>=0?'text-g-700':'text-red-600',
                  bg:   preview.balance>=0?'bg-g-50':'bg-red-50',
                  border: preview.balance>=0?'border-g-200':'border-red-200' },
                { label:'Presupuesto', value:fmtBs(preview.project?.total_budget ?? preview.project?.budget_initial ?? 0),
                  sub:'Asignado', color:'text-g-700', bg:'bg-g-50', border:'border-g-200' },
              ].map(({ label,value,sub,color,bg,border }) => (
                <div key={label} className={`${bg} border ${border} rounded-2xl p-4 text-center`}>
                  <p className="text-xs font-bold uppercase tracking-widest text-ink-muted mb-1">{label}</p>
                  <p className={`font-display text-xl font-bold ${color}`}>{value}</p>
                  <p className="text-xs text-ink-subtle mt-1">{sub}</p>
                </div>
              ))}
            </div>
            {preview.categories.length > 0 && (
              <div>
                <p className="text-xs font-bold text-ink-muted uppercase tracking-wide mb-3">Top categorías de gasto</p>
                <div className="space-y-2">
                  {preview.categories.map(c => {
                    const w = preview.expenses > 0 ? (c.total / preview.expenses) * 100 : 0;
                    return (
                      <div key={c.id} className="flex items-center gap-3">
                        <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor:c.color }}/>
                        <span className="text-xs text-ink w-40 truncate">{c.name}</span>
                        <div className="flex-1 bg-surface-muted rounded-full h-2 overflow-hidden">
                          <div className="h-2 rounded-full transition-all duration-700" style={{ width:`${w}%`, backgroundColor:c.color }}/>
                        </div>
                        <span className="text-xs font-mono font-semibold text-ink w-28 text-right">{fmtBs(c.total)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
