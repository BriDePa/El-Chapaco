import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Categorias() {
  const { isAdmin }   = useAuth();
  const [cats,        setCats]      = useState([]);
  const [showForm,    setShowForm]  = useState(false);
  const [editing,     setEditing]   = useState(null);

  const { register, handleSubmit, reset, watch, formState: { isSubmitting } } = useForm();
  const watchColor = watch('color', '#22c55e');

  const load = () => api.get('/categories').then(({ data }) => setCats(data)).catch(() => toast.error('Error'));
  useEffect(() => { load(); }, []);

  const openCreate = () => { reset({ color:'#22c55e' }); setEditing(null); setShowForm(true); };
  const openEdit   = c => { setEditing(c); reset({ name:c.name, color:c.color }); setShowForm(true); };

  const onSubmit = async (data) => {
    try {
      editing ? await api.put(`/categories/${editing.id}`, data) : await api.post('/categories', data);
      toast.success(editing ? 'Categoría actualizada' : 'Categoría creada');
      setShowForm(false); setEditing(null); load();
    } catch (err) { toast.error(err.response?.data?.error || 'Error'); }
  };

  const del = async (c) => {
    if (!confirm(`¿Desactivar "${c.name}"?`)) return;
    try { await api.delete(`/categories/${c.id}`); toast.success('Categoría desactivada'); load(); }
    catch { toast.error('No se puede eliminar: tiene gastos asociados'); }
  };

  return (
    <div className="space-y-7 max-w-2xl">
      {/* Header */}
      <div className="flex items-end justify-between animate-fade-up">
        <div>
          <p className="text-xs font-semibold text-g-600 uppercase tracking-widest mb-1">Configuración</p>
          <h1 className="font-display text-4xl font-bold text-ink">Categorías</h1>
          <p className="section-sub">{cats.length} tipos de gasto activos</p>
        </div>
        {isAdmin && (
          <button className="btn-primary" onClick={openCreate}>
            <svg viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4">
              <path d="M8 2a.5.5 0 01.5.5v5h5a.5.5 0 010 1h-5v5a.5.5 0 01-1 0v-5h-5a.5.5 0 010-1h5v-5A.5.5 0 018 2z"/>
            </svg>
            Nueva categoría
          </button>
        )}
      </div>

      {/* List */}
      <div className="card animate-fade-up overflow-hidden" style={{ animationDelay:'0.05s' }}>
        {cats.length === 0 ? (
          <div className="text-center py-16">
            <span className="text-5xl">🏷️</span>
            <p className="font-display text-xl font-bold text-ink mt-4 mb-1">Sin categorías</p>
            <p className="text-ink-subtle text-sm">Crea una categoría para comenzar</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th className="w-16">Color</th>
                <th>Nombre</th>
                {isAdmin && <th className="w-24 text-right">Acciones</th>}
              </tr>
            </thead>
            <tbody>
              {cats.map((c, i) => (
                <tr key={c.id} className="animate-fade-up" style={{ animationDelay:`${i*0.04}s` }}>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg flex-shrink-0 shadow-sm"
                        style={{ backgroundColor:c.color, boxShadow:`0 2px 8px ${c.color}40` }} />
                    </div>
                  </td>
                  <td>
                    <span className="font-semibold text-ink">{c.name}</span>
                  </td>
                  {isAdmin && (
                    <td>
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => openEdit(c)} className="btn-icon" title="Editar">
                          <svg viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4">
                            <path d="M12.854.146a.5.5 0 00-.707 0L10.5 1.793 14.207 5.5l1.647-1.646a.5.5 0 000-.708l-3-3zm.646 6.061L9.793 2.5 3.293 9H3.5a.5.5 0 01.5.5v.5h.5a.5.5 0 01.5.5v.5h.5a.5.5 0 01.5.5v.5h.5a.5.5 0 01.5.5v.207l6.5-6.5zm-7.468 7.468A.5.5 0 016 13.5V13h-.5a.5.5 0 01-.5-.5V12h-.5a.5.5 0 01-.5-.5V11h-.5a.5.5 0 01-.5-.5V10h-.5a.499.499 0 01-.175-.032l-.179.178a.5.5 0 00-.11.168l-2 5a.5.5 0 00.65.65l5-2a.5.5 0 00.168-.11l.178-.178z"/>
                          </svg>
                        </button>
                        <button onClick={() => del(c)}
                          className="btn-icon text-red-400 hover:text-red-600 hover:bg-red-50" title="Eliminar">
                          <svg viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4">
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
        )}
      </div>

      {/* Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div className="modal-box max-w-sm animate-scale-in">
            <div className="modal-header">
              <h2 className="font-display text-2xl font-bold text-ink">
                {editing ? 'Editar' : 'Nueva'} Categoría
              </h2>
              <button onClick={() => { setShowForm(false); setEditing(null); }} className="btn-icon">
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"/>
                </svg>
              </button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <div>
                  <label className="label">Nombre</label>
                  <input className="input" placeholder="Ej: Materiales eléctricos"
                    {...register('name', { required:true })} autoFocus />
                </div>
                <div>
                  <label className="label">Color</label>
                  <div className="flex items-center gap-3">
                    <input type="color" className="w-14 h-11 rounded-xl border border-surface-border cursor-pointer p-1 bg-white"
                      {...register('color')} />
                    <div className="flex-1 flex items-center gap-3 bg-surface-soft rounded-xl px-4 py-2.5 border border-surface-border">
                      <div className="w-5 h-5 rounded-lg flex-shrink-0 shadow-sm transition-all duration-300"
                        style={{ backgroundColor:watchColor, boxShadow:`0 2px 8px ${watchColor}50` }} />
                      <span className="font-mono text-sm text-ink-muted">{watchColor}</span>
                    </div>
                  </div>
                  {/* Color presets */}
                  <div className="flex flex-wrap gap-2 mt-3">
                    {['#22c55e','#16a34a','#3b82f6','#f59e0b','#ef4444','#8b5cf6','#ec4899','#14b8a6','#f97316','#6b7280'].map(color => (
                      <button key={color} type="button"
                        onClick={() => reset({ ...{ name: '', color }, ...editing })}
                        className={`w-7 h-7 rounded-lg border-2 transition-transform hover:scale-110 ${
                          watchColor === color ? 'border-ink scale-110' : 'border-transparent'
                        }`}
                        style={{ backgroundColor:color }}
                      />
                    ))}
                  </div>
                </div>
                <div className="flex gap-3 pt-2 border-t border-surface-divider">
                  <button type="button" onClick={() => { setShowForm(false); setEditing(null); }}
                    className="btn-secondary flex-1">Cancelar</button>
                  <button type="submit" disabled={isSubmitting} className="btn-primary flex-1">
                    {isSubmitting ? 'Guardando...' : 'Guardar'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
