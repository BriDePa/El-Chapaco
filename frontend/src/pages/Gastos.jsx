import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

const fmtBs = (n) =>
  new Intl.NumberFormat('es-BO', { style:'currency', currency:'BOB', minimumFractionDigits:2 }).format(n ?? 0);
const today = () => new Date().toISOString().split('T')[0];

function Modal({ title, subtitle, onClose, children }) {
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box max-w-lg">
        <div className="modal-header">
          <div>
            <h2 className="font-display text-2xl font-bold text-ink">{title}</h2>
            {subtitle && <p className="text-sm text-ink-subtle mt-0.5">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="btn-icon">
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"/>
            </svg>
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

export default function Gastos() {
  const { isAdmin }   = useAuth();
  const [expenses,    setExpenses]    = useState([]);
  const [projects,    setProjects]    = useState([]);
  const [categories,  setCategories]  = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [showForm,    setShowForm]    = useState(false);
  const [editing,     setEditing]     = useState(null);
  const [filters,     setFilters]     = useState({ project_id:'', date_from:'', date_to:'' });
  const [totalInc,    setTotalInc]    = useState(0);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  const load = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.project_id) params.project_id = filters.project_id;
      if (filters.date_from)  params.date_from  = filters.date_from;
      if (filters.date_to)    params.date_to    = filters.date_to;
      const { data } = await api.get('/expenses', { params });
      setExpenses(data);
      // Fetch incomes for balance
      try {
        const incRes = await api.get('/incomes', { params });
        setTotalInc(incRes.data.reduce((s, i) => s + parseFloat(i.amount), 0));
      } catch {}
    } catch { toast.error('Error al cargar gastos'); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    Promise.all([api.get('/projects?status=active'), api.get('/categories')])
      .then(([p, c]) => { setProjects(p.data); setCategories(c.data); });
    load();
  }, []);

  useEffect(() => { load(); }, [filters]);

  const openCreate = () => { reset({ date: today() }); setEditing(null); setShowForm(true); };
  const openEdit   = e => {
    setEditing(e);
    reset({ project_id:e.project_id, category_id:e.category_id,
      amount:e.amount, date:e.date, description:e.description, responsible:e.responsible });
    setShowForm(true);
  };

  const onSubmit = async (data) => {
    try {
      editing ? await api.put(`/expenses/${editing.id}`, data) : await api.post('/expenses', data);
      toast.success(editing ? 'Gasto actualizado' : 'Gasto registrado');
      setShowForm(false); load();
    } catch (err) { toast.error(err.response?.data?.error || 'Error'); }
  };

  const del = async (e) => {
    if (!confirm(`¿Eliminar gasto de ${fmtBs(e.amount)}?`)) return;
    try { await api.delete(`/expenses/${e.id}`); toast.success('Gasto eliminado'); load(); }
    catch { toast.error('Error al eliminar'); }
  };

  const total = expenses.reduce((s, e) => s + parseFloat(e.amount), 0);
  const setFilter = (k, v) => setFilters(f => ({ ...f, [k]: v }));
  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex items-end justify-between flex-wrap gap-4 animate-fade-up">
        <div>
          <p className="text-xs font-semibold text-g-600 uppercase tracking-widest mb-1">Registro</p>
          <h1 className="font-display text-4xl font-bold text-ink">Gastos</h1>
          <p className="section-sub">
            {expenses.length} registros ·{' '}
            <span className="font-semibold text-ink">{fmtBs(total)}</span> total
          </p>
        </div>
        {isAdmin && (
          <button className="btn-primary" onClick={openCreate}>
            <svg viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4">
              <path d="M8 2a.5.5 0 01.5.5v5h5a.5.5 0 010 1h-5v5a.5.5 0 01-1 0v-5h-5a.5.5 0 010-1h5v-5A.5.5 0 018 2z"/>
            </svg>
            Registrar gasto
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="card animate-fade-up" style={{ animationDelay:'0.05s' }}>
        <div className="card-body">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="label">Obra</label>
              <select className="input" value={filters.project_id}
                onChange={e => setFilter('project_id', e.target.value)}>
                <option value="">Todas las obras</option>
                {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Desde</label>
              <input type="date" className="input" value={filters.date_from}
                onChange={e => setFilter('date_from', e.target.value)} />
            </div>
            <div>
              <label className="label">Hasta</label>
              <input type="date" className="input" value={filters.date_to}
                onChange={e => setFilter('date_to', e.target.value)} />
            </div>
          </div>
          {hasFilters && (
            <button onClick={() => setFilters({ project_id:'', date_from:'', date_to:'' })}
              className="mt-3 text-xs font-semibold text-g-600 hover:text-g-800 transition flex items-center gap-1">
              <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5">
                <path d="M2.146 2.854a.5.5 0 11.708-.708L8 7.293l5.146-5.147a.5.5 0 01.708.708L8.707 8l5.147 5.146a.5.5 0 01-.708.708L8 8.707l-5.146 5.147a.5.5 0 01-.708-.708L7.293 8 2.146 2.854z"/>
              </svg>
              Limpiar filtros
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="card animate-fade-up">
          <div className="p-6 space-y-3">
            {[...Array(5)].map((_,i) => (
              <div key={i} className="shimmer h-12 rounded-xl" style={{ animationDelay:`${i*0.05}s` }} />
            ))}
          </div>
        </div>
      ) : expenses.length === 0 ? (
        <div className="card text-center py-20 animate-fade-up">
          <span className="text-6xl">💸</span>
          <p className="font-display text-2xl font-bold text-ink mt-4 mb-2">Sin gastos</p>
          <p className="text-ink-subtle text-sm mb-6">No hay gastos registrados</p>
          {isAdmin && <button className="btn-primary" onClick={openCreate}>+ Registrar primer gasto</button>}
        </div>
      ) : (
        <div className="card animate-fade-up overflow-hidden" style={{ animationDelay:'0.1s' }}>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Obra</th>
                  <th>Categoría</th>
                  <th className="text-right">Monto</th>
                  <th>Descripción</th>
                  <th>Responsable</th>
                  {isAdmin && <th className="w-20"/>}
                </tr>
              </thead>
              <tbody>
                {expenses.map(e => (
                  <tr key={e.id}>
                    <td className="font-mono text-xs text-ink-muted whitespace-nowrap">{e.date}</td>
                    <td className="font-semibold text-ink max-w-[130px] truncate">{e.project?.name}</td>
                    <td>
                      <span className="badge text-xs"
                        style={{
                          backgroundColor:`${e.category?.color}18`,
                          color: e.category?.color,
                          borderColor:`${e.category?.color}35`,
                          border:'1px solid'
                        }}>
                        <span className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                          style={{ backgroundColor: e.category?.color }} />
                        {e.category?.name}
                      </span>
                    </td>
                    <td className="text-right font-mono font-bold text-ink whitespace-nowrap">
                      {fmtBs(e.amount)}
                    </td>
                    <td className="text-ink-subtle text-xs max-w-[180px] truncate">
                      {e.description || <span className="text-ink-faint">—</span>}
                    </td>
                    <td className="text-ink-subtle text-xs">
                      {e.responsible || <span className="text-ink-faint">—</span>}
                    </td>
                    {isAdmin && (
                      <td>
                        <div className="flex items-center gap-1">
                          <button onClick={() => openEdit(e)} className="btn-icon" title="Editar">
                            <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5">
                              <path d="M12.854.146a.5.5 0 00-.707 0L10.5 1.793 14.207 5.5l1.647-1.646a.5.5 0 000-.708l-3-3zm.646 6.061L9.793 2.5 3.293 9H3.5a.5.5 0 01.5.5v.5h.5a.5.5 0 01.5.5v.5h.5a.5.5 0 01.5.5v.5h.5a.5.5 0 01.5.5v.207l6.5-6.5zm-7.468 7.468A.5.5 0 016 13.5V13h-.5a.5.5 0 01-.5-.5V12h-.5a.5.5 0 01-.5-.5V11h-.5a.5.5 0 01-.5-.5V10h-.5a.499.499 0 01-.175-.032l-.179.178a.5.5 0 00-.11.168l-2 5a.5.5 0 00.65.65l5-2a.5.5 0 00.168-.11l.178-.178z"/>
                            </svg>
                          </button>
                          <button onClick={() => del(e)}
                            className="btn-icon text-red-400 hover:text-red-600 hover:bg-red-50" title="Eliminar">
                            <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5">
                              <path d="M5.5 5.5A.5.5 0 016 6v6a.5.5 0 01-1 0V6a.5.5 0 01.5-.5zm2.5 0a.5.5 0 01.5.5v6a.5.5 0 01-1 0V6a.5.5 0 01.5-.5zm3 .5a.5.5 0 00-1 0v6a.5.5 0 001 0V6z"/>
                              <path fillRule="evenodd" d="M14.5 3a1 1 0 01-1 1H13v9a2 2 0 01-2 2H5a2 2 0 01-2-2V4h-.5a1 1 0 01-1-1V2a1 1 0 011-1H6a1 1 0 011-1h2a1 1 0 011 1h3.5a1 1 0 011 1v1zM4.118 4L4 4.059V13a1 1 0 001 1h6a1 1 0 001-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/>
                            </svg>
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-5 py-4 border-t border-surface-divider bg-surface-soft flex flex-wrap gap-4 items-center justify-between">
            <span className="text-xs text-ink-muted font-semibold">{expenses.length} registros</span>
            <div className="flex items-center gap-6 flex-wrap">
              <span className="text-sm text-ink-subtle">Total gastos: <strong className="text-red-600 font-display text-lg">{fmtBs(total)}</strong></span>
              <span className={`text-sm font-semibold ${(totalInc-total)>=0?'text-g-700':'text-red-600'}`}>
                Saldo (Ing − Gas): <strong className="font-display text-lg">{fmtBs(totalInc - total)}</strong>
              </span>
            </div>
          </div>
        </div>
      )}

      {showForm && (
        <Modal title={editing ? 'Editar Gasto' : 'Registrar Gasto'}
          subtitle={editing ? 'Modificando registro existente' : 'Complete los datos del gasto'}
          onClose={() => { setShowForm(false); setEditing(null); }}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="label">Obra *</label>
              <select className="input" {...register('project_id', { required:true })}>
                <option value="">Seleccione obra...</option>
                {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              {errors.project_id && <p className="text-red-500 text-xs mt-1">Requerido</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Categoría *</label>
                <select className="input" {...register('category_id', { required:true })}>
                  <option value="">Categoría...</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                {errors.category_id && <p className="text-red-500 text-xs mt-1">Requerido</p>}
              </div>
              <div>
                <label className="label">Fecha *</label>
                <input type="date" className="input" {...register('date', { required:true })} />
              </div>
              <div className="col-span-2">
                <label className="label">Monto (Bs.) *</label>
                <input type="number" step="0.01" min="0.01" className="input font-mono"
                  placeholder="0.00" {...register('amount', { required:true, min:0.01 })} />
                {errors.amount && <p className="text-red-500 text-xs mt-1">Ingrese un monto válido</p>}
              </div>
              <div className="col-span-2">
                <label className="label">Descripción</label>
                <textarea className="input resize-none" rows={2}
                  placeholder="Detalle del gasto..." {...register('description')} />
              </div>
              <div className="col-span-2">
                <label className="label">Responsable</label>
                <input className="input" placeholder="Nombre de quien realizó el gasto"
                  {...register('responsible')} />
              </div>
            </div>
            <div className="flex gap-3 pt-2 border-t border-surface-divider">
              <button type="button" onClick={() => { setShowForm(false); setEditing(null); }}
                className="btn-secondary flex-1">Cancelar</button>
              <button type="submit" disabled={isSubmitting} className="btn-primary flex-1">
                {isSubmitting ? 'Guardando...' : editing ? 'Guardar cambios' : 'Registrar gasto'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
