import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import api from '../api/client';

const fmtBs = (n) =>
  new Intl.NumberFormat('es-BO', { style: 'currency', currency: 'BOB', minimumFractionDigits: 0 }).format(n ?? 0);
const pct = (n) => `${Math.round(n ?? 0)}%`;

// ── Paleta multicolor real para el pie chart ──────────────
const PIE_COLORS = [
  '#ef4444', // rojo
  '#f97316', // naranja
  '#eab308', // amarillo
  '#22c55e', // verde
  '#3b82f6', // azul
  '#8b5cf6', // violeta
  '#ec4899', // rosa
  '#14b8a6', // teal
  '#f59e0b', // ámbar
  '#6366f1', // índigo
];

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-surface-border rounded-2xl shadow-lg p-3 text-sm">
      {label && <p className="text-ink-muted font-semibold mb-1 text-xs uppercase tracking-wide">{label}</p>}
      {payload.map((p, i) => (
        <p key={i} className="font-bold" style={{ color: p.color }}>{fmtBs(p.value)}</p>
      ))}
    </div>
  );
};

function KpiCard({ label, value, sub, icon, bg, border: borderColor, iconBg, textColor, delay = '0s' }) {
  return (
    <div className="card animate-fade-up relative overflow-hidden"
      style={{ animationDelay: delay, background: bg, borderColor: borderColor }}>
      <div className="absolute inset-0 bg-card-shine rounded-2xl pointer-events-none" />
      <div className="absolute top-0 left-4 right-4 h-0.5 rounded-full opacity-60"
        style={{ background: textColor }} />
      <div className="p-4 flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-widest mb-2 leading-tight"
            style={{ color: textColor, opacity: 0.7 }}>{label}</p>
          <p className="font-display font-bold leading-none"
            style={{ fontSize: 'clamp(1.05rem, 2vw, 1.55rem)', wordBreak: 'break-all' }}>
            {value}
          </p>
          {sub && (
            <p className="text-[10px] mt-1.5 leading-tight"
              style={{ color: textColor, opacity: 0.65 }}>{sub}</p>
          )}
        </div>
        <div className="hidden xl:flex w-9 h-9 rounded-xl items-center justify-center flex-shrink-0 text-lg shadow-sm"
          style={{ background: iconBg }}>
          {icon}
        </div>
      </div>
    </div>
  );
}

function AlertBanner({ projects }) {
  const navigate = useNavigate();
  if (!projects?.length) return null;
  return (
    <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-4 flex items-start gap-4 animate-fade-up shadow-sm">
      <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0 text-xl">⚠️</div>
      <div className="flex-1">
        <p className="font-bold text-red-800 text-sm">Alerta de presupuesto</p>
        <p className="text-red-600 text-xs mt-0.5">
          {projects.map(p => p.name).join(', ')} {projects.length === 1 ? 'ha superado' : 'han superado'} el 60% del presupuesto asignado.
        </p>
      </div>
      <button onClick={() => navigate('/proyectos')}
        className="text-xs font-semibold text-red-700 hover:text-red-900 flex-shrink-0 hover:underline transition">
        Ver obras →
      </button>
    </div>
  );
}

function Skeleton({ className }) {
  return <div className={`shimmer rounded-2xl ${className}`} />;
}

// ── Custom legend for pie to prevent overflow ─────────────
const renderLegend = ({ payload }) => (
  <div className="flex flex-wrap gap-x-3 gap-y-1 justify-center mt-2">
    {payload.map((entry, i) => (
      <div key={i} className="flex items-center gap-1">
        <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: entry.color }} />
        <span className="text-xs text-ink-subtle truncate max-w-[80px]">{entry.value}</span>
      </div>
    ))}
  </div>
);

export default function Dashboard() {
  const navigate = useNavigate();
  const [summary,  setSummary]  = useState(null);
  const [byCat,    setByCat]    = useState([]);
  const [byMonth,  setByMonth]  = useState([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/reports/summary'),
      api.get('/reports/expenses-by-category'),
      api.get('/reports/expenses-by-month'),
    ]).then(([s, c, m]) => {
      setSummary(s.data);
      setByCat(c.data);
      setByMonth(m.data.map(r => ({ ...r, total: parseFloat(r.total) })));
    }).catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const totalBudget   = summary?.total_budget   ?? 0;
  const totalExpenses = summary?.total_expenses ?? 0;
  const totalIncomes  = summary?.total_incomes  ?? 0;
  const totalBalance  = summary?.total_balance  ?? 0;
  const remaining     = totalBudget - totalExpenses;   // ← dinero restante
  const globalPct     = totalBudget > 0 ? (totalExpenses / totalBudget) * 100 : 0;
  const alerts        = summary?.projects?.filter(p => p.alert) ?? [];

  // 5 KPI cards ahora incluyen "Dinero Restante"
  const kpis = [
    {
      label: 'Presupuesto Total', value: fmtBs(totalBudget),
      sub: `${summary?.projects?.length ?? 0} obras activas`, icon: '💰',
      bg: '#f0fdf4', border: '#bbf7d0', iconBg: '#dcfce7', textColor: '#16a34a', delay: '0s',
    },
    {
      label: 'Total Gastado', value: fmtBs(totalExpenses),
      sub: `${pct(globalPct)} del presupuesto`, icon: '💸',
      bg: globalPct >= 80 ? '#fff1f2' : globalPct >= 60 ? '#fffbeb' : '#eff6ff',
      border: globalPct >= 80 ? '#fecdd3' : globalPct >= 60 ? '#fde68a' : '#bfdbfe',
      iconBg: globalPct >= 80 ? '#fee2e2' : globalPct >= 60 ? '#fef3c7' : '#dbeafe',
      textColor: globalPct >= 80 ? '#dc2626' : globalPct >= 60 ? '#d97706' : '#2563eb',
      delay: '0.06s',
    },
    {
      label: 'Dinero Restante', value: fmtBs(remaining),
      sub: remaining < 0 ? '⚠ Presupuesto excedido' : 'Disponible del presupuesto',
      icon: remaining < 0 ? '🔴' : '🏦',
      bg: remaining < 0 ? '#fff1f2' : '#f0fdf4',
      border: remaining < 0 ? '#fecdd3' : '#bbf7d0',
      iconBg: remaining < 0 ? '#fee2e2' : '#dcfce7',
      textColor: remaining < 0 ? '#dc2626' : '#16a34a',
      delay: '0.12s',
    },
    {
      label: 'Total Ingresos', value: fmtBs(totalIncomes),
      sub: 'Cobros registrados por obra', icon: '💰',
      bg: '#eff6ff', border: '#bfdbfe', iconBg: '#dbeafe', textColor: '#2563eb',
      delay: '0.18s',
    },
    {
      label: 'Saldo (Ing − Gas)', value: fmtBs(totalBalance),
      sub: totalBalance >= 0 ? 'Superávit' : 'Déficit',
      icon: totalBalance >= 0 ? '📈' : '📉',
      bg: totalBalance >= 0 ? '#f0fdf4' : '#fff1f2',
      border: totalBalance >= 0 ? '#bbf7d0' : '#fecdd3',
      iconBg: totalBalance >= 0 ? '#dcfce7' : '#fee2e2',
      textColor: totalBalance >= 0 ? '#16a34a' : '#dc2626',
      delay: '0.24s',
    },
  ];

  return (
    <div className="space-y-7">

      {/* Header */}
      <div className="flex items-end justify-between animate-fade-up">
        <div>
          <p className="text-xs font-semibold text-g-600 uppercase tracking-widest mb-1">Bienvenido</p>
          <h1 className="font-display text-4xl font-bold text-ink tracking-tight">Dashboard</h1>
          <p className="section-sub">
            {new Date().toLocaleDateString('es-BO', {
              weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
            })}
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-2 bg-white border border-surface-border rounded-2xl px-4 py-2 shadow-sm">
          <span className="w-2 h-2 rounded-full bg-g-500 animate-pulse" />
          <span className="text-xs font-semibold text-g-700">Sistema activo</span>
        </div>
      </div>

      {/* Alert */}
      {!loading && <AlertBanner projects={alerts} />}

      {/* KPI Cards — grid 2 cols mobile, 3 cols md, 5 cols xl */}
      {loading ? (
        <div className="grid grid-cols-2 xl:grid-cols-5 gap-4">
          {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-32" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 xl:grid-cols-5 gap-4">
          {kpis.map((k, i) => <KpiCard key={i} {...k} />)}
        </div>
      )}

      {/* Global progress bar */}
      {!loading && totalBudget > 0 && (
        <div className="card animate-fade-up">
          <div className="card-body">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="font-semibold text-ink text-sm">Ejecución presupuestaria global</p>
                <p className="text-xs text-ink-subtle mt-0.5">Todas las obras activas</p>
              </div>
              <div className="text-right">
                <p className={`font-display text-2xl font-bold ${
                  globalPct >= 80 ? 'text-red-600' : globalPct >= 60 ? 'text-amber-600' : 'text-g-600'
                }`}>{pct(globalPct)}</p>
                <p className="text-xs text-ink-subtle">
                  {fmtBs(totalExpenses)} gastado · {fmtBs(remaining)} restante
                </p>
              </div>
            </div>
            <div className="progress-track h-4 rounded-full overflow-hidden">
              <div
                className={`progress-fill h-4 ${
                  globalPct >= 80 ? 'bg-red-500' : globalPct >= 60 ? 'bg-amber-400' : 'bg-green-gradient'
                }`}
                style={{ width: `${Math.min(globalPct, 100)}%` }}
              />
            </div>
            <div className="flex justify-between mt-2">
              <span className="text-xs text-ink-faint font-mono">0%</span>
              <span className="text-xs text-amber-600 font-semibold">60% — Alerta</span>
              <span className="text-xs text-ink-faint font-mono">100%</span>
            </div>
          </div>
        </div>
      )}

      {/* Charts row */}
      {loading ? (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          <Skeleton className="xl:col-span-2 h-72" />
          <Skeleton className="h-72" />
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

          {/* Area chart */}
          <div className="card xl:col-span-2 animate-fade-up" style={{ animationDelay: '0.1s' }}>
            <div className="card-header">
              <div>
                <p className="font-semibold text-ink text-sm">Gastos por mes</p>
                <p className="text-xs text-ink-subtle">Evolución temporal</p>
              </div>
            </div>
            <div className="card-body pt-2">
              {byMonth.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-52 text-ink-faint">
                  <span className="text-4xl mb-2">📈</span>
                  <p className="text-sm">Sin datos aún</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={byMonth} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="gGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor="#22c55e" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e8f5eb" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#7a9e76' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#7a9e76' }} axisLine={false} tickLine={false}
                      tickFormatter={v => `${(v / 1000).toFixed(0)}K`} />
                    <Tooltip content={<ChartTooltip />} />
                    <Area type="monotone" dataKey="total" stroke="#22c55e" strokeWidth={2.5}
                      fill="url(#gGrad)"
                      dot={{ fill: '#22c55e', strokeWidth: 0, r: 4 }}
                      activeDot={{ r: 6, fill: '#16a34a' }}
                      name="Gasto" />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Pie chart — multicolor, altura fija para evitar colapso */}
          <div className="card animate-fade-up" style={{ animationDelay: '0.15s' }}>
            <div className="card-header">
              <div>
                <p className="font-semibold text-ink text-sm">Por categoría</p>
                <p className="text-xs text-ink-subtle">Distribución de gastos</p>
              </div>
            </div>
            <div className="card-body pt-2">
              {byCat.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-52 text-ink-faint">
                  <span className="text-4xl mb-2">🥧</span>
                  <p className="text-sm">Sin datos aún</p>
                </div>
              ) : (
                /* Contenedor con altura fija para que la leyenda no empuje el gráfico */
                <div style={{ height: 260 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={byCat}
                        dataKey="total"
                        nameKey="name"
                        cx="50%"
                        cy="42%"
                        innerRadius={45}
                        outerRadius={75}
                        paddingAngle={3}
                        strokeWidth={0}
                      >
                        {byCat.map((_, i) => (
                          <Cell
                            key={i}
                            fill={PIE_COLORS[i % PIE_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip content={<ChartTooltip />} />
                      <Legend content={renderLegend} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Projects table */}
      {!loading && summary?.projects?.length > 0 && (
        <div className="card animate-fade-up" style={{ animationDelay: '0.2s' }}>
          <div className="card-header">
            <div>
              <p className="font-semibold text-ink text-sm">Estado por obra</p>
              <p className="text-xs text-ink-subtle">{summary.projects.length} obras activas</p>
            </div>
            <button onClick={() => navigate('/proyectos')}
              className="text-xs font-semibold text-g-600 hover:text-g-800 transition">
              Ver todas →
            </button>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Obra</th>
                <th>Presupuesto</th>
                <th>Gastado</th>
                <th>Restante</th>
                <th>Ingresos</th>
                <th>Restante (Ing-Gas)</th>
                <th className="w-48">Progreso</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {summary.projects.map(p => {
                const pp    = Math.min(p.percentage ?? 0, 100);
                const rest  = (p.budget ?? 0) - (p.expenses ?? 0);
                const c     = pp >= 80 ? 'red' : pp >= 60 ? 'amber' : 'green';
                const barBg = { red: 'bg-red-500', amber: 'bg-amber-400', green: 'bg-g-500' }[c];
                const tc    = { red: 'text-red-600', amber: 'text-amber-600', green: 'text-g-600' }[c];
                return (
                  <tr key={p.id} className="cursor-pointer" onClick={() => navigate('/proyectos')}>
                    <td className="font-semibold text-ink">{p.name}</td>
                    <td className="font-mono text-xs">{fmtBs(p.budget)}</td>
                    <td className={`font-mono text-xs font-bold ${tc}`}>{fmtBs(p.expenses)}</td>
                    <td className={`font-mono text-xs font-bold ${rest < 0 ? 'text-red-600' : 'text-g-600'}`}>
                      {fmtBs(rest)}
                    </td>
                    <td className="font-mono text-xs font-bold text-blue-600">{fmtBs(p.incomes ?? 0)}</td>
                    <td className={`font-mono text-xs font-bold ${(p.balance ?? 0) >= 0 ? 'text-g-600' : 'text-red-600'}`}>
                      {fmtBs(p.balance ?? 0)}
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 progress-track h-2">
                          <div className={`progress-fill ${barBg}`} style={{ width: `${pp}%` }} />
                        </div>
                        <span className={`font-mono text-xs font-bold w-10 text-right ${tc}`}>{pct(pp)}</span>
                      </div>
                    </td>
                    <td>
                      {p.alert
                        ? <span className="badge-red">⚠ Alerta</span>
                        : <span className="badge-green">✓ Normal</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Category bar chart */}
      {!loading && byCat.length > 0 && (
        <div className="card animate-fade-up" style={{ animationDelay: '0.25s' }}>
          <div className="card-header">
            <div>
              <p className="font-semibold text-ink text-sm">Gasto total por categoría</p>
              <p className="text-xs text-ink-subtle">Comparativa</p>
            </div>
          </div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={Math.max(160, byCat.length * 36)}>
              <BarChart data={byCat} layout="vertical" margin={{ top: 0, right: 80, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e8f5eb" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#7a9e76' }} axisLine={false} tickLine={false}
                  tickFormatter={v => `${(v / 1000).toFixed(0)}K`} />
                <YAxis type="category" dataKey="name" width={150}
                  tick={{ fontSize: 11, fill: '#4a6741' }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="total" radius={[0, 6, 6, 0]} name="Gasto"
                  label={{ position: 'right', fontSize: 11, fill: '#374151', /* negro */ formatter: v => fmtBs(v) }}>
                  {byCat.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
