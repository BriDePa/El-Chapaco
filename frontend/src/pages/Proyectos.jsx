import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

const fmtBs = (n) =>
  new Intl.NumberFormat('es-BO', { style:'currency', currency:'BOB', minimumFractionDigits:0 }).format(n ?? 0);

function Modal({ title, subtitle, onClose, children, maxWidth = 'max-w-lg' }) {
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal-box ${maxWidth}`}>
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

function DeleteModal({ project, onConfirm, onClose }) {
  const [typed, setTyped] = useState('');
  const match = typed.trim().toLowerCase() === project.name.trim().toLowerCase();

  return (
    <Modal title="Eliminar Obra" subtitle="Esta acción no se puede deshacer" onClose={onClose} maxWidth="max-w-md">
      <div className="space-y-5">
        <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-5">
          <p className="font-bold text-red-800 mb-2 flex items-center gap-2">
            <span>⚠️</span> Atención — Acción irreversible
          </p>
          <p className="text-red-700 text-sm">
            Se eliminará <strong>"{project.name}"</strong> junto con{' '}
            <strong>todos sus gastos</strong>
            {project.total_expenses > 0 ? ` (${fmtBs(project.total_expenses)} registrados)` : ''}.
          </p>
        </div>

        <div>
          <label className="label">Escriba el nombre de la obra para confirmar</label>
          <input
            className={`input ${match && typed.length > 0 ? 'border-red-400 ring-2 ring-red-200' : ''}`}
            placeholder={project.name}
            value={typed}
            onChange={e => setTyped(e.target.value)}
            autoFocus
          />
          {typed.length > 2 && !match && (
            <p className="text-xs text-ink-subtle mt-1">El nombre no coincide exactamente</p>
          )}
        </div>

        <div className="flex gap-3">
          <button onClick={onClose} className="btn-secondary flex-1">Cancelar</button>
          <button onClick={onConfirm} disabled={!match} className="btn-danger flex-1">
            Eliminar permanentemente
          </button>
        </div>
      </div>
    </Modal>
  );
}

function ProjectForm({ editing, onSubmit, onClose }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    defaultValues: editing ? {
      name: editing.name, location: editing.location, responsible: editing.responsible,
      start_date: editing.start_date, end_date_est: editing.end_date_est,
      budget_initial: editing.budget_initial,
    } : {}
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div>
        <label className="label">Nombre de la obra *</label>
        <input className="input" placeholder="Ej: Edificio Central Cochabamba"
          {...register('name', { required: true })} autoFocus />
        {errors.name && <p className="text-red-500 text-xs mt-1">Campo requerido</p>}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="label">Ubicación</label>
          <input className="input" placeholder="Av. Heroínas #123, Cochabamba"
            {...register('location')} />
        </div>
        <div className="col-span-2">
          <label className="label">Responsable</label>
          <input className="input" placeholder="Nombre del encargado"
            {...register('responsible')} />
        </div>
        <div>
          <label className="label">Fecha inicio</label>
          <input type="date" className="input" {...register('start_date')} />
        </div>
        <div>
          <label className="label">Fecha estimada fin</label>
          <input type="date" className="input" {...register('end_date_est')} />
        </div>
        <div className="col-span-2">
          <label className="label">Presupuesto inicial (Bs.) *</label>
          <input type="number" step="0.01" min="0" className="input font-mono"
            placeholder="0.00" {...register('budget_initial', { required: true, min: 0 })} />
        </div>
      </div>
      <div className="flex gap-3 pt-2 border-t border-surface-divider">
        <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancelar</button>
        <button type="submit" disabled={isSubmitting} className="btn-primary flex-1">
          {isSubmitting ? 'Guardando...' : editing ? 'Guardar cambios' : 'Crear obra'}
        </button>
      </div>
    </form>
  );
}

function ProjectCard({ p, isAdmin, onEdit, onArchive, onDelete, delay }) {
  const pp = Math.round(p.budget_percentage ?? 0);
  const color = pp >= 80 ? 'red' : pp >= 60 ? 'amber' : 'green';
  const configs = {
    green: { bar:'bg-green-gradient', text:'text-g-700', badge:'badge-green', border:'border-g-200' },
    amber: { bar:'bg-amber-400', text:'text-amber-700', badge:'badge-amber', border:'border-amber-200' },
    red:   { bar:'bg-red-500', text:'text-red-700', badge:'badge-red', border:'border-red-200' },
  };
  const cfg = configs[color];

  return (
    <div className={`card-hover animate-fade-up`} style={{ animationDelay: delay }}>
      {/* Top colored bar */}
      <div className={`h-1.5 rounded-t-2xl ${cfg.bar}`} />

      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-5">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <h3 className="font-display text-xl font-bold text-ink truncate">{p.name}</h3>
              {p.status === 'archived' && <span className="badge-gray">Archivada</span>}
              {p.alert && <span className="badge-red">⚠ +60%</span>}
            </div>
            <div className="space-y-1">
              {p.location    && <p className="text-xs text-ink-subtle flex items-center gap-1.5"><span>📍</span>{p.location}</p>}
              {p.responsible && <p className="text-xs text-ink-subtle flex items-center gap-1.5"><span>👷</span>{p.responsible}</p>}
              {p.start_date  && <p className="text-xs text-ink-subtle flex items-center gap-1.5"><span>📅</span>{p.start_date}{p.end_date_est ? ` → ${p.end_date_est}` : ''}</p>}
            </div>
          </div>

          {isAdmin && (
            <div className="flex gap-1">
              <button onClick={() => onEdit(p)} className="btn-icon" title="Editar">
                <svg viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4">
                  <path d="M12.854.146a.5.5 0 00-.707 0L10.5 1.793 14.207 5.5l1.647-1.646a.5.5 0 000-.708l-3-3zm.646 6.061L9.793 2.5 3.293 9H3.5a.5.5 0 01.5.5v.5h.5a.5.5 0 01.5.5v.5h.5a.5.5 0 01.5.5v.5h.5a.5.5 0 01.5.5v.207l6.5-6.5zm-7.468 7.468A.5.5 0 016 13.5V13h-.5a.5.5 0 01-.5-.5V12h-.5a.5.5 0 01-.5-.5V11h-.5a.5.5 0 01-.5-.5V10h-.5a.499.499 0 01-.175-.032l-.179.178a.5.5 0 00-.11.168l-2 5a.5.5 0 00.65.65l5-2a.5.5 0 00.168-.11l.178-.178z"/>
                </svg>
              </button>
              <button onClick={() => onArchive(p)} className="btn-icon"
                title={p.status === 'active' ? 'Archivar' : 'Reactivar'}>
                <svg viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4">
                  <path d="M0 2a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1v7.5a2.5 2.5 0 01-2.5 2.5h-9A2.5 2.5 0 011 12.5V5a1 1 0 01-1-1V2zm2 3v7.5A1.5 1.5 0 003.5 14h9a1.5 1.5 0 001.5-1.5V5H2zm13-3H1v2h14V2zM5 7.5a.5.5 0 01.5-.5h5a.5.5 0 010 1h-5a.5.5 0 01-.5-.5z"/>
                </svg>
              </button>
              <button onClick={() => onDelete(p)}
                className="btn-icon text-red-400 hover:text-red-600 hover:bg-red-50"
                title="Eliminar obra">
                <svg viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4">
                  <path d="M5.5 5.5A.5.5 0 016 6v6a.5.5 0 01-1 0V6a.5.5 0 01.5-.5zm2.5 0a.5.5 0 01.5.5v6a.5.5 0 01-1 0V6a.5.5 0 01.5-.5zm3 .5a.5.5 0 00-1 0v6a.5.5 0 001 0V6z"/>
                  <path fillRule="evenodd" d="M14.5 3a1 1 0 01-1 1H13v9a2 2 0 01-2 2H5a2 2 0 01-2-2V4h-.5a1 1 0 01-1-1V2a1 1 0 011-1H6a1 1 0 011-1h2a1 1 0 011 1h3.5a1 1 0 011 1v1zM4.118 4L4 4.059V13a1 1 0 001 1h6a1 1 0 001-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/>
                </svg>
              </button>
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-5">
          {[
            { label:'Presupuesto', value: fmtBs(p.total_budget), className:'text-ink' },
            { label:'Gastado',     value: fmtBs(p.total_expenses), className: cfg.text },
            { label:'Saldo',       value: fmtBs(p.total_budget - p.total_expenses),
              className: (p.total_budget - p.total_expenses) < 0 ? 'text-red-600' : 'text-g-700' },
          ].map(({ label, value, className }) => (
            <div key={label} className="bg-surface-soft rounded-xl p-3 border border-surface-border text-center">
              <p className="text-xs text-ink-muted font-semibold uppercase tracking-wider mb-1">{label}</p>
              <p className={`font-mono text-xs font-bold ${className} leading-tight`}>{value}</p>
            </div>
          ))}
        </div>

        {/* Progress */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-ink-muted uppercase tracking-wide">
              Ejecución presupuestaria
            </span>
            <span className={`font-display text-lg font-bold ${cfg.text}`}>{pp}%</span>
          </div>
          <div className="progress-track h-3">
            <div className={`progress-fill h-3 ${cfg.bar}`} style={{ width:`${Math.min(pp,100)}%` }} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Proyectos() {
  const { isAdmin } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [filter, setFilter]     = useState('active');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing]   = useState(null);
  const [toDelete, setToDelete] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const params = filter !== 'all' ? { status: filter } : {};
      const { data } = await api.get('/projects', { params });
      setProjects(data);
    } catch { toast.error('Error al cargar obras'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [filter]);

  const handleSubmit = async (data) => {
    try {
      editing
        ? await api.put(`/projects/${editing.id}`, data)
        : await api.post('/projects', data);
      toast.success(editing ? 'Obra actualizada' : 'Obra creada');
      setShowForm(false); setEditing(null); load();
    } catch (err) { toast.error(err.response?.data?.error || 'Error'); }
  };

  const handleArchive = async (p) => {
    try {
      await api.patch(`/projects/${p.id}/archive`);
      toast.success(p.status === 'active' ? 'Obra archivada' : 'Obra reactivada');
      load();
    } catch { toast.error('Error'); }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/projects/${toDelete.id}`);
      toast.success('Obra eliminada');
      setToDelete(null); load();
    } catch (err) { toast.error(err.response?.data?.error || 'Error al eliminar'); }
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex items-end justify-between flex-wrap gap-4 animate-fade-up">
        <div>
          <p className="text-xs font-semibold text-g-600 uppercase tracking-widest mb-1">Gestión</p>
          <h1 className="font-display text-4xl font-bold text-ink">Obras</h1>
          <p className="section-sub">
            {projects.length} {filter === 'active' ? 'activas' : filter === 'archived' ? 'archivadas' : 'totales'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex rounded-xl border border-surface-border overflow-hidden bg-white shadow-sm text-sm">
            {[['active','Activas'],['archived','Archivadas'],['all','Todas']].map(([v,l]) => (
              <button key={v} onClick={() => setFilter(v)}
                className={`px-4 py-2 font-semibold transition-all ${
                  filter === v ? 'bg-g-500 text-white' : 'text-ink-muted hover:bg-surface-muted'
                }`}>
                {l}
              </button>
            ))}
          </div>
          {isAdmin && (
            <button className="btn-primary" onClick={() => { setEditing(null); setShowForm(true); }}>
              <svg viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4">
                <path d="M8 2a.5.5 0 01.5.5v5h5a.5.5 0 010 1h-5v5a.5.5 0 01-1 0v-5h-5a.5.5 0 010-1h5v-5A.5.5 0 018 2z"/>
              </svg>
              Nueva obra
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {[...Array(4)].map((_,i) => (
            <div key={i} className="card animate-fade-up" style={{ animationDelay:`${i*0.06}s` }}>
              <div className="h-1.5 bg-g-200 rounded-t-2xl" />
              <div className="p-6 space-y-3">
                <div className="shimmer h-6 w-2/3 rounded-xl" />
                <div className="shimmer h-4 w-1/2 rounded-xl" />
                <div className="grid grid-cols-3 gap-3 mt-4">
                  {[...Array(3)].map((_,j) => <div key={j} className="shimmer h-16 rounded-xl"/>)}
                </div>
                <div className="shimmer h-3 rounded-full mt-2" />
              </div>
            </div>
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="card text-center py-20 animate-fade-up">
          <span className="text-6xl">🏗️</span>
          <p className="font-display text-2xl font-bold text-ink mt-4 mb-2">Sin obras</p>
          <p className="text-ink-subtle text-sm mb-6">
            No hay obras {filter === 'active' ? 'activas' : 'en esta categoría'}
          </p>
          {isAdmin && filter === 'active' && (
            <button className="btn-primary" onClick={() => { setEditing(null); setShowForm(true); }}>
              + Crear primera obra
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {projects.map((p, i) => (
            <ProjectCard key={p.id} p={p} isAdmin={isAdmin}
              delay={`${i * 0.06}s`}
              onEdit={proj => { setEditing(proj); setShowForm(true); }}
              onArchive={handleArchive}
              onDelete={setToDelete}
            />
          ))}
        </div>
      )}

      {showForm && (
        <Modal title={editing ? 'Editar Obra' : 'Nueva Obra'}
          subtitle={editing ? editing.name : 'Complete los datos de la nueva obra'}
          onClose={() => { setShowForm(false); setEditing(null); }}>
          <ProjectForm editing={editing} onSubmit={handleSubmit}
            onClose={() => { setShowForm(false); setEditing(null); }} />
        </Modal>
      )}

      {toDelete && (
        <DeleteModal project={toDelete} onConfirm={handleDelete}
          onClose={() => setToDelete(null)} />
      )}
    </div>
  );
}
