import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Proyectos from './pages/Proyectos';
import Gastos from './pages/Gastos';
import Reportes from './pages/Reportes';
import Ingresos from './pages/Ingresos';
import Categorias from './pages/Categorias';

function AppRoutes() {
  const { loading } = useAuth();

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-primary-800">
      <div className="text-center text-white">
        <div className="text-5xl mb-4">🏗️</div>
        <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto"/>
        <p className="mt-3 text-primary-200 text-sm">Iniciando El Chapaco...</p>
      </div>
    </div>
  );

  return (
    <Routes>
      <Route path="/login" element={<Login/>}/>
      <Route path="/*" element={
        <Layout>
          <Routes>
            <Route path="/"            element={<Dashboard/>}/>
            <Route path="/proyectos"   element={<Proyectos/>}/>
            <Route path="/gastos"      element={<Gastos/>}/>
            <Route path="/reportes"    element={<Reportes/>}/>
            <Route path="/ingresos"    element={<Ingresos/>}/>
            <Route path="/categorias"  element={<Categorias/>}/>
            <Route path="*"            element={<Navigate to="/" replace/>}/>
          </Routes>
        </Layout>
      }/>
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes/>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: { fontSize: '14px', fontFamily: 'Barlow, sans-serif' },
            success: { iconTheme: { primary: '#16a34a', secondary: '#fff' } },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  );
}
