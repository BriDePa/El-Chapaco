import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]     = useState(null);   // null = sin verificar
  const [role, setRole]     = useState('viewer');
  const [loading, setLoading] = useState(true);

  // Verificar token al cargar
  useEffect(() => {
    const verify = async () => {
      try {
        const { data } = await api.get('/auth/verify');
        if (data.valid) {
          setUser(data.user);
          setRole('admin');
        } else {
          setRole('viewer');
        }
      } catch {
        setRole('viewer');
      } finally {
        setLoading(false);
      }
    };
    verify();
  }, []);

  const login = async (password) => {
    const { data } = await api.post('/auth/login', { password });
    localStorage.setItem('chapaco_token', data.token);
    setUser(data.user);
    setRole('admin');
    return data;
  };

  const logout = () => {
    localStorage.removeItem('chapaco_token');
    setUser(null);
    setRole('viewer');
  };

  const isAdmin = role === 'admin';

  return (
    <AuthContext.Provider value={{ user, role, isAdmin, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
