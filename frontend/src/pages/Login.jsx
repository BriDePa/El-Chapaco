import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const DEFAULT_BG = 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1200&q=80&auto=format&fit=crop';

export default function Login() {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const [password, setPassword] = useState('');
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');
  const [showPw,   setShowPw]   = useState(false);
  const [bgImage,  setBgImage]  = useState(() => localStorage.getItem('chapaco_login_bg') || DEFAULT_BG);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!password) return;
    setLoading(true); setError('');
    try {
      await login(password);
      toast.success('Bienvenido, Administrador');
      navigate('/');
    } catch { setError('Contraseña incorrecta. Inténtelo de nuevo.'); }
    finally  { setLoading(false); }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const url = ev.target.result;
      setBgImage(url);
      localStorage.setItem('chapaco_login_bg', url);
      toast.success('Imagen actualizada');
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="min-h-screen flex overflow-hidden">

      {/* ── Left panel — image ───────────── */}
      <div className="hidden lg:flex flex-1 relative overflow-hidden">
        {/* Background image */}
        <div className="absolute inset-0 bg-cover bg-center transition-all duration-700"
          style={{ backgroundImage: `url(${bgImage})` }} />

        {/* Overlay gradient */}
        <div className="absolute inset-0"
          style={{ background:'linear-gradient(135deg, rgba(21,128,61,0.82) 0%, rgba(22,197,94,0.65) 60%, rgba(0,0,0,0.3) 100%)' }} />

        {/* Upload button — only visible on hover */}
        <label className="absolute top-5 right-5 z-20 cursor-pointer group">
          <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
          <div className="glass px-3 py-2 rounded-xl text-white text-xs font-semibold
                          flex items-center gap-2 opacity-0 group-hover:opacity-100
                          hover:opacity-100 transition-all duration-200 shadow-lg"
               style={{ background:'rgba(255,255,255,0.15)', backdropFilter:'blur(8px)' }}>
            <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5">
              <path d="M.5 9.9a.5.5 0 01.5.5v2.5a1 1 0 001 1h12a1 1 0 001-1v-2.5a.5.5 0 011 0v2.5a2 2 0 01-2 2H2a2 2 0 01-2-2v-2.5a.5.5 0 01.5-.5z"/>
              <path d="M7.646 1.146a.5.5 0 01.708 0l3 3a.5.5 0 01-.708.708L8.5 2.707V11.5a.5.5 0 01-1 0V2.707L5.354 4.854a.5.5 0 11-.708-.708l3-3z"/>
            </svg>
            Cambiar imagen
          </div>
        </label>

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-end p-12 text-white">
          <div className="mb-2">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-lg"
                   style={{ background:'rgba(255,255,255,0.2)', backdropFilter:'blur(8px)' }}>
                🏗️
              </div>
              <div>
                <p className="font-display text-3xl font-bold tracking-wide">El Chapaco</p>
                <p className="text-g-200 text-sm">Control de Gastos · Constructora</p>
              </div>
            </div>
            <p className="text-white/70 text-sm max-w-xs leading-relaxed">
              Sistema profesional de gestión financiera para obras de construcción.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 mt-6">
            {['📊 Dashboard','🏗️ Obras','💸 Gastos','💰 Ingresos','📄 Reportes PDF'].map(f => (
              <span key={f} className="text-xs font-semibold px-3 py-1.5 rounded-full"
                style={{ background:'rgba(255,255,255,0.15)', backdropFilter:'blur(4px)' }}>
                {f}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right panel — form ───────────── */}
      <div className="flex-1 lg:max-w-md flex flex-col items-center justify-center px-8 py-12 bg-surface-soft">
        <div className="lg:hidden text-center mb-10">
          <div className="w-16 h-16 rounded-2xl bg-green-gradient flex items-center justify-center
                          text-3xl mx-auto mb-4 shadow-lg shadow-g-500/30">🏗️</div>
          <h1 className="font-display text-3xl font-bold text-ink">El Chapaco</h1>
        </div>

        <div className="w-full max-w-sm animate-fade-up">
          <div className="mb-8">
            <h2 className="font-display text-3xl font-bold text-ink mb-1">Bienvenido</h2>
            <p className="text-ink-subtle text-sm">Ingrese su contraseña para continuar</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="label">Contraseña de administrador</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  className={`input pr-12 ${error ? 'border-red-400 ring-2 ring-red-200' : ''}`}
                  placeholder="••••••••••"
                  value={password}
                  onChange={e => { setPassword(e.target.value); setError(''); }}
                  autoFocus
                />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 btn-icon w-7 h-7 text-ink-subtle">
                  {showPw
                    ? <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4"><path fillRule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A10.014 10.014 0 0019.542 10C18.268 5.943 14.478 3 10 3a9.958 9.958 0 00-4.512 1.074l-1.78-1.781zm4.261 4.26l1.514 1.515a2.003 2.003 0 012.45 2.45l1.514 1.514a4 4 0 00-5.478-5.478z"/><path d="M12.454 16.697L9.75 13.992a4 4 0 01-3.742-3.741L2.335 6.578A9.98 9.98 0 00.458 10c1.274 4.057 5.065 7 9.542 7 .847 0 1.669-.105 2.454-.303z"/></svg>
                    : <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4"><path d="M10 12a2 2 0 100-4 2 2 0 000 4z"/><path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z"/></svg>
                  }
                </button>
              </div>
              {error && (
                <div className="mt-2 flex items-center gap-2 text-red-600 text-xs font-medium animate-fade-up">
                  <svg viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4 flex-shrink-0"><path fillRule="evenodd" d="M8 1a7 7 0 100 14A7 7 0 008 1zM7 5a1 1 0 012 0v3a1 1 0 01-2 0V5zm1 6a1 1 0 100-2 1 1 0 000 2z"/></svg>
                  {error}
                </div>
              )}
            </div>
            <button type="submit" disabled={loading || !password}
              className="btn-primary w-full py-3 text-base shadow-lg shadow-g-500/25">
              {loading
                ? <><svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg>Verificando...</>
                : <>🔑 Ingresar como Administrador</>}
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-surface-border"/></div>
            <div className="relative flex justify-center"><span className="bg-surface-soft px-4 text-xs text-ink-subtle uppercase tracking-widest">o</span></div>
          </div>

          <button onClick={() => navigate('/')} className="btn-secondary w-full py-2.5">
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4"><path d="M10 12a2 2 0 100-4 2 2 0 000 4z"/><path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z"/></svg>
            Entrar sin contraseña — solo lectura
          </button>
          <p className="text-center text-xs text-ink-faint mt-4">En modo lectura no se pueden modificar datos</p>
        </div>
      </div>
    </div>
  );
}
